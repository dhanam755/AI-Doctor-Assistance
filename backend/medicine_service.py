from __future__ import annotations

import asyncio
import json
import logging
import re
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote

import httpx
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

logger = logging.getLogger("ai_doctor.medicines")

_CACHE_TTL_SECONDS = 24 * 3600
_DISK_CACHE_PATH = Path(__file__).resolve().parent / ".cache" / "medicine_api_cache.json"
_MEM_CACHE: dict[str, tuple[float, list[dict[str, Any]], list[dict[str, Any]]]] = {}
_MEDICINES_M05_BY_ENGINE: dict[int, bool] = {}

# Indian brand / INN spelling -> standardized US/WHO INN names for RxNorm/OpenFDA/DailyMed resolution.
# Only used to expand search coverage reliably; never alters official source attribution.
INDIA_TO_STANDARD_SALT_MAP: dict[str, tuple[str, str]] = {
    "paracetamol": ("acetaminophen", "Paracetamol (Acetaminophen)"),
    "crocin": ("acetaminophen", "Paracetamol / Acetaminophen (India brand: Crocin)"),
    "dolo": ("acetaminophen", "Paracetamol / Acetaminophen (India brand: Dolo)"),
    "dolo 650": ("acetaminophen", "Paracetamol 650mg / Acetaminophen (India brand: Dolo 650)"),
    "calpol": ("acetaminophen", "Paracetamol / Acetaminophen (India brand: Calpol)"),
    "salbutamol": ("albuterol", "Salbutamol (Albuterol)"),
    "asthalin": ("albuterol", "Salbutamol / Albuterol (India brand: Asthalin)"),
    "amoxycillin": ("amoxicillin", "Amoxicillin"),
    "frusemide": ("furosemide", "Furosemide"),
    "lasix": ("furosemide", "Furosemide (Brand: Lasix)"),
    "pan-d": ("pantoprazole", "Pantoprazole (+ Domperidone combination in India — verify combination label)"),
    "pan 40": ("pantoprazole", "Pantoprazole (India brand: Pan 40)"),
    "pan-40": ("pantoprazole", "Pantoprazole (India brand: Pan-40)"),
    "augmentin": ("amoxicillin clavulanate", "Amoxicillin + Clavulanic Acid (Brand: Augmentin)"),
    "glycomet": ("metformin", "Metformin (India brand: Glycomet)"),
    "shelcal": ("calcium carbonate cholecalciferol", "Calcium + Vitamin D3 (India brand: Shelcal)"),
    "ecosprin": ("aspirin", "Aspirin (India brand: Ecosprin)"),
    "thyronorm": ("levothyroxine", "Levothyroxine (India brand: Thyronorm)"),
    "telma": ("telmisartan", "Telmisartan (India brand: Telma)"),
    "atorva": ("atorvastatin", "Atorvastatin (India brand: Atorva)"),
    "montair": ("montelukast", "Montelukast (India brand: Montair)"),
    "combiflam": ("ibuprofen", "Ibuprofen (+ Paracetamol fixed-dose combination in India)"),
    "meftal": ("mefenamic acid", "Mefenamic Acid (India brand: Meftal)"),
    "gelusil": ("aluminum hydroxide magnesium hydroxide", "Antacid (India brand: Gelusil)"),
    "ors": ("oral rehydration salts", "Oral Rehydration Salts"),
    "rabicip": ("rabeprazole", "Rabeprazole (India brand: Rabicip)"),
    "domperidone": ("domperidone", "Domperidone (Not US FDA approved — verify CDSCO / Indian label)"),
}


def _load_cache() -> None:
    try:
        if not _DISK_CACHE_PATH.exists():
            return
        raw = json.loads(_DISK_CACHE_PATH.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            now = time.time()
            for k, val in raw.items():
                if (
                    isinstance(val, dict)
                    and isinstance(val.get("ts"), (int, float))
                    and (now - float(val["ts"])) < _CACHE_TTL_SECONDS
                ):
                    _MEM_CACHE[k] = (
                        float(val["ts"]),
                        val.get("items") or [],
                        val.get("sources") or [],
                    )
    except Exception:
        pass


def _save_cache() -> None:
    try:
        _DISK_CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            k: {"ts": v[0], "items": v[1], "sources": v[2]}
            for k, v in _MEM_CACHE.items()
        }
        _DISK_CACHE_PATH.write_text(json.dumps(payload), encoding="utf-8")
    except Exception:
        pass


_load_cache()


def _clean_excerpt(val: Any, max_len: int = 420) -> str | None:
    if isinstance(val, list):
        val = val[0] if val else None
    if not isinstance(val, str):
        return None
    cleaned = re.sub(r"\s+", " ", val).strip()
    if not cleaned:
        return None
    return f"{cleaned[:max_len].rstrip()}..." if len(cleaned) > max_len else cleaned


def _format_effective_date(raw: str | None) -> str | None:
    if not raw or not re.fullmatch(r"\d{8}", str(raw).strip()):
        return raw
    s = str(raw).strip()
    return f"{s[0:4]}-{s[4:6]}-{s[6:8]}"


def _has_medicines_m05(db: Session) -> bool:
    key = id(db.get_bind())
    cached = _MEDICINES_M05_BY_ENGINE.get(key)
    if cached is not None:
        return cached
    try:
        cols = {row[0] for row in db.execute(text("SHOW COLUMNS FROM medicines")).fetchall()}
        present = {"active_ingredients", "warnings", "drug_interactions", "source_name"}.issubset(cols)
    except SQLAlchemyError:
        db.rollback()
        present = False
    _MEDICINES_M05_BY_ENGINE[key] = present
    return present


def query_mysql_medicines(
    db: Session,
    *,
    query: str,
    category: str | None = None,
    form: str | None = None,
    limit: int = 25,
) -> tuple[bool, list[dict[str, Any]]]:
    """
    Reads verified/stored rows from existing `ai_doctor_db.medicines`.
    Never invents missing fields and works seamlessly before or after Migration 005.
    """
    has_m05 = _has_medicines_m05(db)
    if has_m05:
        sql = """
            SELECT id, name, generic_name, active_ingredients, salt_composition, brand,
                   strength, form, manufacturer, description, category, prescription_required,
                   side_effects, warnings, boxed_warning, contraindications,
                   drug_interactions, allergy_warnings, pregnancy_caution,
                   dosage_instructions, storage_instructions, rxcui, dailymed_setid,
                   source_name, source_url, last_updated_at, updated_at
            FROM medicines
            WHERE (LOWER(name) LIKE LOWER(:q)
               OR LOWER(COALESCE(generic_name, '')) LIKE LOWER(:q)
               OR LOWER(COALESCE(brand, '')) LIKE LOWER(:q)
               OR LOWER(COALESCE(active_ingredients, '')) LIKE LOWER(:q)
               OR LOWER(COALESCE(salt_composition, '')) LIKE LOWER(:q))
        """
    else:
        sql = """
            SELECT id, name, generic_name, NULL AS active_ingredients, NULL AS salt_composition, brand,
                   strength, form, manufacturer, description, category, prescription_required,
                   side_effects, NULL AS warnings, NULL AS boxed_warning, contraindications,
                   NULL AS drug_interactions, NULL AS allergy_warnings, NULL AS pregnancy_caution,
                   dosage_instructions, storage_instructions, NULL AS rxcui, NULL AS dailymed_setid,
                   NULL AS source_name, NULL AS source_url, NULL AS last_updated_at, updated_at
            FROM medicines
            WHERE (LOWER(name) LIKE LOWER(:q)
               OR LOWER(COALESCE(generic_name, '')) LIKE LOWER(:q)
               OR LOWER(COALESCE(brand, '')) LIKE LOWER(:q))
        """

    params: dict[str, Any] = {"q": f"%{query.strip()}%", "limit": max(1, min(limit, 50))}
    if category and category.strip().lower() not in ("all", ""):
        sql += " AND LOWER(COALESCE(category, '')) LIKE LOWER(:category)"
        params["category"] = f"%{category.strip()}%"
    if form and form.strip().lower() not in ("all", ""):
        sql += " AND LOWER(COALESCE(form, '')) = LOWER(:form)"
        params["form"] = form.strip()

    sql += " ORDER BY id ASC LIMIT :limit"

    try:
        rows = db.execute(text(sql), params).mappings().fetchall()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.warning("MySQL medicines query failed: %s", type(exc).__name__)
        return False, []

    results: list[dict[str, Any]] = []
    for row in rows:
        rx_flag = row["prescription_required"]
        rx_status = (
            "Prescription Required"
            if rx_flag == 1
            else "OTC"
            if rx_flag == 0
            else "Not verified"
        )
        updated_val = row["last_updated_at"] or row["updated_at"]
        results.append(
            {
                "id": f"mysql-med-{row['id']}",
                "name": row["name"],
                "brand": row["brand"] or "Not listed",
                "generic_name": row["generic_name"] or "Not listed",
                "active_ingredients": row["active_ingredients"] or row["generic_name"],
                "salt_composition": row["salt_composition"] or row["generic_name"],
                "strength": row["strength"] or "Not listed",
                "form": str(row["form"] or "Not listed").title(),
                "category": row["category"] or "General",
                "manufacturer": row["manufacturer"] or "Not listed",
                "description": row["description"] or "",
                "uses": [row["description"]] if row["description"] else [],
                "side_effects": [s.strip() for s in str(row["side_effects"] or "").split(";") if s.strip()],
                "warnings": [row["warnings"]] if row["warnings"] else [],
                "boxed_warning": row["boxed_warning"],
                "contraindications": [row["contraindications"]] if row["contraindications"] else [],
                "drug_interactions": [row["drug_interactions"]] if row["drug_interactions"] else [],
                "allergy_warnings": [row["allergy_warnings"]] if row["allergy_warnings"] else [],
                "pregnancy_caution": row["pregnancy_caution"],
                "dosage_info": row["dosage_instructions"],
                "storage_instructions": row["storage_instructions"],
                "prescription_status": rx_status,
                "availability": "Not verified — Contact pharmacy",
                "rxcui": row["rxcui"],
                "dailymed_setid": row["dailymed_setid"],
                "verification_status": "verified_mysql" if row["source_name"] else "local_mysql",
                "source_name": row["source_name"] or "AI Doctor MySQL Catalog (ai_doctor_db)",
                "source_url": row["source_url"],
                "last_updated_at": updated_val.isoformat() if updated_val else None,
            }
        )
    return True, results


async def _fetch_rxnorm_suggestions(term: str) -> tuple[str | None, list[str], dict[str, Any]]:
    """
    Uses official NLM RxNorm REST API to normalize drug names, resolve RxCUI,
    and collect standardized ingredient names / spelling suggestions.
    """
    cleaned = term.strip()
    if not cleaned:
        return None, [], {"source": "nlm-rxnorm", "status": "skipped", "count": 0}

    t0 = time.perf_counter()
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            approx_resp, spell_resp = await asyncio.gather(
                client.get(
                    f"https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term={quote(cleaned)}&maxEntries=8"
                ),
                client.get(
                    f"https://rxnav.nlm.nih.gov/REST/spellingsuggestions.json?name={quote(cleaned)}"
                ),
                return_exceptions=True,
            )

        rxcui: str | None = None
        suggestions: list[str] = []

        if not isinstance(approx_resp, Exception) and approx_resp.status_code == 200:
            candidates = (approx_resp.json().get("approximateGroup") or {}).get("candidate") or []
            if candidates:
                rxcui = str(candidates[0].get("rxcui") or "").strip() or None
                for c in candidates:
                    name = str(c.get("name") or "").strip()
                    if name and name not in suggestions:
                        suggestions.append(name)

        if not isinstance(spell_resp, Exception) and spell_resp.status_code == 200:
            s_list = (spell_resp.json().get("suggestionGroup") or {}).get("suggestionList", {}).get("suggestion") or []
            if isinstance(s_list, str):
                s_list = [s_list]
            for s in s_list:
                if s and s not in suggestions:
                    suggestions.append(str(s))

        # Resolve primary ingredient name from RxCUI if found
        if rxcui:
            async with httpx.AsyncClient(timeout=5.0) as client:
                rel = await client.get(
                    f"https://rxnav.nlm.nih.gov/REST/rxcui/{quote(rxcui)}/related.json?tty=IN+PIN"
                )
                if rel.status_code == 200:
                    groups = (rel.json().get("relatedGroup") or {}).get("conceptGroup") or []
                    for g in groups:
                        for prop in g.get("conceptProperties") or []:
                            cname = str(prop.get("name") or "").strip()
                            if cname and cname not in suggestions:
                                suggestions.insert(0, cname)

        return rxcui, suggestions[:10], {
            "source": "nlm-rxnorm",
            "status": "ok",
            "http_status": 200,
            "count": len(suggestions),
            "rxcui": rxcui,
            "duration_ms": int((time.perf_counter() - t0) * 1000),
        }
    except Exception as exc:
        return None, [], {
            "source": "nlm-rxnorm",
            "status": "unavailable",
            "error": type(exc).__name__,
            "count": 0,
            "duration_ms": int((time.perf_counter() - t0) * 1000),
        }


async def _fetch_dailymed_spls(drug_name: str) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    t0 = time.perf_counter()
    try:
        url = f"https://dailymed.nlm.nih.gov/dailymed/services/v2/spls.json?drug_name={quote(drug_name)}&pagesize=5"
        async with httpx.AsyncClient(timeout=7.0) as client:
            resp = await client.get(url)
            if resp.status_code == 404:
                return [], {"source": "nlm-dailymed", "status": "ok", "http_status": 404, "count": 0}
            resp.raise_for_status()
            rows = resp.json().get("data") or []
            return rows, {
                "source": "nlm-dailymed",
                "status": "ok",
                "http_status": resp.status_code,
                "count": len(rows),
                "duration_ms": int((time.perf_counter() - t0) * 1000),
            }
    except Exception as exc:
        return [], {
            "source": "nlm-dailymed",
            "status": "unavailable",
            "error": type(exc).__name__,
            "count": 0,
            "duration_ms": int((time.perf_counter() - t0) * 1000),
        }


async def _fetch_openfda_labels(search_terms: list[str], limit: int = 8) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    t0 = time.perf_counter()
    clauses: list[str] = []
    for t in search_terms[:3]:
        safe = re.sub(r'["\\]+', "", t.strip())
        if not safe:
            continue
        clauses.append(f'openfda.brand_name:"{safe}"')
        clauses.append(f'openfda.generic_name:"{safe}"')
        clauses.append(f'openfda.substance_name:"{safe}"')
    if not clauses:
        return [], {"source": "openfda-drug-label", "status": "skipped", "count": 0}

    search_expr = "+OR+".join(clauses)
    url = f"https://api.fda.gov/drug/label.json?search={quote(search_expr, safe=':\"+')}&limit={max(1, min(limit, 15))}"

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(url)
            if resp.status_code == 404:
                return [], {
                    "source": "openfda-drug-label",
                    "status": "ok",
                    "http_status": 404,
                    "count": 0,
                    "duration_ms": int((time.perf_counter() - t0) * 1000),
                }
            resp.raise_for_status()
            rows = resp.json().get("results") or []
            return rows, {
                "source": "openfda-drug-label",
                "status": "ok",
                "http_status": resp.status_code,
                "count": len(rows),
                "duration_ms": int((time.perf_counter() - t0) * 1000),
            }
    except Exception as exc:
        return [], {
            "source": "openfda-drug-label",
            "status": "unavailable",
            "error": type(exc).__name__,
            "count": 0,
            "duration_ms": int((time.perf_counter() - t0) * 1000),
        }


def _map_openfda_to_monograph(
    label: dict[str, Any],
    *,
    idx: int,
    rxcui: str | None,
    dailymed_match: dict[str, Any] | None,
    salt_note: str | None,
) -> dict[str, Any]:
    ofda = label.get("openfda") or {}
    brand = str((ofda.get("brand_name") or [""])[0]).strip()
    generic = str((ofda.get("generic_name") or [""])[0]).strip()
    substance = ", ".join(str(x).strip() for x in (ofda.get("substance_name") or [])[:4] if str(x).strip())
    active_raw = _clean_excerpt(label.get("active_ingredient"), 240)
    route = str((ofda.get("route") or [""])[0]).strip()
    dosage_form = str((ofda.get("dosage_form") or [""])[0]).strip() or route
    manufacturer = str((ofda.get("manufacturer_name") or [""])[0]).strip()
    category = str((ofda.get("pharm_class_epc") or [""])[0]).strip()
    product_type = str((ofda.get("product_type") or [""])[0]).strip()
    effective_date = _format_effective_date(label.get("effective_time"))

    name = brand or generic or substance or "Unknown Medication"
    indications = _clean_excerpt(label.get("indications_and_usage"), 420)
    warnings = _clean_excerpt(label.get("warnings") or label.get("warnings_and_cautions"), 380)
    boxed = _clean_excerpt(label.get("boxed_warning"), 380)
    contraindications = _clean_excerpt(label.get("contraindications"), 380)
    interactions = _clean_excerpt(label.get("drug_interactions"), 380)
    allergy = _clean_excerpt(label.get("do_not_use"), 300)
    pregnancy = _clean_excerpt(
        label.get("pregnancy_or_breast_feeding") or label.get("pregnancy") or label.get("nursing_mothers"),
        320,
    )
    adverse = _clean_excerpt(label.get("adverse_reactions"), 340)
    dosage_info = _clean_excerpt(label.get("dosage_and_administration"), 340)
    storage = _clean_excerpt(label.get("storage_and_handling"), 260)

    spl_setid = str((dailymed_match or {}).get("setid") or (ofda.get("spl_set_id") or [""])[0]).strip() or None
    spl_published = str((dailymed_match or {}).get("published_date") or "").strip() or None
    source_url = (
        f"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid={spl_setid}"
        if spl_setid
        else "https://open.fda.gov/apis/drug/label/"
    )

    if "OTC" in product_type.upper():
        rx_status = "US FDA OTC (Confirm Indian Rx/Schedule H rules)"
    elif "PRESCRIPTION" in product_type.upper():
        rx_status = "US FDA Prescription Only (Confirm Indian Schedule H/H1 rules)"
    else:
        rx_status = "Not verified in India"

    return {
        "id": f"openfda-{idx}-{re.sub(r'[^a-z0-9]+', '-', name.lower())[:40]}",
        "name": name,
        "brand": brand or "Not listed in OpenFDA label",
        "generic_name": generic or "Not listed in OpenFDA label",
        "active_ingredients": active_raw or substance or generic or "Not listed in OpenFDA label",
        "salt_composition": salt_note or substance or generic or "Not listed in OpenFDA label",
        "strength": active_raw or "Not listed in OpenFDA label",
        "form": dosage_form.title() if dosage_form else "Not listed in OpenFDA label",
        "category": category or "Not listed in OpenFDA label",
        "manufacturer": manufacturer or "Not listed in OpenFDA label",
        "description": indications or "No indication summary listed in OpenFDA drug label.",
        "uses": [indications] if indications else [],
        "side_effects": [adverse] if adverse else [],
        "warnings": [warnings] if warnings else [],
        "boxed_warning": boxed,
        "contraindications": [contraindications] if contraindications else [],
        "drug_interactions": [interactions] if interactions else [],
        "allergy_warnings": [allergy] if allergy else [],
        "pregnancy_caution": pregnancy,
        "dosage_info": dosage_info or "Not listed in OpenFDA label — consult a doctor or pharmacist.",
        "storage_instructions": storage,
        "prescription_status": rx_status,
        "availability": "Not verified — Contact local pharmacy",
        "rxcui": rxcui or str((ofda.get("rxcui") or [""])[0]).strip() or None,
        "dailymed_setid": spl_setid,
        "verification_status": "verified_openfda",
        "source_name": "OpenFDA Drug Label + NLM RxNorm / DailyMed",
        "source_url": source_url,
        "last_updated_at": spl_published or effective_date,
    }


def _deduplicate_medicines(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    unique: list[dict[str, Any]] = []
    for item in items:
        key = re.sub(
            r"[^a-z0-9]+",
            "",
            f"{item.get('name', '')}|{item.get('generic_name', '')}|{item.get('form', '')}".lower(),
        )
        if not key or key in seen:
            continue
        seen.add(key)
        unique.append(item)
    return unique


async def search_medicines_comprehensive(
    db: Session,
    *,
    query: str,
    category: str | None = None,
    form: str | None = None,
    page: int = 1,
    page_size: int = 15,
) -> dict[str, Any]:
    cleaned = query.strip()
    if len(cleaned) < 2:
        raise ValueError("Search query must be at least 2 characters.")

    lower_q = cleaned.lower()
    salt_entry = INDIA_TO_STANDARD_SALT_MAP.get(lower_q)
    mapped_salt = salt_entry[0] if salt_entry else None
    salt_note = salt_entry[1] if salt_entry else None

    _, mysql_items = query_mysql_medicines(db, query=cleaned, category=category, form=form, limit=25)

    cache_key = f"med:{lower_q}"
    now = time.time()
    cached = _MEM_CACHE.get(cache_key)

    if cached and (now - cached[0]) < _CACHE_TTL_SECONDS:
        external_items = cached[1]
        sources_diag = [{"source": s.get("source"), "status": "cached", **s} for s in cached[2]]
        rxnorm_suggestions: list[str] = []
    else:
        search_terms = [cleaned]
        if mapped_salt and mapped_salt not in search_terms:
            search_terms.append(mapped_salt)

        (rxcui, rxnorm_suggestions, rx_diag), (dailymed_rows, dm_diag) = await asyncio.gather(
            _fetch_rxnorm_suggestions(mapped_salt or cleaned),
            _fetch_dailymed_spls(mapped_salt or cleaned),
        )
        for s in rxnorm_suggestions[:2]:
            if s.lower() not in [t.lower() for t in search_terms]:
                search_terms.append(s)

        fda_rows, fda_diag = await _fetch_openfda_labels(search_terms, limit=12)
        first_dm = dailymed_rows[0] if dailymed_rows else None
        external_items = [
            _map_openfda_to_monograph(
                row,
                idx=idx,
                rxcui=rxcui,
                dailymed_match=first_dm,
                salt_note=salt_note,
            )
            for idx, row in enumerate(fda_rows)
        ]
        sources_diag = [rx_diag, fda_diag, dm_diag]
        if external_items:
            _MEM_CACHE[cache_key] = (now, external_items, sources_diag)
            _save_cache()

    combined = _deduplicate_medicines([*mysql_items, *external_items])

    if category and category.strip().lower() not in ("all", ""):
        cl = category.strip().lower()
        combined = [m for m in combined if cl in str(m.get("category") or "").lower()]
    if form and form.strip().lower() not in ("all", ""):
        fl = form.strip().lower()
        combined = [m for m in combined if fl in str(m.get("form") or "").lower()]

    eff_page = max(1, page)
    eff_size = max(1, min(page_size, 30))
    start = (eff_page - 1) * eff_size
    paged = combined[start : start + eff_size]

    return {
        "query": cleaned,
        "resolved_salt_note": salt_note,
        "suggestions": rxnorm_suggestions if not (cached and (now - cached[0]) < _CACHE_TTL_SECONDS) else [],
        "sources": sources_diag,
        "pagination": {
            "page": eff_page,
            "page_size": eff_size,
            "total": len(combined),
            "has_more": (start + eff_size) < len(combined),
        },
        "coverage_disclaimer": (
            "Medicine monographs aggregate MySQL records and official U.S. NLM RxNorm / DailyMed / OpenFDA "
            "drug labels. Some Indian-exclusive brand combinations and Indian Schedule H retail rules may "
            "not appear in US regulatory databases. Always verify with a licensed doctor or pharmacist."
        ),
        "items": paged,
    }

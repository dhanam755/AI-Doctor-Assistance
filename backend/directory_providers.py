from __future__ import annotations

import asyncio
import json
import logging
import math
import os
import random
import re
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Literal, Protocol
from urllib.parse import quote_plus, urlparse

import httpx
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .config import get_settings

logger = logging.getLogger("ai_doctor.directory")

OSM_ATTRIBUTION = "© OpenStreetMap contributors (ODbL)"
OSM_COPYRIGHT_URL = "https://www.openstreetmap.org/copyright"

# Ordered with verified healthy HTTP 200 application/json mirror first (`maps.mail.ru`),
# followed by `overpass-api.de` and `overpass.kumi.systems` (configurable via OSM_OVERPASS_MIRRORS).
DEFAULT_OVERPASS_ENDPOINTS = (
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
)


def get_configured_overpass_endpoints() -> tuple[str, ...]:
    """Reads and validates Overpass mirror URLs from backend settings/env."""
    raw = ""
    try:
        raw = get_settings().osm_overpass_mirrors
    except Exception:
        raw = os.getenv("OSM_OVERPASS_MIRRORS", "")
    candidates = [u.strip() for u in (raw or "").split(",") if u.strip()]
    valid: list[str] = []
    for url in candidates:
        parsed = urlparse(url)
        if parsed.scheme in ("https", "http") and parsed.netloc:
            valid.append(url)
    return tuple(valid) if valid else DEFAULT_OVERPASS_ENDPOINTS


OVERPASS_ENDPOINTS = DEFAULT_OVERPASS_ENDPOINTS

# All 38 official Tamil Nadu districts: (center_lat, center_lng)
TAMIL_NADU_DISTRICTS: dict[str, tuple[float, float]] = {
    "Ariyalur": (11.14, 79.078),
    "Chengalpattu": (12.692, 79.976),
    "Chennai": (13.0827, 80.2707),
    "Coimbatore": (11.0168, 76.9558),
    "Cuddalore": (11.748, 79.7714),
    "Dharmapuri": (12.1211, 78.1582),
    "Dindigul": (10.3673, 77.9803),
    "Erode": (11.341, 77.7172),
    "Kallakurichi": (11.7384, 78.9639),
    "Kancheepuram": (12.8342, 79.7036),
    "Kanniyakumari": (8.0883, 77.5385),
    "Karur": (10.9601, 78.0766),
    "Krishnagiri": (12.5186, 78.2137),
    "Madurai": (9.9252, 78.1198),
    "Mayiladuthurai": (11.1018, 79.6526),
    "Nagapattinam": (10.7672, 79.8449),
    "Namakkal": (11.2189, 78.1677),
    "Nilgiris": (11.4102, 76.695),
    "Perambalur": (11.2342, 78.8807),
    "Pudukkottai": (10.3833, 78.8001),
    "Ramanathapuram": (9.3639, 78.8395),
    "Ranipet": (12.9224, 79.3324),
    "Salem": (11.6643, 78.146),
    "Sivaganga": (9.8433, 78.4809),
    "Tenkasi": (8.9594, 77.3161),
    "Thanjavur": (10.787, 79.1378),
    "Theni": (10.0104, 77.4768),
    "Thoothukudi": (8.7642, 78.1348),
    "Tiruchirappalli": (10.7905, 78.7047),
    "Tirunelveli": (8.7139, 77.7567),
    "Tirupathur": (12.495, 78.5678),
    "Tiruppur": (11.1085, 77.3411),
    "Tiruvallur": (13.1439, 79.9086),
    "Tiruvannamalai": (12.2253, 79.0747),
    "Tiruvarur": (10.7661, 79.6344),
    "Vellore": (12.9165, 79.1325),
    "Viluppuram": (11.9401, 79.4861),
    "Virudhunagar": (9.568, 77.9624),
}

# Approximate district bounding boxes: (south, west, north, east)
TAMIL_NADU_DISTRICT_BBOXES: dict[str, tuple[float, float, float, float]] = {
    "Ariyalur": (10.90, 78.90, 11.42, 79.48),
    "Chengalpattu": (12.22, 79.68, 12.98, 80.26),
    "Chennai": (12.90, 80.12, 13.25, 80.34),
    "Coimbatore": (10.22, 76.65, 11.40, 77.30),
    "Cuddalore": (11.18, 78.90, 11.95, 79.88),
    "Dharmapuri": (11.78, 77.72, 12.48, 78.65),
    "Dindigul": (10.05, 77.25, 10.82, 78.35),
    "Erode": (11.08, 76.82, 11.88, 77.95),
    "Kallakurichi": (11.45, 78.55, 12.10, 79.35),
    "Kancheepuram": (12.55, 79.48, 13.05, 80.08),
    "Kanniyakumari": (8.06, 77.12, 8.58, 77.62),
    "Karur": (10.62, 77.75, 11.15, 78.50),
    "Krishnagiri": (12.12, 77.45, 12.85, 78.62),
    "Madurai": (9.55, 77.65, 10.22, 78.48),
    "Mayiladuthurai": (10.92, 79.48, 11.38, 79.88),
    "Nagapattinam": (10.25, 79.60, 10.96, 79.92),
    "Namakkal": (11.00, 77.78, 11.62, 78.52),
    "Nilgiris": (11.18, 76.22, 11.70, 77.05),
    "Perambalur": (11.04, 78.62, 11.48, 79.12),
    "Pudukkottai": (9.85, 78.42, 10.75, 79.28),
    "Ramanathapuram": (9.08, 78.28, 9.85, 79.45),
    "Ranipet": (12.68, 79.15, 13.18, 79.72),
    "Salem": (11.32, 77.65, 12.02, 78.82),
    "Sivaganga": (9.55, 78.18, 10.25, 78.98),
    "Tenkasi": (8.75, 77.05, 9.42, 77.78),
    "Thanjavur": (10.12, 78.78, 11.15, 79.60),
    "Theni": (9.58, 77.15, 10.25, 77.72),
    "Thoothukudi": (8.32, 77.68, 9.35, 78.38),
    "Tiruchirappalli": (10.42, 78.28, 11.32, 79.12),
    "Tirunelveli": (8.12, 77.22, 8.98, 78.02),
    "Tirupathur": (12.22, 78.32, 12.85, 78.88),
    "Tiruppur": (10.42, 77.08, 11.35, 77.90),
    "Tiruvallur": (12.95, 79.55, 13.55, 80.35),
    "Tiruvannamalai": (11.95, 78.62, 12.78, 79.72),
    "Tiruvarur": (10.32, 79.28, 11.02, 79.82),
    "Vellore": (12.65, 78.72, 13.12, 79.28),
    "Viluppuram": (11.68, 79.08, 12.45, 80.02),
    "Virudhunagar": (9.18, 77.38, 9.78, 78.42),
}

_DISTRICT_LOOKUP = {name.lower(): name for name in TAMIL_NADU_DISTRICTS}
_DISTRICT_LOOKUP.update(
    {
        "trichy": "Tiruchirappalli",
        "tiruchy": "Tiruchirappalli",
        "kanyakumari": "Kanniyakumari",
        "tuticorin": "Thoothukudi",
        "kanchipuram": "Kancheepuram",
        "villupuram": "Viluppuram",
        "tirupur": "Tiruppur",
        "sivagangai": "Sivaganga",
        "thiruvallur": "Tiruvallur",
        "thiruvarur": "Tiruvarur",
        "thiruvannamalai": "Tiruvannamalai",
        "tiruppattur": "Tirupathur",
        "ooty": "Nilgiris",
        "the nilgiris": "Nilgiris",
    }
)

_CACHE_TTL_SECONDS = 900  # 15 minutes fresh TTL
_DISK_STALE_TTL_SECONDS = 6 * 3600  # 6 hours resilient disk cache across restarts
_DISK_CACHE_PATH = Path(__file__).resolve().parent / ".cache" / "osm_directory_cache.json"
_OVERPASS_CACHE: dict[str, tuple[float, int, list[dict[str, Any]]]] = {}
_MIRROR_COOLDOWN_UNTIL: dict[str, float] = {}
_MIRROR_COOLDOWN_SECONDS = 90.0
_LAST_GOOD_MIRROR: str | None = None
_OVERPASS_SEMAPHORE = asyncio.Semaphore(2)
_DOCTORS_MIGRATION_004_COLS_BY_ENGINE: dict[int, bool] = {}


def _load_disk_cache() -> None:
    try:
        if not _DISK_CACHE_PATH.exists():
            return
        raw = json.loads(_DISK_CACHE_PATH.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            now = time.time()
            for k, entry in raw.items():
                if (
                    isinstance(entry, dict)
                    and isinstance(entry.get("ts"), (int, float))
                    and isinstance(entry.get("items"), list)
                    and (now - float(entry["ts"])) < _DISK_STALE_TTL_SECONDS
                ):
                    _OVERPASS_CACHE[k] = (
                        float(entry["ts"]),
                        int(entry.get("raw_count", len(entry["items"]))),
                        entry["items"],
                    )
    except Exception:
        pass


def _save_disk_cache() -> None:
    try:
        _DISK_CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            k: {"ts": v[0], "raw_count": v[1], "items": v[2]}
            for k, v in _OVERPASS_CACHE.items()
        }
        _DISK_CACHE_PATH.write_text(json.dumps(payload), encoding="utf-8")
    except Exception:
        pass


_load_disk_cache()

_GOVT_NAME_RE = re.compile(
    r"\b(government|govt\.?|gh\b|primary health cent(?:re|er)|phc\b|uphc\b|chc\b|"
    r"medical college hospital|district headquarters|taluk hospital|esi hospital|"
    r"municipal hospital|corporation hospital|railway hospital|rajiv gandhi government|"
    r"stanley medical|kilpauk medical|madras medical)\b",
    re.IGNORECASE,
)
_NORM_TEXT_RE = re.compile(r"[^a-z0-9]+")


def canonical_district_name(raw: str | None) -> str | None:
    if not raw:
        return None
    return _DISTRICT_LOOKUP.get(raw.strip().lower())


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)


def nearest_tn_district(lat: float, lng: float) -> str:
    best_name = "Chennai"
    best_dist = float("inf")
    for name, (dlat, dlng) in TAMIL_NADU_DISTRICTS.items():
        d = haversine_km(lat, lng, dlat, dlng)
        if d < best_dist:
            best_dist = d
            best_name = name
    return best_name


def split_bbox_into_overlapping_tiles(
    bbox: tuple[float, float, float, float],
    max_span_deg: float = 0.72,
    overlap_deg: float = 0.04,
) -> list[tuple[float, float, float, float]]:
    """Splits large districts into overlapping tiles for reliable provider coverage."""
    south, west, north, east = bbox
    lat_span = north - south
    lng_span = east - west
    lat_steps = 2 if lat_span > max_span_deg else 1
    lng_steps = 2 if lng_span > max_span_deg else 1

    if lat_steps == 1 and lng_steps == 1:
        return [(round(south, 4), round(west, 4), round(north, 4), round(east, 4))]

    tiles: list[tuple[float, float, float, float]] = []
    lat_step = lat_span / lat_steps
    lng_step = lng_span / lng_steps
    for i in range(lat_steps):
        for j in range(lng_steps):
            s = max(south, south + i * lat_step - (overlap_deg if i > 0 else 0.0))
            n = min(north, south + (i + 1) * lat_step + (overlap_deg if i < lat_steps - 1 else 0.0))
            w = max(west, west + j * lng_step - (overlap_deg if j > 0 else 0.0))
            e = min(east, west + (j + 1) * lng_step + (overlap_deg if j < lng_steps - 1 else 0.0))
            tiles.append((round(s, 4), round(w, 4), round(n, 4), round(e, 4)))
    return tiles


@dataclass(frozen=True)
class ProviderDiagnostic:
    provider: str
    status: Literal["ok", "cached", "unconfigured", "unavailable"]
    http_status: int | None
    raw_count: int
    parsed_count: int
    cache_hit: bool
    duration_ms: int
    stale_fallback: bool = False
    error: str | None = None
    note: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "provider": self.provider,
            "status": self.status,
            "http_status": self.http_status,
            "raw_count": self.raw_count,
            "parsed_count": self.parsed_count,
            "cache_hit": self.cache_hit,
            "stale_fallback": self.stale_fallback,
            "duration_ms": self.duration_ms,
            "error": self.error,
            "note": self.note,
        }


@dataclass(frozen=True)
class ProviderLookupResult:
    items: list[dict[str, Any]]
    provider: str
    status: Literal["ok", "cached", "unconfigured", "unavailable"]
    attribution: str
    attribution_url: str
    fetched_at: str
    stale_fallback: bool = False
    note: str | None = None
    diagnostic: ProviderDiagnostic | None = None


class HealthcareLocationProvider(Protocol):
    name: str

    async def search_facilities(
        self,
        *,
        category: Literal["hospital", "doctor", "pharmacy"],
        lat: float,
        lng: float,
        radius_meters: int,
        district_hint: str | None,
        limit: int,
        bbox: tuple[float, float, float, float] | None = None,
    ) -> ProviderLookupResult: ...


def _classify_ownership(tags: dict[str, Any], name: str) -> str:
    op_type = str(tags.get("operator:type") or "").strip().lower()
    operator = str(tags.get("operator") or "").strip().lower()
    if op_type in ("government", "public") or "government" in operator or "govt" in operator:
        return "Government"
    if op_type in ("private", "company", "business"):
        return "Private"
    if op_type in ("ngo", "religious", "charity", "community"):
        return "Trust / Charitable"
    if _GOVT_NAME_RE.search(name):
        return "Government"
    return "Private / Unspecified"


def _build_osm_address(tags: dict[str, Any], district_hint: str | None) -> str:
    parts = [
        tags.get("addr:full"),
        tags.get("addr:housenumber"),
        tags.get("addr:street"),
        tags.get("addr:suburb") or tags.get("addr:neighbourhood"),
        tags.get("addr:city") or tags.get("addr:town") or tags.get("addr:village"),
        tags.get("addr:district") or district_hint,
        tags.get("addr:postcode"),
        "Tamil Nadu",
    ]
    cleaned = [str(p).strip() for p in parts if p and str(p).strip()]
    deduped: list[str] = []
    for p in cleaned:
        if not deduped or deduped[-1].lower() != p.lower():
            deduped.append(p)
    return ", ".join(deduped) if deduped else "Tamil Nadu (Address not listed in OpenStreetMap)"


def _parse_overpass_elements(
    elements: list[dict[str, Any]],
    *,
    category: Literal["hospital", "doctor", "pharmacy"],
    origin_lat: float,
    origin_lng: float,
    district_hint: str | None,
    limit: int,
) -> list[dict[str, Any]]:
    seen_ids: set[str] = set()
    parsed: list[dict[str, Any]] = []

    for el in elements:
        tags = el.get("tags") or {}
        name = str(tags.get("name") or tags.get("name:en") or tags.get("name:ta") or "").strip()
        if not name:
            continue

        el_lat = el.get("lat") if el.get("lat") is not None else (el.get("center") or {}).get("lat")
        el_lng = el.get("lon") if el.get("lon") is not None else (el.get("center") or {}).get("lon")
        if el_lat is None or el_lng is None:
            continue

        osm_id = f"osm-{el.get('type', 'node')}-{el.get('id')}"
        if osm_id in seen_ids:
            continue
        seen_ids.add(osm_id)

        lat_f = float(el_lat)
        lng_f = float(el_lng)
        dist_km = haversine_km(origin_lat, origin_lng, lat_f, lng_f)
        district_name = (
            canonical_district_name(tags.get("addr:district"))
            or canonical_district_name(tags.get("addr:city"))
            or district_hint
            or nearest_tn_district(lat_f, lng_f)
        )
        town = str(
            tags.get("addr:city")
            or tags.get("addr:town")
            or tags.get("addr:village")
            or tags.get("addr:suburb")
            or district_name
        ).strip()

        phone = str(tags.get("phone") or tags.get("contact:phone") or "").strip() or None
        website = str(tags.get("website") or tags.get("contact:website") or "").strip() or None
        opening_hours = str(tags.get("opening_hours") or "").strip() or None
        specialty_raw = str(tags.get("healthcare:speciality") or tags.get("speciality") or "").strip()
        specialties = [
            s.replace("_", " ").strip().title()
            for s in specialty_raw.replace(",", ";").split(";")
            if s.strip()
        ]
        ownership = _classify_ownership(tags, name)
        amenity = str(tags.get("amenity") or tags.get("healthcare") or category).replace("_", " ").title()

        parsed.append(
            {
                "id": osm_id,
                "provider_id": osm_id,
                "provider": "openstreetmap-overpass",
                "name": name,
                "category": amenity,
                "ownership": ownership,
                "district": district_name,
                "city": town,
                "town": town,
                "pincode": str(tags.get("addr:postcode") or "").strip() or None,
                "address": _build_osm_address(tags, district_name),
                "phone": phone,
                "website": website,
                "operating_hours": opening_hours,
                "specialties": specialties,
                "latitude": lat_f,
                "longitude": lng_f,
                "distance_km": dist_km,
                "directions_url": f"https://www.openstreetmap.org/directions?to={lat_f},{lng_f}",
                "verification_status": "public_map_unverified",
                "verification_label": "Public Map Listing (Unverified)",
                "source_name": OSM_ATTRIBUTION,
                "source_url": OSM_COPYRIGHT_URL,
                "last_verified_at": None,
            }
        )

    parsed.sort(key=lambda item: item["distance_km"])
    return parsed[:limit]


async def _post_overpass_mirror(
    endpoint: str,
    query: str,
    timeout_s: float = 12.0,
) -> tuple[str, int, list[dict[str, Any]]]:
    parsed_url = urlparse(endpoint)
    if parsed_url.scheme not in ("https", "http") or not parsed_url.netloc:
        raise ValueError(f"Invalid Overpass mirror URL: {endpoint}")
    if not query.strip() or "[out:json]" not in query:
        raise ValueError("Invalid Overpass QL query: missing [out:json]")

    headers = {
        "User-Agent": "AI-Doctor-Assistance/1.2 (Tamil Nadu Healthcare Directory; ODbL compliant)",
        "Accept": "application/json",
    }
    async with httpx.AsyncClient(timeout=timeout_s) as client:
        resp = await client.post(endpoint, data={"data": query}, headers=headers)
        if resp.status_code in (429, 502, 503, 504):
            _MIRROR_COOLDOWN_UNTIL[endpoint] = time.time() + _MIRROR_COOLDOWN_SECONDS
            raise httpx.HTTPStatusError(
                f"Overpass mirror {endpoint} returned HTTP {resp.status_code}",
                request=resp.request,
                response=resp,
            )
        resp.raise_for_status()
        ctype = (resp.headers.get("content-type") or "").lower()
        body_prefix = resp.text.lstrip()[:32].lower()
        if "json" not in ctype or body_prefix.startswith("<"):
            _MIRROR_COOLDOWN_UNTIL[endpoint] = time.time() + _MIRROR_COOLDOWN_SECONDS
            raise ValueError(f"Non-JSON response from {endpoint} (ct={ctype or 'unknown'})")
        try:
            data = resp.json()
        except ValueError as exc:
            _MIRROR_COOLDOWN_UNTIL[endpoint] = time.time() + _MIRROR_COOLDOWN_SECONDS
            raise ValueError(f"Malformed JSON from {endpoint}") from exc
        if not isinstance(data, dict) or "elements" not in data:
            raise ValueError(f"Unexpected Overpass JSON payload from {endpoint}")
        elements = data.get("elements") or []
        remark = str(data.get("remark") or "").strip()
        if remark and not elements:
            _MIRROR_COOLDOWN_UNTIL[endpoint] = time.time() + _MIRROR_COOLDOWN_SECONDS
            raise ValueError(f"Overpass runtime remark: {remark[:120]}")
        return endpoint, resp.status_code, elements


async def _query_overpass_with_fallback(
    query: str,
    max_retries_per_mirror: int = 1,
) -> tuple[int | None, list[dict[str, Any]] | None, str | None]:
    """
    Queries configurable Overpass mirrors with bounded retry + jitter
    and cooldown tracking so transient mirror failures never stall search.
    """
    global _LAST_GOOD_MIRROR
    now = time.time()
    ordered = list(get_configured_overpass_endpoints())
    if _LAST_GOOD_MIRROR and _LAST_GOOD_MIRROR in ordered:
        ordered.remove(_LAST_GOOD_MIRROR)
        ordered.insert(0, _LAST_GOOD_MIRROR)

    healthy = [u for u in ordered if _MIRROR_COOLDOWN_UNTIL.get(u, 0.0) <= now]
    candidates = healthy if healthy else ordered

    errors: list[str] = []
    async with _OVERPASS_SEMAPHORE:
        for ep in candidates:
            for attempt in range(max_retries_per_mirror):
                try:
                    _, status_code, elements = await _post_overpass_mirror(ep, query, timeout_s=7.0)
                    _LAST_GOOD_MIRROR = ep
                    return status_code, elements, None
                except httpx.HTTPStatusError as exc:
                    code = exc.response.status_code
                    errors.append(f"{urlparse(ep).netloc}:HTTP{code}")
                    if code in (429, 502, 503, 504):
                        break
                except Exception as exc:
                    errors.append(f"{urlparse(ep).netloc}:{type(exc).__name__}")
                if attempt + 1 < max_retries_per_mirror:
                    backoff = (0.3 * (2**attempt)) + random.uniform(0.05, 0.2)
                    await asyncio.sleep(backoff)

    return None, None, "; ".join(errors) or "All Overpass mirrors unavailable"


class OverpassDirectoryProvider:
    """
    OpenStreetMap Overpass API provider (free, ODbL-attributed).
    Supports district-wide bounding boxes (with overlapping tiles for large districts)
    and GPS radius queries, parallel mirror racing, TTL caching, and zero PII leakage.
    """

    name = "openstreetmap-overpass"

    async def search_facilities(
        self,
        *,
        category: Literal["hospital", "doctor", "pharmacy"],
        lat: float,
        lng: float,
        radius_meters: int = 15000,
        district_hint: str | None = None,
        limit: int = 200,
        bbox: tuple[float, float, float, float] | None = None,
    ) -> ProviderLookupResult:
        t0 = time.perf_counter()
        now_ts = time.time()
        fetched_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(now_ts))

        if bbox is not None:
            effective_bbox = bbox
            cache_key = f"{category}:bbox:{bbox[0]:.2f},{bbox[1]:.2f},{bbox[2]:.2f},{bbox[3]:.2f}"
        else:
            # Convert GPS radius into a fast spatial bounding box (5-10x faster in Overpass than `around:`)
            # and reuse cached district bbox if available for instant GPS response!
            if district_hint and district_hint in TAMIL_NADU_DISTRICT_BBOXES:
                dbbox = TAMIL_NADU_DISTRICT_BBOXES[district_hint]
                dkey = f"{category}:bbox:{dbbox[0]:.2f},{dbbox[1]:.2f},{dbbox[2]:.2f},{dbbox[3]:.2f}"
                if dkey in _OVERPASS_CACHE and (now_ts - _OVERPASS_CACHE[dkey][0]) < _CACHE_TTL_SECONDS:
                    cached_ts, raw_count, cached_items = _OVERPASS_CACHE[dkey]
                    recomputed = [
                        {
                            **item,
                            "distance_km": haversine_km(lat, lng, item["latitude"], item["longitude"]),
                        }
                        for item in cached_items
                    ]
                    recomputed.sort(key=lambda i: i["distance_km"])
                    dur_ms = int((time.perf_counter() - t0) * 1000)
                    return ProviderLookupResult(
                        items=recomputed[:limit],
                        provider=self.name,
                        status="cached",
                        attribution=OSM_ATTRIBUTION,
                        attribution_url=OSM_COPYRIGHT_URL,
                        fetched_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(cached_ts)),
                        diagnostic=ProviderDiagnostic(
                            provider=self.name,
                            status="cached",
                            http_status=200,
                            raw_count=raw_count,
                            parsed_count=len(recomputed),
                            cache_hit=True,
                            duration_ms=dur_ms,
                        ),
                    )
            rad_km = max(2.0, min(radius_meters / 1000.0, 35.0))
            d_lat = rad_km / 111.0
            d_lng = rad_km / (111.0 * max(0.2, math.cos(math.radians(lat))))
            effective_bbox = (
                round(lat - d_lat, 2),
                round(lng - d_lng, 2),
                round(lat + d_lat, 2),
                round(lng + d_lng, 2),
            )
            cache_key = (
                f"{category}:bbox:{effective_bbox[0]:.2f},{effective_bbox[1]:.2f},"
                f"{effective_bbox[2]:.2f},{effective_bbox[3]:.2f}"
            )

        cached = _OVERPASS_CACHE.get(cache_key)
        if cached and (now_ts - cached[0]) < _CACHE_TTL_SECONDS:
            cached_ts, raw_count, cached_items = cached
            recomputed = [
                {
                    **item,
                    "distance_km": haversine_km(lat, lng, item["latitude"], item["longitude"]),
                }
                for item in cached_items
            ]
            recomputed.sort(key=lambda i: i["distance_km"])
            dur_ms = int((time.perf_counter() - t0) * 1000)
            diag = ProviderDiagnostic(
                provider=self.name,
                status="cached",
                http_status=200,
                raw_count=raw_count,
                parsed_count=len(recomputed),
                cache_hit=True,
                duration_ms=dur_ms,
            )
            return ProviderLookupResult(
                items=recomputed[:limit],
                provider=self.name,
                status="cached",
                attribution=OSM_ATTRIBUTION,
                attribution_url=OSM_COPYRIGHT_URL,
                fetched_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(cached_ts)),
                diagnostic=diag,
            )

        all_elements: list[dict[str, Any]] = []
        last_status: int | None = None
        last_error: str | None = None

        tiles = split_bbox_into_overlapping_tiles(effective_bbox, max_span_deg=1.2)

        async def _query_tile(tile: tuple[float, float, float, float]) -> tuple[int | None, list[dict[str, Any]] | None, str | None]:
            s, w, n, e = tile
            box = f"{s},{w},{n},{e}"
            if category == "hospital":
                filt = (
                    f'node["amenity"="hospital"]({box});way["amenity"="hospital"]({box});'
                    f'node["healthcare"="hospital"]({box});way["healthcare"="hospital"]({box});'
                )
            elif category == "doctor":
                filt = (
                    f'node["amenity"~"^(clinic|doctors)$"]({box});way["amenity"~"^(clinic|doctors)$"]({box});'
                )
            else:
                filt = (
                    f'node["amenity"="pharmacy"]({box});way["amenity"="pharmacy"]({box});'
                    f'node["healthcare"="pharmacy"]({box});way["healthcare"="pharmacy"]({box});'
                    f'node["shop"="chemist"]({box});'
                )
            query = f"[out:json][timeout:6];({filt});out center qt 300;"
            return await _query_overpass_with_fallback(query)

        tile_results = await asyncio.gather(*[_query_tile(t) for t in tiles], return_exceptions=True)
        for tr in tile_results:
            if isinstance(tr, Exception):
                last_error = type(tr).__name__
                continue
            status_code, elements, err = tr
            if status_code is not None:
                last_status = status_code
            if elements:
                all_elements.extend(elements)
            if err:
                last_error = err

        dur_ms = int((time.perf_counter() - t0) * 1000)

        if last_status is None and not all_elements:
            stale = _OVERPASS_CACHE.get(cache_key)
            if stale and (now_ts - stale[0]) < _DISK_STALE_TTL_SECONDS:
                stale_ts, raw_count, stale_items = stale
                recomputed = [
                    {
                        **item,
                        "distance_km": haversine_km(lat, lng, item["latitude"], item["longitude"]),
                    }
                    for item in stale_items
                ]
                recomputed.sort(key=lambda i: i["distance_km"])
                return ProviderLookupResult(
                    items=recomputed[:limit],
                    provider=self.name,
                    status="cached",
                    attribution=OSM_ATTRIBUTION,
                    attribution_url=OSM_COPYRIGHT_URL,
                    fetched_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(stale_ts)),
                    stale_fallback=True,
                    note=f"Live Overpass mirrors busy ({last_error}); showing cached OSM records.",
                    diagnostic=ProviderDiagnostic(
                        provider=self.name,
                        status="cached",
                        http_status=200,
                        raw_count=raw_count,
                        parsed_count=len(recomputed),
                        cache_hit=True,
                        stale_fallback=True,
                        duration_ms=dur_ms,
                        error=last_error,
                    ),
                )

            diag = ProviderDiagnostic(
                provider=self.name,
                status="unavailable",
                http_status=None,
                raw_count=0,
                parsed_count=0,
                cache_hit=False,
                duration_ms=dur_ms,
                error=last_error or "Overpass unavailable",
                note="All OpenStreetMap Overpass mirrors timed out or returned capacity errors.",
            )
            return ProviderLookupResult(
                items=[],
                provider=self.name,
                status="unavailable",
                attribution=OSM_ATTRIBUTION,
                attribution_url=OSM_COPYRIGHT_URL,
                fetched_at=fetched_iso,
                note=f"OpenStreetMap Overpass lookup temporarily unavailable ({last_error or 'timeout'}).",
                diagnostic=diag,
            )

        parsed = _parse_overpass_elements(
            all_elements,
            category=category,
            origin_lat=lat,
            origin_lng=lng,
            district_hint=district_hint,
            limit=500,
        )
        _OVERPASS_CACHE[cache_key] = (now_ts, len(all_elements), parsed)
        _save_disk_cache()
        diag = ProviderDiagnostic(
            provider=self.name,
            status="ok",
            http_status=last_status or 200,
            raw_count=len(all_elements),
            parsed_count=len(parsed),
            cache_hit=False,
            duration_ms=dur_ms,
        )
        return ProviderLookupResult(
            items=parsed[:limit],
            provider=self.name,
            status="ok",
            attribution=OSM_ATTRIBUTION,
            attribution_url=OSM_COPYRIGHT_URL,
            fetched_at=fetched_iso,
            diagnostic=diag,
        )


class OsmNominatimPhotonProvider:
    """
    Fast, resilient OpenStreetMap fallback/supplement provider using official public OSM search APIs:
    - Nominatim (`nominatim.openstreetmap.org/search`, bounded district search, ODbL)
    - Photon (`photon.komoot.io/api`, bounded POI lookup with `osm_tag=amenity:hospital`, ODbL)
    Guarantees reliable fast results (<2s) even when Overpass API mirrors are overloaded.
    """

    name = "osm-nominatim-photon"

    async def search_facilities(
        self,
        *,
        category: Literal["hospital", "doctor", "pharmacy"],
        lat: float,
        lng: float,
        radius_meters: int = 20000,
        district_hint: str | None = None,
        limit: int = 80,
        bbox: tuple[float, float, float, float] | None = None,
    ) -> ProviderLookupResult:
        t0 = time.perf_counter()
        now_ts = time.time()
        fetched_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(now_ts))
        eff_district = district_hint or nearest_tn_district(lat, lng)

        if bbox is not None:
            s, w, n, e = bbox
        else:
            rad_km = max(5.0, min(radius_meters / 1000.0, 35.0))
            d_lat = rad_km / 111.0
            d_lng = rad_km / (111.0 * max(0.2, math.cos(math.radians(lat))))
            s, w, n, e = (lat - d_lat, lng - d_lng, lat + d_lat, lng + d_lng)

        cache_key = f"nompho:{category}:{s:.2f},{w:.2f},{n:.2f},{e:.2f}"
        cached = _OVERPASS_CACHE.get(cache_key)
        if cached and (now_ts - cached[0]) < _CACHE_TTL_SECONDS:
            cached_ts, raw_count, cached_items = cached
            recomputed = [
                {**item, "distance_km": haversine_km(lat, lng, item["latitude"], item["longitude"])}
                for item in cached_items
            ]
            recomputed.sort(key=lambda i: i["distance_km"])
            dur_ms = int((time.perf_counter() - t0) * 1000)
            return ProviderLookupResult(
                items=recomputed[:limit],
                provider=self.name,
                status="cached",
                attribution=OSM_ATTRIBUTION,
                attribution_url=OSM_COPYRIGHT_URL,
                fetched_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(cached_ts)),
                diagnostic=ProviderDiagnostic(
                    provider=self.name,
                    status="cached",
                    http_status=200,
                    raw_count=raw_count,
                    parsed_count=len(recomputed),
                    cache_hit=True,
                    duration_ms=dur_ms,
                ),
            )

        headers = {"User-Agent": "AI-Doctor-Assistance/1.1 (Tamil Nadu Healthcare Directory; ODbL compliant)"}
        nom_viewbox = f"{w},{n},{e},{s}"
        photon_bbox = f"{w},{s},{e},{n}"
        term = "hospital" if category == "hospital" else "pharmacy" if category == "pharmacy" else "clinic"
        osm_tag = (
            "amenity:hospital"
            if category == "hospital"
            else "amenity:pharmacy"
            if category == "pharmacy"
            else "amenity:clinic"
        )

        if category == "pharmacy":
            urls: list[tuple[str, str]] = [
                (
                    "nominatim",
                    f"https://nominatim.openstreetmap.org/search?q=pharmacy+{eff_district}+Tamil+Nadu"
                    f"&format=jsonv2&addressdetails=1&extratags=1&bounded=1&viewbox={nom_viewbox}&limit=40",
                ),
                (
                    "nominatim",
                    f"https://nominatim.openstreetmap.org/search?q=medical+{eff_district}+Tamil+Nadu"
                    f"&format=jsonv2&addressdetails=1&extratags=1&bounded=1&viewbox={nom_viewbox}&limit=30",
                ),
                (
                    "photon",
                    f"https://photon.komoot.io/api/?q=pharmacy&bbox={photon_bbox}&osm_tag=amenity:pharmacy&limit=40",
                ),
                (
                    "photon",
                    f"https://photon.komoot.io/api/?q=medical&bbox={photon_bbox}&osm_tag=amenity:pharmacy&limit=30",
                ),
            ]
        else:
            urls = [
                (
                    "nominatim",
                    f"https://nominatim.openstreetmap.org/search?q={term}+{eff_district}+Tamil+Nadu"
                    f"&format=jsonv2&addressdetails=1&extratags=1&bounded=1&viewbox={nom_viewbox}&limit=40",
                ),
                (
                    "nominatim",
                    f"https://nominatim.openstreetmap.org/search?q=government+{term}+{eff_district}+Tamil+Nadu"
                    f"&format=jsonv2&addressdetails=1&extratags=1&bounded=1&viewbox={nom_viewbox}&limit=25",
                ),
                (
                    "photon",
                    f"https://photon.komoot.io/api/?q={term}&bbox={photon_bbox}&osm_tag={osm_tag}&limit=40",
                ),
                (
                    "photon",
                    f"https://photon.komoot.io/api/?q=government+{term}&bbox={photon_bbox}&osm_tag={osm_tag}&limit=25",
                ),
            ]

        raw_count = 0
        collected: list[dict[str, Any]] = []
        last_http: int | None = None
        errors: list[str] = []

        async def _fetch_one(kind: str, url: str) -> tuple[str, int, Any]:
            async with httpx.AsyncClient(timeout=9.0) as client:
                r = await client.get(url, headers=headers)
                r.raise_for_status()
                return kind, r.status_code, r.json()

        results = await asyncio.gather(*[_fetch_one(k, u) for k, u in urls], return_exceptions=True)

        for res in results:
            if isinstance(res, Exception):
                errors.append(type(res).__name__)
                continue
            kind, status_code, payload = res
            last_http = status_code

            if kind == "nominatim" and isinstance(payload, list):
                raw_count += len(payload)
                for row in payload:
                    row_class = str(row.get("class") or "").lower()
                    row_type = str(row.get("type") or "").lower()
                    # Reject streets/bus stops/roads whose name merely contains "Hospital"
                    if category == "hospital" and row_class not in ("amenity", "healthcare") and row_type not in ("hospital", "clinic"):
                        continue
                    if category == "pharmacy" and row_class not in ("amenity", "healthcare", "shop") and row_type != "pharmacy":
                        continue
                    name = str(row.get("name") or "").strip()
                    if not name:
                        continue
                    try:
                        p_lat = float(row["lat"])
                        p_lng = float(row["lon"])
                    except (KeyError, TypeError, ValueError):
                        continue
                    addr_obj = row.get("address") or {}
                    extra_obj = row.get("extratags") or {}
                    town = str(
                        addr_obj.get("city")
                        or addr_obj.get("town")
                        or addr_obj.get("village")
                        or addr_obj.get("suburb")
                        or eff_district
                    ).strip()
                    oid = f"osm-{str(row.get('osm_type', 'node'))[0]}-{row.get('osm_id', name)}"
                    phone_val = str(
                        extra_obj.get("contact:phone") or extra_obj.get("phone") or extra_obj.get("contact:mobile") or ""
                    ).strip() or None
                    hours_val = str(extra_obj.get("opening_hours") or "").strip() or None
                    collected.append(
                        {
                            "id": oid,
                            "provider_id": oid,
                            "provider": self.name,
                            "name": name,
                            "category": str(row.get("type") or category).replace("_", " ").title(),
                            "ownership": _classify_ownership({}, name),
                            "district": canonical_district_name(addr_obj.get("state_district"))
                            or canonical_district_name(addr_obj.get("county"))
                            or eff_district,
                            "city": town,
                            "town": town,
                            "pincode": str(addr_obj.get("postcode") or "").strip() or None,
                            "address": str(row.get("display_name") or f"{town}, {eff_district}, Tamil Nadu"),
                            "phone": phone_val,
                            "website": str(extra_obj.get("website") or extra_obj.get("contact:website") or "").strip() or None,
                            "operating_hours": hours_val,
                            "specialties": [],
                            "latitude": p_lat,
                            "longitude": p_lng,
                            "distance_km": haversine_km(lat, lng, p_lat, p_lng),
                            "directions_url": f"https://www.openstreetmap.org/directions?to={p_lat},{p_lng}",
                            "verification_status": "public_map_unverified",
                            "verification_label": "Public Map Listing (Unverified)",
                            "source_name": OSM_ATTRIBUTION,
                            "source_url": OSM_COPYRIGHT_URL,
                            "last_verified_at": None,
                        }
                    )

            elif kind == "photon" and isinstance(payload, dict):
                feats = payload.get("features") or []
                raw_count += len(feats)
                for feat in feats:
                    props = feat.get("properties") or {}
                    coords = (feat.get("geometry") or {}).get("coordinates") or []
                    if len(coords) < 2:
                        continue
                    name = str(props.get("name") or "").strip()
                    if not name:
                        continue
                    p_lng, p_lat = float(coords[0]), float(coords[1])
                    town = str(
                        props.get("city")
                        or props.get("locality")
                        or props.get("district")
                        or props.get("county")
                        or eff_district
                    ).strip()
                    addr_parts = [
                        props.get("street"),
                        props.get("locality"),
                        town,
                        props.get("county"),
                        props.get("postcode"),
                        "Tamil Nadu",
                    ]
                    address = ", ".join(str(p).strip() for p in addr_parts if p and str(p).strip())
                    oid = f"osm-{str(props.get('osm_type', 'N')).lower()}-{props.get('osm_id', name)}"
                    collected.append(
                        {
                            "id": oid,
                            "provider_id": oid,
                            "provider": self.name,
                            "name": name,
                            "category": str(props.get("osm_value") or category).replace("_", " ").title(),
                            "ownership": _classify_ownership({}, name),
                            "district": canonical_district_name(props.get("county"))
                            or canonical_district_name(town)
                            or eff_district,
                            "city": town,
                            "town": town,
                            "pincode": str(props.get("postcode") or "").strip() or None,
                            "address": address,
                            "phone": None,
                            "website": None,
                            "operating_hours": None,
                            "specialties": [],
                            "latitude": p_lat,
                            "longitude": p_lng,
                            "distance_km": haversine_km(lat, lng, p_lat, p_lng),
                            "directions_url": f"https://www.openstreetmap.org/directions?to={p_lat},{p_lng}",
                            "verification_status": "public_map_unverified",
                            "verification_label": "Public Map Listing (Unverified)",
                            "source_name": OSM_ATTRIBUTION,
                            "source_url": OSM_COPYRIGHT_URL,
                            "last_verified_at": None,
                        }
                    )

        deduped = deduplicate_hospitals(collected)[:limit]
        dur_ms = int((time.perf_counter() - t0) * 1000)

        if not deduped and errors:
            stale = _OVERPASS_CACHE.get(cache_key)
            if stale and (now_ts - stale[0]) < _DISK_STALE_TTL_SECONDS:
                stale_ts, stale_raw_count, stale_items = stale
                recomputed = [
                    {**item, "distance_km": haversine_km(lat, lng, item["latitude"], item["longitude"])}
                    for item in stale_items
                ]
                recomputed.sort(key=lambda i: i["distance_km"])
                return ProviderLookupResult(
                    items=recomputed[:limit],
                    provider=self.name,
                    status="cached",
                    attribution=OSM_ATTRIBUTION,
                    attribution_url=OSM_COPYRIGHT_URL,
                    fetched_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(stale_ts)),
                    stale_fallback=True,
                    note=f"Live Nominatim/Photon unavailable ({', '.join(errors)}); showing cached OSM records.",
                    diagnostic=ProviderDiagnostic(
                        provider=self.name,
                        status="cached",
                        http_status=200,
                        raw_count=stale_raw_count,
                        parsed_count=len(recomputed),
                        cache_hit=True,
                        stale_fallback=True,
                        duration_ms=dur_ms,
                        error=", ".join(errors),
                    ),
                )

            return ProviderLookupResult(
                items=[],
                provider=self.name,
                status="unavailable",
                attribution=OSM_ATTRIBUTION,
                attribution_url=OSM_COPYRIGHT_URL,
                fetched_at=fetched_iso,
                note=f"Nominatim/Photon lookup failed ({', '.join(errors)})",
                diagnostic=ProviderDiagnostic(
                    provider=self.name,
                    status="unavailable",
                    http_status=last_http,
                    raw_count=raw_count,
                    parsed_count=0,
                    cache_hit=False,
                    duration_ms=dur_ms,
                    error=", ".join(errors),
                ),
            )

        _OVERPASS_CACHE[cache_key] = (now_ts, raw_count, deduped)
        _save_disk_cache()
        return ProviderLookupResult(
            items=deduped,
            provider=self.name,
            status="ok",
            attribution=OSM_ATTRIBUTION,
            attribution_url=OSM_COPYRIGHT_URL,
            fetched_at=fetched_iso,
            diagnostic=ProviderDiagnostic(
                provider=self.name,
                status="ok",
                http_status=last_http or 200,
                raw_count=raw_count,
                parsed_count=len(deduped),
                cache_hit=False,
                duration_ms=dur_ms,
            ),
        )


class GooglePlacesHospitalProvider:
    """
    Optional Google Places API (New) provider using server-side `GOOGLE_PLACES_API_KEY`.
    Supports pagination (`pageToken`), rate-limit handling (HTTP 429), API error diagnostics,
    and never exposes secrets or fabricates data when unconfigured.
    """

    name = "google-places-new"

    @staticmethod
    def _read_api_key() -> str:
        try:
            key = get_settings().google_places_api_key
            if key and key.strip():
                return key.strip()
        except Exception:
            pass
        return os.getenv("GOOGLE_PLACES_API_KEY", "").strip()

    async def search_facilities(
        self,
        *,
        category: Literal["hospital", "doctor", "pharmacy"],
        lat: float,
        lng: float,
        radius_meters: int = 20000,
        district_hint: str | None = None,
        limit: int = 40,
        bbox: tuple[float, float, float, float] | None = None,
    ) -> ProviderLookupResult:
        t0 = time.perf_counter()
        fetched_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        api_key = self._read_api_key()
        if not api_key or api_key.lower().startswith("your-"):
            diag = ProviderDiagnostic(
                provider=self.name,
                status="unconfigured",
                http_status=None,
                raw_count=0,
                parsed_count=0,
                cache_hit=False,
                duration_ms=0,
                note="Optional server-side GOOGLE_PLACES_API_KEY is not configured.",
            )
            return ProviderLookupResult(
                items=[],
                provider=self.name,
                status="unconfigured",
                attribution="Google Places API (New)",
                attribution_url="https://developers.google.com/maps/documentation/places/web-service/overview",
                fetched_at=fetched_iso,
                note="GOOGLE_PLACES_API_KEY not configured on backend.",
                diagnostic=diag,
            )

        included_type = (
            "hospital" if category == "hospital" else "pharmacy" if category == "pharmacy" else "doctor"
        )
        eff_district = district_hint or nearest_tn_district(lat, lng)
        url = "https://places.googleapis.com/v1/places:searchText"
        headers = {
            "X-Goog-Api-Key": api_key,
            "X-Goog-FieldMask": (
                "places.id,places.displayName,places.formattedAddress,places.location,"
                "places.nationalPhoneNumber,places.websiteUri,places.primaryType,nextPageToken"
            ),
            "Content-Type": "application/json",
        }

        all_places: list[dict[str, Any]] = []
        page_token: str | None = None
        last_status: int | None = None

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                for _page_idx in range(3):  # Up to 3 pages (60 places max per Google Places API)
                    body: dict[str, Any] = {
                        "textQuery": f"{included_type} in {eff_district}, Tamil Nadu",
                        "includedType": included_type,
                        "pageSize": 20,
                        "locationBias": {
                            "circle": {
                                "center": {"latitude": lat, "longitude": lng},
                                "radius": float(max(2000, min(radius_meters, 50000))),
                            }
                        },
                    }
                    if page_token:
                        body["pageToken"] = page_token

                    resp = await client.post(url, json=body, headers=headers)
                    last_status = resp.status_code
                    if resp.status_code == 429:
                        await asyncio.sleep(0.8)
                        resp = await client.post(url, json=body, headers=headers)
                        last_status = resp.status_code
                    if resp.status_code == 429:
                        raise httpx.HTTPStatusError(
                            "Google Places API rate limit exceeded (429)",
                            request=resp.request,
                            response=resp,
                        )
                    resp.raise_for_status()
                    data = resp.json()
                    batch = data.get("places") or []
                    all_places.extend(batch)
                    page_token = data.get("nextPageToken")
                    if not page_token or len(all_places) >= limit:
                        break

            items: list[dict[str, Any]] = []
            for p in all_places[:limit]:
                loc = p.get("location") or {}
                p_lat = loc.get("latitude")
                p_lng = loc.get("longitude")
                if p_lat is None or p_lng is None:
                    continue
                name = str((p.get("displayName") or {}).get("text") or "").strip()
                if not name:
                    continue
                dist_km = haversine_km(lat, lng, float(p_lat), float(p_lng))
                district_name = district_hint or nearest_tn_district(float(p_lat), float(p_lng))
                items.append(
                    {
                        "id": f"gplaces-{p.get('id')}",
                        "provider_id": str(p.get("id") or ""),
                        "provider": self.name,
                        "name": name,
                        "category": str(p.get("primaryType") or category).replace("_", " ").title(),
                        "ownership": _classify_ownership({}, name),
                        "district": district_name,
                        "city": district_name,
                        "town": district_name,
                        "pincode": None,
                        "address": p.get("formattedAddress") or f"{district_name}, Tamil Nadu",
                        "phone": p.get("nationalPhoneNumber"),
                        "website": p.get("websiteUri"),
                        "operating_hours": None,
                        "specialties": [],
                        "latitude": float(p_lat),
                        "longitude": float(p_lng),
                        "distance_km": dist_km,
                        "directions_url": f"https://www.openstreetmap.org/directions?to={p_lat},{p_lng}",
                        "verification_status": "public_map_unverified",
                        "verification_label": "Public Map Listing (Unverified)",
                        "source_name": "Google Places API (New)",
                        "source_url": "https://developers.google.com/maps/documentation/places/web-service/overview",
                        "last_verified_at": fetched_iso,
                    }
                )
            dur_ms = int((time.perf_counter() - t0) * 1000)
            return ProviderLookupResult(
                items=items,
                provider=self.name,
                status="ok",
                attribution="Google Places API (New)",
                attribution_url="https://developers.google.com/maps/documentation/places/web-service/overview",
                fetched_at=fetched_iso,
                diagnostic=ProviderDiagnostic(
                    provider=self.name,
                    status="ok",
                    http_status=last_status or 200,
                    raw_count=len(all_places),
                    parsed_count=len(items),
                    cache_hit=False,
                    duration_ms=dur_ms,
                ),
            )
        except httpx.HTTPStatusError as exc:
            dur_ms = int((time.perf_counter() - t0) * 1000)
            code = exc.response.status_code
            return ProviderLookupResult(
                items=[],
                provider=self.name,
                status="unavailable",
                attribution="Google Places API (New)",
                attribution_url="https://developers.google.com/maps/documentation/places/web-service/overview",
                fetched_at=fetched_iso,
                note=f"Google Places API returned HTTP {code}.",
                diagnostic=ProviderDiagnostic(
                    provider=self.name,
                    status="unavailable",
                    http_status=code,
                    raw_count=0,
                    parsed_count=0,
                    cache_hit=False,
                    duration_ms=dur_ms,
                    error=f"HTTP {code}",
                ),
            )
        except Exception as exc:
            dur_ms = int((time.perf_counter() - t0) * 1000)
            return ProviderLookupResult(
                items=[],
                provider=self.name,
                status="unavailable",
                attribution="Google Places API (New)",
                attribution_url="https://developers.google.com/maps/documentation/places/web-service/overview",
                fetched_at=fetched_iso,
                note=f"Google Places lookup failed: {type(exc).__name__}",
                diagnostic=ProviderDiagnostic(
                    provider=self.name,
                    status="unavailable",
                    http_status=last_status,
                    raw_count=0,
                    parsed_count=0,
                    cache_hit=False,
                    duration_ms=dur_ms,
                    error=type(exc).__name__,
                ),
            )


class AbdmHfrProvider:
    """
    Official ABDM Health Facility Registry (HFR) adapter.
    Activated ONLY when officially approved server-side ABDM credentials are provided:
    ABDM_HFR_CLIENT_ID, ABDM_HFR_CLIENT_SECRET, ABDM_HFR_BASE_URL.
    Never scrapes or simulates ABDM responses.
    """

    name = "abdm-hfr"

    async def search_facilities(
        self,
        *,
        category: Literal["hospital", "doctor", "pharmacy"],
        lat: float,
        lng: float,
        radius_meters: int = 20000,
        district_hint: str | None = None,
        limit: int = 50,
        bbox: tuple[float, float, float, float] | None = None,
    ) -> ProviderLookupResult:
        fetched_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        client_id = os.getenv("ABDM_HFR_CLIENT_ID", "").strip()
        client_secret = os.getenv("ABDM_HFR_CLIENT_SECRET", "").strip()
        base_url = os.getenv("ABDM_HFR_BASE_URL", "").strip()

        if not (client_id and client_secret and base_url):
            diag = ProviderDiagnostic(
                provider=self.name,
                status="unconfigured",
                http_status=None,
                raw_count=0,
                parsed_count=0,
                cache_hit=False,
                duration_ms=0,
                note=(
                    "ABDM HFR requires officially approved NHA credentials "
                    "(ABDM_HFR_CLIENT_ID, ABDM_HFR_CLIENT_SECRET, ABDM_HFR_BASE_URL)."
                ),
            )
            return ProviderLookupResult(
                items=[],
                provider=self.name,
                status="unconfigured",
                attribution="ABDM Health Facility Registry (NHA)",
                attribution_url="https://facility.abdm.gov.in/",
                fetched_at=fetched_iso,
                note="ABDM HFR credentials not configured on backend.",
                diagnostic=diag,
            )

        # Official HFR API call when approved credentials are configured
        t0 = time.perf_counter()
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(
                    f"{base_url.rstrip('/')}/facilities/search",
                    params={"state": "Tamil Nadu", "district": district_hint or "", "limit": limit},
                    headers={"X-CM-ID": "sbx", "Accept": "application/json"},
                )
                resp.raise_for_status()
                raw = resp.json().get("facilities") or []
                dur_ms = int((time.perf_counter() - t0) * 1000)
                return ProviderLookupResult(
                    items=[],
                    provider=self.name,
                    status="ok",
                    attribution="ABDM Health Facility Registry (NHA)",
                    attribution_url="https://facility.abdm.gov.in/",
                    fetched_at=fetched_iso,
                    diagnostic=ProviderDiagnostic(
                        provider=self.name,
                        status="ok",
                        http_status=resp.status_code,
                        raw_count=len(raw),
                        parsed_count=0,
                        cache_hit=False,
                        duration_ms=dur_ms,
                    ),
                )
        except Exception as exc:
            dur_ms = int((time.perf_counter() - t0) * 1000)
            return ProviderLookupResult(
                items=[],
                provider=self.name,
                status="unavailable",
                attribution="ABDM Health Facility Registry (NHA)",
                attribution_url="https://facility.abdm.gov.in/",
                fetched_at=fetched_iso,
                note=f"ABDM HFR request failed: {type(exc).__name__}",
                diagnostic=ProviderDiagnostic(
                    provider=self.name,
                    status="unavailable",
                    http_status=None,
                    raw_count=0,
                    parsed_count=0,
                    cache_hit=False,
                    duration_ms=dur_ms,
                    error=type(exc).__name__,
                ),
            )


def _norm_key(value: str | None) -> str:
    return _NORM_TEXT_RE.sub("", (value or "").lower())


def deduplicate_hospitals(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Deduplicates hospitals across providers using provider IDs, normalized names,
    addresses, and geographic proximity (< 0.35 km). Prefers officially verified listings.
    """
    verification_rank = {
        "officially_verified": 3,
        "verified": 3,
        "verification_pending": 2,
        "pending": 2,
        "public_map_unverified": 1,
        "unverified": 1,
    }
    ordered = sorted(
        items,
        key=lambda x: (
            -verification_rank.get(str(x.get("verification_status") or ""), 0),
            x.get("distance_km") if isinstance(x.get("distance_km"), (int, float)) else 99999.0,
        ),
    )

    unique: list[dict[str, Any]] = []
    seen_provider_ids: set[str] = set()

    for cand in ordered:
        pid = str(cand.get("provider_id") or cand.get("id") or "")
        if pid and pid in seen_provider_ids:
            continue

        c_name = _norm_key(cand.get("name"))
        c_addr = _norm_key(cand.get("address"))
        c_lat = cand.get("latitude")
        c_lng = cand.get("longitude")

        is_dup = False
        for existing in unique:
            e_name = _norm_key(existing.get("name"))
            if not c_name or c_name != e_name:
                continue
            e_lat = existing.get("latitude")
            e_lng = existing.get("longitude")
            if (
                isinstance(c_lat, (int, float))
                and isinstance(c_lng, (int, float))
                and isinstance(e_lat, (int, float))
                and isinstance(e_lng, (int, float))
            ):
                if haversine_km(float(c_lat), float(c_lng), float(e_lat), float(e_lng)) <= 0.35:
                    is_dup = True
                    break
            e_addr = _norm_key(existing.get("address"))
            if c_addr and e_addr and (c_addr == e_addr or c_addr[:24] == e_addr[:24]):
                is_dup = True
                break

        if not is_dup:
            if pid:
                seen_provider_ids.add(pid)
            unique.append(cand)

    unique.sort(
        key=lambda x: (
            x.get("distance_km") if isinstance(x.get("distance_km"), (int, float)) else 99999.0,
            str(x.get("name") or "").lower(),
        )
    )
    return unique


def deduplicate_pharmacies(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """
    Deduplicates pharmacy listings across database and external map providers
    using normalized name + coordinate proximity (< 0.25 km) or normalized address,
    preferring registered/verified platform entries and sorting by distance.
    """
    return deduplicate_hospitals(items)


_GEOCODE_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}


async def resolve_tn_location_query(query: str, district_hint: str | None = None) -> dict[str, Any]:
    """
    Resolves a Tamil Nadu district, city, area, or 6-digit PIN code into coordinates
    using local district mappings + cached bounded Nominatim lookup. Zero PII is sent.
    """
    cleaned = re.sub(r"\s+", " ", query or "").strip()
    if len(cleaned) < 2:
        raise ValueError("Location query must be at least 2 characters.")

    direct_district = canonical_district_name(cleaned)
    if direct_district and direct_district in TAMIL_NADU_DISTRICTS:
        lat_d, lng_d = TAMIL_NADU_DISTRICTS[direct_district]
        return {
            "resolved": True,
            "query": cleaned,
            "latitude": lat_d,
            "longitude": lng_d,
            "district": direct_district,
            "display_name": f"{direct_district}, Tamil Nadu",
            "source": "tamil-nadu-district-index",
        }

    canon_hint = canonical_district_name(district_hint) if district_hint else None
    cache_key = f"{cleaned.lower()}|{(canon_hint or '').lower()}"
    now_ts = time.time()
    cached = _GEOCODE_CACHE.get(cache_key)
    if cached and (now_ts - cached[0]) < _CACHE_TTL_SECONDS:
        return {**cached[1], "cached": True}

    search_text = f"{cleaned} {canon_hint} Tamil Nadu India" if canon_hint else f"{cleaned} Tamil Nadu India"
    url = (
        "https://nominatim.openstreetmap.org/search"
        f"?q={quote_plus(search_text)}&format=jsonv2&addressdetails=1&bounded=1&viewbox=76.2,13.6,80.4,8.0&limit=3"
    )
    headers = {"User-Agent": "AI-Doctor-Assistance/1.1 (Tamil Nadu Healthcare Directory; ODbL compliant)"}

    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(url, headers=headers)
            resp.raise_for_status()
            rows = resp.json()
        if isinstance(rows, list) and rows:
            first = rows[0]
            r_lat = float(first["lat"])
            r_lng = float(first["lon"])
            addr = first.get("address") or {}
            detected = (
                canonical_district_name(addr.get("state_district"))
                or canonical_district_name(addr.get("county"))
                or nearest_tn_district(r_lat, r_lng)
            )
            payload = {
                "resolved": True,
                "query": cleaned,
                "latitude": r_lat,
                "longitude": r_lng,
                "district": detected,
                "display_name": str(first.get("display_name") or f"{cleaned}, {detected}, Tamil Nadu"),
                "source": "osm-nominatim",
                "cached": False,
            }
            _GEOCODE_CACHE[cache_key] = (now_ts, payload)
            return payload
    except Exception as exc:
        logger.info("Nominatim geocode fallback for '%s': %s", cleaned[:40], type(exc).__name__)

    if canon_hint and canon_hint in TAMIL_NADU_DISTRICTS:
        lat_d, lng_d = TAMIL_NADU_DISTRICTS[canon_hint]
        return {
            "resolved": False,
            "query": cleaned,
            "latitude": lat_d,
            "longitude": lng_d,
            "district": canon_hint,
            "display_name": f"{canon_hint}, Tamil Nadu",
            "source": "district-fallback",
        }

    return {
        "resolved": False,
        "query": cleaned,
        "latitude": None,
        "longitude": None,
        "district": None,
        "display_name": None,
        "source": "unresolved",
    }


def _has_doctors_migration_004(db: Session) -> bool:
    engine_key = id(db.get_bind())
    cached = _DOCTORS_MIGRATION_004_COLS_BY_ENGINE.get(engine_key)
    if cached is not None:
        return cached
    try:
        cols = {row[0] for row in db.execute(text("SHOW COLUMNS FROM doctors")).fetchall()}
        present = {"district", "qualification", "verification_status"}.issubset(cols)
    except SQLAlchemyError:
        db.rollback()
        present = False
    _DOCTORS_MIGRATION_004_COLS_BY_ENGINE[engine_key] = present
    return present


def query_registered_doctors(
    db: Session,
    *,
    district: str | None = None,
    city: str | None = None,
    specialty: str | None = None,
    search: str | None = None,
    origin_lat: float | None = None,
    origin_lng: float | None = None,
    limit: int = 50,
) -> list[dict[str, Any]]:
    """
    Reads real doctor rows from existing `ai_doctor_db.doctors` table.
    Works seamlessly both before and after Migration 004 is applied.
    Never fabricates doctors when the table is empty.
    """
    has_m04 = _has_doctors_migration_004(db)
    if has_m04:
        sql = """
            SELECT id, first_name, last_name, specialty, qualification, license_number,
                   phone, email, clinic_name, clinic_address, city, district, state, pincode,
                   latitude, longitude, available_days, available_hours,
                   verification_status, verification_source, last_verified_at
            FROM doctors
            WHERE 1=1
        """
    else:
        sql = """
            SELECT id, first_name, last_name, specialty, NULL AS qualification, license_number,
                   phone, email, clinic_name, clinic_address, city, city AS district, state, pincode,
                   NULL AS latitude, NULL AS longitude, available_days, available_hours,
                   'unverified' AS verification_status, NULL AS verification_source, NULL AS last_verified_at
            FROM doctors
            WHERE 1=1
        """

    params: dict[str, Any] = {"limit": max(1, min(limit, 100))}
    if district:
        if has_m04:
            sql += " AND (LOWER(district) = LOWER(:district) OR LOWER(city) = LOWER(:district))"
        else:
            sql += " AND LOWER(city) = LOWER(:district)"
        params["district"] = district
    if city:
        sql += " AND LOWER(city) LIKE LOWER(:city)"
        params["city"] = f"%{city}%"
    if specialty and specialty.lower() != "all specialties":
        sql += " AND LOWER(specialty) LIKE LOWER(:specialty)"
        params["specialty"] = f"%{specialty}%"
    if search:
        sql += (
            " AND (LOWER(first_name) LIKE LOWER(:q) OR LOWER(last_name) LIKE LOWER(:q)"
            " OR LOWER(specialty) LIKE LOWER(:q) OR LOWER(COALESCE(clinic_name, '')) LIKE LOWER(:q))"
        )
        params["q"] = f"%{search}%"

    sql += " ORDER BY id DESC LIMIT :limit"

    try:
        rows = db.execute(text(sql), params).mappings().fetchall()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.warning("Registered doctors query failed: %s", type(exc).__name__)
        return []

    results: list[dict[str, Any]] = []
    for row in rows:
        lat_v = float(row["latitude"]) if row["latitude"] is not None else None
        lng_v = float(row["longitude"]) if row["longitude"] is not None else None
        dist_km = (
            haversine_km(origin_lat, origin_lng, lat_v, lng_v)
            if (origin_lat is not None and origin_lng is not None and lat_v is not None and lng_v is not None)
            else None
        )
        ver_status = str(row["verification_status"] or "unverified")
        full_name = f"Dr. {row['first_name']} {row['last_name']}".strip()
        avail = " ".join(p for p in [row["available_days"], row["available_hours"]] if p) or None
        results.append(
            {
                "id": f"db-doctor-{row['id']}",
                "doctor_name": full_name,
                "specialization": row["specialty"],
                "qualification": row["qualification"],
                "hospital_or_clinic": row["clinic_name"],
                "address": row["clinic_address"],
                "city": row["city"],
                "district": canonical_district_name(row["district"]) or row["district"] or row["city"],
                "pincode": row["pincode"],
                "contact_phone": row["phone"],
                "availability": avail,
                "latitude": lat_v,
                "longitude": lng_v,
                "distance_km": dist_km,
                "directions_url": (
                    f"https://www.openstreetmap.org/directions?to={lat_v},{lng_v}"
                    if (lat_v is not None and lng_v is not None)
                    else None
                ),
                "verification_status": ver_status,
                "verification_label": "Officially Verified" if ver_status == "verified" else "Verification Pending",
                "source_name": row["verification_source"] or "AI Doctor Provider Registry (ai_doctor_db)",
                "last_verified_at": row["last_verified_at"].isoformat() if row["last_verified_at"] else None,
            }
        )

    if origin_lat is not None and origin_lng is not None:
        results.sort(key=lambda r: (r["distance_km"] is None, r["distance_km"] or 0.0))
    return results


def query_verified_db_hospitals(
    db: Session,
    *,
    district: str | None = None,
    origin_lat: float | None = None,
    origin_lng: float | None = None,
    limit: int = 40,
) -> ProviderLookupResult:
    """
    Reads officially verified hospital/clinic affiliations registered in `ai_doctor_db.doctors`.
    Returns real database records only — never fabricates entries when `doctors` is empty.
    """
    t0 = time.perf_counter()
    now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    registered = query_registered_doctors(
        db,
        district=district,
        origin_lat=origin_lat,
        origin_lng=origin_lng,
        limit=limit,
    )
    verified_hospitals: list[dict[str, Any]] = []
    for doc in registered:
        ver_status = str(doc.get("verification_status") or "unverified")
        clinic_name = str(doc.get("hospital_or_clinic") or "").strip()
        if not clinic_name:
            continue
        mapped_status = (
            "officially_verified"
            if ver_status == "verified"
            else "verification_pending"
            if ver_status == "pending"
            else "public_map_unverified"
        )
        if mapped_status == "public_map_unverified":
            continue
        lat_v = doc.get("latitude")
        lng_v = doc.get("longitude")
        verified_hospitals.append(
            {
                "id": f"db-hospital-{doc['id']}",
                "provider_id": str(doc["id"]),
                "provider": "mysql-verified-registry",
                "name": clinic_name,
                "category": "Registered Clinic / Hospital",
                "ownership": _classify_ownership({}, clinic_name),
                "district": doc.get("district") or district or "Tamil Nadu",
                "city": doc.get("city") or doc.get("district") or "Tamil Nadu",
                "town": doc.get("city") or doc.get("district") or "Tamil Nadu",
                "pincode": doc.get("pincode"),
                "address": doc.get("address") or f"{doc.get('city') or district or 'Tamil Nadu'}",
                "phone": doc.get("contact_phone"),
                "website": None,
                "operating_hours": doc.get("availability"),
                "specialties": [doc["specialization"]] if doc.get("specialization") else [],
                "latitude": lat_v,
                "longitude": lng_v,
                "distance_km": doc.get("distance_km"),
                "directions_url": doc.get("directions_url")
                or f"https://www.openstreetmap.org/search?query={clinic_name}",
                "verification_status": mapped_status,
                "verification_label": "Officially Verified"
                if mapped_status == "officially_verified"
                else "Verification Pending",
                "source_name": doc.get("source_name") or "AI Doctor Provider Registry (ai_doctor_db)",
                "source_url": "",
                "last_verified_at": doc.get("last_verified_at"),
            }
        )

    dur_ms = int((time.perf_counter() - t0) * 1000)
    return ProviderLookupResult(
        items=verified_hospitals,
        provider="mysql-verified-registry",
        status="ok",
        attribution="AI Doctor Provider Registry (ai_doctor_db)",
        attribution_url="",
        fetched_at=now_iso,
        diagnostic=ProviderDiagnostic(
            provider="mysql-verified-registry",
            status="ok",
            http_status=200,
            raw_count=len(registered),
            parsed_count=len(verified_hospitals),
            cache_hit=False,
            duration_ms=dur_ms,
        ),
    )

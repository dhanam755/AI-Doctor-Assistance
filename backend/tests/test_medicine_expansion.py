from pathlib import Path
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend import main as backend_main
from backend import medicine_service
from backend.database import get_db
from backend.main import app


class _FakeDbSession:
    pass


def _override_get_db():
    yield _FakeDbSession()


def test_medicines_search_merges_mysql_rxnorm_openfda_dailymed_with_salt_mapping():
    medicine_service._MEM_CACHE.clear()
    app.dependency_overrides[get_db] = _override_get_db
    try:
        mysql_item = {
            "id": "mysql-med-1",
            "name": "Paracetamol 500mg",
            "brand": "Calpol",
            "generic_name": "Paracetamol",
            "active_ingredients": "Paracetamol",
            "salt_composition": "Paracetamol 500mg",
            "strength": "500mg",
            "form": "Tablet",
            "category": "Analgesic",
            "manufacturer": "Verified Local Entry",
            "description": "Fever and mild pain relief.",
            "uses": ["Fever and mild pain relief."],
            "side_effects": ["Nausea"],
            "warnings": ["Do not exceed daily recommended dose."],
            "boxed_warning": None,
            "contraindications": ["Severe hepatic impairment"],
            "drug_interactions": ["Warfarin"],
            "allergy_warnings": [],
            "pregnancy_caution": None,
            "dosage_info": "Use only as directed by physician.",
            "storage_instructions": "Store below 25C.",
            "prescription_status": "OTC",
            "availability": "Not verified — Contact pharmacy",
            "rxcui": "161",
            "dailymed_setid": None,
            "verification_status": "verified_mysql",
            "source_name": "AI Doctor MySQL Catalog (ai_doctor_db)",
            "source_url": None,
            "last_updated_at": None,
        }

        fda_row = {
            "effective_time": "20250115",
            "openfda": {
                "brand_name": ["TYLENOL"],
                "generic_name": ["ACETAMINOPHEN"],
                "substance_name": ["ACETAMINOPHEN"],
                "dosage_form": ["TABLET"],
                "manufacturer_name": ["Kenvue"],
                "product_type": ["HUMAN OTC DRUG"],
                "rxcui": ["161"],
                "spl_set_id": ["set-123"],
            },
            "indications_and_usage": ["Temporarily reduces fever and relieves minor aches."],
            "warnings": ["Liver warning: This product contains acetaminophen."],
            "contraindications": ["Hypersensitivity to acetaminophen."],
            "drug_interactions": ["Alcohol and warfarin caution."],
            "pregnancy": ["Ask a health professional before use."],
            "storage_and_handling": ["Store at 20-25C."],
        }

        with (
            patch.object(medicine_service, "query_mysql_medicines", return_value=(True, [mysql_item])),
            patch.object(
                medicine_service,
                "_fetch_rxnorm_suggestions",
                new=AsyncMock(return_value=("161", ["acetaminophen", "Paracetamol"], {"source": "nlm-rxnorm", "status": "ok", "count": 2})),
            ),
            patch.object(
                medicine_service,
                "_fetch_dailymed_spls",
                new=AsyncMock(return_value=([{"setid": "dm-999", "published_date": "2025-01-10"}], {"source": "nlm-dailymed", "status": "ok", "count": 1})),
            ),
            patch.object(
                medicine_service,
                "_fetch_openfda_labels",
                new=AsyncMock(return_value=([fda_row], {"source": "openfda-drug-label", "status": "ok", "count": 1})),
            ),
        ):
            client = TestClient(app)
            res = client.get("/medicines/search?q=dolo%20650")

        assert res.status_code == 200
        body = res.json()
        assert "Dolo 650" in (body.get("resolved_salt_note") or "")
        assert body["pagination"]["total"] == 2
        names = [item["name"] for item in body["items"]]
        assert "Paracetamol 500mg" in names
        assert "TYLENOL" in names
        fda_item = next(item for item in body["items"] if item["name"] == "TYLENOL")
        assert fda_item["rxcui"] == "161"
        assert "OpenFDA" in fda_item["source_name"]
        assert "Not verified" in fda_item["availability"]
        assert "price" not in fda_item
    finally:
        app.dependency_overrides.clear()
        medicine_service._MEM_CACHE.clear()


def test_medicines_search_handles_unknown_medicine_and_external_outage_without_fabrication():
    medicine_service._MEM_CACHE.clear()
    app.dependency_overrides[get_db] = _override_get_db
    try:
        with (
            patch.object(medicine_service, "query_mysql_medicines", return_value=(False, [])),
            patch.object(
                medicine_service,
                "_fetch_rxnorm_suggestions",
                new=AsyncMock(return_value=(None, [], {"source": "nlm-rxnorm", "status": "unavailable", "error": "TimeoutException", "count": 0})),
            ),
            patch.object(
                medicine_service,
                "_fetch_dailymed_spls",
                new=AsyncMock(return_value=([], {"source": "nlm-dailymed", "status": "unavailable", "error": "TimeoutException", "count": 0})),
            ),
            patch.object(
                medicine_service,
                "_fetch_openfda_labels",
                new=AsyncMock(return_value=([], {"source": "openfda-drug-label", "status": "unavailable", "error": "HTTPStatusError", "count": 0})),
            ),
        ):
            client = TestClient(app)
            res = client.get("/medicines/search?q=nonexistentdrugxyz999")

        assert res.status_code == 200
        body = res.json()
        assert body["items"] == []
        assert body["pagination"]["total"] == 0
        assert any(s.get("status") == "unavailable" for s in body["sources"])
        assert "verify with a licensed doctor or pharmacist" in body["coverage_disclaimer"].lower()
    finally:
        app.dependency_overrides.clear()
        medicine_service._MEM_CACHE.clear()


def test_medicines_suggestions_and_filters_and_short_query_validation():
    medicine_service._MEM_CACHE.clear()
    app.dependency_overrides[get_db] = _override_get_db
    try:
        with (
            patch.object(medicine_service, "query_mysql_medicines", return_value=(True, [])),
            patch.object(backend_main, "query_mysql_medicines", return_value=(True, [])),
            patch.object(
                medicine_service,
                "_fetch_rxnorm_suggestions",
                new=AsyncMock(return_value=("2670", ["Pantoprazole", "Pantoprazole Sodium"], {"source": "nlm-rxnorm", "status": "ok"})),
            ),
            patch.object(
                backend_main,
                "_fetch_rxnorm_suggestions",
                new=AsyncMock(return_value=("2670", ["Pantoprazole", "Pantoprazole Sodium"], {"source": "nlm-rxnorm", "status": "ok"})),
            ),
        ):
            client = TestClient(app)
            sug_res = client.get("/medicines/suggestions?q=pan-d")
            assert sug_res.status_code == 200
            suggestions = sug_res.json()["suggestions"]
            assert any("Pantoprazole" in s for s in suggestions)

            short_res = client.get("/medicines/search?q=a")
            assert short_res.status_code == 400
    finally:
        app.dependency_overrides.clear()
        medicine_service._MEM_CACHE.clear()


def test_migration_005_medicine_provenance_scripts_exist_and_are_additive():
    repo_root = Path(__file__).resolve().parents[2]
    up_sql = (repo_root / "database" / "migrations" / "005_medicine_catalog_provenance.sql").read_text(encoding="utf-8")
    down_sql = (repo_root / "database" / "migrations" / "005_medicine_catalog_provenance_rollback.sql").read_text(encoding="utf-8")
    assert "ALTER TABLE medicines" in up_sql
    assert "active_ingredients" in up_sql
    assert "salt_composition" in up_sql
    assert "rxcui" in up_sql
    assert "dailymed_setid" in up_sql
    assert "DROP TABLE" not in up_sql.upper()
    assert "DROP COLUMN" in down_sql.upper()

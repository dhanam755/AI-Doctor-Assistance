from datetime import UTC, date, datetime
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import Base, get_db
from backend.directory_providers import OSM_ATTRIBUTION, OSM_COPYRIGHT_URL, ProviderLookupResult
from backend.main import app
from backend.models import Prescription
from backend.prescription_storage import resolve_stored_prescription_path


def _make_test_db():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
    return engine, SessionLocal


def _register_user(client: TestClient, email: str) -> tuple[int, dict[str, str]]:
    res = client.post(
        "/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "first_name": "Test",
            "last_name": "Patient",
        },
    )
    assert res.status_code == 201
    body = res.json()
    return body["user"]["id"], {"Authorization": f"Bearer {body['access_token']}"}


def test_pharmacies_nearby_and_availability_unverified_vs_live_inventory():
    _, SessionLocal = _make_test_db()

    def override_get_db():
        db = SessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    fake_osm = ProviderLookupResult(
        items=[
            {
                "id": "osm-node-901",
                "name": "Madurai Town Pharmacy",
                "category": "Pharmacy",
                "district": "Madurai",
                "city": "Madurai",
                "pincode": "625001",
                "address": "West Masi Street, Madurai, 625001, Tamil Nadu",
                "phone": "+914522345678",
                "website": None,
                "operating_hours": None,
                "specialties": [],
                "latitude": 9.92,
                "longitude": 78.11,
                "distance_km": 0.8,
                "directions_url": "https://www.openstreetmap.org/directions?to=9.92,78.11",
                "verification_status": "unverified_public_map",
                "verification_label": "Public Map Listing (Unverified)",
                "source_name": OSM_ATTRIBUTION,
                "source_url": OSM_COPYRIGHT_URL,
                "last_verified_at": None,
            }
        ],
        provider="openstreetmap-overpass",
        status="ok",
        attribution=OSM_ATTRIBUTION,
        attribution_url=OSM_COPYRIGHT_URL,
        fetched_at="2026-12-10T06:30:00Z",
    )

    try:
        client = TestClient(app)
        with patch(
            "backend.main._OVERPASS_PROVIDER.search_facilities",
            new=AsyncMock(return_value=fake_osm),
        ), patch("backend.main.query_registered_pharmacies", return_value=[]):
            res = client.get("/pharmacies/nearby?district=Madurai&pincode=625001")
            assert res.status_code == 200
            body = res.json()
            assert body["district"] == "Madurai"
            assert body["attribution"] == OSM_ATTRIBUTION
            assert len(body["public_pharmacies"]) == 1
            assert (
                body["public_pharmacies"][0]["availability_label"]
                == "Availability not verified – Contact pharmacy"
            )

        # Unavailable live inventory case
        with patch(
            "backend.main._OVERPASS_PROVIDER.search_facilities",
            new=AsyncMock(return_value=fake_osm),
        ), patch("backend.main.query_live_medicine_inventory", return_value=(False, [])):
            avail_res = client.get("/pharmacies/availability?medicine=Paracetamol&district=Madurai")
            assert avail_res.status_code == 200
            avail_body = avail_res.json()
            assert avail_body["live_inventory_connected"] is False
            assert avail_body["verified_live_results"] == []
            assert "OpenFDA" in avail_body["openfda_notice"]
            assert (
                avail_body["unverified_nearby_pharmacies"][0]["stock_label"]
                == "Availability not verified – Contact pharmacy"
            )

        # Connected live inventory case
        live_rows = [
            {
                "id": "inv-1",
                "pharmacy_id": 1,
                "pharmacy_name": "Verified Partner Pharmacy",
                "pharmacy_address": "Anna Nagar, Chennai",
                "pharmacy_city": "Chennai",
                "pharmacy_district": "Chennai",
                "pharmacy_pincode": "600040",
                "pharmacy_phone": "044-26200000",
                "medicine_name": "Paracetamol 500mg",
                "generic_name": "Paracetamol",
                "stock_status": "in_stock",
                "stock_label": "In stock",
                "price_inr": 24.5,
                "currency": "INR",
                "is_live_verified": True,
                "source_type": "live_api",
                "provider_name": "partner-erp-feed",
                "last_updated_at": "2026-12-10T06:25:00",
            }
        ]
        with patch(
            "backend.main._OVERPASS_PROVIDER.search_facilities",
            new=AsyncMock(return_value=fake_osm),
        ), patch("backend.main.query_live_medicine_inventory", return_value=(True, live_rows)):
            live_res = client.get("/pharmacies/availability?medicine=Paracetamol&district=Chennai")
            assert live_res.status_code == 200
            live_body = live_res.json()
            assert live_body["live_inventory_connected"] is True
            assert live_body["verified_live_results"][0]["stock_label"] == "In stock"
            assert live_body["verified_live_results"][0]["price_inr"] == 24.5
    finally:
        app.dependency_overrides.clear()


def test_prescription_upload_view_delete_and_unauthorized_protection():
    _, SessionLocal = _make_test_db()

    def override_get_db():
        s = SessionLocal()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_get_db
    valid_png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
    fake_exe = b"MZ\x90\x00" + b"\x00" * 64

    try:
        client = TestClient(app)
        user_a_id, headers_a = _register_user(client, "patient.a@example.com")
        _, headers_b = _register_user(client, "patient.b@example.com")

        # 1. Rejects missing consent
        no_consent = client.post(
            "/prescriptions/upload",
            headers=headers_a,
            files={"file": ("rx.png", valid_png, "image/png")},
            data={"medicines": "Paracetamol 500mg", "consent_granted": "false"},
        )
        assert no_consent.status_code == 400

        # 2. Rejects mismatched magic bytes (disguised executable)
        bad_magic = client.post(
            "/prescriptions/upload",
            headers=headers_a,
            files={"file": ("rx.png", fake_exe, "image/png")},
            data={"medicines": "Paracetamol 500mg", "consent_granted": "true"},
        )
        assert bad_magic.status_code == 400

        # 3. Valid upload succeeds
        up = client.post(
            "/prescriptions/upload",
            headers=headers_a,
            files={"file": ("rx.png", valid_png, "image/png")},
            data={
                "medicines": "Paracetamol 500mg, Cetirizine 10mg",
                "doctor_name_extracted": "K. Subramanian",
                "ocr_text": "Tab Paracetamol 500mg",
                "ocr_status": "completed",
                "consent_granted": "true",
            },
        )
        assert up.status_code == 201
        rx = up.json()
        rx_id = rx["id"]
        assert rx["doctor_name_extracted"] == "K. Subramanian"
        assert rx["can_delete"] is True

        # 4. Patient A can download their own file; Patient B is blocked with 403
        file_a = client.get(f"/prescriptions/{rx_id}/file", headers=headers_a)
        assert file_a.status_code == 200
        assert file_a.content == valid_png

        file_b = client.get(f"/prescriptions/{rx_id}/file", headers=headers_b)
        assert file_b.status_code == 403

        # 5. Patient B cannot delete Patient A's prescription (403)
        del_b = client.delete(f"/prescriptions/{rx_id}", headers=headers_b)
        assert del_b.status_code == 403

        # Capture stored path before delete
        check_db = SessionLocal()
        rec = check_db.get(Prescription, rx_id)
        stored_rel = rec.source_file_path if rec else None
        check_db.close()
        stored_abs = resolve_stored_prescription_path(stored_rel)
        assert stored_abs is not None and stored_abs.exists()

        # 6. Patient A deletes own unverified prescription -> 204 + file removed from disk
        del_a = client.delete(f"/prescriptions/{rx_id}", headers=headers_a)
        assert del_a.status_code == 204
        assert not stored_abs.exists()

        # 7. Doctor-verified prescription is retention-protected (cannot be deleted -> 403)
        ver_db = SessionLocal()
        now = datetime.now(UTC).replace(tzinfo=None)
        verified_rx = Prescription(
            user_id=user_a_id,
            prescription_date=date.today(),
            medicines="Metformin 500mg",
            status="active",
            user_verification_status="verified",
            doctor_verification_status="verified",
            created_at=now,
            updated_at=now,
        )
        ver_db.add(verified_rx)
        ver_db.commit()
        ver_db.refresh(verified_rx)
        verified_id = verified_rx.id
        ver_db.close()

        del_verified = client.delete(f"/prescriptions/{verified_id}", headers=headers_a)
        assert del_verified.status_code == 403
    finally:
        app.dependency_overrides.clear()

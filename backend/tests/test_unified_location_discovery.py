from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend import directory_providers, pharmacy_service
from backend.database import get_db
from backend.directory_providers import (
    OSM_ATTRIBUTION,
    OSM_COPYRIGHT_URL,
    ProviderDiagnostic,
    ProviderLookupResult,
    deduplicate_pharmacies,
)
from backend.main import app


class _FakeDb:
    pass


def _override_db():
    yield _FakeDb()


def test_geocode_district_resolution_and_invalid_query_validation():
    client = TestClient(app)
    res = client.get("/directory/geocode?q=Coimbatore")
    assert res.status_code == 200
    body = res.json()
    assert body["resolved"] is True
    assert body["district"] == "Coimbatore"
    assert isinstance(body["latitude"], float)
    assert isinstance(body["longitude"], float)

    bad = client.get("/directory/geocode?q=a")
    assert bad.status_code == 400


def test_unified_hospitals_endpoint_tags_registered_and_nearby_and_handles_invalid_coords():
    app.dependency_overrides[get_db] = _override_db
    try:
        db_result = ProviderLookupResult(
            items=[
                {
                    "id": "db-hospital-7",
                    "provider_id": "7",
                    "provider": "mysql-verified-registry",
                    "name": "Madurai Platform Medical Center",
                    "category": "Registered Clinic / Hospital",
                    "ownership": "Private",
                    "district": "Madurai",
                    "city": "Madurai",
                    "town": "Madurai",
                    "pincode": "625001",
                    "address": "KK Nagar, Madurai",
                    "phone": "0452-2580000",
                    "website": None,
                    "operating_hours": "24/7",
                    "specialties": ["General Medicine"],
                    "latitude": 9.926,
                    "longitude": 78.121,
                    "distance_km": 0.4,
                    "directions_url": "https://www.openstreetmap.org/directions?to=9.926,78.121",
                    "verification_status": "officially_verified",
                    "verification_label": "Officially Verified",
                    "source_name": "AI Doctor Provider Registry (ai_doctor_db)",
                    "source_url": "",
                    "last_verified_at": None,
                }
            ],
            provider="mysql-verified-registry",
            status="ok",
            attribution="AI Doctor Provider Registry",
            attribution_url="",
            fetched_at="2026-12-15T14:00:00Z",
        )
        osm_result = ProviderLookupResult(
            items=[
                {
                    "id": "osm-node-88",
                    "provider_id": "osm-node-88",
                    "provider": "openstreetmap-overpass",
                    "name": "Government Rajaji Hospital",
                    "category": "Hospital",
                    "ownership": "Government",
                    "district": "Madurai",
                    "city": "Madurai",
                    "town": "Madurai",
                    "pincode": "625020",
                    "address": "Panagal Road, Madurai",
                    "phone": None,
                    "website": None,
                    "operating_hours": "24/7",
                    "specialties": [],
                    "latitude": 9.928,
                    "longitude": 78.136,
                    "distance_km": 1.7,
                    "directions_url": "https://www.openstreetmap.org/directions?to=9.928,78.136",
                    "verification_status": "public_map_unverified",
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
            fetched_at="2026-12-15T14:00:00Z",
        )
        empty_ok = ProviderLookupResult(
            items=[],
            provider="stub",
            status="ok",
            attribution="",
            attribution_url="",
            fetched_at="2026-12-15T14:00:00Z",
        )

        with (
            patch("backend.main.query_verified_db_hospitals", return_value=db_result),
            patch("backend.main._OVERPASS_PROVIDER.search_facilities", new=AsyncMock(return_value=osm_result)),
            patch("backend.main._OSM_SEARCH_PROVIDER.search_facilities", new=AsyncMock(return_value=empty_ok)),
            patch("backend.main._GOOGLE_PLACES_PROVIDER.search_facilities", new=AsyncMock(return_value=empty_ok)),
            patch("backend.main._ABDM_HFR_PROVIDER.search_facilities", new=AsyncMock(return_value=empty_ok)),
        ):
            client = TestClient(app)
            res = client.get("/directory/hospitals?district=Madurai&lat=9.9252&lng=78.1198")
            assert res.status_code == 200
            items = res.json()["items"]
            assert len(items) == 2
            assert items[0]["platform_status"] == "registered"
            assert items[1]["platform_status"] == "nearby"
            assert items[0]["distance_km"] <= items[1]["distance_km"]

            bad_coords = client.get("/directory/hospitals?lat=199.0&lng=80.0")
            assert bad_coords.status_code == 400
    finally:
        app.dependency_overrides.clear()


def test_pharmacies_nearby_merges_deduplicates_handles_timeout_and_never_fabricates_stock():
    app.dependency_overrides[get_db] = _override_db
    try:
        reg_pharm = {
            "id": "db-pharmacy-5",
            "pharmacy_db_id": 5,
            "name": "Meenakshi Medical Store",
            "address": "West Masi Street, Madurai",
            "city": "Madurai",
            "district": "Madurai",
            "pincode": "625001",
            "phone": "0452-2341111",
            "operating_hours": "08:00-22:00",
            "latitude": 9.919,
            "longitude": 78.118,
            "distance_km": 0.6,
            "directions_url": "https://www.openstreetmap.org/directions?to=9.919,78.118",
            "verification_status": "verified",
            "verification_label": "Verified Pharmacy",
            "platform_status": "registered",
            "platform_status_label": "Registered on Platform",
            "source_name": "AI Doctor Pharmacy Registry (ai_doctor_db)",
            "last_verified_at": None,
            "live_inventory_integrated": False,
            "inventory_provider": None,
            "availability_status": "unverified",
            "availability_label": pharmacy_service.AVAILABILITY_UNVERIFIED_LABEL,
        }

        # Overpass times out; fallback Nominatim/Photon succeeds cleanly with a duplicate + new nearby entry
        nompho_res = ProviderLookupResult(
            items=[
                {
                    "id": "osm-n-dup",
                    "provider_id": "osm-n-dup",
                    "provider": "osm-nominatim-photon",
                    "name": "Meenakshi Medical Store",
                    "category": "Pharmacy",
                    "ownership": "Private",
                    "district": "Madurai",
                    "city": "Madurai",
                    "pincode": "625001",
                    "address": "West Masi Street, Madurai",
                    "phone": None,
                    "website": None,
                    "operating_hours": None,
                    "specialties": [],
                    "latitude": 9.9191,
                    "longitude": 78.1181,
                    "distance_km": 0.61,
                    "directions_url": "https://www.openstreetmap.org/directions?to=9.9191,78.1181",
                    "verification_status": "public_map_unverified",
                    "verification_label": "Public Map Listing (Unverified)",
                    "source_name": OSM_ATTRIBUTION,
                    "source_url": OSM_COPYRIGHT_URL,
                    "last_verified_at": None,
                },
                {
                    "id": "osm-n-202",
                    "provider_id": "osm-n-202",
                    "provider": "osm-nominatim-photon",
                    "name": "Jan Aushadhi Kendra Madurai",
                    "category": "Pharmacy",
                    "ownership": "Government",
                    "district": "Madurai",
                    "city": "Madurai",
                    "pincode": "625020",
                    "address": "Anna Nagar, Madurai",
                    "phone": None,
                    "website": None,
                    "operating_hours": "09:00-21:00",
                    "specialties": [],
                    "latitude": 9.932,
                    "longitude": 78.141,
                    "distance_km": 2.4,
                    "directions_url": "https://www.openstreetmap.org/directions?to=9.932,78.141",
                    "verification_status": "public_map_unverified",
                    "verification_label": "Public Map Listing (Unverified)",
                    "source_name": OSM_ATTRIBUTION,
                    "source_url": OSM_COPYRIGHT_URL,
                    "last_verified_at": None,
                },
            ],
            provider="osm-nominatim-photon",
            status="ok",
            attribution=OSM_ATTRIBUTION,
            attribution_url=OSM_COPYRIGHT_URL,
            fetched_at="2026-12-15T14:00:00Z",
            diagnostic=ProviderDiagnostic(
                provider="osm-nominatim-photon",
                status="ok",
                http_status=200,
                raw_count=2,
                parsed_count=2,
                cache_hit=False,
                duration_ms=420,
            ),
        )
        overpass_timeout = ProviderLookupResult(
            items=[],
            provider="openstreetmap-overpass",
            status="unavailable",
            attribution=OSM_ATTRIBUTION,
            attribution_url=OSM_COPYRIGHT_URL,
            fetched_at="2026-12-15T14:00:00Z",
            note="Timeout",
        )
        empty_places = ProviderLookupResult(
            items=[],
            provider="google-places-new",
            status="unconfigured",
            attribution="",
            attribution_url="",
            fetched_at="2026-12-15T14:00:00Z",
        )

        with (
            patch("backend.main.query_registered_pharmacies", return_value=[reg_pharm]),
            patch("backend.main._OVERPASS_PROVIDER.search_facilities", new=AsyncMock(return_value=overpass_timeout)),
            patch("backend.main._OSM_SEARCH_PROVIDER.search_facilities", new=AsyncMock(return_value=nompho_res)),
            patch("backend.main._GOOGLE_PLACES_PROVIDER.search_facilities", new=AsyncMock(return_value=empty_places)),
        ):
            client = TestClient(app)
            res = client.get("/pharmacies/nearby?district=Madurai&lat=9.9252&lng=78.1198")

        assert res.status_code == 200
        body = res.json()
        assert body["provider_status"] == "ok"
        assert len(body["items"]) == 2  # Duplicate removed cleanly!
        assert body["items"][0]["name"] == "Meenakshi Medical Store"
        assert body["items"][0]["platform_status"] == "registered"
        assert body["items"][1]["name"] == "Jan Aushadhi Kendra Madurai"
        assert body["items"][1]["availability_label"] == pharmacy_service.AVAILABILITY_UNVERIFIED_LABEL
        assert "price_inr" not in body["items"][1]

        # Test deduplicate_pharmacies directly
        deduped = deduplicate_pharmacies([reg_pharm, nompho_res.items[0]])
        assert len(deduped) == 1
        assert deduped[0]["id"] == "db-pharmacy-5"
    finally:
        app.dependency_overrides.clear()

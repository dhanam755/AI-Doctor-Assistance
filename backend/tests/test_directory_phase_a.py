from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend.directory_providers import (
    AbdmHfrProvider,
    GooglePlacesHospitalProvider,
    OSM_ATTRIBUTION,
    OSM_COPYRIGHT_URL,
    OsmNominatimPhotonProvider,
    ProviderDiagnostic,
    ProviderLookupResult,
    TAMIL_NADU_DISTRICTS,
    TAMIL_NADU_DISTRICT_BBOXES,
    canonical_district_name,
    deduplicate_hospitals,
    split_bbox_into_overlapping_tiles,
)
from backend.main import app


def test_directory_districts_returns_all_38_tamil_nadu_districts():
    client = TestClient(app)
    res = client.get("/directory/districts")
    assert res.status_code == 200
    body = res.json()
    assert body["state"] == "Tamil Nadu"
    assert body["count"] == 38
    assert len(body["districts"]) == 38
    names = {d["name"] for d in body["districts"]}
    assert "Chennai" in names
    assert "Mayiladuthurai" in names
    assert "Kanniyakumari" in names
    assert len(TAMIL_NADU_DISTRICTS) == 38


def test_directory_hospitals_district_and_gps_with_odbl_attribution():
    fake_lookup = ProviderLookupResult(
        items=[
            {
                "id": "osm-node-101",
                "name": "Madurai District Public Hospital",
                "category": "Government",
                "district": "Madurai",
                "city": "Madurai",
                "pincode": "625020",
                "address": "Madurai, Tamil Nadu",
                "phone": None,
                "website": None,
                "operating_hours": "24/7",
                "specialties": ["General Medicine"],
                "latitude": 9.926,
                "longitude": 78.121,
                "distance_km": 0.4,
                "directions_url": "https://www.openstreetmap.org/directions?to=9.926,78.121",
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
        fetched_at="2026-12-10T06:00:00Z",
    )

    client = TestClient(app)
    with patch(
        "backend.main._OVERPASS_PROVIDER.search_facilities",
        new=AsyncMock(return_value=fake_lookup),
    ), patch(
        "backend.main._OSM_SEARCH_PROVIDER.search_facilities",
        new=AsyncMock(return_value=fake_lookup),
    ):
        res = client.get("/directory/hospitals?district=Madurai")
        assert res.status_code == 200
        body = res.json()
        assert body["district"] == "Madurai"
        assert body["search_mode"] == "district"
        assert body["attribution"] == OSM_ATTRIBUTION
        assert len(body["items"]) == 1
        assert body["items"][0]["verification_status"] == "unverified_public_map"

        gps_res = client.get("/directory/hospitals?lat=9.9252&lng=78.1198")
        assert gps_res.status_code == 200
        gps_body = gps_res.json()
        assert gps_body["search_mode"] == "gps"
        assert gps_body["detected_district"] == "Madurai"


def test_directory_hospitals_rejects_unknown_district():
    client = TestClient(app)
    res = client.get("/directory/hospitals?district=Atlantis")
    assert res.status_code == 400


def test_directory_doctors_separates_verified_db_and_unverified_osm_clinics():
    unavailable_lookup = ProviderLookupResult(
        items=[],
        provider="openstreetmap-overpass",
        status="unavailable",
        attribution=OSM_ATTRIBUTION,
        attribution_url=OSM_COPYRIGHT_URL,
        fetched_at="2026-12-10T06:00:00Z",
        note="OpenStreetMap Overpass lookup temporarily unavailable (ReadTimeout).",
    )
    client = TestClient(app)
    with patch(
        "backend.main._OVERPASS_PROVIDER.search_facilities",
        new=AsyncMock(return_value=unavailable_lookup),
    ), patch("backend.main.query_registered_doctors", return_value=[]):
        res = client.get("/directory/doctors?district=Chennai")
        assert res.status_code == 200
        body = res.json()
        assert body["verified_doctors"] == []
        assert body["public_clinics"] == []
        assert body["provider_status"] == "unavailable"
        assert "NOT verified individual doctors" in body["coverage_disclaimer"]


def test_thoothukudi_regression_tiling_aliases_dedup_and_provider_adapters():
    # Alias coverage for user test districts
    assert canonical_district_name("Kanyakumari") == "Kanniyakumari"
    assert canonical_district_name("Trichy") == "Tiruchirappalli"
    assert canonical_district_name("Tuticorin") == "Thoothukudi"

    # Large districts (e.g. Thoothukudi, Coimbatore) split into overlapping tiles
    thoothukudi_tiles = split_bbox_into_overlapping_tiles(TAMIL_NADU_DISTRICT_BBOXES["Thoothukudi"])
    assert len(thoothukudi_tiles) >= 2

    # Deduplication preserves officially_verified over public_map_unverified within 350m
    merged = deduplicate_hospitals(
        [
            {
                "id": "osm-node-1",
                "provider_id": "osm-node-1",
                "name": "Thoothukudi Government Medical College Hospital",
                "address": "Thoothukudi, Tamil Nadu",
                "latitude": 8.793,
                "longitude": 78.121,
                "distance_km": 1.2,
                "verification_status": "public_map_unverified",
            },
            {
                "id": "abdm-1",
                "provider_id": "abdm-1",
                "name": "Thoothukudi Government Medical College Hospital",
                "address": "Kamaraj Nagar, Thoothukudi",
                "latitude": 8.7935,
                "longitude": 78.1212,
                "distance_km": 1.2,
                "verification_status": "officially_verified",
            },
        ]
    )
    assert len(merged) == 1
    assert merged[0]["verification_status"] == "officially_verified"

    # Unconfigured optional adapters honestly report unconfigured without fabricating records
    import asyncio

    abdm = asyncio.run(
        AbdmHfrProvider().search_facilities(
            category="hospital", lat=8.7642, lng=78.1348, radius_meters=15000, district_hint="Thoothukudi", limit=20
        )
    )
    assert abdm.status == "unconfigured"
    assert abdm.items == []

    gplaces = asyncio.run(
        GooglePlacesHospitalProvider().search_facilities(
            category="hospital", lat=8.7642, lng=78.1348, radius_meters=15000, district_hint="Thoothukudi", limit=20
        )
    )
    assert gplaces.status == "unconfigured"
    assert gplaces.items == []

    # Thoothukudi endpoint returns counts, pagination, and diagnostics
    fake_osm = ProviderLookupResult(
        items=[
            {
                "id": "osm-node-701",
                "provider_id": "osm-node-701",
                "provider": "openstreetmap-overpass",
                "name": "Thoothukudi Government Medical College Hospital",
                "category": "Hospital",
                "ownership": "Government",
                "district": "Thoothukudi",
                "city": "Thoothukudi",
                "town": "Thoothukudi",
                "pincode": "628008",
                "address": "Thoothukudi, Tamil Nadu",
                "phone": None,
                "website": None,
                "operating_hours": "24/7",
                "specialties": [],
                "latitude": 8.79,
                "longitude": 78.12,
                "distance_km": 2.9,
                "directions_url": "https://www.openstreetmap.org/directions?to=8.79,78.12",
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
        fetched_at="2026-12-10T06:45:00Z",
        diagnostic=ProviderDiagnostic(
            provider="openstreetmap-overpass",
            status="ok",
            http_status=200,
            raw_count=1,
            parsed_count=1,
            cache_hit=False,
            duration_ms=500,
        ),
    )
    client = TestClient(app)
    with patch("backend.main._OVERPASS_PROVIDER.search_facilities", new=AsyncMock(return_value=fake_osm)), patch(
        "backend.main._OSM_SEARCH_PROVIDER.search_facilities", new=AsyncMock(return_value=fake_osm)
    ):
        res = client.get("/directory/hospitals?district=Thoothukudi&ownership=government")
        assert res.status_code == 200
        body = res.json()
        assert body["district"] == "Thoothukudi"
        assert body["counts"]["filtered_total"] == 1
        assert body["diagnostics"]["search_area"]["type"] == "bbox"
        assert body["diagnostics"]["search_area"]["tiles"] >= 2


def test_provider_outage_never_turns_into_empty_ok_and_serves_cached_fallback():
    import asyncio
    from backend import directory_providers as dp

    unavailable_overpass = ProviderLookupResult(
        items=[],
        provider="openstreetmap-overpass",
        status="unavailable",
        attribution=OSM_ATTRIBUTION,
        attribution_url=OSM_COPYRIGHT_URL,
        fetched_at="2026-12-10T08:00:00Z",
        note="All Overpass mirrors timed out.",
        diagnostic=ProviderDiagnostic(
            provider="openstreetmap-overpass",
            status="unavailable",
            http_status=502,
            raw_count=0,
            parsed_count=0,
            cache_hit=False,
            duration_ms=1200,
            error="HTTP502",
        ),
    )
    unavailable_nompho = ProviderLookupResult(
        items=[],
        provider="osm-nominatim-photon",
        status="unavailable",
        attribution=OSM_ATTRIBUTION,
        attribution_url=OSM_COPYRIGHT_URL,
        fetched_at="2026-12-10T08:00:00Z",
        note="Nominatim timed out.",
        diagnostic=ProviderDiagnostic(
            provider="osm-nominatim-photon",
            status="unavailable",
            http_status=None,
            raw_count=0,
            parsed_count=0,
            cache_hit=False,
            duration_ms=900,
            error="ReadTimeout",
        ),
    )

    client = TestClient(app)
    with patch(
        "backend.main._OVERPASS_PROVIDER.search_facilities",
        new=AsyncMock(return_value=unavailable_overpass),
    ), patch(
        "backend.main._OSM_SEARCH_PROVIDER.search_facilities",
        new=AsyncMock(return_value=unavailable_nompho),
    ):
        res = client.get("/directory/hospitals?district=Chengalpattu")
        assert res.status_code == 200
        body = res.json()
        assert body["provider_status"] == "unavailable"
        assert body["items"] == []
        assert len(body["diagnostics"]["errors"]) >= 2

    # Stale cache fallback test inside OverpassDirectoryProvider when live mirrors fail
    chengalpattu_bbox = TAMIL_NADU_DISTRICT_BBOXES["Chengalpattu"]
    cache_key = (
        f"hospital:bbox:{chengalpattu_bbox[0]:.2f},{chengalpattu_bbox[1]:.2f},"
        f"{chengalpattu_bbox[2]:.2f},{chengalpattu_bbox[3]:.2f}"
    )
    old_ts = 1000.0  # guaranteed expired vs _CACHE_TTL_SECONDS, within _DISK_STALE_TTL_SECONDS if mocked
    dp._OVERPASS_CACHE[cache_key] = (
        dp.time.time() - 3600,
        1,
        [
            {
                "id": "osm-node-cheng-1",
                "provider_id": "osm-node-cheng-1",
                "provider": "openstreetmap-overpass",
                "name": "Chengalpattu Medical College Hospital",
                "category": "Hospital",
                "ownership": "Government",
                "district": "Chengalpattu",
                "city": "Chengalpattu",
                "town": "Chengalpattu",
                "pincode": "603001",
                "address": "GST Road, Chengalpattu, Tamil Nadu",
                "phone": None,
                "website": None,
                "operating_hours": "24/7",
                "specialties": [],
                "latitude": 12.68,
                "longitude": 79.98,
                "distance_km": 1.4,
                "directions_url": "https://www.openstreetmap.org/directions?to=12.68,79.98",
                "verification_status": "public_map_unverified",
                "verification_label": "Public Map Listing (Unverified)",
                "source_name": OSM_ATTRIBUTION,
                "source_url": OSM_COPYRIGHT_URL,
                "last_verified_at": None,
            }
        ],
    )
    with patch(
        "backend.directory_providers._query_overpass_with_fallback",
        new=AsyncMock(return_value=(None, None, "overpass-api.de:HTTP502")),
    ):
        cached_res = asyncio.run(
            dp.OverpassDirectoryProvider().search_facilities(
                category="hospital",
                lat=12.692,
                lng=79.976,
                district_hint="Chengalpattu",
                bbox=chengalpattu_bbox,
            )
        )
        assert cached_res.status == "cached"
        assert cached_res.stale_fallback is True
        assert len(cached_res.items) == 1
        assert cached_res.items[0]["name"] == "Chengalpattu Medical College Hospital"
    dp._OVERPASS_CACHE.pop(cache_key, None)


def test_overpass_rejects_malformed_xhtml_and_google_places_paginates(monkeypatch):
    import asyncio
    import httpx
    from backend import directory_providers as dp

    class _FakeHtmlResp:
        status_code = 200
        headers = {"content-type": "text/html; charset=utf-8"}
        text = "<?xml version='1.0'?><html>Overpass error</html>"
        request = httpx.Request("POST", "https://overpass.kumi.systems/api/interpreter")

        def raise_for_status(self):
            return None

    class _FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, *args, **kwargs):
            return _FakeHtmlResp()

    with patch("backend.directory_providers.httpx.AsyncClient", _FakeClient):
        try:
            asyncio.run(
                dp._post_overpass_mirror(
                    "https://overpass.kumi.systems/api/interpreter",
                    "[out:json];node(1,2,3,4);out;",
                )
            )
            assert False, "Expected ValueError for XHTML error response"
        except ValueError as exc:
            assert "Non-JSON response" in str(exc)

    # Google Places pagination test with server-side test key (no real network call)
    monkeypatch.setattr(dp.GooglePlacesHospitalProvider, "_read_api_key", staticmethod(lambda: "test-server-key"))

    page1 = {
        "places": [
            {
                "id": "gp-1",
                "displayName": {"text": "Chengalpattu General Hospital"},
                "formattedAddress": "Chengalpattu, Tamil Nadu",
                "location": {"latitude": 12.69, "longitude": 79.97},
            }
        ],
        "nextPageToken": "PAGE_2_TOKEN",
    }
    page2 = {
        "places": [
            {
                "id": "gp-2",
                "displayName": {"text": "Sri Balaji Hospital, Chengalpattu"},
                "formattedAddress": "Tambaram-Chengalpattu Rd, Tamil Nadu",
                "location": {"latitude": 12.71, "longitude": 79.99},
            }
        ]
    }
    call_idx = {"n": 0}

    class _PagedGPlacesClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, url, json=None, headers=None):
            call_idx["n"] += 1
            payload = page1 if call_idx["n"] == 1 else page2

            class _Resp:
                status_code = 200
                request = httpx.Request("POST", url)

                def raise_for_status(self):
                    return None

                def json(self):
                    return payload

            return _Resp()

    with patch("backend.directory_providers.httpx.AsyncClient", _PagedGPlacesClient):
        res = asyncio.run(
            dp.GooglePlacesHospitalProvider().search_facilities(
                category="hospital",
                lat=12.692,
                lng=79.976,
                district_hint="Chengalpattu",
                limit=40,
            )
        )
        assert res.status == "ok"
        assert len(res.items) == 2
        assert res.diagnostic is not None and res.diagnostic.raw_count == 2

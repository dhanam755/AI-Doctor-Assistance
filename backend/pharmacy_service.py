from __future__ import annotations

import logging
from typing import Any

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .directory_providers import canonical_district_name, haversine_km

logger = logging.getLogger("ai_doctor.pharmacy")

_PHARMACIES_M04_BY_ENGINE: dict[int, bool] = {}
_INVENTORY_TABLE_BY_ENGINE: dict[int, bool] = {}

AVAILABILITY_UNVERIFIED_LABEL = "Availability not verified – Contact pharmacy"


def _has_pharmacies_m04(db: Session) -> bool:
    key = id(db.get_bind())
    cached = _PHARMACIES_M04_BY_ENGINE.get(key)
    if cached is not None:
        return cached
    try:
        cols = {row[0] for row in db.execute(text("SHOW COLUMNS FROM pharmacies")).fetchall()}
        present = {"district", "verification_status", "inventory_api_enabled"}.issubset(cols)
    except SQLAlchemyError:
        db.rollback()
        present = False
    _PHARMACIES_M04_BY_ENGINE[key] = present
    return present


def _has_inventory_table(db: Session) -> bool:
    key = id(db.get_bind())
    cached = _INVENTORY_TABLE_BY_ENGINE.get(key)
    if cached is not None:
        return cached
    try:
        db.execute(text("SELECT 1 FROM pharmacy_inventory LIMIT 1"))
        present = True
    except SQLAlchemyError:
        db.rollback()
        present = False
    _INVENTORY_TABLE_BY_ENGINE[key] = present
    return present


def query_registered_pharmacies(
    db: Session,
    *,
    district: str | None = None,
    city: str | None = None,
    pincode: str | None = None,
    search: str | None = None,
    origin_lat: float | None = None,
    origin_lng: float | None = None,
    limit: int = 40,
) -> list[dict[str, Any]]:
    """Reads real pharmacy rows from `ai_doctor_db.pharmacies` without inventing data."""
    has_m04 = _has_pharmacies_m04(db)
    if has_m04:
        sql = """
            SELECT id, name, license_number, phone, email, address, city, district, state,
                   pincode, latitude, longitude, operating_hours, services, is_24_hours,
                   home_delivery, verification_status, source_name, last_verified_at,
                   inventory_provider, inventory_api_enabled
            FROM pharmacies
            WHERE 1=1
        """
    else:
        sql = """
            SELECT id, name, license_number, phone, email, address, city, city AS district, state,
                   pincode, latitude, longitude, operating_hours, services, is_24_hours,
                   home_delivery, 'unverified' AS verification_status, NULL AS source_name,
                   NULL AS last_verified_at, NULL AS inventory_provider, 0 AS inventory_api_enabled
            FROM pharmacies
            WHERE 1=1
        """

    params: dict[str, Any] = {"limit": max(1, min(limit, 80))}
    if district:
        if has_m04:
            sql += " AND (LOWER(district) = LOWER(:district) OR LOWER(city) = LOWER(:district))"
        else:
            sql += " AND LOWER(city) = LOWER(:district)"
        params["district"] = district
    if city:
        sql += " AND LOWER(city) LIKE LOWER(:city)"
        params["city"] = f"%{city}%"
    if pincode:
        sql += " AND pincode = :pincode"
        params["pincode"] = pincode.strip()
    if search:
        sql += " AND (LOWER(name) LIKE LOWER(:q) OR LOWER(COALESCE(address, '')) LIKE LOWER(:q))"
        params["q"] = f"%{search}%"

    sql += " ORDER BY id DESC LIMIT :limit"

    try:
        rows = db.execute(text(sql), params).mappings().fetchall()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.warning("Registered pharmacies query failed: %s", type(exc).__name__)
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
        inv_enabled = bool(row["inventory_api_enabled"])
        results.append(
            {
                "id": f"db-pharmacy-{row['id']}",
                "pharmacy_db_id": int(row["id"]),
                "name": row["name"],
                "address": row["address"] or "Address not listed",
                "city": row["city"],
                "district": canonical_district_name(row["district"]) or row["district"] or row["city"],
                "pincode": row["pincode"],
                "phone": row["phone"],
                "operating_hours": row["operating_hours"] if ver_status == "verified" else None,
                "is_24_hours": bool(row["is_24_hours"]) if row["is_24_hours"] is not None else None,
                "home_delivery": bool(row["home_delivery"]) if row["home_delivery"] is not None else None,
                "latitude": lat_v,
                "longitude": lng_v,
                "distance_km": dist_km,
                "directions_url": (
                    f"https://www.openstreetmap.org/directions?to={lat_v},{lng_v}"
                    if (lat_v is not None and lng_v is not None)
                    else None
                ),
                "verification_status": ver_status,
                "verification_label": "Verified Pharmacy" if ver_status == "verified" else "Unverified Listing",
                "platform_status": "registered" if ver_status == "verified" else "pending" if ver_status == "pending" else "nearby",
                "platform_status_label": (
                    "Registered on Platform"
                    if ver_status == "verified"
                    else "Verification Pending"
                    if ver_status == "pending"
                    else "Platform Directory Entry"
                ),
                "source_name": row["source_name"] or "AI Doctor Pharmacy Registry (ai_doctor_db)",
                "last_verified_at": row["last_verified_at"].isoformat() if row["last_verified_at"] else None,
                "live_inventory_integrated": inv_enabled,
                "inventory_provider": row["inventory_provider"] if inv_enabled else None,
                "availability_status": "unverified",
                "availability_label": AVAILABILITY_UNVERIFIED_LABEL,
            }
        )

    if origin_lat is not None and origin_lng is not None:
        results.sort(key=lambda r: (r["distance_km"] is None, r["distance_km"] or 0.0))
    return results


def query_live_medicine_inventory(
    db: Session,
    *,
    medicine: str,
    district: str | None = None,
    pincode: str | None = None,
    limit: int = 30,
) -> tuple[bool, list[dict[str, Any]]]:
    """
    Queries verified live pharmacy inventory from `pharmacy_inventory`.
    Returns `(table_available, items)`.
    Strictly distinguishes `source_type == 'live_api'` from cached/manual/unverified entries.
    Never invents stock quantities or retail prices.
    """
    if not _has_inventory_table(db):
        return False, []

    has_m04 = _has_pharmacies_m04(db)
    district_col = "p.district" if has_m04 else "p.city"
    sql = f"""
        SELECT pi.id, pi.pharmacy_id, pi.medicine_name, pi.generic_name,
               pi.stock_status, pi.price_inr, pi.currency, pi.source_type,
               pi.provider_name, pi.last_updated_at,
               p.name AS pharmacy_name, p.address AS pharmacy_address,
               p.city AS pharmacy_city, {district_col} AS pharmacy_district,
               p.pincode AS pharmacy_pincode, p.phone AS pharmacy_phone,
               p.latitude, p.longitude
        FROM pharmacy_inventory pi
        INNER JOIN pharmacies p ON p.id = pi.pharmacy_id
        WHERE (LOWER(pi.medicine_name) LIKE LOWER(:q) OR LOWER(COALESCE(pi.generic_name, '')) LIKE LOWER(:q))
    """
    params: dict[str, Any] = {"q": f"%{medicine.strip()}%", "limit": max(1, min(limit, 50))}
    if district:
        sql += f" AND (LOWER({district_col}) = LOWER(:district) OR LOWER(p.city) = LOWER(:district))"
        params["district"] = district
    if pincode:
        sql += " AND p.pincode = :pincode"
        params["pincode"] = pincode.strip()

    sql += " ORDER BY pi.last_updated_at DESC LIMIT :limit"

    try:
        rows = db.execute(text(sql), params).mappings().fetchall()
    except SQLAlchemyError as exc:
        db.rollback()
        logger.warning("Pharmacy inventory query failed: %s", type(exc).__name__)
        return False, []

    status_labels = {
        "in_stock": "In stock",
        "out_of_stock": "Out of stock",
        "limited_stock": "Limited stock",
        "unverified": AVAILABILITY_UNVERIFIED_LABEL,
    }

    items: list[dict[str, Any]] = []
    for row in rows:
        is_live = str(row["source_type"] or "") == "live_api"
        stock_code = str(row["stock_status"] or "unverified") if is_live else "unverified"
        items.append(
            {
                "id": f"inv-{row['id']}",
                "pharmacy_id": int(row["pharmacy_id"]),
                "pharmacy_name": row["pharmacy_name"],
                "pharmacy_address": row["pharmacy_address"],
                "pharmacy_city": row["pharmacy_city"],
                "pharmacy_district": row["pharmacy_district"],
                "pharmacy_pincode": row["pharmacy_pincode"],
                "pharmacy_phone": row["pharmacy_phone"],
                "medicine_name": row["medicine_name"],
                "generic_name": row["generic_name"],
                "stock_status": stock_code,
                "stock_label": status_labels.get(stock_code, AVAILABILITY_UNVERIFIED_LABEL),
                "price_inr": float(row["price_inr"]) if (is_live and row["price_inr"] is not None) else None,
                "currency": row["currency"] or "INR",
                "is_live_verified": is_live,
                "source_type": str(row["source_type"] or "unverified"),
                "provider_name": row["provider_name"] if is_live else None,
                "last_updated_at": row["last_updated_at"].isoformat() if row["last_updated_at"] else None,
            }
        )
    return True, items

import type { TamilNaduHospital } from "./tamil-nadu-hospitals"

export type HospitalPlatformStatus = "registered" | "verified" | "pending" | "nearby"

export interface UnifiedHospitalRecord {
  id: string
  name: string
  category: string
  ownership: string
  district: string
  city: string
  town?: string
  pincode: string | null
  address: string
  phone: string | null
  website: string | null
  operatingHours: string | null
  specialties: string[]
  latitude: number
  longitude: number
  distanceKm: number | null
  directionsUrl: string
  platformStatus: HospitalPlatformStatus
  verificationStatus: string
  sourceName: string
  sourceUrl: string
  lastVerifiedAt: string | null
  verificationNote?: string
}

export function calculateHaversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const r = 6371.0
  const p1 = (lat1 * Math.PI) / 180
  const p2 = (lat2 * Math.PI) / 180
  const dp = ((lat2 - lat1) * Math.PI) / 180
  const dl = ((lng2 - lng1) * Math.PI) / 180
  const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2
  return Math.round(2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100
}

export function normalizeHospitalKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "")
}

export function mapInstitutionalHospitals(
  institutional: TamilNaduHospital[],
  origin: { lat: number; lng: number } | null,
  resolveDistrict?: (name: string) => { name: string; lat: number; lng: number } | null | undefined,
): UnifiedHospitalRecord[] {
  return institutional.map((h) => {
    const cityDist = resolveDistrict ? resolveDistrict(h.city) : null
    const lat = cityDist?.lat ?? 13.0827
    const lng = cityDist?.lng ?? 80.2707
    const distanceKm = origin ? calculateHaversineKm(origin.lat, origin.lng, lat, lng) : null
    return {
      id: h.id,
      name: h.name,
      category: h.type,
      ownership: h.type.toLowerCase().includes("government") ? "Government" : "Private",
      district: cityDist?.name ?? h.city,
      city: h.city,
      town: h.city,
      pincode: null,
      address: h.address,
      phone: null,
      website: h.officialWebsite,
      operatingHours: null,
      specialties: h.specialties,
      latitude: lat,
      longitude: lng,
      distanceKm,
      directionsUrl: `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${h.name}, ${h.city}, Tamil Nadu`)}`,
      platformStatus: "verified",
      verificationStatus: "officially_verified",
      sourceName: h.verificationNote || "Verified Official Hospital Website",
      sourceUrl: h.officialWebsite,
      lastVerifiedAt: null,
      verificationNote: h.verificationNote,
    }
  })
}

export interface RawDirectoryHospital {
  id: string
  name: string
  category: string
  ownership?: string
  district: string
  city: string
  town?: string
  pincode: string | null
  address: string
  phone: string | null
  website: string | null
  operating_hours: string | null
  specialties: string[]
  latitude: number
  longitude: number
  distance_km: number | null
  directions_url: string
  platform_status?: HospitalPlatformStatus
  verification_status: string
  source_name: string
  source_url: string
  last_verified_at: string | null
}

function rankStatus(status: HospitalPlatformStatus): number {
  switch (status) {
    case "registered":
      return 4
    case "verified":
      return 3
    case "pending":
      return 2
    default:
      return 1
  }
}

export function mergeAndSortUnifiedHospitals({
  institutional,
  externalItems,
  origin,
  resolveDistrict,
}: {
  institutional: TamilNaduHospital[]
  externalItems: RawDirectoryHospital[]
  origin: { lat: number; lng: number } | null
  resolveDistrict?: (name: string) => { name: string; lat: number; lng: number } | null | undefined
}): UnifiedHospitalRecord[] {
  const mappedInst = mapInstitutionalHospitals(institutional, origin, resolveDistrict)
  const mappedExt: UnifiedHospitalRecord[] = externalItems.map((it) => {
    const inferredStatus: HospitalPlatformStatus =
      it.platform_status ||
      (it.verification_status === "officially_verified" || it.verification_status === "verified"
        ? it.id.startsWith("db-hospital-")
          ? "registered"
          : "verified"
        : it.verification_status === "verification_pending" || it.verification_status === "pending"
          ? "pending"
          : "nearby")

    const computedDistance =
      typeof it.distance_km === "number"
        ? it.distance_km
        : origin && typeof it.latitude === "number" && typeof it.longitude === "number"
          ? calculateHaversineKm(origin.lat, origin.lng, it.latitude, it.longitude)
          : null

    return {
      id: it.id,
      name: it.name,
      category: it.category || "Hospital",
      ownership: it.ownership || "Private / Unspecified",
      district: it.district,
      city: it.city || it.district,
      town: it.town,
      pincode: it.pincode,
      address: it.address,
      phone: it.phone,
      website: it.website,
      operatingHours: it.operating_hours,
      specialties: Array.isArray(it.specialties) ? it.specialties : [],
      latitude: it.latitude,
      longitude: it.longitude,
      distanceKm: computedDistance,
      directionsUrl: it.directions_url,
      platformStatus: inferredStatus,
      verificationStatus: it.verification_status,
      sourceName: it.source_name,
      sourceUrl: it.source_url,
      lastVerifiedAt: it.last_verified_at,
    }
  })

  // Prefer higher-trust registered/verified records during deduplication
  const candidates = [...mappedInst, ...mappedExt].sort(
    (a, b) => rankStatus(b.platformStatus) - rankStatus(a.platformStatus),
  )

  const unique: UnifiedHospitalRecord[] = []
  for (const cand of candidates) {
    const key = normalizeHospitalKey(cand.name)
    const dup = unique.find((existing) => {
      if (existing.id === cand.id) return true
      const eKey = normalizeHospitalKey(existing.name)
      if (!key || !eKey) return false
      const nameOverlap = key === eKey || (key.length > 8 && eKey.length > 8 && (key.includes(eKey) || eKey.includes(key)))
      if (!nameOverlap) return false
      const distBetween = calculateHaversineKm(existing.latitude, existing.longitude, cand.latitude, cand.longitude)
      return distBetween <= 2.0 || existing.district.toLowerCase() === cand.district.toLowerCase()
    })
    if (!dup) {
      unique.push(cand)
    }
  }

  // Sort strictly by distance ascending (unknown distances last, tie-break by trust then name)
  unique.sort((a, b) => {
    const da = typeof a.distanceKm === "number" ? a.distanceKm : 99999
    const db = typeof b.distanceKm === "number" ? b.distanceKm : 99999
    if (Math.abs(da - db) > 0.01) return da - db
    const rankDiff = rankStatus(b.platformStatus) - rankStatus(a.platformStatus)
    if (rankDiff !== 0) return rankDiff
    return a.name.localeCompare(b.name)
  })

  return unique
}

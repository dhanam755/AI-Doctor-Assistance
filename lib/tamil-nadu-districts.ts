/**
 * All 38 official districts of Tamil Nadu with headquarters coordinates,
 * district bounding boxes (south, west, north, east), and Tamil names
 * for full district-wide hospital/pharmacy discovery and distance sorting.
 */

export interface TamilNaduDistrict {
  name: string
  nameTa: string
  lat: number
  lng: number
  /** [south, west, north, east] approximate district bounding box */
  bbox: readonly [number, number, number, number]
}

export const TAMIL_NADU_DISTRICTS: readonly TamilNaduDistrict[] = [
  { name: "Ariyalur", nameTa: "அரியலூர்", lat: 11.14, lng: 79.078, bbox: [10.90, 78.90, 11.42, 79.48] },
  { name: "Chengalpattu", nameTa: "செங்கல்பட்டு", lat: 12.692, lng: 79.976, bbox: [12.22, 79.68, 12.98, 80.26] },
  { name: "Chennai", nameTa: "சென்னை", lat: 13.0827, lng: 80.2707, bbox: [12.90, 80.12, 13.25, 80.34] },
  { name: "Coimbatore", nameTa: "கோயம்புத்தூர்", lat: 11.0168, lng: 76.9558, bbox: [10.22, 76.65, 11.40, 77.30] },
  { name: "Cuddalore", nameTa: "கடலூர்", lat: 11.748, lng: 79.7714, bbox: [11.18, 78.90, 11.95, 79.88] },
  { name: "Dharmapuri", nameTa: "தர்மபுரி", lat: 12.1211, lng: 78.1582, bbox: [11.78, 77.72, 12.48, 78.65] },
  { name: "Dindigul", nameTa: "திண்டுக்கல்", lat: 10.3673, lng: 77.9803, bbox: [10.05, 77.25, 10.82, 78.35] },
  { name: "Erode", nameTa: "ஈரோடு", lat: 11.341, lng: 77.7172, bbox: [11.08, 76.82, 11.88, 77.95] },
  { name: "Kallakurichi", nameTa: "கள்ளக்குறிச்சி", lat: 11.7384, lng: 78.9639, bbox: [11.45, 78.55, 12.10, 79.35] },
  { name: "Kancheepuram", nameTa: "காஞ்சிபுரம்", lat: 12.8342, lng: 79.7036, bbox: [12.55, 79.48, 13.05, 80.08] },
  { name: "Kanniyakumari", nameTa: "கன்னியாகுமரி", lat: 8.0883, lng: 77.5385, bbox: [8.06, 77.12, 8.58, 77.62] },
  { name: "Karur", nameTa: "கரூர்", lat: 10.9601, lng: 78.0766, bbox: [10.62, 77.75, 11.15, 78.50] },
  { name: "Krishnagiri", nameTa: "கிருஷ்ணகிரி", lat: 12.5186, lng: 78.2137, bbox: [12.12, 77.45, 12.85, 78.62] },
  { name: "Madurai", nameTa: "மதுரை", lat: 9.9252, lng: 78.1198, bbox: [9.55, 77.65, 10.22, 78.48] },
  { name: "Mayiladuthurai", nameTa: "மயிலாடுதுறை", lat: 11.1018, lng: 79.6526, bbox: [10.92, 79.48, 11.38, 79.88] },
  { name: "Nagapattinam", nameTa: "நாகப்பட்டினம்", lat: 10.7672, lng: 79.8449, bbox: [10.25, 79.60, 10.96, 79.92] },
  { name: "Namakkal", nameTa: "நாமக்கல்", lat: 11.2189, lng: 78.1677, bbox: [11.00, 77.78, 11.62, 78.52] },
  { name: "Nilgiris", nameTa: "நீலகிரி", lat: 11.4102, lng: 76.695, bbox: [11.18, 76.22, 11.70, 77.05] },
  { name: "Perambalur", nameTa: "பெரம்பலூர்", lat: 11.2342, lng: 78.8807, bbox: [11.04, 78.62, 11.48, 79.12] },
  { name: "Pudukkottai", nameTa: "புதுக்கோட்டை", lat: 10.3833, lng: 78.8001, bbox: [9.85, 78.42, 10.75, 79.28] },
  { name: "Ramanathapuram", nameTa: "இராமநாதபுரம்", lat: 9.3639, lng: 78.8395, bbox: [9.08, 78.28, 9.85, 79.45] },
  { name: "Ranipet", nameTa: "இராணிப்பேட்டை", lat: 12.9224, lng: 79.3324, bbox: [12.68, 79.15, 13.18, 79.72] },
  { name: "Salem", nameTa: "சேலம்", lat: 11.6643, lng: 78.146, bbox: [11.32, 77.65, 12.02, 78.82] },
  { name: "Sivaganga", nameTa: "சிவகங்கை", lat: 9.8433, lng: 78.4809, bbox: [9.55, 78.18, 10.25, 78.98] },
  { name: "Tenkasi", nameTa: "தென்காசி", lat: 8.9594, lng: 77.3161, bbox: [8.75, 77.05, 9.42, 77.78] },
  { name: "Thanjavur", nameTa: "தஞ்சாவூர்", lat: 10.787, lng: 79.1378, bbox: [10.12, 78.78, 11.15, 79.60] },
  { name: "Theni", nameTa: "தேனி", lat: 10.0104, lng: 77.4768, bbox: [9.58, 77.15, 10.25, 77.72] },
  { name: "Thoothukudi", nameTa: "தூத்துக்குடி", lat: 8.7642, lng: 78.1348, bbox: [8.32, 77.68, 9.35, 78.38] },
  { name: "Tiruchirappalli", nameTa: "திருச்சிராப்பள்ளி", lat: 10.7905, lng: 78.7047, bbox: [10.42, 78.28, 11.32, 79.12] },
  { name: "Tirunelveli", nameTa: "திருநெல்வேலி", lat: 8.7139, lng: 77.7567, bbox: [8.12, 77.22, 8.98, 78.02] },
  { name: "Tirupathur", nameTa: "திருப்பத்தூர்", lat: 12.495, lng: 78.5678, bbox: [12.22, 78.32, 12.85, 78.88] },
  { name: "Tiruppur", nameTa: "திருப்பூர்", lat: 11.1085, lng: 77.3411, bbox: [10.42, 77.08, 11.35, 77.90] },
  { name: "Tiruvallur", nameTa: "திருவள்ளூர்", lat: 13.1439, lng: 79.9086, bbox: [12.95, 79.55, 13.55, 80.35] },
  { name: "Tiruvannamalai", nameTa: "திருவண்ணாமலை", lat: 12.2253, lng: 79.0747, bbox: [11.95, 78.62, 12.78, 79.72] },
  { name: "Tiruvarur", nameTa: "திருவாரூர்", lat: 10.7661, lng: 79.6344, bbox: [10.32, 79.28, 11.02, 79.82] },
  { name: "Vellore", nameTa: "வேலூர்", lat: 12.9165, lng: 79.1325, bbox: [12.65, 78.72, 13.12, 79.28] },
  { name: "Viluppuram", nameTa: "விழுப்புரம்", lat: 11.9401, lng: 79.4861, bbox: [11.68, 79.08, 12.45, 80.02] },
  { name: "Virudhunagar", nameTa: "விருதுநகர்", lat: 9.568, lng: 77.9624, bbox: [9.18, 77.38, 9.78, 78.42] },
] as const

export const TAMIL_NADU_DISTRICT_NAMES: readonly string[] = TAMIL_NADU_DISTRICTS.map((d) => d.name)

const DISTRICT_ALIASES: Record<string, string> = {
  trichy: "Tiruchirappalli",
  tiruchy: "Tiruchirappalli",
  kanyakumari: "Kanniyakumari",
  tuticorin: "Thoothukudi",
  kanchipuram: "Kancheepuram",
  villupuram: "Viluppuram",
  tirupur: "Tiruppur",
  sivagangai: "Sivaganga",
  thiruvallur: "Tiruvallur",
  thiruvarur: "Tiruvarur",
  thiruvannamalai: "Tiruvannamalai",
  tiruppattur: "Tirupathur",
  ooty: "Nilgiris",
  "the nilgiris": "Nilgiris",
}

export function findDistrictByName(name: string | null | undefined): TamilNaduDistrict | null {
  if (!name) return null
  const normalized = name.trim().toLowerCase()
  const aliased = DISTRICT_ALIASES[normalized]
  if (aliased) {
    return TAMIL_NADU_DISTRICTS.find((d) => d.name === aliased) ?? null
  }
  return (
    TAMIL_NADU_DISTRICTS.find(
      (d) => d.name.toLowerCase() === normalized || d.nameTa === name.trim(),
    ) ?? null
  )
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c * 10) / 10
}

export function findNearestTamilNaduDistrict(lat: number, lng: number): {
  district: TamilNaduDistrict
  distanceKm: number
} {
  let nearest = TAMIL_NADU_DISTRICTS[2] // Chennai fallback
  let minDist = Number.POSITIVE_INFINITY
  for (const d of TAMIL_NADU_DISTRICTS) {
    const dist = haversineDistanceKm(lat, lng, d.lat, d.lng)
    if (dist < minDist) {
      minDist = dist
      nearest = d
    }
  }
  return { district: nearest, distanceKm: minDist }
}

export function buildDirectionsUrl(params: {
  lat?: number | null
  lng?: number | null
  name: string
  address?: string | null
}): string {
  if (typeof params.lat === "number" && typeof params.lng === "number") {
    return `https://www.openstreetmap.org/directions?to=${params.lat},${params.lng}`
  }
  const q = encodeURIComponent([params.name, params.address, "Tamil Nadu"].filter(Boolean).join(", "))
  return `https://www.openstreetmap.org/search?query=${q}`
}

"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  Building2,
  Clock,
  Loader2,
  MapPin,
  Navigation,
  PackageCheck,
  Phone,
  RefreshCw,
  Search,
} from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useSharedLocation } from "@/components/location-provider"
import { LocationSearchBar } from "@/components/location-search-bar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PharmacyListing {
  id: string
  name: string
  address: string
  district: string
  city?: string | null
  pincode?: string | null
  phone?: string | null
  operating_hours?: string | null
  distance_km?: number | null
  directions_url?: string | null
  platform_status?: "registered" | "pending" | "nearby"
  platform_status_label?: string
  verification_status: string
  verification_label: string
  source_name?: string
  live_inventory_integrated: boolean
  availability_label: string
}

interface NearbyPharmaciesResponse {
  district: string
  detected_district: string | null
  search_mode: string
  items?: PharmacyListing[]
  registered_pharmacies: PharmacyListing[]
  public_pharmacies: PharmacyListing[]
  counts?: {
    total: number
    registered: number
    nearby: number
  }
  provider_status: string
  stale_fallback?: boolean
  attribution: string
  attribution_url: string
  fetched_at: string | null
  note: string | null
  inventory_disclaimer: string
}

interface LiveInventoryItem {
  id: string
  pharmacy_name: string
  pharmacy_address: string
  pharmacy_district: string | null
  pharmacy_phone: string | null
  medicine_name: string
  generic_name: string | null
  stock_status: string
  stock_label: string
  price_inr: number | null
  currency: string
  is_live_verified: boolean
  provider_name: string | null
  last_updated_at: string | null
}

interface UnverifiedNearbyPharmacy {
  id: string
  pharmacy_name: string
  pharmacy_address: string
  pharmacy_district: string
  pharmacy_phone: string | null
  distance_km: number
  directions_url: string
  stock_status: string
  stock_label: string
  price_inr: number | null
  is_live_verified: boolean
  last_updated_at: string | null
}

interface AvailabilityResponse {
  medicine_query: string
  district: string
  live_inventory_connected: boolean
  verified_live_results: LiveInventoryItem[]
  unverified_nearby_pharmacies: UnverifiedNearbyPharmacy[]
  default_unavailable_label: string
  attribution: string
  attribution_url: string
  fetched_at: string | null
  openfda_notice: string
}

export function PharmacyAvailabilityPanel({ initialMedicine = "" }: { initialMedicine?: string }) {
  const { language } = useLanguage()
  const {
    district: sharedDistrict,
    locationQuery,
    coords: userCoords,
    maxDistanceKm,
    selectDistrict,
  } = useSharedLocation()

  const effectiveDistrict = sharedDistrict === "All Districts" ? "Chennai" : sharedDistrict

  const [subTab, setSubTab] = useState<"nearby" | "availability">("nearby")
  const [pincode, setPincode] = useState("")
  const [pharmacyQuery, setPharmacyQuery] = useState("")
  const [medicineQuery, setMedicineQuery] = useState(initialMedicine)
  const [radiusKm, setRadiusKm] = useState(12)
  const [retryNonce, setRetryNonce] = useState(0)

  const [nearbyData, setNearbyData] = useState<NearbyPharmaciesResponse | null>(null)
  const [availabilityData, setAvailabilityData] = useState<AvailabilityResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initialMedicine) {
      setMedicineQuery(initialMedicine)
    }
  }, [initialMedicine])

  useEffect(() => {
    const trimmedLoc = locationQuery.trim()
    if (/^\d{6}$/.test(trimmedLoc)) {
      setPincode(trimmedLoc)
    }
  }, [locationQuery])

  useEffect(() => {
    if (subTab !== "nearby") return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams({
          mode: "nearby",
          district: effectiveDistrict,
          radius_km: String(radiusKm),
        })
        if (pincode.trim()) params.set("pincode", pincode.trim())
        if (pharmacyQuery.trim()) params.set("q", pharmacyQuery.trim())
        if (maxDistanceKm) params.set("max_distance_km", maxDistanceKm)
        if (userCoords) {
          params.set("lat", String(userCoords.lat))
          params.set("lng", String(userCoords.lng))
        }
        const res = await fetch(`/api/pharmacies/?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data) {
          setError(data?.error || "Unable to load nearby pharmacies right now.")
          return
        }
        setNearbyData(data as NearbyPharmaciesResponse)
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setError("Pharmacy lookup service is temporarily unavailable.")
        }
      } finally {
        setLoading(false)
      }
    }, 250)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [subTab, effectiveDistrict, pincode, pharmacyQuery, maxDistanceKm, userCoords, radiusKm, retryNonce])

  const unifiedPharmacies = useMemo(() => {
    if (!nearbyData) return []
    const base =
      Array.isArray(nearbyData.items) && nearbyData.items.length > 0
        ? nearbyData.items
        : [...(nearbyData.registered_pharmacies || []), ...(nearbyData.public_pharmacies || [])]

    const maxD = maxDistanceKm ? Number(maxDistanceKm) : null
    const filtered = maxD && Number.isFinite(maxD) && maxD > 0
      ? base.filter((p) => typeof p.distance_km === "number" && p.distance_km <= maxD)
      : base

    return [...filtered].sort((a, b) => {
      const da = typeof a.distance_km === "number" ? a.distance_km : 99999
      const db = typeof b.distance_km === "number" ? b.distance_km : 99999
      return da - db
    })
  }, [nearbyData, maxDistanceKm])

  const handleCheckAvailability = async (e: React.FormEvent) => {
    e.preventDefault()
    if (medicineQuery.trim().length < 2) {
      setError(
        language === "ta"
          ? "குறைந்தது 2 எழுத்துகள் கொண்ட மருந்து பெயரை உள்ளிடவும்."
          : "Please enter at least 2 characters for the medicine name.",
      )
      return
    }
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({
        mode: "availability",
        medicine: medicineQuery.trim(),
        district: effectiveDistrict,
      })
      if (pincode.trim()) params.set("pincode", pincode.trim())
      if (userCoords) {
        params.set("lat", String(userCoords.lat))
        params.set("lng", String(userCoords.lng))
      }
      const res = await fetch(`/api/pharmacies/?${params.toString()}`, { cache: "no-store" })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data) {
        setError(data?.error || "Unable to check medicine availability right now.")
        return
      }
      setAvailabilityData(data as AvailabilityResponse)
    } catch {
      setError("Unable to reach the pharmacy availability service.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border border-[#e2e8f0] bg-white rounded-2xl shadow-xs">
        <CardHeader className="pb-3 space-y-3">
          <div>
            <CardTitle className="text-lg sm:text-xl font-semibold text-[#17191c] flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#0f766e]" />
              {language === "ta" ? "அருகிலுள்ள மருந்தகங்களைக் கண்டறியுங்கள்" : "Find Pharmacies Near You"}
            </CardTitle>
            <CardDescription className="text-sm text-[#4b5563] mt-1">
              {language === "ta"
                ? "உங்கள் பகுதியில் உள்ள மருந்தகங்களைக் கண்டறிந்து, மருந்து இருப்பை உறுதிப்படுத்த அவர்களைத் தொடர்பு கொள்ளுங்கள்."
                : "Discover pharmacies in your area and contact them to check medicine availability."}
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-xl sm:rounded-full border border-[#e2e8f0] bg-[#f8fafc] p-1 gap-1 sm:gap-0">
              <button
                type="button"
                onClick={() => setSubTab("nearby")}
                className={`px-3 sm:px-4 py-2 sm:py-1.5 rounded-lg sm:rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  subTab === "nearby" ? "bg-[#0f766e] text-white" : "text-[#4b5563] hover:text-[#17191c]"
                }`}
              >
                <Building2 className="h-3.5 w-3.5 inline mr-1.5" />
                {language === "ta" ? "அருகிலுள்ள மருந்தகங்கள்" : "Nearby Pharmacies"}
              </button>
              <button
                type="button"
                onClick={() => setSubTab("availability")}
                className={`px-3 sm:px-4 py-2 sm:py-1.5 rounded-lg sm:rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  subTab === "availability" ? "bg-[#0f766e] text-white" : "text-[#4b5563] hover:text-[#17191c]"
                }`}
              >
                <PackageCheck className="h-3.5 w-3.5 inline mr-1.5" />
                {language === "ta" ? "மருந்து இருப்பு சரிபார்ப்பு" : "Check Medicine Availability"}
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <LocationSearchBar idPrefix="pharmacy" includeAllDistricts={false} />

          {subTab === "nearby" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder={language === "ta" ? "அஞ்சல் குறியீடு (PIN எ.கா. 600001)" : "PIN code filter (optional)"}
                aria-label="Filter pharmacies by PIN code"
              />
              <Input
                value={pharmacyQuery}
                onChange={(e) => setPharmacyQuery(e.target.value)}
                placeholder={language === "ta" ? "மருந்தகம் அல்லது பகுதி பெயர்..." : "Search pharmacy name or street..."}
                aria-label="Search pharmacies by name or area"
              />
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                aria-label="Search radius"
                className="h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c]"
              >
                <option value={8}>{language === "ta" ? "சுற்றளவு: 8 km" : "Radius: 8 km"}</option>
                <option value={12}>{language === "ta" ? "சுற்றளவு: 12 km" : "Radius: 12 km"}</option>
                <option value={20}>{language === "ta" ? "சுற்றளவு: 20 km" : "Radius: 20 km"}</option>
                <option value={30}>{language === "ta" ? "சுற்றளவு: 30 km" : "Radius: 30 km"}</option>
              </select>
            </div>
          ) : (
            <form onSubmit={handleCheckAvailability} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
              <div className="md:col-span-2">
                <Input
                  value={medicineQuery}
                  onChange={(e) => setMedicineQuery(e.target.value)}
                  placeholder={
                    language === "ta"
                      ? "மருந்து பெயர் (எ.கா., Paracetamol, Metformin)"
                      : "Enter medicine name (e.g., Paracetamol, Metformin)"
                  }
                />
              </div>
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder={language === "ta" ? "PIN (விருப்பம்)" : "PIN code (optional)"}
              />
              <Button
                type="submit"
                disabled={loading}
                className="rounded-full bg-[#17191c] text-white hover:bg-[#17191c]/90"
              >
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
                {language === "ta" ? "கையிருப்பைச் சரிபார்" : "Check Availability"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {error && (
        <Alert className="border-amber-200 bg-amber-50 rounded-2xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
            <AlertDescription className="text-xs text-amber-900">{error}</AlertDescription>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setRetryNonce((n) => n + 1)}
            className="rounded-full h-8 text-xs bg-white"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            {language === "ta" ? "மீண்டும் முயற்சி" : "Retry"}
          </Button>
        </Alert>
      )}

      {subTab === "nearby" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-[#17191c]">
              {language === "ta"
                ? `${nearbyData?.district || effectiveDistrict} — அருகிலுள்ள மருந்தகங்கள் (${unifiedPharmacies.length})`
                : `Pharmacies Near ${nearbyData?.district || effectiveDistrict} (${unifiedPharmacies.length})`}
            </h3>
            {loading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#4b5563] bg-white border border-[#e5e7eb] px-3 py-1 rounded-full">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0f766e]" />
                {language === "ta" ? "தேடுகிறது..." : "Finding nearby pharmacies..."}
              </span>
            )}
          </div>

          {nearbyData?.provider_status === "unavailable" && unifiedPharmacies.length === 0 && (
            <Alert className="border-amber-200 bg-amber-50 rounded-2xl flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
                <AlertDescription className="text-xs text-amber-900">
                  {language === "ta"
                    ? "இருப்பிட வரைபட சேவை தற்காலிகமாக கிடைக்கவில்லை. தயவுசெய்து மீண்டும் முயற்சிக்கவும்."
                    : "Pharmacy location results are temporarily unavailable. Please retry or select another district."}
                </AlertDescription>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setRetryNonce((n) => n + 1)}
                className="rounded-full h-8 text-xs bg-white"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1" />
                {language === "ta" ? "மீண்டும் முயற்சி" : "Retry"}
              </Button>
            </Alert>
          )}

          {loading && !nearbyData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-44 rounded-2xl border border-[#ececec] bg-white animate-pulse p-5" />
              ))}
            </div>
          ) : unifiedPharmacies.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {unifiedPharmacies.map((p) => {
                const isRegistered = p.platform_status === "registered" || p.verification_status === "verified"
                return (
                  <Card key={p.id} className="border border-[#e2e8f0] hover:border-[#cbd5e1] transition-colors bg-white rounded-2xl flex flex-col justify-between overflow-hidden h-full shadow-2xs">
                    <CardHeader className="pb-2 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Badge variant="outline" className="bg-[#f0fdfa] text-[#0f766e] border-[#ccfbf1] text-[11px]">
                          {p.district}
                          {typeof p.distance_km === "number" ? ` · ${p.distance_km.toFixed(1)} km` : ""}
                        </Badge>
                        {isRegistered ? (
                          <Badge
                            variant="outline"
                            className="bg-emerald-50 text-emerald-800 border-emerald-200 text-[10px]"
                          >
                            {language === "ta" ? "சரிபார்க்கப்பட்ட மருந்தகம்" : "Verified Pharmacy"}
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="bg-[#f8fafc] text-[#475569] border-[#e2e8f0] text-[10px]"
                          >
                            {language === "ta" ? "அருகிலுள்ள பட்டியல்" : "Directory Listing"}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base font-semibold text-[#17191c] leading-snug">{p.name}</CardTitle>
                      <CardDescription className="text-xs text-[#4b5563] flex items-start gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#0f766e]" />
                        <span>{p.address}</span>
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col justify-between gap-3 text-xs text-[#4b5563]">
                      <div className="space-y-1.5">
                        {p.phone && (
                          <p className="flex items-center gap-1.5">
                            <Phone className="h-3 w-3 shrink-0 text-[#0f766e]" />
                            <a href={`tel:${p.phone}`} className="underline font-medium text-[#17191c]">
                              {p.phone}
                            </a>
                          </p>
                        )}
                        {p.operating_hours && (
                          <p className="flex items-center gap-1.5">
                            <Clock className="h-3 w-3 shrink-0 text-[#0f766e]" />
                            <span>{p.operating_hours}</span>
                          </p>
                        )}
                        <div className="bg-[#fffbeb] border border-[#fde68a] rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#92400e]">
                          {p.availability_label || "Availability not verified – Contact pharmacy"}
                        </div>
                      </div>

                      {p.directions_url && (
                        <a href={p.directions_url} target="_blank" rel="noopener noreferrer" className="block pt-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full min-w-0 rounded-full border-[#e2e8f0] bg-white text-[#17191c] hover:bg-[#f8fafc]"
                          >
                            <Navigation className="h-3.5 w-3.5 mr-1.5 shrink-0 text-[#0f766e]" />
                            <span className="truncate">{language === "ta" ? "வழிகாட்டி" : "Directions"}</span>
                          </Button>
                        </a>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card className="border border-[#ececec] bg-[#fafafb] rounded-2xl">
              <CardContent className="p-6 text-center space-y-3 text-sm text-[#777b86]">
                <p>
                  {nearbyData?.note ||
                    (language === "ta"
                      ? "இந்தத் தேடலுக்குப் பொருந்தும் மருந்தகங்கள் எதுவும் கிடைக்கவில்லை. சுற்றளவை அதிகரிக்கவும் அல்லது வேறு மாவட்டத்தைத் தேர்ந்தெடுக்கவும்."
                      : "No pharmacies matched this location/filter. Try expanding the search radius or clearing PIN/text filters.")}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setPincode("")
                      setPharmacyQuery("")
                      setRadiusKm(25)
                    }}
                    className="rounded-full bg-white text-[#17191c]"
                  >
                    {language === "ta" ? "சுற்றளவை விரிவாக்கு (25 km)" : "Expand Search (25 km)"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setPincode("")
                      setPharmacyQuery("")
                      selectDistrict("Chennai")
                    }}
                    className="rounded-full bg-white text-[#17191c]"
                  >
                    {language === "ta" ? "சென்னைக்கு மாற்று" : "Switch to Chennai"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="text-[11px] text-[#777b86] flex flex-wrap items-center justify-between gap-2 bg-[#fafafb] border border-[#ececec] rounded-xl px-3.5 py-2">
            <span>{nearbyData?.inventory_disclaimer || "Availability not verified – Contact pharmacy"}</span>
            <a
              href={nearbyData?.attribution_url || "https://www.openstreetmap.org/copyright"}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-[#17191c] whitespace-nowrap"
            >
              {nearbyData?.attribution || "© OpenStreetMap contributors (ODbL)"}
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {!availabilityData ? (
            <Card className="border border-[#ececec] bg-[#fafafb] rounded-2xl">
              <CardContent className="p-6 text-center text-sm text-[#777b86]">
                {language === "ta"
                  ? "மேலே மருந்து பெயரை உள்ளிட்டு 'கையிருப்பைச் சரிபார்' பொத்தானை அழுத்தவும்."
                  : "Enter a medicine name above and click Check Availability to inspect verified pharmacy inventory or find nearby pharmacies to contact."}
              </CardContent>
            </Card>
          ) : (
            <>
              {availabilityData.verified_live_results.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-lg font-serif text-[#17191c]">
                    {language === "ta" ? "சரிபார்க்கப்பட்ட நேரடி கையிருப்பு" : "Verified Live Pharmacy Inventory"}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availabilityData.verified_live_results.map((item) => (
                      <Card key={item.id} className="border border-emerald-200 bg-white rounded-2xl">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between gap-2">
                            <Badge className="bg-emerald-100 text-emerald-900 border-none text-xs">
                              {item.stock_label}
                            </Badge>
                            {item.price_inr !== null && (
                              <span className="text-sm font-semibold text-[#17191c]">₹{item.price_inr.toFixed(2)}</span>
                            )}
                          </div>
                          <CardTitle className="text-base font-serif text-[#17191c]">{item.pharmacy_name}</CardTitle>
                          <CardDescription className="text-xs text-[#777b86]">{item.pharmacy_address}</CardDescription>
                        </CardHeader>
                        <CardContent className="text-xs text-[#777b86] space-y-1">
                          <p>Medicine: {item.medicine_name}</p>
                          {item.last_updated_at && <p>Last updated: {item.last_updated_at}</p>}
                          {item.pharmacy_phone && (
                            <p>
                              Contact:{" "}
                              <a href={`tel:${item.pharmacy_phone}`} className="underline text-[#17191c]">
                                {item.pharmacy_phone}
                              </a>
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <Alert className="border border-amber-200 bg-amber-50 rounded-2xl">
                  <AlertTriangle className="h-4 w-4 text-amber-800" />
                  <AlertDescription className="text-xs text-amber-900">
                    <strong>{availabilityData.default_unavailable_label || "Availability not verified – Contact pharmacy"}</strong> —{" "}
                    {language === "ta"
                      ? `"${availabilityData.medicine_query}" மருந்திற்கு நேரடி மருந்தக கையிருப்பு இணைப்பு இல்லை. கீழே உள்ள அருகிலுள்ள மருந்தகங்களை நேரடியாகத் தொடர்பு கொள்ளவும்.`
                      : `No pharmacy in ${availabilityData.district} has an active live inventory integration for "${availabilityData.medicine_query}". Contact nearby pharmacies directly below to confirm stock and price.`}
                  </AlertDescription>
                </Alert>
              )}

              {availabilityData.unverified_nearby_pharmacies.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availabilityData.unverified_nearby_pharmacies.map((p) => (
                    <Card key={p.id} className="border border-[#ececec] bg-white rounded-2xl overflow-hidden h-full">
                      <CardHeader className="pb-2 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="outline" className="bg-[#f2f2f3] text-[#17191c] border-none text-[11px]">
                            {p.pharmacy_district} · {p.distance_km} km
                          </Badge>
                        </div>
                        <CardTitle className="text-base font-serif text-[#17191c]">{p.pharmacy_name}</CardTitle>
                        <CardDescription className="text-xs text-[#777b86]">{p.pharmacy_address}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2 text-xs">
                        <p className="font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                          {p.stock_label || "Availability not verified – Contact pharmacy"}
                        </p>
                        {p.pharmacy_phone && (
                          <p className="text-[#777b86]">
                            <Phone className="h-3 w-3 inline mr-1" />
                            <a href={`tel:${p.pharmacy_phone}`} className="underline text-[#17191c]">
                              {p.pharmacy_phone}
                            </a>
                          </p>
                        )}
                        <a href={p.directions_url} target="_blank" rel="noopener noreferrer" className="block">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full min-w-0 rounded-full border-[#ececec] bg-white text-[#17191c]"
                          >
                            <Navigation className="h-3.5 w-3.5 mr-1.5 shrink-0" />
                            <span className="truncate">{language === "ta" ? "வழிகாட்டி" : "Directions"}</span>
                          </Button>
                        </a>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-[#777b86] bg-[#fafafb] border border-[#ececec] rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {language === "ta"
                    ? "நேரடி மருந்தக கையிருப்பு மற்றும் விலை சரிபார்க்கப்படவில்லை. நேரடியாக மருந்தகத்தைத் தொடர்பு கொள்ளவும்."
                    : "Availability not verified – Contact pharmacy directly to confirm stock and pricing."}
                </span>
                <a
                  href={availabilityData.attribution_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#17191c]"
                >
                  {availabilityData.attribution}
                </a>
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}

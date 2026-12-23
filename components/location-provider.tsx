"use client"

import * as React from "react"
import { findDistrictByName, findNearestTamilNaduDistrict, TAMIL_NADU_DISTRICTS } from "@/lib/tamil-nadu-districts"
import { useLanguage } from "@/components/language-provider"

const LOCATION_STORAGE_KEY = "ai-doctor-location-v1"

export interface Coords {
  lat: number
  lng: number
}

export type GeoPermissionStatus = "idle" | "requesting" | "granted" | "denied" | "unsupported"

interface PersistedLocation {
  district: string
  locationQuery: string
  coords: Coords | null
  resolvedLabel: string | null
  maxDistanceKm: string
}

interface LocationContextValue {
  district: string
  locationQuery: string
  coords: Coords | null
  resolvedLabel: string | null
  geoStatus: GeoPermissionStatus
  geoMessage: string | null
  maxDistanceKm: string
  isResolvingLocation: boolean
  effectiveOrigin: Coords
  setLocationQuery: (q: string) => void
  setMaxDistanceKm: (val: string) => void
  selectDistrict: (districtName: string) => void
  requestCurrentLocation: () => void
  resolveLocationInput: (rawQuery?: string) => Promise<{
    district: string
    coords: Coords | null
    label: string | null
  }>
  clearCoords: () => void
}

const LocationContext = React.createContext<LocationContextValue | null>(null)

function getDistrictCenter(districtName: string): Coords {
  const found = findDistrictByName(districtName) || findDistrictByName("Chennai")
  if (found) {
    return { lat: found.lat, lng: found.lng }
  }
  return { lat: TAMIL_NADU_DISTRICTS[0].lat, lng: TAMIL_NADU_DISTRICTS[0].lng }
}

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const { language } = useLanguage()

  const [district, setDistrict] = React.useState<string>("All Districts")
  const [locationQuery, setLocationQuery] = React.useState<string>("")
  const [coords, setCoords] = React.useState<Coords | null>(null)
  const [resolvedLabel, setResolvedLabel] = React.useState<string | null>(null)
  const [geoStatus, setGeoStatus] = React.useState<GeoPermissionStatus>("idle")
  const [geoMessage, setGeoMessage] = React.useState<string | null>(null)
  const [maxDistanceKm, setMaxDistanceKm] = React.useState<string>("")
  const [isResolvingLocation, setIsResolvingLocation] = React.useState(false)
  const geocodeAbortRef = React.useRef<AbortController | null>(null)

  React.useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const raw = window.localStorage.getItem(LOCATION_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as Partial<PersistedLocation>
      if (parsed.district && (parsed.district === "All Districts" || findDistrictByName(parsed.district))) {
        setDistrict(parsed.district)
      }
      if (typeof parsed.locationQuery === "string") setLocationQuery(parsed.locationQuery)
      if (
        parsed.coords &&
        typeof parsed.coords.lat === "number" &&
        typeof parsed.coords.lng === "number" &&
        Number.isFinite(parsed.coords.lat) &&
        Number.isFinite(parsed.coords.lng)
      ) {
        setCoords(parsed.coords)
      }
      if (typeof parsed.resolvedLabel === "string") setResolvedLabel(parsed.resolvedLabel)
      if (typeof parsed.maxDistanceKm === "string") setMaxDistanceKm(parsed.maxDistanceKm)
    } catch {
      // ignore corrupted storage
    }
  }, [])

  React.useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const payload: PersistedLocation = {
        district,
        locationQuery,
        coords,
        resolvedLabel,
        maxDistanceKm,
      }
      window.localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // ignore storage errors
    }
  }, [coords, district, locationQuery, maxDistanceKm, resolvedLabel])

  const selectDistrict = React.useCallback((nextDistrict: string) => {
    setDistrict(nextDistrict)
    setCoords(null)
    setGeoStatus("idle")
    setGeoMessage(null)
    setResolvedLabel(nextDistrict === "All Districts" ? null : `${nextDistrict}, Tamil Nadu`)
  }, [])

  const clearCoords = React.useCallback(() => {
    setCoords(null)
    setGeoStatus("idle")
    setGeoMessage(null)
    setLocationQuery("")
    setResolvedLabel(district === "All Districts" ? null : `${district}, Tamil Nadu`)
  }, [district])

  const requestCurrentLocation = React.useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus("unsupported")
      setGeoMessage(
        language === "ta"
          ? "இந்த உலாவியில் இருப்பிட சேவை கிடைக்கவில்லை. கீழே உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்."
          : "Geolocation is not supported in this browser. Please choose a district or enter a place/PIN manually.",
      )
      return
    }
    setGeoStatus("requesting")
    setGeoMessage(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude
        const lng = pos.coords.longitude
        const nearest = findNearestTamilNaduDistrict(lat, lng)
        const nextCoords = { lat, lng }
        setCoords(nextCoords)
        setDistrict(nearest.district.name)
        setResolvedLabel(
          language === "ta"
            ? `${nearest.district.nameTa} (${nearest.district.name}) • GPS`
            : `${nearest.district.name} (${nearest.distanceKm.toFixed(1)} km from center) • GPS`,
        )
        setGeoStatus("granted")
        setGeoMessage(
          language === "ta"
            ? `இருப்பிடம் கண்டறியப்பட்டது: ${nearest.district.nameTa} (${nearest.district.name}). தூர அடிப்படையில் வரிசைப்படுத்தப்பட்டது.`
            : `Location detected near ${nearest.district.name} district. Sorted by distance.`,
        )
      },
      (err) => {
        setGeoStatus("denied")
        setGeoMessage(
          err.code === err.PERMISSION_DENIED
            ? language === "ta"
              ? "இருப்பிட அனுமதி மறுக்கப்பட்டது. கீழே மாவட்டத்தை அல்லது நகரம்/PIN குறியீட்டை உள்ளிடவும்."
              : "Location permission denied. Select any Tamil Nadu district or search by city, area, or PIN code."
            : language === "ta"
              ? "இருப்பிடத்தைக் கண்டறிய முடியவில்லை. மாவட்டத்தை கைமுறையாகத் தேர்ந்தெடுக்கவும்."
              : "Unable to determine your location right now. Please enter a city, area, PIN code, or district.",
        )
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }, [language])

  const resolveLocationInput = React.useCallback(
    async (rawQuery?: string) => {
      const q = (typeof rawQuery === "string" ? rawQuery : locationQuery).trim()
      if (q.length < 2) {
        const fallbackDistrict = district === "All Districts" ? "Chennai" : district
        return {
          district: fallbackDistrict,
          coords,
          label: resolvedLabel,
        }
      }

      // Direct district match skips remote geocode completely
      const directDist = findDistrictByName(q)
      if (directDist) {
        const nextCoords = { lat: directDist.lat, lng: directDist.lng }
        const label = language === "ta" ? `${directDist.nameTa} (${directDist.name})` : `${directDist.name}, Tamil Nadu`
        setDistrict(directDist.name)
        setCoords(nextCoords)
        setResolvedLabel(label)
        setGeoMessage(null)
        return { district: directDist.name, coords: nextCoords, label }
      }

      if (geocodeAbortRef.current) {
        geocodeAbortRef.current.abort()
      }
      const controller = new AbortController()
      geocodeAbortRef.current = controller
      setIsResolvingLocation(true)

      try {
        const params = new URLSearchParams({ type: "geocode", q })
        if (district && district !== "All Districts") params.set("district", district)
        const res = await fetch(`/api/directory/?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        })
        const data = res.ok ? await res.json().catch(() => null) : null
        if (data && typeof data.latitude === "number" && typeof data.longitude === "number") {
          const nextCoords = { lat: data.latitude, lng: data.longitude }
          const nextDist = (typeof data.district === "string" && data.district) || district
          const label = (typeof data.display_name === "string" && data.display_name.split(",").slice(0, 3).join(", ")) || q
          if (nextDist && findDistrictByName(nextDist)) {
            setDistrict(nextDist)
          }
          setCoords(nextCoords)
          setResolvedLabel(label)
          setGeoMessage(null)
          return { district: nextDist || "Chennai", coords: nextCoords, label }
        }
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") {
          return { district, coords, label: resolvedLabel }
        }
      } finally {
        setIsResolvingLocation(false)
      }

      const fallbackName = district === "All Districts" ? "Chennai" : district
      return { district: fallbackName, coords, label: resolvedLabel }
    },
    [coords, district, language, locationQuery, resolvedLabel],
  )

  const effectiveOrigin = React.useMemo(
    () => coords || getDistrictCenter(district === "All Districts" ? "Chennai" : district),
    [coords, district],
  )

  const value = React.useMemo<LocationContextValue>(
    () => ({
      district,
      locationQuery,
      coords,
      resolvedLabel,
      geoStatus,
      geoMessage,
      maxDistanceKm,
      isResolvingLocation,
      effectiveOrigin,
      setLocationQuery,
      setMaxDistanceKm,
      selectDistrict,
      requestCurrentLocation,
      resolveLocationInput,
      clearCoords,
    }),
    [
      clearCoords,
      coords,
      district,
      effectiveOrigin,
      geoMessage,
      geoStatus,
      isResolvingLocation,
      locationQuery,
      maxDistanceKm,
      requestCurrentLocation,
      resolveLocationInput,
      resolvedLabel,
      selectDistrict,
    ],
  )

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export function useSharedLocation() {
  const ctx = React.useContext(LocationContext)
  if (!ctx) {
    throw new Error("useSharedLocation must be used within LocationProvider")
  }
  return ctx
}

"use client"

import type React from "react"
import { Loader2, MapPin, Navigation, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TAMIL_NADU_DISTRICTS } from "@/lib/tamil-nadu-districts"
import { useLanguage } from "@/components/language-provider"
import { useSharedLocation } from "@/components/location-provider"

export function LocationSearchBar({
  includeAllDistricts = true,
  onLocationResolved,
  idPrefix = "shared",
}: {
  includeAllDistricts?: boolean
  onLocationResolved?: () => void
  idPrefix?: string
}) {
  const { language } = useLanguage()
  const {
    district,
    locationQuery,
    coords,
    resolvedLabel,
    geoStatus,
    geoMessage,
    maxDistanceKm,
    isResolvingLocation,
    setLocationQuery,
    setMaxDistanceKm,
    selectDistrict,
    requestCurrentLocation,
    resolveLocationInput,
    clearCoords,
  } = useSharedLocation()

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await resolveLocationInput(locationQuery)
    onLocationResolved?.()
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4b5563]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#17191c]">
            <MapPin className="h-3.5 w-3.5 text-[#059669]" />
            {language === "ta" ? "தேர்ந்தெடுத்த இருப்பிடம்:" : "Active Location:"}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#fafafb] border border-[#e5e7eb] text-[#17191c]">
            <span>
              {resolvedLabel ||
                (district === "All Districts"
                  ? language === "ta"
                    ? "அனைத்து மாவட்டங்களும் (38)"
                    : "All Tamil Nadu Districts (38)"
                  : `${district}, Tamil Nadu`)}
            </span>
            {coords && (
              <button
                type="button"
                onClick={clearCoords}
                aria-label={language === "ta" ? "இருப்பிடத்தை அழி" : "Clear resolved coordinates"}
                className="text-[#777b86] hover:text-[#17191c]"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={geoStatus === "requesting"}
          onClick={() => {
            requestCurrentLocation()
            onLocationResolved?.()
          }}
          className="rounded-full border-[#d1d5db] bg-white text-[#17191c] hover:bg-[#f4f5f7]"
        >
          {geoStatus === "requesting" ? (
            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
          ) : (
            <Navigation className="h-3.5 w-3.5 mr-1.5 text-[#059669]" />
          )}
          {geoStatus === "granted"
            ? language === "ta"
              ? "தற்போதைய இடம் (புதுப்பி)"
              : "Current Location Active"
            : language === "ta"
              ? "தற்போதைய இடத்தைப் பயன்படுத்து"
              : "Use Current Location"}
        </Button>
      </div>

      <form onSubmit={handleResolveSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
        <div className="md:col-span-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#777b86]" />
            <Input
              id={`${idPrefix}-location-input`}
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder={
                language === "ta"
                  ? "நகரம், பகுதி அல்லது PIN குறியீடு (எ.கா. 600001, மதுரை)..."
                  : "City, area, town, or 6-digit PIN code..."
              }
              className="pl-9 bg-white"
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            disabled={isResolvingLocation || locationQuery.trim().length < 2}
            className="rounded-xl border-[#d1d5db] bg-white text-[#17191c] shrink-0"
          >
            {isResolvingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : language === "ta" ? "செல்" : "Set"}
          </Button>
        </div>

        <div className="md:col-span-4">
          <label htmlFor={`${idPrefix}-district-select`} className="sr-only">
            {language === "ta" ? "தமிழ்நாடு மாவட்டம்" : "Tamil Nadu District"}
          </label>
          <select
            id={`${idPrefix}-district-select`}
            value={district}
            onChange={(e) => {
              selectDistrict(e.target.value)
              onLocationResolved?.()
            }}
            className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c]"
          >
            {includeAllDistricts && (
              <option value="All Districts">
                {language === "ta" ? "அனைத்து 38 மாவட்டங்கள்" : "All 38 Tamil Nadu Districts"}
              </option>
            )}
            {TAMIL_NADU_DISTRICTS.map((d) => (
              <option key={d.name} value={d.name}>
                {language === "ta" ? `${d.nameTa} (${d.name})` : d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor={`${idPrefix}-distance-select`} className="sr-only">
            {language === "ta" ? "அதிகபட்ச தூரம்" : "Maximum Distance"}
          </label>
          <select
            id={`${idPrefix}-distance-select`}
            value={maxDistanceKm}
            onChange={(e) => setMaxDistanceKm(e.target.value)}
            className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c]"
          >
            <option value="">{language === "ta" ? "எந்தத் தூரமும்" : "Any Distance"}</option>
            <option value="5">≤ 5 km</option>
            <option value="15">≤ 15 km</option>
            <option value="30">≤ 30 km</option>
            <option value="60">≤ 60 km</option>
          </select>
        </div>
      </form>

      {geoMessage && (
        <p className="text-xs text-[#4b5563] bg-[#fafafb] border border-[#e5e7eb] rounded-xl px-3 py-2">{geoMessage}</p>
      )}
    </div>
  )
}

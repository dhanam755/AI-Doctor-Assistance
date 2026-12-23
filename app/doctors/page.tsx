"use client"

import type React from "react"
import { Suspense, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import DoctorsLoading from "./loading"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Stethoscope,
  Search,
  MapPin,
  ExternalLink,
  Building2,
  Calendar,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader2,
  ClipboardCheck,
  Navigation,
  Phone,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { useSharedLocation } from "@/components/location-provider"
import { LocationSearchBar } from "@/components/location-search-bar"
import { useLanguage } from "@/components/language-provider"
import { formatAppointmentStatusLabel } from "@/lib/i18n"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import {
  filterTamilNaduHospitals,
  TAMIL_NADU_CITIES,
  TAMIL_NADU_HOSPITALS,
  type TamilNaduHospital,
} from "@/lib/tamil-nadu-hospitals"
import { mergeAndSortUnifiedHospitals, type UnifiedHospitalRecord } from "@/lib/location-merge"
import {
  findDistrictByName,
} from "@/lib/tamil-nadu-districts"
import { validateAppointmentRequest } from "@/lib/appointment-validation"

interface DirectoryFacilityItem {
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
  distance_km: number
  directions_url: string
  verification_status: string
  verification_label: string
  platform_status?: "registered" | "verified" | "pending" | "nearby"
  source_name: string
  source_url: string
  last_verified_at: string | null
}

interface ProviderDiagnosticItem {
  provider: string
  status: string
  http_status: number | null
  raw_count: number
  parsed_count: number
  cache_hit: boolean
  stale_fallback?: boolean
  duration_ms: number
  error: string | null
  note: string | null
}

interface RegisteredDoctorItem {
  id: string
  doctor_name: string
  specialization: string
  qualification: string | null
  hospital_or_clinic: string | null
  address: string | null
  city: string | null
  district: string | null
  pincode: string | null
  contact_phone: string | null
  availability: string | null
  distance_km: number | null
  directions_url: string | null
  verification_status: string
  verification_label: string
  platform_status?: "registered" | "verified" | "pending" | "nearby"
  source_name: string
  last_verified_at: string | null
}

interface HospitalsDirectoryResponse {
  district: string
  detected_district: string | null
  search_mode: string
  provider: string
  provider_status: string
  stale_fallback?: boolean
  attribution: string
  attribution_url: string
  fetched_at: string | null
  note: string | null
  coverage_disclaimer: string
  counts?: {
    merged_unique: number
    filtered_total: number
    returned: number
    verified_count: number
    pending_count: number
    unverified_count: number
  }
  pagination?: {
    page: number
    page_size: number
    total: number
    has_more: boolean
  }
  diagnostics?: {
    selected_district: string
    latitude: number
    longitude: number
    providers: ProviderDiagnosticItem[]
    errors: string[]
  }
  items: DirectoryFacilityItem[]
}

interface DoctorsDirectoryResponse {
  district: string
  detected_district: string | null
  search_mode: string
  verified_doctors: RegisteredDoctorItem[]
  unverified_registered_doctors: RegisteredDoctorItem[]
  public_clinics: DirectoryFacilityItem[]
  provider: string
  provider_status: string
  stale_fallback?: boolean
  attribution: string
  attribution_url: string
  fetched_at: string | null
  note: string | null
  coverage_disclaimer: string
}

interface PublicAppointmentRecord {
  reference_id: string
  patient_initials: string
  masked_contact: string
  hospital_name: string
  hospital_city: string
  doctor_name: string
  specialty: string
  preferred_date: string
  preferred_time: string
  status: string
  created_at: string
}

const ALL_SPECIALTIES = [
  "All Specialties",
  "General Medicine",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Ophthalmology",
  "Oncology",
  "Dermatology",
  "Nephrology",
  "Urology",
  "Pulmonology",
  "Endocrinology",
  "Psychiatry",
  "Dentistry",
]

export default function DoctorsPage() {
  return (
    <Suspense fallback={<DoctorsLoading />}>
      <DoctorsPageContent />
    </Suspense>
  )
}

function DoctorsPageContent() {
  const { language, t } = useLanguage()
  const searchParams = useSearchParams()

  // Shared location state persisted across Hospitals & Pharmacies
  const {
    district: selectedDistrict,
    locationQuery,
    coords: userCoords,
    maxDistanceKm,
    effectiveOrigin,
    selectDistrict,
  } = useSharedLocation()

  // Directory filters
  const [directoryTab, setDirectoryTab] = useState<"hospitals" | "doctors">("hospitals")
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("All Specialties")
  const [ownershipFilter, setOwnershipFilter] = useState<"all" | "government" | "private">("all")
  const [statusFilter, setStatusFilter] = useState<"all" | "verified_or_registered" | "nearby">("all")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [hospitalPage, setHospitalPage] = useState<number>(1)
  const [hospitalItems, setHospitalItems] = useState<DirectoryFacilityItem[]>([])

  // Live directory state (OpenStreetMap Overpass + ai_doctor_db)
  const [liveHospitals, setLiveHospitals] = useState<HospitalsDirectoryResponse | null>(null)
  const [liveDoctors, setLiveDoctors] = useState<DoctorsDirectoryResponse | null>(null)
  const [directoryLoading, setDirectoryLoading] = useState(false)
  const [directoryError, setDirectoryError] = useState<string | null>(null)
  const [directoryRetryNonce, setDirectoryRetryNonce] = useState(0)
  const [showDiagnostics, setShowDiagnostics] = useState(false)

  // Appointment request workflow
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [bookingStep, setBookingStep] = useState<"form" | "review" | "submitted">("form")
  const [patientName, setPatientName] = useState("")
  const [contactNumber, setContactNumber] = useState("")
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(TAMIL_NADU_HOSPITALS[0].id)
  const [doctorName, setDoctorName] = useState("Hospital Specialty Desk (Assigned by Hospital)")
  const [appointmentSpecialty, setAppointmentSpecialty] = useState("General Medicine")
  const [preferredDate, setPreferredDate] = useState("")
  const [preferredTime, setPreferredTime] = useState("10:00")
  const [reason, setReason] = useState("")
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedRecord, setSubmittedRecord] = useState<PublicAppointmentRecord | null>(null)

  // Status lookup
  const [lookupRef, setLookupRef] = useState("")
  const [isLookingUp, setIsLookingUp] = useState(false)
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [lookupResult, setLookupResult] = useState<PublicAppointmentRecord | null>(null)

  useEffect(() => {
    const q = searchParams.get("q")
    const city = searchParams.get("city")
    const specialty = searchParams.get("specialty")
    const reasonParam = searchParams.get("reason")
    if (q) setSearchQuery(q)
    const districtParam = searchParams.get("district") || city
    if (districtParam) {
      const matched = findDistrictByName(districtParam)
      if (matched) selectDistrict(matched.name)
    }
    if (specialty) setSelectedSpecialty(specialty)
    if (reasonParam) setReason(reasonParam)
    const tabParam = searchParams.get("tab")
    if (tabParam === "doctors" || tabParam === "hospitals") {
      setDirectoryTab(tabParam)
    }
  }, [searchParams, selectDistrict])

  // Reset pagination whenever filters change
  useEffect(() => {
    setHospitalPage(1)
  }, [directoryTab, selectedDistrict, selectedSpecialty, ownershipFilter, locationQuery, maxDistanceKm, searchQuery, userCoords])

  // Fetch live 38-district directory data (Multi-source: OSM + Places/HFR + ai_doctor_db)
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setDirectoryLoading(true)
      setDirectoryError(null)
      try {
        const params = new URLSearchParams()
        params.set("type", directoryTab)
        if (selectedDistrict !== "All Districts") {
          params.set("district", selectedDistrict)
        }
        if (selectedSpecialty !== "All Specialties") {
          params.set("specialty", selectedSpecialty)
        }
        if (ownershipFilter !== "all") {
          params.set("ownership", ownershipFilter)
        }
        if (locationQuery.trim() && !userCoords) {
          params.set("town", locationQuery.trim())
        }
        if (maxDistanceKm) {
          params.set("max_distance_km", maxDistanceKm)
        }
        if (searchQuery.trim()) {
          params.set("q", searchQuery.trim())
        }
        if (userCoords) {
          params.set("lat", String(userCoords.lat))
          params.set("lng", String(userCoords.lng))
        }
        if (directoryTab === "hospitals") {
          params.set("page", String(hospitalPage))
          params.set("page_size", "40")
        }
        const res = await fetch(`/api/directory/?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data) {
          setDirectoryError(data?.error || "Unable to reach the Tamil Nadu directory service right now.")
          return
        }
        if (directoryTab === "hospitals") {
          const typed = data as HospitalsDirectoryResponse
          setLiveHospitals(typed)
          setHospitalItems((prev) => (hospitalPage === 1 ? typed.items : [...prev, ...typed.items]))
        } else {
          setLiveDoctors(data as DoctorsDirectoryResponse)
        }
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setDirectoryError("Directory providers are temporarily unavailable. Verified platform/institutional hospitals remain listed below.")
        }
      } finally {
        setDirectoryLoading(false)
      }
    }, 250)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [directoryTab, selectedDistrict, selectedSpecialty, ownershipFilter, locationQuery, maxDistanceKm, searchQuery, userCoords, hospitalPage, directoryRetryNonce])

  const handleRetryDirectory = () => {
    setDirectoryRetryNonce((n) => n + 1)
  }

  const filteredHospitals = useMemo(() => {
    const curatedCity =
      selectedDistrict === "All Districts"
        ? "All Cities"
        : selectedDistrict === "Tiruchirappalli"
          ? "Trichy"
          : TAMIL_NADU_CITIES.find((c) => c.toLowerCase() === selectedDistrict.toLowerCase()) || selectedDistrict
    return filterTamilNaduHospitals({
      city: curatedCity,
      specialty: selectedSpecialty === "All Specialties" ? "" : selectedSpecialty,
      query: searchQuery,
    })
  }, [selectedDistrict, selectedSpecialty, searchQuery])

  const unifiedHospitals = useMemo(() => {
    let merged = mergeAndSortUnifiedHospitals({
      institutional: filteredHospitals,
      externalItems: hospitalItems,
      origin: effectiveOrigin,
      resolveDistrict: findDistrictByName,
    })
    if (ownershipFilter === "government") {
      merged = merged.filter((h) => h.ownership.toLowerCase().includes("government"))
    } else if (ownershipFilter === "private") {
      merged = merged.filter((h) => !h.ownership.toLowerCase().includes("government"))
    }
    if (statusFilter === "verified_or_registered") {
      merged = merged.filter((h) => h.platformStatus === "registered" || h.platformStatus === "verified")
    } else if (statusFilter === "nearby") {
      merged = merged.filter((h) => h.platformStatus === "nearby")
    }
    const maxDistNum = maxDistanceKm ? Number(maxDistanceKm) : null
    if (maxDistNum && Number.isFinite(maxDistNum) && maxDistNum > 0) {
      merged = merged.filter((h) => typeof h.distanceKm === "number" && h.distanceKm <= maxDistNum)
    }
    return merged
  }, [filteredHospitals, hospitalItems, effectiveOrigin, ownershipFilter, statusFilter, maxDistanceKm])

  const selectedHospital = useMemo(
    () => TAMIL_NADU_HOSPITALS.find((h) => h.id === selectedHospitalId) || TAMIL_NADU_HOSPITALS[0],
    [selectedHospitalId],
  )

  const openBookingForHospital = (hospital: TamilNaduHospital) => {
    setSelectedHospitalId(hospital.id)
    if (selectedSpecialty !== "All Specialties" && hospital.specialties.includes(selectedSpecialty)) {
      setAppointmentSpecialty(selectedSpecialty)
    } else if (hospital.specialties.length > 0) {
      setAppointmentSpecialty(hospital.specialties[0])
    }
    setBookingError(null)
    setBookingStep("form")
    setSubmittedRecord(null)
    setShowBookingModal(true)
  }

  const handleReviewAppointment = (e: React.FormEvent) => {
    e.preventDefault()
    setBookingError(null)
    const validation = validateAppointmentRequest({
      patientName,
      contactNumber,
      hospitalName: selectedHospital.name,
      hospitalCity: selectedHospital.city,
      doctorName,
      specialty: appointmentSpecialty,
      preferredDate,
      preferredTime,
      reason,
    })
    if (!validation.ok) {
      setBookingError(validation.error)
      return
    }
    setBookingStep("review")
  }

  const handleConfirmSubmission = async () => {
    setIsSubmitting(true)
    setBookingError(null)
    try {
      const response = await fetch("/api/appointments/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          contactNumber,
          hospitalName: selectedHospital.name,
          hospitalCity: selectedHospital.city,
          doctorName,
          specialty: appointmentSpecialty,
          preferredDate,
          preferredTime,
          reason,
        }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.appointment) {
        setBookingError(data?.error || "Unable to save appointment request right now. Please try again.")
        setBookingStep("form")
        return
      }
      setSubmittedRecord(data.appointment)
      setLookupRef(data.appointment.reference_id)
      setBookingStep("submitted")
    } catch {
      setBookingError("Network error submitting appointment request. Please try again.")
      setBookingStep("form")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleLookupStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    setLookupError(null)
    setLookupResult(null)
    const cleaned = lookupRef.trim().toUpperCase()
    if (!cleaned) {
      setLookupError(t.appointments.errors.emptyRef)
      return
    }
    setIsLookingUp(true)
    try {
      const response = await fetch(`/api/appointments/?ref=${encodeURIComponent(cleaned)}`, {
        cache: "no-store",
      })
      const data = await response.json().catch(() => null)
      if (!response.ok || !data?.appointment) {
        if (response.status === 404) {
          setLookupError(t.appointments.errors.notFound404)
        } else if (response.status === 422 || response.status === 400) {
          setLookupError(t.appointments.errors.invalidRef422)
        } else if (response.status === 503) {
          setLookupError(data?.error || t.appointments.errors.unavailable503)
        } else {
          setLookupError(data?.error || t.appointments.errors.unavailable503)
        }
        return
      }
      setLookupResult(data.appointment)
    } catch {
      setLookupError(t.appointments.errors.networkError)
    } finally {
      setIsLookingUp(false)
    }
  }

  const todayMinDate = new Date().toISOString().slice(0, 10)

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/"
          breadcrumbLabel={t.nav.doctors}
          badge={language === "ta" ? "தமிழ்நாடு சுகாதாரப் பட்டியல்" : "Hospital & Clinician Directory"}
          badgeIcon={<Building2 className="h-3.5 w-3.5" />}
          title={t.doctors.pageTitle}
          subtitle={t.doctors.pageSubtitle}
          actions={
            <Link href="/appointments">
              <Button type="button" variant="outline" size="sm" className="rounded-full">
                <ClipboardCheck className="h-3.5 w-3.5 mr-1.5" />
                {t.doctors.viewStatusPageLink}
              </Button>
            </Link>
          }
        />

        {/* Transparency Notice */}
        <Alert className="border border-[#bae6fd] bg-[#f0f9ff]/60 rounded-2xl">
          <AlertTriangle className="h-4 w-4 text-[#0369a1]" />
          <AlertDescription className="text-sm text-[#0c4a6e]">
            <strong className="text-[#0f172a]">{t.doctors.transparencyStrong}</strong> {t.doctors.transparencyBody}
          </AlertDescription>
        </Alert>

        {/* Directory Mode Switcher (Find Hospitals | Find Doctors) + Filters */}
        <Card className="border border-[#e2e8f0] bg-white rounded-2xl">
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#e2e8f0]">
              <div className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto rounded-2xl sm:rounded-full border border-[#e2e8f0] bg-[#f1f5f9] p-1 gap-1 sm:gap-0">
                <button
                  type="button"
                  onClick={() => setDirectoryTab("hospitals")}
                  className={`px-3 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-xs sm:text-sm font-medium text-center leading-snug transition-colors ${
                    directoryTab === "hospitals"
                      ? "bg-[#0369a1] text-white"
                      : "text-[#475569] hover:text-[#0f172a]"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5 inline mr-1.5 shrink-0" />
                  {language === "ta" ? "மருத்துவமனைகள் (38 மாவட்டங்கள்)" : "Find Hospitals (38 Districts)"}
                </button>
                <button
                  type="button"
                  onClick={() => setDirectoryTab("doctors")}
                  className={`px-3 sm:px-4 py-2 sm:py-1.5 rounded-xl sm:rounded-full text-xs sm:text-sm font-medium text-center leading-snug transition-colors ${
                    directoryTab === "doctors"
                      ? "bg-[#0369a1] text-white"
                      : "text-[#475569] hover:text-[#0f172a]"
                  }`}
                >
                  <Stethoscope className="h-3.5 w-3.5 inline mr-1.5 shrink-0" />
                  {language === "ta" ? "மருத்துவர்களைக் கண்டறி" : "Find Doctors"}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link href="/appointments">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full border-[#ececec] bg-white text-[#17191c] hover:bg-[#f2f2f3]"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5 mr-1.5" />
                    {t.doctors.viewStatusPageLink}
                  </Button>
                </Link>
              </div>
            </div>

            <LocationSearchBar idPrefix="hospital" includeAllDistricts />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="relative">
                <label htmlFor="hospital-search-input" className="sr-only">
                  Search Tamil Nadu hospitals or doctors by name
                </label>
                <Search className="h-4 w-4 text-[#777b86] absolute left-3 top-3" />
                <Input
                  id="hospital-search-input"
                  placeholder={t.doctors.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div>
                <label htmlFor="hospital-specialty-filter" className="sr-only">
                  Filter by medical specialty
                </label>
                <select
                  id="hospital-specialty-filter"
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c] focus:outline-none focus:ring-2 focus:ring-[#17191c]/20"
                >
                  {ALL_SPECIALTIES.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              {directoryTab === "hospitals" && (
                <div>
                  <label htmlFor="hospital-ownership-filter" className="sr-only">
                    Filter by ownership
                  </label>
                  <select
                    id="hospital-ownership-filter"
                    value={ownershipFilter}
                    onChange={(e) => setOwnershipFilter(e.target.value as "all" | "government" | "private")}
                    className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c]"
                  >
                    <option value="all">{language === "ta" ? "அனைத்து மருத்துவமனைகள் (அரசு + தனியார்)" : "All Ownership (Govt & Private)"}</option>
                    <option value="government">{language === "ta" ? "அரசு மருத்துவமனைகள் (Government)" : "Government Hospitals"}</option>
                    <option value="private">{language === "ta" ? "தனியார் / அறக்கட்டளை (Private)" : "Private / Trust Hospitals"}</option>
                  </select>
                </div>
              )}
            </div>

            {directoryTab === "hospitals" && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-[#777b86]">
                  {language === "ta" ? "நிலை வடிகட்டி:" : "Listing Type:"}
                </span>
                {(
                  [
                    { id: "all", en: "All Hospitals", ta: "அனைத்து மருத்துவமனைகள்" },
                    { id: "verified_or_registered", en: "Registered & Verified", ta: "பதிவு & சரிபார்க்கப்பட்டவை" },
                    { id: "nearby", en: "Nearby Map Results", ta: "அருகிலுள்ள வரைபட முடிவுகள்" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      statusFilter === opt.id
                        ? "bg-[#0369a1] text-white border-[#0369a1]"
                        : "bg-[#f8fafc] text-[#475569] border-[#e2e8f0] hover:bg-[#f1f5f9]"
                    }`}
                  >
                    {language === "ta" ? opt.ta : opt.en}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ececec]/70">
              <p className="text-xs text-[#777b86]">
                {directoryTab === "hospitals" ? (
                  <>
                    {language === "ta" ? "ஒருங்கிணைந்த முடிவுகள்:" : "Unified Hospitals Shown:"}{" "}
                    <strong className="text-[#17191c]">{unifiedHospitals.length}</strong>
                    {" · "}
                    {language === "ta" ? "தூர அடிப்படையில் வரிசைப்படுத்தப்பட்டது" : "Sorted by distance"}
                    {liveHospitals?.fetched_at ? ` · Updated ${liveHospitals.fetched_at.slice(0, 19).replace("T", " ")} UTC` : ""}
                  </>
                ) : (
                  <>
                    {language === "ta" ? "மருத்துவர்கள்:" : "District Doctors:"}{" "}
                    <strong className="text-[#17191c]">
                      {(liveDoctors?.verified_doctors.length ?? 0) + (liveDoctors?.public_clinics.length ?? 0)}
                    </strong>
                  </>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  onClick={() => openBookingForHospital(filteredHospitals[0] || TAMIL_NADU_HOSPITALS[0])}
                  className="bg-[#0369a1] text-white hover:bg-[#0284c7] rounded-full"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  {t.doctors.bookAppointment}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {directoryTab === "hospitals" ? (
          <div className="space-y-6">
            {/* Unified Hospital Discovery List (Registered DB + Verified Official + Nearby External Providers sorted by distance) */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-serif text-[#17191c] flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#17191c]" />
                  {language === "ta"
                    ? `தமிழ்நாடு மருத்துவமனைகள் (${liveHospitals?.district || selectedDistrict})`
                    : `Tamil Nadu Hospitals (${liveHospitals?.district || selectedDistrict})`}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  {directoryLoading && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#4b5563] bg-white border border-[#e5e7eb] px-3 py-1 rounded-full">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#059669]" />
                      {language === "ta" ? "அருகிலுள்ள முடிவுகள் ஏற்றப்படுகிறது..." : "Loading nearby map results..."}
                    </span>
                  )}
                  {liveHospitals?.diagnostics && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowDiagnostics((v) => !v)}
                      className="h-7 px-2.5 rounded-full text-[11px] text-[#777b86]"
                    >
                      {showDiagnostics ? "Hide Provider Diagnostics" : "Provider Diagnostics"}
                    </Button>
                  )}
                </div>
              </div>

              {showDiagnostics && liveHospitals?.diagnostics && (
                <Card className="border border-[#ececec] bg-[#fafafb] rounded-2xl">
                  <CardContent className="p-4 text-[11px] text-[#777b86] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-medium text-[#17191c]">
                      <span>
                        Provider Diagnostics ({liveHospitals.diagnostics.selected_district}) — Unified Displayed:{" "}
                        {unifiedHospitals.length} / External Filtered: {liveHospitals.counts?.filtered_total ?? 0} / Unique Merged:{" "}
                        {liveHospitals.counts?.merged_unique ?? 0}
                      </span>
                      <span>Status: {liveHospitals.provider_status}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1">
                      {liveHospitals.diagnostics.providers.map((p) => (
                        <div key={p.provider} className="bg-white border border-[#ececec] rounded-lg px-2.5 py-1.5">
                          <strong className="text-[#17191c]">{p.provider}</strong>: status={p.status}, raw={p.raw_count}, parsed={p.parsed_count}, cache={String(p.cache_hit)}, http={p.http_status ?? "—"}, {p.duration_ms}ms
                          {p.stale_fallback ? " (cached fallback)" : ""}
                          {p.error ? ` · error: ${p.error}` : ""}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {liveHospitals?.stale_fallback && hospitalItems.length > 0 && (
                <Alert className="border border-amber-200 bg-amber-50 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
                    <AlertDescription className="text-xs text-amber-900">
                      {liveHospitals.note ||
                        "Live providers are temporarily unavailable; showing cached OpenStreetMap hospital records."}{" "}
                      {liveHospitals.fetched_at ? `(Cached at ${liveHospitals.fetched_at})` : ""}
                    </AlertDescription>
                  </div>
                  <Button type="button" size="sm" variant="outline" onClick={handleRetryDirectory} className="rounded-full h-8 text-xs bg-white">
                    <RefreshCw className="h-3.5 w-3.5 mr-1" />
                    {language === "ta" ? "மீண்டும் முயற்சி" : "Retry"}
                  </Button>
                </Alert>
              )}

              {directoryError && (
                <Alert className="border border-amber-200 bg-amber-50 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" />
                    <AlertDescription className="text-xs text-amber-900">
                      <strong>Provider notice:</strong> {directoryError}
                    </AlertDescription>
                  </div>
                  <Button type="button" size="sm" variant="outline" onClick={handleRetryDirectory} className="rounded-full h-8 text-xs bg-white">
                    <RefreshCw className="h-3.5 w-3.5 mr-1" />
                    {language === "ta" ? "மீண்டும் முயற்சி" : "Retry"}
                  </Button>
                </Alert>
              )}

              {unifiedHospitals.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {unifiedHospitals.map((item: UnifiedHospitalRecord) => {
                      const statusBadge =
                        item.platformStatus === "registered"
                          ? {
                              label: language === "ta" ? "தளத்தில் பதிவு" : "Registered on Platform",
                              cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
                            }
                          : item.platformStatus === "verified"
                            ? {
                                label: language === "ta" ? "சரிபார்க்கப்பட்ட மருத்துவமனை" : "Verified Hospital",
                                cls: "bg-sky-50 text-sky-900 border-sky-200",
                              }
                            : item.platformStatus === "pending"
                              ? {
                                  label: language === "ta" ? "சரிபார்ப்பு நிலுவையில்" : "Verification Pending",
                                  cls: "bg-slate-100 text-slate-700 border-slate-200",
                                }
                              : {
                                  label: language === "ta" ? "அருகிலுள்ள இருப்பிட முடிவு" : "Nearby Location Result",
                                  cls: "bg-amber-50 text-amber-900 border-amber-200",
                                }

                      const matchingCurated = TAMIL_NADU_HOSPITALS.find((h) => h.id === item.id)

                      return (
                        <Card
                          key={item.id}
                          className="border border-[#ececec] bg-white rounded-2xl flex flex-col justify-between overflow-hidden h-full"
                        >
                          <CardHeader className="pb-2 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <Badge variant="outline" className="bg-[#f2f2f3] text-[#17191c] border-none text-[11px]">
                                {item.district}
                                {typeof item.distanceKm === "number" ? ` · ${item.distanceKm.toFixed(1)} km` : ""}
                              </Badge>
                              <Badge variant="outline" className={`text-[10px] ${statusBadge.cls}`}>
                                {statusBadge.label}
                              </Badge>
                            </div>
                            <CardTitle className="text-base font-serif text-[#17191c] leading-snug">{item.name}</CardTitle>
                            <CardDescription className="text-xs text-[#777b86] flex items-start gap-1.5">
                              <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#777b86]" />
                              <span>{item.address}</span>
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-2 text-xs text-[#777b86]">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {item.ownership && (
                                  <Badge variant="secondary" className="bg-[#fafafb] border border-[#ececec] text-[#17191c] text-[10px]">
                                    {item.ownership}
                                  </Badge>
                                )}
                                <Badge variant="secondary" className="bg-[#fafafb] border border-[#ececec] text-[#777b86] text-[10px]">
                                  {item.category}
                                </Badge>
                              </div>
                              {item.specialties.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {item.specialties.slice(0, 4).map((spec) => (
                                    <Badge
                                      key={spec}
                                      variant="secondary"
                                      className="bg-[#fafafb] border border-[#ececec] text-[#17191c] font-normal text-[10px]"
                                    >
                                      {spec}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              {item.phone && (
                                <p className="flex items-center gap-1.5">
                                  <Phone className="h-3 w-3 shrink-0" />
                                  <a href={`tel:${item.phone}`} className="underline text-[#17191c]">
                                    {item.phone}
                                  </a>
                                </p>
                              )}
                              {item.operatingHours && (
                                <p className="flex items-center gap-1.5">
                                  <Clock className="h-3 w-3 shrink-0" />
                                  <span>{item.operatingHours}</span>
                                </p>
                              )}
                              <p className="text-[10px] text-[#777b86]">
                                {language === "ta" ? "ஆதாரம்:" : "Source:"} {item.sourceName}
                              </p>
                            </div>
                            <div className="flex flex-col gap-2 pt-2 border-t border-[#ececec]/60">
                              {matchingCurated && (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => openBookingForHospital(matchingCurated)}
                                  className="w-full min-w-0 bg-[#0369a1] text-white hover:bg-[#0284c7] rounded-full text-xs"
                                >
                                  <Calendar className="h-3.5 w-3.5 mr-1.5 shrink-0" />
                                  <span className="truncate">{t.doctors.bookAppointment}</span>
                                </Button>
                              )}
                              <div className={`grid gap-2 ${item.website ? "grid-cols-2" : "grid-cols-1"}`}>
                                <a
                                  href={item.directionsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full block"
                                >
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-full min-w-0 bg-white border-[#ececec] text-[#17191c] hover:bg-[#f2f2f3] rounded-full text-xs"
                                  >
                                    <Navigation className="h-3.5 w-3.5 mr-1.5 shrink-0" />
                                    <span className="truncate">{language === "ta" ? "வழிகாட்டி" : "Directions"}</span>
                                  </Button>
                                </a>
                                {item.website && (
                                  <a
                                    href={item.website}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full block"
                                  >
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="w-full min-w-0 bg-white border-[#ececec] text-[#17191c] hover:bg-[#f2f2f3] rounded-full text-xs"
                                    >
                                      <span className="truncate">{t.doctors.officialWebsite}</span>
                                      <ExternalLink className="h-3 w-3 ml-1 shrink-0" />
                                    </Button>
                                  </a>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>

                  {liveHospitals?.pagination?.has_more && (
                    <div className="flex justify-center pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={directoryLoading}
                        onClick={() => setHospitalPage((p) => p + 1)}
                        className="rounded-full border-[#ececec] bg-white text-[#17191c]"
                      >
                        {directoryLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                        {language === "ta" ? "மேலும் மருத்துவமனைகளைக் காட்டு" : "Load More Hospitals"} (
                        {hospitalItems.length} / {liveHospitals.pagination.total})
                      </Button>
                    </div>
                  )}
                </>
              ) : directoryLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <div key={idx} className="h-44 rounded-2xl border border-[#ececec] bg-white animate-pulse p-5" />
                  ))}
                </div>
              ) : (
                <Card className="border border-amber-200 bg-amber-50/60 rounded-2xl">
                  <CardContent className="p-6 space-y-3 text-xs text-amber-950">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-sm">
                        {liveHospitals?.provider_status === "unavailable"
                          ? language === "ta"
                            ? "மருத்துவமனை தரவு வழங்குநர் தற்காலிகமாக கிடைக்கவில்லை (மாவட்டத்தில் மருத்துவமனைகள் இல்லை என்று அர்த்தம் அல்ல)."
                            : "Hospital directory providers are temporarily unavailable (this does NOT mean no hospitals exist in this district)."
                          : language === "ta"
                            ? "உங்கள் தற்போதைய வடிகட்டிகளுக்கு பொருந்தும் முடிவுகள் இல்லை. வடிகட்டிகளை தளர்த்தி மீண்டும் முயற்சிக்கவும்."
                            : "No hospitals matched your current filters. Try expanding the distance filter or clearing text search."}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setStatusFilter("all")
                          setOwnershipFilter("all")
                          setSearchQuery("")
                          handleRetryDirectory()
                        }}
                        className="rounded-full h-8 text-xs bg-white"
                      >
                        <RefreshCw className="h-3.5 w-3.5 mr-1" />
                        {language === "ta" ? "மீட்டமைத்து முயற்சி" : "Reset & Retry"}
                      </Button>
                    </div>
                    {liveHospitals?.note && <p>{liveHospitals.note}</p>}
                  </CardContent>
                </Card>
              )}

              {/* Required OSM ODbL Attribution & Coverage Honesty */}
              <div className="text-[11px] text-[#777b86] flex flex-wrap items-center justify-between gap-2 bg-[#fafafb] border border-[#ececec] rounded-xl px-3.5 py-2.5">
                <span>
                  {liveHospitals?.coverage_disclaimer ||
                    "Public map listings are sourced from OpenStreetMap (ODbL) and are not verified hospital registrations. Complete district coverage is not guaranteed."}
                </span>
                <a
                  href={liveHospitals?.attribution_url || "https://www.openstreetmap.org/copyright"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#17191c] whitespace-nowrap"
                >
                  {liveHospitals?.attribution || "© OpenStreetMap contributors (ODbL)"}
                </a>
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Find Doctors Tab — Section 1: Verified Doctors from ai_doctor_db */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-serif text-[#17191c] flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  {language === "ta" ? "சரிபார்க்கப்பட்ட மருத்துவர்கள்" : "Verified Registered Doctors"}
                </h3>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200 text-xs">
                  {language === "ta" ? "சரிபார்க்கப்பட்ட பதிவு" : "Verified Registry"}
                </Badge>
              </div>

              {directoryLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((idx) => (
                    <div key={idx} className="h-40 rounded-2xl border border-[#ececec] bg-[#fafafb] animate-pulse p-5" />
                  ))}
                </div>
              ) : liveDoctors && liveDoctors.verified_doctors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {liveDoctors.verified_doctors.map((doc) => (
                    <Card key={doc.id} className="border border-[#ececec] bg-white rounded-2xl overflow-hidden h-full">
                      <CardHeader className="pb-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge className="bg-emerald-100 text-emerald-900 border-none text-[11px]">
                            {doc.verification_label}
                          </Badge>
                          {doc.distance_km !== null && (
                            <span className="text-xs text-[#777b86]">{doc.distance_km} km</span>
                          )}
                        </div>
                        <CardTitle className="text-lg font-serif text-[#17191c]">{doc.doctor_name}</CardTitle>
                        <CardDescription className="text-xs text-[#777b86]">
                          {doc.specialization}
                          {doc.qualification ? ` · ${doc.qualification}` : ""}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2 text-xs text-[#777b86]">
                        {doc.hospital_or_clinic && <p className="text-[#17191c] font-medium">{doc.hospital_or_clinic}</p>}
                        {doc.address && <p>{doc.address}</p>}
                        {doc.availability && <p>Availability: {doc.availability}</p>}
                        {doc.contact_phone && (
                          <p>
                            Phone:{" "}
                            <a href={`tel:${doc.contact_phone}`} className="underline text-[#17191c]">
                              {doc.contact_phone}
                            </a>
                          </p>
                        )}
                        <p className="text-[11px] pt-1 border-t border-[#ececec]/60">
                          Source: {doc.source_name}
                          {doc.last_verified_at ? ` · Verified ${doc.last_verified_at.slice(0, 10)}` : ""}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border border-[#ececec] bg-[#fafafb] rounded-2xl">
                  <CardContent className="p-6 text-center space-y-2">
                    <Stethoscope className="h-8 w-8 text-[#a3a6af] mx-auto" />
                    <p className="text-sm font-medium text-[#17191c]">
                      {language === "ta"
                        ? "இந்த மாவட்டத்திற்கு சரிபார்க்கப்பட்ட தனிப்பட்ட மருத்துவர் பதிவுகள் இன்னும் சேர்க்கப்படவில்லை."
                        : "No verified individual doctors are registered in ai_doctor_db for this filter yet."}
                    </p>
                    <p className="text-xs text-[#777b86] max-w-xl mx-auto">
                      {language === "ta"
                        ? "நாங்கள் போலி மருத்துவர் பெயர்களையோ தொடர்பு எண்களையோ உருவாக்குவதில்லை. கீழே உள்ள பொது வரைபட கிளினிக்குகளைப் பார்க்கவும் அல்லது சரிபார்க்கப்பட்ட மருத்துவமனைகளில் சந்திப்பு கோரவும்."
                        : "We never fabricate doctor names, qualifications, or phone numbers. Browse public clinic map listings below or request an appointment via a verified institutional hospital."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </section>

            {/* Find Doctors Tab — Section 2: Public Map Clinics (OpenStreetMap — Strictly Unverified) */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-serif text-[#17191c] flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#17191c]" />
                  {language === "ta"
                    ? `அருகிலுள்ள பொது வரைபட கிளினிக்குகள் (${liveDoctors?.district || selectedDistrict})`
                    : `Nearby Public Map Clinics (${liveDoctors?.district || selectedDistrict})`}
                </h3>
                <Badge variant="outline" className="bg-amber-50 text-amber-900 border-amber-200 text-xs">
                  {language === "ta" ? "சரிபார்க்கப்படாத பொது வரைபடம்" : "Unverified Public Map (Not Verified Doctors)"}
                </Badge>
              </div>

              {liveDoctors && liveDoctors.public_clinics.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {liveDoctors.public_clinics.map((clinic) => (
                    <Card
                      key={clinic.id}
                      className="border border-[#ececec] bg-white rounded-2xl flex flex-col justify-between overflow-hidden h-full"
                    >
                      <CardHeader className="pb-2 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="outline" className="bg-[#f2f2f3] text-[#17191c] border-none text-[11px]">
                            {clinic.district} · {clinic.distance_km} km
                          </Badge>
                          <Badge variant="outline" className="bg-amber-50 text-amber-900 border-amber-200 text-[10px]">
                            {clinic.verification_label}
                          </Badge>
                        </div>
                        <CardTitle className="text-base font-serif text-[#17191c]">{clinic.name}</CardTitle>
                        <CardDescription className="text-xs text-[#777b86]">{clinic.address}</CardDescription>
                      </CardHeader>
                      <CardContent className="pt-2">
                        <a
                          href={clinic.directions_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full block"
                        >
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full min-w-0 bg-white border-[#ececec] text-[#17191c] hover:bg-[#f2f2f3] rounded-full"
                          >
                            <Navigation className="h-3.5 w-3.5 mr-1.5 shrink-0" />
                            <span className="truncate">{language === "ta" ? "வழிகாட்டி" : "Get Directions"}</span>
                          </Button>
                        </a>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border border-[#ececec] bg-[#fafafb] rounded-2xl">
                  <CardContent className="p-6 text-center text-sm text-[#777b86]">
                    {liveDoctors?.note || "No public map clinic listings found for this filter."}
                  </CardContent>
                </Card>
              )}

              <div className="text-[11px] text-[#777b86] flex flex-wrap items-center justify-between gap-2 bg-[#fafafb] border border-[#ececec] rounded-xl px-3.5 py-2.5">
                <span>
                  {liveDoctors?.coverage_disclaimer ||
                    "Public map clinic listings from OpenStreetMap (ODbL) are NOT verified individual doctors."}
                </span>
                <a
                  href={liveDoctors?.attribution_url || "https://www.openstreetmap.org/copyright"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#17191c] whitespace-nowrap"
                >
                  {liveDoctors?.attribution || "© OpenStreetMap contributors (ODbL)"}
                </a>
              </div>
            </section>
          </div>
        )}

        {/* Appointment Request Status Lookup */}
        <Card className="border border-[#ececec] bg-[#fafafb] rounded-2xl">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle className="flex items-center text-lg text-[#17191c]">
                <ClipboardCheck className="h-5 w-5 mr-2" />
                {t.appointments.searchTitle}
              </CardTitle>
              <CardDescription className="text-[#777b86]">
                {t.appointments.searchDesc}
              </CardDescription>
            </div>
            <Link href="/appointments">
              <Button variant="outline" size="sm" className="rounded-full bg-white border-[#ececec] text-[#17191c]">
                {t.doctors.viewAppointmentStatusCta}
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleLookupStatus} className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="appointment-ref-lookup" className="sr-only">
                {t.appointments.refInputLabel}
              </label>
              <Input
                id="appointment-ref-lookup"
                placeholder={t.appointments.refPlaceholder}
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                className="bg-white flex-1 font-mono"
              />
              <Button
                type="submit"
                disabled={isLookingUp}
                className="bg-[#17191c] text-white hover:bg-[#17191c]/90"
              >
                {isLookingUp ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {t.appointments.searchingButton}
                  </>
                ) : (
                  t.appointments.searchButton
                )}
              </Button>
            </form>

            {lookupError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {lookupError}
              </div>
            )}

            {lookupResult && (
              <div className="rounded-2xl border border-[#ececec] bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-[#17191c]">
                    {lookupResult.reference_id}
                  </span>
                  <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-100 border border-amber-200">
                    {formatAppointmentStatusLabel(lookupResult.status, language)}
                  </Badge>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <dt className="text-[#777b86]">Hospital</dt>
                    <dd className="font-medium text-[#17191c]">
                      {lookupResult.hospital_name} ({lookupResult.hospital_city})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#777b86]">Doctor / Desk</dt>
                    <dd className="font-medium text-[#17191c]">{lookupResult.doctor_name}</dd>
                  </div>
                  <div>
                    <dt className="text-[#777b86]">Specialty</dt>
                    <dd className="font-medium text-[#17191c]">{lookupResult.specialty}</dd>
                  </div>
                  <div>
                    <dt className="text-[#777b86]">Preferred Date &amp; Time</dt>
                    <dd className="font-medium text-[#17191c]">
                      {lookupResult.preferred_date} at {lookupResult.preferred_time}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#777b86]">Patient / Contact (Masked)</dt>
                    <dd className="font-medium text-[#17191c]">
                      {lookupResult.patient_initials} • {lookupResult.masked_contact}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </CardContent>
        </Card>

        <MedicalDisclaimer />
      </main>

      {/* Appointment Request Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
          <Card className="w-full max-w-xl bg-white rounded-3xl my-4 sm:my-8">
            <CardHeader className="flex flex-row items-start justify-between gap-2 border-b border-[#ececec]">
              <div>
                <CardTitle className="flex items-center text-xl font-serif text-[#17191c]">
                  <Stethoscope className="h-5 w-5 mr-2" />
                  {bookingStep === "form"
                    ? "Request a Doctor Appointment"
                    : bookingStep === "review"
                      ? "Review Appointment Request"
                      : "Appointment Request Submitted"}
                </CardTitle>
                <CardDescription className="text-xs text-[#777b86] mt-1">
                  Requests are recorded with status &ldquo;Pending Confirmation&rdquo; until confirmed by the hospital.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Close appointment dialog"
                onClick={() => setShowBookingModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>

            <CardContent className="p-5 sm:p-6">
              {bookingError && (
                <Alert className="mb-4 border-red-200 bg-red-50 text-red-900">
                  <AlertTriangle className="h-4 w-4 text-red-700" />
                  <AlertDescription className="text-xs">{bookingError}</AlertDescription>
                </Alert>
              )}

              {bookingStep === "form" && (
                <form onSubmit={handleReviewAppointment} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="apt-patient-name" className="text-xs font-medium text-[#17191c] block">
                        Patient Full Name *
                      </label>
                      <Input
                        id="apt-patient-name"
                        required
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Enter patient name"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="apt-contact" className="text-xs font-medium text-[#17191c] block">
                        Contact Number (10-digit Indian mobile) *
                      </label>
                      <Input
                        id="apt-contact"
                        required
                        type="tel"
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="e.g., 9876543210"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="apt-hospital" className="text-xs font-medium text-[#17191c] block">
                      Tamil Nadu Hospital *
                    </label>
                    <select
                      id="apt-hospital"
                      value={selectedHospitalId}
                      onChange={(e) => setSelectedHospitalId(e.target.value)}
                      className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c]"
                    >
                      {TAMIL_NADU_HOSPITALS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.city})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="apt-specialty" className="text-xs font-medium text-[#17191c] block">
                        Specialty *
                      </label>
                      <select
                        id="apt-specialty"
                        value={appointmentSpecialty}
                        onChange={(e) => setAppointmentSpecialty(e.target.value)}
                        className="w-full h-10 rounded-md border border-[#ececec] bg-white px-3 text-sm text-[#17191c]"
                      >
                        {selectedHospital.specialties.map((spec) => (
                          <option key={spec} value={spec}>
                            {spec}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="apt-doctor" className="text-xs font-medium text-[#17191c] block">
                        Preferred Doctor (optional)
                      </label>
                      <Input
                        id="apt-doctor"
                        value={doctorName}
                        onChange={(e) => setDoctorName(e.target.value)}
                        placeholder="Hospital Specialty Desk (Assigned by Hospital)"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="apt-date" className="text-xs font-medium text-[#17191c] block">
                        Preferred Date *
                      </label>
                      <Input
                        id="apt-date"
                        type="date"
                        min={todayMinDate}
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="apt-time" className="text-xs font-medium text-[#17191c] block">
                        Preferred Time *
                      </label>
                      <Input
                        id="apt-time"
                        type="time"
                        required
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="apt-reason" className="text-xs font-medium text-[#17191c] block">
                      Reason for Visit *
                    </label>
                    <Textarea
                      id="apt-reason"
                      required
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Briefly describe your reason for consultation..."
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={() => setShowBookingModal(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-[#17191c] text-white hover:bg-[#17191c]/90">
                      Review Request
                    </Button>
                  </div>
                </form>
              )}

              {bookingStep === "review" && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#ececec] bg-[#fafafb] p-4 space-y-2.5 text-sm">
                    <p>
                      <strong className="text-[#17191c]">Patient:</strong> {patientName}
                    </p>
                    <p>
                      <strong className="text-[#17191c]">Contact:</strong> {contactNumber}
                    </p>
                    <p>
                      <strong className="text-[#17191c]">Hospital:</strong> {selectedHospital.name} (
                      {selectedHospital.city})
                    </p>
                    <p>
                      <strong className="text-[#17191c]">Doctor / Desk:</strong> {doctorName}
                    </p>
                    <p>
                      <strong className="text-[#17191c]">Specialty:</strong> {appointmentSpecialty}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#17191c]" />
                      <strong className="text-[#17191c]">Preferred Slot:</strong> {preferredDate} at {preferredTime}
                    </p>
                    <p>
                      <strong className="text-[#17191c]">Reason:</strong> {reason}
                    </p>
                  </div>

                  <p className="text-xs text-[#777b86]">
                    By submitting, your request will be saved with status{" "}
                    <strong className="text-[#17191c]">Pending Confirmation</strong>. Final appointment time depends on
                    hospital confirmation.
                  </p>

                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSubmitting}
                      onClick={() => setBookingStep("form")}
                    >
                      Back to Edit
                    </Button>
                    <Button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleConfirmSubmission}
                      className="bg-[#17191c] text-white hover:bg-[#17191c]/90"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Appointment Request"
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {bookingStep === "submitted" && submittedRecord && (
                <div className="space-y-4 text-center py-2">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-[#17191c]">{t.doctors.submittedTitle}</p>
                    <p className="text-xs text-[#777b86]">{t.doctors.submittedSubtitle}</p>
                  </div>
                  <div className="rounded-2xl border border-[#ececec] bg-[#fafafb] p-4 space-y-2">
                    <p className="text-xs text-[#777b86]">{t.appointments.refIdLabel}</p>
                    <p className="font-mono text-lg font-bold text-[#17191c]">{submittedRecord.reference_id}</p>
                    <Badge className="bg-amber-100 text-amber-900 border border-amber-200 hover:bg-amber-100">
                      {formatAppointmentStatusLabel(submittedRecord.status, language)}
                    </Badge>
                    <p className="text-xs text-[#777b86] pt-1">
                      {submittedRecord.hospital_name} ({submittedRecord.hospital_city}) • {submittedRecord.specialty} •{" "}
                      {submittedRecord.preferred_date} • {submittedRecord.preferred_time}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Link
                      href={`/appointments?ref=${encodeURIComponent(submittedRecord.reference_id)}`}
                      className="flex-1"
                    >
                      <Button
                        type="button"
                        className="w-full bg-[#17191c] text-white hover:bg-[#17191c]/90 rounded-full"
                      >
                        <ClipboardCheck className="h-4 w-4 mr-2" />
                        {t.doctors.viewAppointmentStatusCta}
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowBookingModal(false)}
                      className="sm:w-auto rounded-full border-[#ececec]"
                    >
                      {t.common.close}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

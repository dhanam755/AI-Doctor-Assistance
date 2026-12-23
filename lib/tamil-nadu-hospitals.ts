/**
 * Verified Tamil Nadu hospital directory (institutional details only).
 * Never fabricates doctor names, phone numbers, consultation fees, ratings, or live slot availability.
 */

export interface TamilNaduHospital {
  id: string
  name: string
  city: string
  state: "Tamil Nadu"
  type: "Private Multi-Specialty" | "Government Tertiary" | "Specialty Hospital" | "Teaching Hospital"
  address: string
  specialties: string[]
  officialWebsite: string
  verificationNote: string
}

export const TAMIL_NADU_CITIES = [
  "All Cities",
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Trichy",
  "Tirunelveli",
  "Vellore",
] as const

export const TAMIL_NADU_HOSPITALS: TamilNaduHospital[] = [
  {
    id: "tn-chennai-apollo-greams",
    name: "Apollo Hospitals, Greams Road",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "21 Greams Lane, Off Greams Road, Thousand Lights, Chennai, Tamil Nadu 600006",
    specialties: ["Cardiology", "Neurology", "Oncology", "Orthopedics", "General Medicine", "Nephrology", "Urology", "Pulmonology"],
    officialWebsite: "https://www.apollohospitals.com/region/chennai/",
    verificationNote: "Official Apollo Hospitals Chennai flagship website.",
  },
  {
    id: "tn-chennai-miot",
    name: "MIOT International",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "4/112 Mount Poonamallee Road, Manapakkam, Chennai, Tamil Nadu 600089",
    specialties: ["Orthopedics", "Cardiology", "Neurology", "Oncology", "Nephrology", "General Medicine"],
    officialWebsite: "https://www.miotinternational.com/",
    verificationNote: "Official MIOT International website.",
  },
  {
    id: "tn-chennai-kauvery-alwarpet",
    name: "Kauvery Hospital, Alwarpet",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "199 Luz Church Road, Mylapore, Chennai, Tamil Nadu 600004",
    specialties: ["Cardiology", "Neurology", "General Medicine", "Orthopedics", "Pediatrics", "Pulmonology", "Endocrinology"],
    officialWebsite: "https://www.kauveryhospital.com/",
    verificationNote: "Official Kauvery Hospital network website.",
  },
  {
    id: "tn-chennai-srmc",
    name: "Sri Ramachandra Medical Centre",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Teaching Hospital",
    address: "No. 1 Ramachandra Nagar, Porur, Chennai, Tamil Nadu 600116",
    specialties: ["General Medicine", "Cardiology", "Neurology", "Pediatrics", "Dermatology", "Psychiatry", "Ophthalmology", "Dentistry"],
    officialWebsite: "https://www.sriramachandra.edu.in/",
    verificationNote: "Official Sri Ramachandra Institute website.",
  },
  {
    id: "tn-chennai-rgggh",
    name: "Rajiv Gandhi Government General Hospital",
    city: "Chennai",
    state: "Tamil Nadu",
    type: "Government Tertiary",
    address: "EVR Periyar Salai, Park Town, Chennai, Tamil Nadu 600003",
    specialties: ["General Medicine", "Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology", "Pulmonology"],
    officialWebsite: "https://www.tnhealth.tn.gov.in/",
    verificationNote: "Tamil Nadu Health & Family Welfare Department portal.",
  },
  {
    id: "tn-vellore-cmc",
    name: "Christian Medical College (CMC) Vellore",
    city: "Vellore",
    state: "Tamil Nadu",
    type: "Teaching Hospital",
    address: "Ida Scudder Road, Vellore, Tamil Nadu 632004",
    specialties: ["General Medicine", "Cardiology", "Neurology", "Oncology", "Endocrinology", "Nephrology", "Pediatrics", "Psychiatry"],
    officialWebsite: "https://www.cmch-vellore.edu/",
    verificationNote: "Official CMC Vellore institutional website.",
  },
  {
    id: "tn-coimbatore-psg",
    name: "PSG Hospitals",
    city: "Coimbatore",
    state: "Tamil Nadu",
    type: "Teaching Hospital",
    address: "Peelamedu, Avinashi Road, Coimbatore, Tamil Nadu 641004",
    specialties: ["General Medicine", "Cardiology", "Orthopedics", "Pediatrics", "Dermatology", "Neurology", "Pulmonology"],
    officialWebsite: "https://www.psghospitals.com/",
    verificationNote: "Official PSG Hospitals Coimbatore website.",
  },
  {
    id: "tn-coimbatore-kmch",
    name: "Kovai Medical Center and Hospital (KMCH)",
    city: "Coimbatore",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "99 Avinashi Road, Coimbatore, Tamil Nadu 641014",
    specialties: ["Cardiology", "Neurology", "Oncology", "Orthopedics", "Nephrology", "Urology", "General Medicine"],
    officialWebsite: "https://www.kmchhospitals.com/",
    verificationNote: "Official KMCH Coimbatore website.",
  },
  {
    id: "tn-coimbatore-gknm",
    name: "G. Kuppuswamy Naidu Memorial Hospital (GKNM)",
    city: "Coimbatore",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "Pappanaickenpalayam, Coimbatore, Tamil Nadu 641037",
    specialties: ["Cardiology", "Oncology", "General Medicine", "Pediatrics", "Orthopedics"],
    officialWebsite: "https://www.gknmhospital.org/",
    verificationNote: "Official GKNM Hospital Coimbatore website.",
  },
  {
    id: "tn-madurai-mmhrc",
    name: "Meenakshi Mission Hospital & Research Centre",
    city: "Madurai",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "Lake Area, Melur Main Road, Madurai, Tamil Nadu 625107",
    specialties: ["Cardiology", "Neurology", "Oncology", "Nephrology", "Urology", "General Medicine", "Orthopedics"],
    officialWebsite: "https://www.mmhrc.in/",
    verificationNote: "Official Meenakshi Mission Hospital Madurai website.",
  },
  {
    id: "tn-madurai-aravind",
    name: "Aravind Eye Hospital, Madurai",
    city: "Madurai",
    state: "Tamil Nadu",
    type: "Specialty Hospital",
    address: "1 Anna Nagar, Madurai, Tamil Nadu 625020",
    specialties: ["Ophthalmology"],
    officialWebsite: "https://aravind.org/",
    verificationNote: "Official Aravind Eye Care System website.",
  },
  {
    id: "tn-trichy-kauvery",
    name: "Kauvery Hospital, Trichy",
    city: "Trichy",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "Tennur High Road, Tiruchirappalli, Tamil Nadu 620017",
    specialties: ["Cardiology", "Neurology", "General Medicine", "Orthopedics", "Pediatrics", "Nephrology"],
    officialWebsite: "https://www.kauveryhospital.com/",
    verificationNote: "Official Kauvery Hospital network website.",
  },
  {
    id: "tn-trichy-apollo",
    name: "Apollo Speciality Hospitals, Trichy",
    city: "Trichy",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "Chennai Bypass Road, Ariyamangalam, Tiruchirappalli, Tamil Nadu 620010",
    specialties: ["Cardiology", "Orthopedics", "Neurology", "General Medicine", "Urology"],
    officialWebsite: "https://www.apollohospitals.com/",
    verificationNote: "Official Apollo Hospitals website.",
  },
  {
    id: "tn-tirunelveli-tvmc",
    name: "Tirunelveli Medical College Hospital",
    city: "Tirunelveli",
    state: "Tamil Nadu",
    type: "Government Tertiary",
    address: "High Ground, Palayamkottai, Tirunelveli, Tamil Nadu 627011",
    specialties: ["General Medicine", "Cardiology", "Pediatrics", "Orthopedics", "Dermatology", "Ophthalmology"],
    officialWebsite: "https://www.tvmc.ac.in/",
    verificationNote: "Official Tirunelveli Medical College website.",
  },
  {
    id: "tn-tirunelveli-kauvery",
    name: "Kauvery Hospital, Tirunelveli",
    city: "Tirunelveli",
    state: "Tamil Nadu",
    type: "Private Multi-Specialty",
    address: "Vannarpettai, Tirunelveli, Tamil Nadu 627003",
    specialties: ["Cardiology", "General Medicine", "Orthopedics", "Neurology", "Pediatrics"],
    officialWebsite: "https://www.kauveryhospital.com/",
    verificationNote: "Official Kauvery Hospital network website.",
  },
]

export function filterTamilNaduHospitals(options: {
  city?: string
  specialty?: string
  query?: string
}): TamilNaduHospital[] {
  const city = options.city?.trim() || ""
  const specialty = options.specialty?.trim().toLowerCase() || ""
  const query = options.query?.trim().toLowerCase() || ""

  return TAMIL_NADU_HOSPITALS.filter((h) => {
    if (city && city !== "All Cities" && h.city.toLowerCase() !== city.toLowerCase()) {
      return false
    }
    if (
      specialty &&
      specialty !== "all" &&
      !h.specialties.some((s) => s.toLowerCase() === specialty || s.toLowerCase().includes(specialty))
    ) {
      return false
    }
    if (query) {
      const haystack = `${h.name} ${h.city} ${h.address} ${h.specialties.join(" ")}`.toLowerCase()
      if (!haystack.includes(query)) {
        return false
      }
    }
    return true
  })
}

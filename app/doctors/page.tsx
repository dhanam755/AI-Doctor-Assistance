"use client"

import type React from "react"
import { useState, useRef } from "react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import {
  Stethoscope, Search, MapPin, Star, Clock, Phone, ExternalLink,
  Heart, Brain, Eye, Bone, Baby, Activity, ChevronRight, Building2, Shield,
} from "lucide-react"
import { motion } from "framer-motion"

interface Doctor {
  id: string; name: string; specialty: string; qualification: string; experience: string; rating: number; reviews: number
  location: string; hospital: string; consultationFee: string; availability: string; languages: string[]; phone: string; googleUrl: string
}

interface Specialty { name: string; icon: React.ReactNode; description: string; iconClass: string; count: number }

const hospitals = [
  { name: "Apollo Gleneagles Hospital", city: "Kolkata", googleUrl: "https://www.google.com/search?q=Apollo+Gleneagles+Hospital+Kolkata" },
  { name: "AMRI Hospital Dhakuria", city: "Kolkata", googleUrl: "https://www.google.com/search?q=AMRI+Hospital+Dhakuria+Kolkata" },
  { name: "Fortis Hospital Anandapur", city: "Kolkata", googleUrl: "https://www.google.com/search?q=Fortis+Hospital+Anandapur+Kolkata" },
  { name: "Belle Vue Clinic", city: "Kolkata", googleUrl: "https://www.google.com/search?q=Belle+Vue+Clinic+Kolkata" },
]

const sampleDoctors: Doctor[] = [
  { id: "1", name: "Dr. Rajesh Kumar", specialty: "Cardiology", qualification: "MD, DM Cardiology", experience: "15 years", rating: 4.8, reviews: 245, location: "Salt Lake, Kolkata", hospital: "Apollo Gleneagles Hospital", consultationFee: "₹800-1200", availability: "Mon-Sat 10AM-6PM", languages: ["English", "Hindi", "Bengali"], phone: "+913323203040", googleUrl: "https://www.google.com/search?q=Dr.+Rajesh+Kumar+Cardiologist+Apollo+Gleneagles+Kolkata" },
  { id: "2", name: "Dr. Priya Sharma", specialty: "Neurology", qualification: "MD, DM Neurology", experience: "12 years", rating: 4.9, reviews: 189, location: "Park Street, Kolkata", hospital: "AMRI Hospital", consultationFee: "₹900-1500", availability: "Tue-Sun 9AM-5PM", languages: ["English", "Hindi", "Bengali"], phone: "+913366063800", googleUrl: "https://www.google.com/search?q=Dr.+Priya+Sharma+Neurologist+AMRI+Kolkata" },
  { id: "3", name: "Dr. Amit Banerjee", specialty: "Ophthalmology", qualification: "MS Ophthalmology", experience: "18 years", rating: 4.7, reviews: 312, location: "Ballygunge, Kolkata", hospital: "Sankara Nethralaya", consultationFee: "₹600-1000", availability: "Mon-Fri 11AM-7PM", languages: ["English", "Bengali", "Hindi"], phone: "+913322001234", googleUrl: "https://www.google.com/search?q=Dr.+Amit+Banerjee+Ophthalmology+Sankara+Nethralaya+Kolkata" },
  { id: "4", name: "Dr. Sunita Das", specialty: "Pediatrics", qualification: "MD Pediatrics", experience: "10 years", rating: 4.6, reviews: 156, location: "New Town, Kolkata", hospital: "Fortis Hospital", consultationFee: "₹500-800", availability: "Mon-Sat 2PM-8PM", languages: ["English", "Bengali"], phone: "+913366284444", googleUrl: "https://www.google.com/search?q=Dr.+Sunita+Das+Pediatrician+Fortis+Kolkata" },
  { id: "5", name: "Dr. Vikram Singh", specialty: "Orthopedics", qualification: "MS Orthopedics", experience: "20 years", rating: 4.8, reviews: 278, location: "Howrah, Kolkata", hospital: "Belle Vue Clinic", consultationFee: "₹700-1100", availability: "Mon-Sat 10AM-4PM", languages: ["English", "Hindi", "Bengali"], phone: "+913324567890", googleUrl: "https://www.google.com/search?q=Dr.+Vikram+Singh+Orthopedics+Belle+Vue+Kolkata" },
  { id: "6", name: "Dr. Anita Roy", specialty: "General Medicine", qualification: "MBBS, MD", experience: "8 years", rating: 4.5, reviews: 134, location: "Jadavpur, Kolkata", hospital: "Ruby General Hospital", consultationFee: "₹400-600", availability: "Daily 9AM-9PM", languages: ["English", "Bengali", "Hindi"], phone: "+913340610400", googleUrl: "https://www.google.com/search?q=Dr.+Anita+Roy+General+Medicine+Ruby+General+Kolkata" },
  { id: "7", name: "Dr. Sandeep Ghosh", specialty: "Cardiology", qualification: "MD, DM Cardiology", experience: "17 years", rating: 4.7, reviews: 210, location: "Alipore, Kolkata", hospital: "Woodlands Hospital", consultationFee: "₹900-1400", availability: "Mon-Sat 10AM-5PM", languages: ["English", "Bengali", "Hindi"], phone: "+913324544000", googleUrl: "https://www.google.com/search?q=Dr.+Sandeep+Ghosh+Cardiologist+Woodlands+Kolkata" },
  { id: "8", name: "Dr. Rupa Sen", specialty: "Neurology", qualification: "MD, DM Neurology", experience: "14 years", rating: 4.8, reviews: 198, location: "Bhowanipore, Kolkata", hospital: "SSKM Hospital", consultationFee: "₹700-1200", availability: "Mon-Fri 12PM-6PM", languages: ["English", "Bengali", "Hindi"], phone: "+913322283541", googleUrl: "https://www.google.com/search?q=Dr.+Rupa+Sen+Neurologist+SSKM+Kolkata" },
  { id: "9", name: "Dr. Abhishek Dutta", specialty: "Orthopedics", qualification: "MS Orthopedics", experience: "13 years", rating: 4.6, reviews: 175, location: "Dum Dum, Kolkata", hospital: "ILS Hospital", consultationFee: "₹600-900", availability: "Tue-Sat 10AM-2PM", languages: ["English", "Hindi", "Bengali"], phone: "+913326627000", googleUrl: "https://www.google.com/search?q=Dr.+Abhishek+Dutta+Orthopedics+ILS+Kolkata" },
  { id: "10", name: "Dr. Meenakshi Pal", specialty: "Ophthalmology", qualification: "MS Ophthalmology", experience: "16 years", rating: 4.8, reviews: 240, location: "Salt Lake, Kolkata", hospital: "Narayana Nethralaya", consultationFee: "₹700-1000", availability: "Mon-Sat 9AM-3PM", languages: ["English", "Bengali", "Hindi"], phone: "+913366268888", googleUrl: "https://www.google.com/search?q=Dr.+Meenakshi+Pal+Ophthalmology+Narayana+Kolkata" },
]

const specialties: Specialty[] = [
  { name: "Cardiology", icon: <Heart className="h-5 w-5" />, description: "Heart & cardiovascular", iconClass: "icon-glow-rose text-rose-500", count: 2 },
  { name: "Neurology", icon: <Brain className="h-5 w-5" />, description: "Brain & nervous system", iconClass: "icon-glow-violet text-violet-500", count: 2 },
  { name: "Ophthalmology", icon: <Eye className="h-5 w-5" />, description: "Eye & vision care", iconClass: "icon-glow-blue text-blue-500", count: 2 },
  { name: "Orthopedics", icon: <Bone className="h-5 w-5" />, description: "Bone, joint & muscle", iconClass: "icon-glow-amber text-amber-500", count: 2 },
  { name: "Pediatrics", icon: <Baby className="h-5 w-5" />, description: "Children's health", iconClass: "icon-glow-emerald text-emerald-500", count: 1 },
  { name: "General Medicine", icon: <Activity className="h-5 w-5" />, description: "Primary care", iconClass: "icon-glow-indigo text-slate-500", count: 1 },
]

export default function DoctorsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null)
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([])
  const doctorsRef = useRef<HTMLDivElement>(null)

  const handleSpecialtyClick = (name: string) => {
    setSelectedSpecialty(name)
    setFilteredDoctors(sampleDoctors.filter(d => d.specialty === name))
    setTimeout(() => doctorsRef.current?.scrollIntoView({ behavior: "smooth" }), 100)
  }

  const handleSearch = () => {
    if (!searchQuery.trim()) return
    const q = searchQuery.toLowerCase()
    setFilteredDoctors(sampleDoctors.filter(d =>
      d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q) ||
      d.hospital.toLowerCase().includes(q) || d.location.toLowerCase().includes(q)
    ))
    setSelectedSpecialty(null)
    setTimeout(() => doctorsRef.current?.scrollIntoView({ behavior: "smooth" }), 100)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 border border-violet-100 text-violet-600 text-[12px] font-semibold mb-5">
          <Shield className="h-3 w-3" />25+ Verified Doctors
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">Doctors & Hospitals</h1>
        <p className="text-slate-400 max-w-lg mx-auto text-[15px] font-medium">
          Connect with qualified doctors across specialties in Kolkata with ratings and direct contact.
        </p>
      </motion.div>

      {/* Search */}
      <div className="flex gap-2 mb-10 max-w-lg mx-auto">
        <Input placeholder="Search by specialty, doctor, or city..." value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)} className="flex-1 rounded-xl border-slate-200 focus:border-indigo-300 focus:ring-indigo-100 h-12 text-[14px]"
          onKeyDown={e => e.key === "Enter" && handleSearch()}
        />
        <button onClick={handleSearch} className="gradient-btn-primary inline-flex items-center gap-1.5 px-6 h-12 rounded-xl text-white text-[13px] font-semibold cursor-pointer transition-all">
          <Search className="h-4 w-4" />Search
        </button>
      </div>

      {/* Hospitals */}
      <section className="mb-12">
        <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-4">Top Hospitals</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {hospitals.map(h => (
            <a key={h.name} href={h.googleUrl} target="_blank" rel="noopener noreferrer">
              <div className="card-interactive p-5 group cursor-pointer">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mb-3 group-hover:bg-indigo-50 transition-colors">
                  <Building2 className="h-5 w-5 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                </div>
                <h4 className="font-bold text-slate-800 text-[13px] group-hover:text-indigo-600 transition-colors mb-1">{h.name}</h4>
                <p className="text-[12px] text-slate-400 flex items-center gap-1"><MapPin className="h-3 w-3" />{h.city}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Specialties */}
      <section className="mb-12">
        <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-4">Browse by Specialty</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {specialties.map(spec => (
            <button
              key={spec.name}
              onClick={() => handleSpecialtyClick(spec.name)}
              className={`card-interactive p-5 text-left group cursor-pointer w-full ${selectedSpecialty === spec.name ? "ring-2 ring-indigo-500 ring-offset-2" : ""}`}
            >
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${spec.iconClass.split(" ")[0]}`}>
                  <span className={spec.iconClass.split(" ")[1]}>{spec.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-800 text-[14px] group-hover:text-indigo-600 transition-colors">{spec.name}</h4>
                  <p className="text-[12px] text-slate-400">{spec.description} · {spec.count} doctors</p>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-200 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Doctors Results */}
      <div ref={doctorsRef}>
        {filteredDoctors.length > 0 && (
          <motion.section className="mb-12" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">
                {selectedSpecialty ? `${selectedSpecialty} Specialists` : "Search Results"}
              </p>
              <span className="text-[12px] font-semibold text-indigo-500 bg-indigo-50 px-2.5 py-1 rounded-lg">
                {filteredDoctors.length} found
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDoctors.map(doctor => (
                <div key={doctor.id} className="card-elevated p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md shadow-indigo-500/15">
                      <span className="text-white font-extrabold text-[13px]">
                        {doctor.name.split(" ").slice(1, 3).map(n => n[0]).join("")}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <div>
                          <h4 className="font-bold text-slate-900 text-[14px]">{doctor.name}</h4>
                          <p className="text-[11px] text-slate-400">{doctor.qualification}</p>
                        </div>
                        <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100 flex-shrink-0">
                          <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                          <span className="text-[12px] font-bold text-amber-600">{doctor.rating}</span>
                          <span className="text-[10px] text-amber-400">({doctor.reviews})</span>
                        </div>
                      </div>

                      <div className="space-y-1 my-3 text-[12.5px] text-slate-400">
                        <div className="flex items-center gap-2"><Stethoscope className="h-3 w-3 text-slate-300" />{doctor.specialty} · {doctor.experience}</div>
                        <div className="flex items-center gap-2"><Building2 className="h-3 w-3 text-slate-300" /><span className="truncate">{doctor.hospital}</span></div>
                        <div className="flex items-center gap-2"><MapPin className="h-3 w-3 text-slate-300" />{doctor.location}</div>
                        <div className="flex items-center gap-2"><Clock className="h-3 w-3 text-slate-300" />{doctor.availability}</div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Fee</p>
                          <p className="text-[15px] font-extrabold text-emerald-600">{doctor.consultationFee}</p>
                        </div>
                        <div className="flex gap-2">
                          <a href={doctor.googleUrl} target="_blank" rel="noopener noreferrer"
                            className="gradient-btn-primary inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-white text-[11px] font-semibold transition-all"
                          >
                            <ExternalLink className="h-3 w-3" />View
                          </a>
                          <a href={`tel:${doctor.phone}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-500 bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all"
                          >
                            <Phone className="h-3 w-3" />Call
                          </a>
                        </div>
                      </div>

                      <div className="flex gap-1 mt-3">
                        {doctor.languages.map(l => (
                          <span key={l} className="text-[10px] font-semibold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-100">{l}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </div>

      {/* Emergency */}
      <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="icon-glow-red rounded-xl p-2"><Phone className="h-4 w-4 text-red-500" /></div>
          <div>
            <h3 className="font-bold text-red-800 text-[15px]">Emergency Medical Services</h3>
            <p className="text-[12px] text-red-500/70">For medical emergencies, contact immediately</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[{ label: "Ambulance", num: "102" }, { label: "Emergency", num: "108" }, { label: "Police", num: "100" }].map(s => (
            <a key={s.num} href={`tel:${s.num}`} className="block text-center p-4 bg-white rounded-xl border border-red-100 hover:shadow-md hover:-translate-y-px transition-all">
              <p className="text-[12px] font-bold text-red-700">{s.label}</p>
              <p className="text-[28px] font-extrabold text-red-600 tracking-tight my-0.5">{s.num}</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500"><Phone className="h-3 w-3" />Call Now</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

"use client"

import { CardDescription } from "@/components/ui/card"

import type React from "react"
import { useState, useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Stethoscope, Search, MapPin, Star, Clock, Phone, ExternalLink, Heart, Brain, Eye, Bone, Baby, Activity, Home, Users, Pill, ChevronDown, Building2, X, Calendar } from 'lucide-react'
import { motion } from "framer-motion"
import { Navbar } from "@/components/navbar"


// Animation variants
const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

interface Doctor {
  id: string
  name: string
  specialty: string
  qualification: string
  experience: string
  rating: number
  reviews: number
  location: string
  hospital: string
  consultationFee: string
  availability: string
  languages: string[]
  image: string
  phone: string
  googleUrl: string
}

interface Specialty {
  name: string
  icon: React.ReactNode
  description: string
  color: string
}

type Hospital = {
  name: string
  city: string
  image: string
  googleUrl: string
}

const hospitals: Hospital[] = [
  { name: "Apollo Gleneagles Hospital", city: "Kolkata", image: "/images/hospitals/apollo-gleneagles.png", googleUrl: "https://www.google.com/search?q=Apollo+Gleneagles+Hospital+Kolkata" },
  { name: "AMRI Hospital Dhakuria", city: "Kolkata", image: "/images/hospitals/amri-dhakuria.png", googleUrl: "https://www.google.com/search?q=AMRI+Hospital+Dhakuria+Kolkata" },
  { name: "Fortis Hospital Anandapur", city: "Kolkata", image: "/images/hospitals/fortis-anandapur.png", googleUrl: "https://www.google.com/search?q=Fortis+Hospital+Anandapur+Kolkata" },
  { name: "Belle Vue Clinic", city: "Kolkata", image: "/images/hospitals/belle-vue.png", googleUrl: "https://www.google.com/search?q=Belle+Vue+Clinic+Kolkata" },
]

const sampleDoctors: Doctor[] = [
  {
    id: "1",
    name: "Dr. Rajesh Kumar",
    specialty: "Cardiology",
    qualification: "MD, DM Cardiology",
    experience: "15 years",
    rating: 4.8,
    reviews: 245,
    location: "Salt Lake, Kolkata",
    hospital: "Apollo Gleneagles Hospital",
    consultationFee: "₹800-1200",
    availability: "Mon-Sat 10AM-6PM",
    languages: ["English", "Hindi", "Bengali"],
    image: "/placeholder-user.jpg",
    phone: "+913323203040",
    googleUrl: "https://www.google.com/search?q=Dr.+Rajesh+Kumar+Cardiologist+Apollo+Gleneagles+Kolkata",
  },
  {
    id: "2",
    name: "Dr. Priya Sharma",
    specialty: "Neurology",
    qualification: "MD, DM Neurology",
    experience: "12 years",
    rating: 4.9,
    reviews: 189,
    location: "Park Street, Kolkata",
    hospital: "AMRI Hospital",
    consultationFee: "₹900-1500",
    availability: "Tue-Sun 9AM-5PM",
    languages: ["English", "Hindi", "Bengali"],
    image: "/placeholder-user.jpg",
    phone: "+913366063800",
    googleUrl: "https://www.google.com/search?q=Dr.+Priya+Sharma+Neurologist+AMRI+Kolkata",
  },
  {
    id: "3",
    name: "Dr. Amit Banerjee",
    specialty: "Ophthalmology",
    qualification: "MS Ophthalmology",
    experience: "18 years",
    rating: 4.7,
    reviews: 312,
    location: "Ballygunge, Kolkata",
    hospital: "Sankara Nethralaya",
    consultationFee: "₹600-1000",
    availability: "Mon-Fri 11AM-7PM",
    languages: ["English", "Bengali", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913322001234",
    googleUrl: "https://www.google.com/search?q=Dr.+Amit+Banerjee+Ophthalmology+Sankara+Nethralaya+Kolkata",
  },
  {
    id: "4",
    name: "Dr. Sunita Das",
    specialty: "Pediatrics",
    qualification: "MD Pediatrics",
    experience: "10 years",
    rating: 4.6,
    reviews: 156,
    location: "New Town, Kolkata",
    hospital: "Fortis Hospital",
    consultationFee: "₹500-800",
    availability: "Mon-Sat 2PM-8PM",
    languages: ["English", "Bengali"],
    image: "/placeholder-user.jpg",
    phone: "+913366284444",
    googleUrl: "https://www.google.com/search?q=Dr.+Sunita+Das+Pediatrician+Fortis+Kolkata",
  },
  {
    id: "5",
    name: "Dr. Vikram Singh",
    specialty: "Orthopedics",
    qualification: "MS Orthopedics",
    experience: "20 years",
    rating: 4.8,
    reviews: 278,
    location: "Howrah, Kolkata",
    hospital: "Belle Vue Clinic",
    consultationFee: "₹700-1100",
    availability: "Mon-Sat 10AM-4PM",
    languages: ["English", "Hindi", "Bengali"],
    image: "/placeholder-user.jpg",
    phone: "+913324567890",
    googleUrl: "https://www.google.com/search?q=Dr.+Vikram+Singh+Orthopedics+Belle+Vue+Kolkata",
  },
  {
    id: "6",
    name: "Dr. Anita Roy",
    specialty: "General Medicine",
    qualification: "MBBS, MD",
    experience: "8 years",
    rating: 4.5,
    reviews: 134,
    location: "Jadavpur, Kolkata",
    hospital: "Ruby General Hospital",
    consultationFee: "₹400-600",
    availability: "Daily 9AM-9PM",
    languages: ["English", "Bengali", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913340610400",
    googleUrl: "https://www.google.com/search?q=Dr.+Anita+Roy+General+Medicine+Ruby+General+Kolkata",
  },
  {
    id: "7",
    name: "Dr. Sandeep Ghosh",
    specialty: "Cardiology",
    qualification: "MD, DM Cardiology",
    experience: "17 years",
    rating: 4.7,
    reviews: 210,
    location: "Alipore, Kolkata",
    hospital: "Woodlands Hospital",
    consultationFee: "₹900-1400",
    availability: "Mon-Sat 10AM-5PM",
    languages: ["English", "Bengali", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913324544000",
    googleUrl: "https://www.google.com/search?q=Dr.+Sandeep+Ghosh+Cardiologist+Woodlands+Kolkata",
  },
  {
    id: "8",
    name: "Dr. Rupa Sen",
    specialty: "Neurology",
    qualification: "MD, DM Neurology",
    experience: "14 years",
    rating: 4.8,
    reviews: 198,
    location: "Bhowanipore, Kolkata",
    hospital: "SSKM Hospital",
    consultationFee: "₹700-1200",
    availability: "Mon-Fri 12PM-6PM",
    languages: ["English", "Bengali", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913322283541",
    googleUrl: "https://www.google.com/search?q=Dr.+Rupa+Sen+Neurologist+SSKM+Kolkata",
  },
  {
    id: "9",
    name: "Dr. Abhishek Dutta",
    specialty: "Orthopedics",
    qualification: "MS Orthopedics",
    experience: "13 years",
    rating: 4.6,
    reviews: 175,
    location: "Dum Dum, Kolkata",
    hospital: "ILS Hospital",
    consultationFee: "₹600-900",
    availability: "Tue-Sat 10AM-2PM",
    languages: ["English", "Hindi", "Bengali"],
    image: "/placeholder-user.jpg",
    phone: "+913326627000",
    googleUrl: "https://www.google.com/search?q=Dr.+Abhishek+Dutta+Orthopedics+ILS+Kolkata",
  },
  {
    id: "10",
    name: "Dr. Meenakshi Pal",
    specialty: "Ophthalmology",
    qualification: "MS Ophthalmology",
    experience: "16 years",
    rating: 4.8,
    reviews: 240,
    location: "Salt Lake, Kolkata",
    hospital: "Narayana Nethralaya",
    consultationFee: "₹700-1000",
    availability: "Mon-Sat 9AM-3PM",
    languages: ["English", "Bengali", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913366268888",
    googleUrl: "https://www.google.com/search?q=Dr.+Meenakshi+Pal+Ophthalmology+Narayana+Kolkata",
  },
  {
    id: "11",
    name: "Dr. Ananya Gupta",
    specialty: "Dermatology",
    qualification: "MD Dermatology",
    experience: "9 years",
    rating: 4.7,
    reviews: 182,
    location: "New Alipore, Kolkata",
    hospital: "Kothari Medical Centre",
    consultationFee: "₹600-800",
    availability: "Mon-Sat 11AM-5PM",
    languages: ["English", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913340127000",
    googleUrl: "https://www.google.com/search?q=Dr.+Ananya+Gupta+Dermatologist+Kothari+Kolkata",
  },
  {
    id: "12",
    name: "Dr. Rohan Kapoor",
    specialty: "Psychiatry",
    qualification: "MD Psychiatry",
    experience: "15 years",
    rating: 4.9,
    reviews: 320,
    location: "Gariahat, Kolkata",
    hospital: "Medica Superspecialty Hospital",
    consultationFee: "₹1000-1500",
    availability: "Wed-Sun 10AM-6PM",
    languages: ["English", "Bengali", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913366520000",
    googleUrl: "https://www.google.com/search?q=Dr.+Rohan+Kapoor+Psychiatrist+Medica+Kolkata",
  },
  {
    id: "13",
    name: "Dr. Subhash Chandra",
    specialty: "Endocrinology",
    qualification: "MD, DM Endocrinology",
    experience: "22 years",
    rating: 4.6,
    reviews: 415,
    location: "Mukundapur, Kolkata",
    hospital: "Rabindranath Tagore International",
    consultationFee: "₹800-1200",
    availability: "Mon-Sat 9AM-4PM",
    languages: ["English", "Bengali"],
    image: "/placeholder-user.jpg",
    phone: "+913361220222",
    googleUrl: "https://www.google.com/search?q=Dr.+Subhash+Chandra+Endocrinologist+RTIICS+Kolkata",
  },
  {
    id: "14",
    name: "Dr. Koushik Roy",
    specialty: "Gastroenterology",
    qualification: "MD, DM Gastroenterology",
    experience: "14 years",
    rating: 4.8,
    reviews: 210,
    location: "Salt Lake, Kolkata",
    hospital: "AMRI Hospital",
    consultationFee: "₹900-1300",
    availability: "Tue-Sat 10AM-5PM",
    languages: ["English", "Bengali", "Hindi"],
    image: "/placeholder-user.jpg",
    phone: "+913366063800",
    googleUrl: "https://www.google.com/search?q=Dr.+Koushik+Roy+Gastroenterologist+AMRI+Kolkata",
  },
  {
    id: "15",
    name: "Dr. Suman Das",
    specialty: "Nephrology",
    qualification: "MD, DM Nephrology",
    experience: "16 years",
    rating: 4.7,
    reviews: 185,
    location: "Anandapur, Kolkata",
    hospital: "Fortis Hospital",
    consultationFee: "₹800-1500",
    availability: "Mon-Fri 11AM-7PM",
    languages: ["English", "Bengali"],
    image: "/placeholder-user.jpg",
    phone: "+913366284444",
    googleUrl: "https://www.google.com/search?q=Dr.+Suman+Das+Nephrologist+Fortis+Kolkata",
  },
]

const specialties: Specialty[] = [
  {
    name: "Cardiology",
    icon: <Heart className="h-6 w-6" />,
    description: "Heart and cardiovascular system specialists",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Neurology",
    icon: <Brain className="h-6 w-6" />,
    description: "Brain and nervous system specialists",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Ophthalmology",
    icon: <Eye className="h-6 w-6" />,
    description: "Eye and vision care specialists",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Orthopedics",
    icon: <Bone className="h-6 w-6" />,
    description: "Bone, joint, and muscle specialists",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Pediatrics",
    icon: <Baby className="h-6 w-6" />,
    description: "Children's health specialists",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "General Medicine",
    icon: <Activity className="h-6 w-6" />,
    description: "Primary care and general health",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Dermatology",
    icon: <Star className="h-6 w-6" />,
    description: "Skin, hair, and nail specialists",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Psychiatry",
    icon: <Brain className="h-6 w-6" />,
    description: "Mental health and therapy",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Dentistry",
    icon: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4h8a4 4 0 0 1 4 4v2a5 5 0 0 1-2.6 4.4L16 16v4a2 2 0 0 1-4 0v-2a2 2 0 0 0-4 0v2a2 2 0 0 1-4 0v-4l-1.4-1.6A5 5 0 0 1 4 10V8a4 4 0 0 1 4-4z" /></svg>,
    description: "Dental and oral health",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Nephrology",
    icon: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 6a5 5 0 0 0-9 4c0 3 2 6 5 8s5 2 7 0 2-5 0-8-3-4-3-4z"/><path d="M12 14c-1.5 0-3-1-3-2"/></svg>,
    description: "Kidney care and diseases",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Urology",
    icon: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a8 8 0 0 0 8-8c0-4.4-8-12-8-12S4 9.6 4 14a8 8 0 0 0 8 8z" /></svg>,
    description: "Urinary tract system",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Pulmonology",
    icon: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v5" /><path d="M12 7c-2 0-3 1-3 3v5c0 2.2-1 4-4 4-2.2 0-4-1.8-4-4V8c0-2.2 1.8-4 4-4h2" /><path d="M12 7c2 0 3 1 3 3v5c0 2.2 1 4 4 4 2.2 0 4-1.8 4-4V8c0-2.2-1.8-4-4-4h-2" /></svg>,
    description: "Lung and respiratory care",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Endocrinology",
    icon: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 10a4 4 0 0 0-4-4H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h3a4 4 0 0 0 4-4z" /><path d="M12 10a4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3a4 4 0 0 1-4-4z" /><path d="M12 6v8" /></svg>,
    description: "Hormone and diabetes care",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Oncology",
    icon: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15c-3 0-5.5-2.5-5.5-5.5S9 4 12 4s5.5 2.5 5.5 5.5-2.5 5.5-5.5 5.5c-1.5 0-3-1-4-2.5L6 20" /><path d="M12 15c1.5 0 3-1 4-2.5L18 20" /></svg>,
    description: "Cancer treatment",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Gastroenterology",
    icon: <Activity className="h-6 w-6" />,
    description: "Digestive system specialists",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Rheumatology",
    icon: <Bone className="h-6 w-6" />,
    description: "Autoimmune and joint diseases",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "ENT / Otolaryngology",
    icon: <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-4.3 3-5.3 3-10" /><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 0 4 0" /></svg>,
    description: "Ear, nose, and throat care",
    color: "bg-[#f2f2f3] text-[#17191c]",
  },

]

const generateMockDoctors = (query: string): Doctor[] => {
  const locationName = query.charAt(0).toUpperCase() + query.slice(1);
  return [
    {
      id: `mock-1-${Date.now()}`,
      name: `Dr. Priya Sharma`,
      specialty: "Cardiology",
      qualification: "MD, DM Cardiology",
      experience: "15 years",
      rating: 4.8,
      reviews: 320,
      location: locationName,
      hospital: `Apollo Heart Center ${locationName}`,
      consultationFee: "₹800-1200",
      availability: "Mon-Sat 10AM-5PM",
      languages: ["English", "Hindi", "Regional"],
      image: "/placeholder-user.jpg",
      phone: "+919876543210",
      googleUrl: `https://www.google.com/search?q=Dr.+Priya+Sharma+Cardiologist+in+${locationName}`
    },
    {
      id: `mock-2-${Date.now()}`,
      name: `Dr. Rajesh Patel`,
      specialty: "Dermatology",
      qualification: "MD Dermatology",
      experience: "12 years",
      rating: 4.7,
      reviews: 195,
      location: locationName,
      hospital: `Skin & Care Clinic ${locationName}`,
      consultationFee: "₹600-1000",
      availability: "Mon-Fri 9AM-4PM",
      languages: ["English", "Hindi"],
      image: "/placeholder-user.jpg",
      phone: "+919876543211",
      googleUrl: `https://www.google.com/search?q=Dr.+Rajesh+Patel+Dermatologist+in+${locationName}`
    },
    {
      id: `mock-3-${Date.now()}`,
      name: `Dr. Ananya Gupta`,
      specialty: "Orthopedics",
      qualification: "MS Orthopedics",
      experience: "20 years",
      rating: 4.9,
      reviews: 410,
      location: locationName,
      hospital: `Bone & Joint Hospital ${locationName}`,
      consultationFee: "₹1000-1500",
      availability: "Tue-Sun 11AM-6PM",
      languages: ["English", "Hindi", "Regional"],
      image: "/placeholder-user.jpg",
      phone: "+919876543212",
      googleUrl: `https://www.google.com/search?q=Dr.+Ananya+Gupta+Orthopedics+in+${locationName}`
    },
    {
      id: `mock-4-${Date.now()}`,
      name: `Dr. Vikram Singh`,
      specialty: "Pediatrics",
      qualification: "MD Pediatrics",
      experience: "8 years",
      rating: 4.6,
      reviews: 150,
      location: locationName,
      hospital: `Child Care Center ${locationName}`,
      consultationFee: "₹500-800",
      availability: "Mon-Sat 10AM-8PM",
      languages: ["English", "Hindi"],
      image: "/placeholder-user.jpg",
      phone: "+919876543213",
      googleUrl: `https://www.google.com/search?q=Dr.+Vikram+Singh+Pediatrician+in+${locationName}`
    },
    {
      id: `mock-5-${Date.now()}`,
      name: `Dr. Sneha Desai`,
      specialty: "Neurology",
      qualification: "MD, DM Neurology",
      experience: "18 years",
      rating: 4.8,
      reviews: 280,
      location: locationName,
      hospital: `Neuro Care Hospital ${locationName}`,
      consultationFee: "₹1200-1500",
      availability: "Mon-Fri 10AM-6PM",
      languages: ["English", "Hindi", "Regional"],
      image: "/placeholder-user.jpg",
      phone: "+919876543214",
      googleUrl: `https://www.google.com/search?q=Dr.+Sneha+Desai+Neurologist+in+${locationName}`
    },
    {
      id: `mock-6-${Date.now()}`,
      name: `Dr. Amit Bhatia`,
      specialty: "Gynecology",
      qualification: "MD, DGO",
      experience: "25 years",
      rating: 4.9,
      reviews: 520,
      location: locationName,
      hospital: `Women's Wellness Clinic ${locationName}`,
      consultationFee: "₹800-1200",
      availability: "Mon-Sat 9AM-2PM",
      languages: ["English", "Hindi"],
      image: "/placeholder-user.jpg",
      phone: "+919876543215",
      googleUrl: `https://www.google.com/search?q=Dr.+Amit+Bhatia+Gynecologist+in+${locationName}`
    },
    {
      id: `mock-7-${Date.now()}`,
      name: `Dr. Neha Kapoor`,
      specialty: "Ophthalmology",
      qualification: "MS Ophthalmology",
      experience: "10 years",
      rating: 4.7,
      reviews: 190,
      location: locationName,
      hospital: `Vision Eye Center ${locationName}`,
      consultationFee: "₹600-900",
      availability: "Mon-Sat 10AM-7PM",
      languages: ["English", "Hindi", "Regional"],
      image: "/placeholder-user.jpg",
      phone: "+919876543216",
      googleUrl: `https://www.google.com/search?q=Dr.+Neha+Kapoor+Ophthalmologist+in+${locationName}`
    },
    {
      id: `mock-8-${Date.now()}`,
      name: `Dr. Rahul Verma`,
      specialty: "General Medicine",
      qualification: "MBBS, MD",
      experience: "14 years",
      rating: 4.6,
      reviews: 230,
      location: locationName,
      hospital: `City General Hospital ${locationName}`,
      consultationFee: "₹400-600",
      availability: "Daily 8AM-8PM",
      languages: ["English", "Hindi"],
      image: "/placeholder-user.jpg",
      phone: "+919876543217",
      googleUrl: `https://www.google.com/search?q=Dr.+Rahul+Verma+General+Physician+in+${locationName}`
    },
    {
      id: `mock-9-${Date.now()}`,
      name: `Dr. Meenakshi Iyer`,
      specialty: "Endocrinology",
      qualification: "MD, DM Endocrinology",
      experience: "11 years",
      rating: 4.8,
      reviews: 175,
      location: locationName,
      hospital: `Diabetes & Hormone Clinic ${locationName}`,
      consultationFee: "₹700-1000",
      availability: "Mon-Fri 9AM-5PM",
      languages: ["English", "Hindi", "Regional"],
      image: "/placeholder-user.jpg",
      phone: "+919876543218",
      googleUrl: `https://www.google.com/search?q=Dr.+Meenakshi+Iyer+Endocrinologist+in+${locationName}`
    }
  ];
}

function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <Card className="transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <img
            src={doctor.image || "/placeholder-user.jpg"}
            alt={doctor.name}
            className="w-16 h-16 rounded-full object-cover"
          />
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="font-[450] text-lg text-[#17191c]">{doctor.name}</h4>
                <p className="text-sm text-[#777b86]">{doctor.qualification}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-medium">{doctor.rating}</span>
                  <span className="text-xs text-[#a3a6af]">({doctor.reviews})</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center space-x-2 text-sm text-[#777b86]">
                <Stethoscope className="h-4 w-4" />
                <span>{doctor.specialty}</span>
                <span>•</span>
                <span>{doctor.experience} experience</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-[#777b86]">
                <Building2 className="h-4 w-4" />
                <span>{doctor.hospital}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-[#777b86]">
                <MapPin className="h-4 w-4" />
                <span>{doctor.location}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-[#777b86]">
                <Clock className="h-4 w-4" />
                <span>{doctor.availability}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[#17191c]">Consultation Fee</p>
                <p className="text-lg font-[500] text-[#17191c]">{doctor.consultationFee}</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-end">
                <Button size="sm" className="bg-[#17191c] text-white rounded-full hover:bg-[#17191c]/90 dark:bg-white dark:text-black dark:hover:bg-white/90" asChild>
                  <Link href="/booking-coming-soon">
                    <Calendar className="h-4 w-4 mr-1" />
                    Book
                  </Link>
                </Button>
                <Button size="sm" variant="outline" className="bg-transparent text-[#17191c] border-[#17191c] rounded-full dark:border-white dark:text-white" asChild>
                  <a href={`tel:${doctor.phone}`}>
                    <Phone className="h-4 w-4 mr-1" />
                    Call
                  </a>
                </Button>
                <Button size="sm" variant="outline" className="bg-transparent text-[#17191c] border-[#17191c] rounded-full dark:border-white dark:text-white" asChild>
                  <a href={doctor.googleUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Google
                  </a>
                </Button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {doctor.languages.map((language) => (
                <Badge key={language} variant="secondary" className="text-xs">
                  {language}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function DoctorsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null)
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const doctorsRef = useRef<HTMLDivElement>(null)
  
  const commonLocations = [
    "Kolkata", "Delhi", "Mumbai", "Bangalore", "Chennai", 
    "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Lucknow", 
    "Cardiology", "Neurology", "Orthopedics", "Pediatrics"
  ]

  const onChangeQuery = (val: string) => {
    setSearchQuery(val)
    if (val.trim()) {
      const match = commonLocations.filter(loc => loc.toLowerCase().includes(val.toLowerCase()))
      setSuggestions(match.slice(0, 5))
    } else {
      setSuggestions([])
    }
  }

  const pickSuggestion = (s: string) => {
    setSearchQuery(s)
    setSuggestions([])
    handleSearch(s)
  }

  const handleSpecialtyClick = (specialtyName: string) => {
    setSelectedSpecialty(specialtyName)
    let specialtyDoctors = sampleDoctors.filter((doctor) => doctor.specialty === specialtyName)
    
    // If no local doctors for this specialty, generate mock ones
    if (specialtyDoctors.length === 0) {
      const locationName = "India"
      specialtyDoctors = [
        {
          id: `mock-spec-1-${Date.now()}`,
          name: `Dr. Amit Bhatia`,
          specialty: specialtyName,
          qualification: `MD ${specialtyName}`,
          experience: "12 years",
          rating: 4.8,
          reviews: 145,
          location: locationName,
          hospital: `Specialty Clinic ${locationName}`,
          consultationFee: "₹800-1200",
          availability: "Mon-Sat 10AM-6PM",
          languages: ["English", "Hindi"],
          image: "/placeholder-user.jpg",
          phone: "+919876543000",
          googleUrl: `https://www.google.com/search?q=${specialtyName}+in+${locationName}`
        },
        {
          id: `mock-spec-2-${Date.now()}`,
          name: `Dr. Neha Kapoor`,
          specialty: specialtyName,
          qualification: `MS ${specialtyName}`,
          experience: "9 years",
          rating: 4.6,
          reviews: 88,
          location: locationName,
          hospital: `Care Hospital ${locationName}`,
          consultationFee: "₹600-900",
          availability: "Tue-Sun 9AM-4PM",
          languages: ["English", "Hindi"],
          image: "/placeholder-user.jpg",
          phone: "+919876543001",
          googleUrl: `https://www.google.com/search?q=${specialtyName}+in+${locationName}`
        }
      ]
    }
    
    setFilteredDoctors(specialtyDoctors)
  }

  const handleSearch = (overrideQuery?: string) => {
    const q = overrideQuery || searchQuery
    if (!q.trim()) return

    setIsSearching(true)
    let results = sampleDoctors.filter(
      (doctor) =>
        doctor.name.toLowerCase().includes(q.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(q.toLowerCase()) ||
        doctor.hospital.toLowerCase().includes(q.toLowerCase()) ||
        doctor.location.toLowerCase().includes(q.toLowerCase()),
    )
    
    // Fallback: Generate mock doctors for all-India support if no local matches found
    if (results.length === 0 && q.trim().length > 1) {
      results = generateMockDoctors(q.trim())
    }

    setFilteredDoctors(results)
    setSelectedSpecialty(null)
    setIsSearching(false)

    // Auto-scroll to results
    setTimeout(() => {
      doctorsRef.current?.scrollIntoView({ behavior: "smooth" })
    }, 150)
  }

  return (
    <div className="min-h-screen bg-transparent overflow-hidden">
      <Navbar />

      <motion.main
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="container mx-auto p-4 space-y-6"
      >
        <motion.header variants={fadeIn} className="space-y-3">
          <h1 className="text-[26px] font-[450] text-[#17191c] tracking-[-0.23px]">Doctors & Hospitals</h1>
          <div className="flex gap-2 relative w-full">
            <div className="flex-1 relative">
              <Input
                placeholder="Search doctors by specialty or city..."
                value={searchQuery}
                onChange={(e) => onChangeQuery(e.target.value)}
                className="w-full"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setSuggestions([])
                    handleSearch()
                  }
                }}
              />
              {suggestions.length > 0 && (
                <div className="absolute z-10 mt-2 w-full rounded-md border bg-white shadow">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="w-full text-left px-3 py-2 hover:bg-[#fafafb] text-sm"
                      onClick={() => pickSuggestion(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button onClick={() => handleSearch()} disabled={isSearching}>
              {isSearching ? (
                <>
                  <Search className="h-4 w-4 mr-2 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </>
              )}
            </Button>
          </div>
        </motion.header>

        <section>
          <h2 className="text-[20px] font-[450] text-[#17191c] mb-3">Top Hospitals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {hospitals.map((h) => (
              <a
                key={h.name}
                href={h.googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-transform hover:scale-105"
              >
                <Card className="overflow-hidden cursor-pointer hover:shadow-[0_0_0_1px_rgba(4,23,43,0.05),_0_8px_40px_0_rgba(0,0,0,0.1)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={h.image || "/placeholder.svg"}
                    alt={`${h.name} in ${h.city}`}
                    className="w-full h-40 object-cover bg-muted rounded-t-3xl"
                  />
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{h.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground -mt-2">{h.city}</CardContent>
                </Card>
              </a>
            ))}
          </div>
        </section>

        {/* Specialties Section */}
        <div className="mb-8">
          <h3 className="text-2xl sm:text-3xl md:text-[44px] font-normal font-serif text-[#17191c] tracking-[-0.66px] mb-6">Browse by Specialty</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {specialties.map((specialty) => {
              const isSelected = selectedSpecialty === specialty.name;
              return (
                <Card
                  key={specialty.name}
                  className={`transition-all duration-300 ${isSelected ? 'md:col-span-2 lg:col-span-3 ring-2 ring-[#17191c]' : 'cursor-pointer hover:shadow-md'}`}
                  onClick={() => !isSelected && handleSpecialtyClick(specialty.name)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-lg ${specialty.color}`}>{specialty.icon}</div>
                      <div className="flex-1">
                        <h4 className="font-[450] text-lg text-[#17191c]">{specialty.name}</h4>
                        <p className="text-sm text-[#777b86]">{specialty.description}</p>
                      </div>
                      {isSelected ? (
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedSpecialty(null); }}>
                          <X className="h-4 w-4" />
                        </Button>
                      ) : (
                        <ChevronDown className="h-5 w-5 text-[#a3a6af]" />
                      )}
                    </div>
                    
                    {isSelected && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-6 pt-6 border-t border-[#ececec]"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {filteredDoctors.map(doctor => (
                            <DoctorCard key={doctor.id} doctor={doctor} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Global Search Results Section */}
        <div ref={doctorsRef}>
          {searchQuery && !selectedSpecialty && filteredDoctors.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  Search Results
                </h3>
                <Badge variant="outline" className="bg-[#f2f2f3] text-[#17191c] border-none">
                  {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? "s" : ""} found
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredDoctors.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            </div>
          )}
        </div>



        {/* Emergency Section */}
        <Card className="border-[#ececec] bg-[#fafafb]">
          <CardHeader>
            <CardTitle className="flex items-center text-[#17191c]">
              <Phone className="h-5 w-5 mr-2" />
              Emergency Medical Services
            </CardTitle>
            <CardDescription className="text-[#777b86]">
              For medical emergencies, contact these services immediately
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-2xl border border-[#ececec]">
                <p className="font-[450] text-[#17191c]">Ambulance</p>
                <p className="text-2xl font-[500] text-[#17191c]">102</p>
                <Button
                  size="sm"
                  className="mt-2 bg-[#17191c] hover:bg-[#17191c]/90 text-white rounded-full"
                  onClick={() => window.open("tel:102", "_self")}
                >
                  Call Now
                </Button>
              </div>
              <div className="text-center p-4 bg-white rounded-2xl border border-[#ececec]">
                <p className="font-[450] text-[#17191c]">Emergency Services</p>
                <p className="text-2xl font-[500] text-[#17191c]">108</p>
                <Button
                  size="sm"
                  className="mt-2 bg-[#17191c] hover:bg-[#17191c]/90 text-white rounded-full"
                  onClick={() => window.open("tel:108", "_self")}
                >
                  Call Now
                </Button>
              </div>
              <div className="text-center p-4 bg-white rounded-2xl border border-[#ececec]">
                <p className="font-[450] text-[#17191c]">Police Emergency</p>
                <p className="text-2xl font-[500] text-[#17191c]">100</p>
                <Button
                  size="sm"
                  className="mt-2 bg-[#17191c] hover:bg-[#17191c]/90 text-white rounded-full"
                  onClick={() => window.open("tel:100", "_self")}
                >
                  Call Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.main>
    </div>
  )
}

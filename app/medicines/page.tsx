"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Camera, Upload, Pill, AlertTriangle, Star, Activity, Shield, Package, ChevronRight } from "lucide-react"
import { LiveCameraScanner } from "@/components/live-camera-scanner"
import { searchMedicines, type Medicine, getMedicineSuggestions, searchMedicineByBarcode } from "@/lib/medicine-database"
import { motion } from "framer-motion"

export default function MedicinesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Medicine[]>([])
  const [showLiveScanner, setShowLiveScanner] = useState(false)
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const suggestionsRef = useRef<HTMLDivElement>(null)

  const handleSearch = async (query?: string) => {
    const q = typeof query === "string" ? query : searchQuery
    if (!q.trim()) return
    setIsSearching(true)
    try {
      await new Promise(r => setTimeout(r, 200))
      const results = searchMedicines(q)
      setSearchResults(results)
      setSelectedMedicine(results[0] || null)
    } finally { setIsSearching(false) }
  }

  const onChangeQuery = (val: string) => {
    setSearchQuery(val)
    setSuggestions(val.trim() ? getMedicineSuggestions(val) : [])
  }

  const pickSuggestion = (s: string) => { setSearchQuery(s); setSuggestions([]); setTimeout(() => handleSearch(s), 50) }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    setIsSearching(true)
    try {
      const namePart = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ")
      const bestGuess = namePart.length > 2 ? namePart : ""
      let results: Medicine[] = bestGuess ? searchMedicines(bestGuess) : []
      if (!results.length) { const d = namePart.replace(/\D/g, ""); if (d.length >= 8) { const m = searchMedicineByBarcode(d); if (m) results = [m] } }
      setSearchQuery(bestGuess); setSearchResults(results); setSelectedMedicine(results[0] || null)
    } finally { setIsSearching(false) }
  }

  useEffect(() => {
    function onDocClick(e: MouseEvent) { if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) setSuggestions([]) }
    document.addEventListener("click", onDocClick); return () => document.removeEventListener("click", onDocClick)
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[12px] font-semibold mb-5">
          <Package className="h-3 w-3" />1000+ Medicines
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">Medicine Database</h1>
        <p className="text-slate-400 max-w-lg mx-auto text-[15px] font-medium">
          Search medicines, compare details, and learn about dosage, precautions, and side effects.
        </p>
      </motion.div>

      {/* Safety */}
      <div className="flex items-start gap-3 bg-amber-50/50 border border-amber-100 rounded-2xl p-4 mb-8">
        <div className="icon-glow-amber rounded-xl p-2 flex-shrink-0 mt-0.5">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
        </div>
        <div>
          <h4 className="text-[13px] font-bold text-slate-700 mb-0.5">Medicine Safety</h4>
          <p className="text-[13px] text-slate-400">Always consult a healthcare professional before taking any medication. Check expiry dates and dosage.</p>
        </div>
      </div>

      <Tabs defaultValue="search" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8 bg-slate-100/80 p-1 rounded-2xl h-12">
          <TabsTrigger value="search" className="rounded-xl text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">By Name</TabsTrigger>
          <TabsTrigger value="camera" className="rounded-xl text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">Camera Scan</TabsTrigger>
          <TabsTrigger value="upload" className="rounded-xl text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">Upload Image</TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="space-y-5">
          <div className="card-elevated p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="icon-glow-blue rounded-xl p-2"><Search className="h-4 w-4 text-blue-500" /></div>
              <h3 className="font-bold text-slate-900 text-[15px]">Search Medicines</h3>
            </div>
            <div className="relative" ref={suggestionsRef}>
              <div className="flex gap-2">
                <Input placeholder="e.g., Paracetamol, Crocin, Dolo 650" value={searchQuery}
                  onChange={e => onChangeQuery(e.target.value)} className="flex-1 rounded-xl border-slate-200 focus:border-indigo-300 focus:ring-indigo-100 h-11 text-[14px]"
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleSearch(); setSuggestions([]) } }}
                />
                <button onClick={() => handleSearch()} disabled={isSearching || !searchQuery.trim()}
                  className="gradient-btn-primary inline-flex items-center gap-1.5 px-5 h-11 rounded-xl text-white text-[13px] font-semibold disabled:opacity-50 cursor-pointer transition-all"
                >
                  <Search className="h-4 w-4" />{isSearching ? "..." : "Search"}
                </button>
              </div>
              {suggestions.length > 0 && (
                <div className="absolute z-20 mt-2 w-full rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
                  {suggestions.map(s => (
                    <button key={s} type="button" className="w-full text-left px-4 py-3 hover:bg-indigo-50 text-[13px] text-slate-600 transition-colors flex items-center gap-2 cursor-pointer"
                      onClick={() => pickSuggestion(s)}
                    >
                      <Pill className="h-3.5 w-3.5 text-slate-300" />{s}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-4">
              <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-widest mb-2">Popular</p>
              <div className="flex flex-wrap gap-1.5">
                {["Paracetamol", "Crocin", "Dolo 650", "Ibuprofen", "Azithromycin", "Omeprazole", "Cetirizine", "Metformin"].map(m => (
                  <button key={m} onClick={() => pickSuggestion(m)}
                    className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-slate-400 bg-slate-50 border border-slate-100 hover:border-indigo-200 hover:text-indigo-500 hover:bg-indigo-50/50 transition-all cursor-pointer"
                  >{m}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Medicine Detail */}
          {searchResults.length > 0 && selectedMedicine && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card-elevated overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-50/50 via-blue-50/30 to-cyan-50/50 px-6 sm:px-8 py-5 border-b border-slate-100">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">{selectedMedicine.name}</h3>
                    <p className="text-[13px] text-slate-400 mt-0.5">{selectedMedicine.genericName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-emerald-600 tracking-tight">₹{selectedMedicine.price}</p>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                      <span className="text-[12px] text-slate-400 font-medium">4.5</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { label: "Brand", value: selectedMedicine.brand },
                        { label: "Strength", value: selectedMedicine.strength },
                        { label: "Form", value: selectedMedicine.form },
                        { label: "Manufacturer", value: selectedMedicine.manufacturer },
                      ].map(item => (
                        <div key={item.label} className="bg-slate-50 rounded-xl p-3 border border-slate-100/80">
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">{item.label}</p>
                          <p className="text-[13px] font-semibold text-slate-700">{item.value}</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <h5 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-2">Uses & Indications</h5>
                      <p className="text-[13px] text-slate-500 leading-relaxed mb-3">{selectedMedicine.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedMedicine.uses.map((use, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-[11px] font-semibold border border-indigo-100">{use}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <h5 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-2">Dosage</h5>
                      <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-3.5"><p className="text-[13px] text-indigo-700 font-medium">{selectedMedicine.dosage}</p></div>
                    </div>
                    <div>
                      <h5 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-2">Side Effects</h5>
                      <ul className="space-y-1.5">{selectedMedicine.sideEffects.map((e, i) => (
                        <li key={i} className="flex items-start gap-2 text-[13px] text-slate-500"><span className="text-amber-400 mt-1 leading-none">•</span>{e}</li>
                      ))}</ul>
                    </div>
                    <div>
                      <h5 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-2">Precautions</h5>
                      <ul className="space-y-1.5">{selectedMedicine.precautions.map((p, i) => (
                        <li key={i} className="flex items-start gap-2 text-[13px] text-slate-500"><AlertTriangle className="h-3.5 w-3.5 text-amber-400 flex-shrink-0 mt-0.5" />{p}</li>
                      ))}</ul>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {searchQuery && !searchResults.length && !isSearching && (
            <div className="card-elevated p-12 text-center">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4"><Pill className="h-6 w-6 text-slate-300" /></div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">No medicines found</h3>
              <p className="text-[13px] text-slate-400">Try a different name or check the spelling.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="camera" className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card-elevated p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="icon-glow-blue rounded-xl p-2"><Upload className="h-4 w-4 text-blue-500" /></div>
                <div><h4 className="font-bold text-slate-800 text-[14px]">Upload Image</h4><p className="text-[12px] text-slate-400">Photo of medicine label/strip</p></div>
              </div>
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-indigo-300 transition-colors">
                <Upload className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                <p className="text-[13px] text-slate-400 mb-3">Drag & drop or click</p>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" id="camera-upload" />
                <label htmlFor="camera-upload"><span className="gradient-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-[12px] font-semibold cursor-pointer">Choose File</span></label>
              </div>
            </div>
            <div className="card-elevated p-6">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="icon-glow-emerald rounded-xl p-2"><Camera className="h-4 w-4 text-emerald-500" /></div>
                <div><h4 className="font-bold text-slate-800 text-[14px]">Live Camera</h4><p className="text-[12px] text-slate-400">Auto-detect text & barcodes</p></div>
              </div>
              <div className="text-center py-8">
                <button onClick={() => setShowLiveScanner(true)} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold text-[13px] shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:-translate-y-px transition-all cursor-pointer">
                  <Activity className="h-4 w-4" />Start Scanner
                </button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="upload" className="space-y-5">
          <div className="card-elevated p-8">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="icon-glow-blue rounded-xl p-2"><Upload className="h-4 w-4 text-blue-500" /></div>
              <h3 className="font-bold text-slate-900 text-[15px]">Upload Medicine Image</h3>
            </div>
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-indigo-300 transition-colors">
              <Upload className="h-12 w-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400 text-[14px] mb-4">Drag & drop or click to select</p>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" id="file-upload" />
              <label htmlFor="file-upload"><span className="gradient-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-white text-[13px] font-semibold cursor-pointer">Choose Image</span></label>
              <p className="text-[12px] text-slate-300 mt-3">JPG, PNG, HEIC up to 10MB</p>
              {isSearching && <div className="mt-4 inline-flex items-center gap-2 text-indigo-500"><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-500" /><span className="text-[13px] font-medium">Processing...</span></div>}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {showLiveScanner && (
        <LiveCameraScanner onMedicineFound={m => { setSelectedMedicine(m); setSearchResults(m ? [m] : []); setShowLiveScanner(false) }} onClose={() => setShowLiveScanner(false)} autoStart />
      )}
    </div>
  )
}

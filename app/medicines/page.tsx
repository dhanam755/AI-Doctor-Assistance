"use client"

import type React from "react"

import { useEffect, useRef, useState, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Stethoscope, Search, Camera, Upload, Pill, AlertTriangle, Star, Home, Users, Activity, ShoppingCart, Loader2, CheckCircle } from 'lucide-react'
import { LiveCameraScanner } from "@/components/live-camera-scanner"
import { PharmacyLinks } from "@/components/pharmacy-links"
import {
  searchMedicines,
  type Medicine,
  getMedicineSuggestions,
  searchMedicineByBarcode,
  searchMedicinesAsync,
  searchMedicinesFuzzy,
} from "@/lib/medicine-database"
import { motion, AnimatePresence } from "framer-motion"
import { Navbar } from "@/components/navbar"
import BorderGlow from "@/components/ui/border-glow"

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

export default function MedicinesPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MedicinesPageContent />
    </Suspense>
  )
}

/**
 * Find a medicine from raw OCR text — tries exact, token, fuzzy match.
 */
function findMedicineFromOCR(rawText: string): { medicine: Medicine | null; matchedTerm: string } {
  if (!rawText) return { medicine: null, matchedTerm: "" }

  const cleaned = rawText
    .replace(/[^a-zA-Z0-9\s\-\.]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (!cleaned) return { medicine: null, matchedTerm: "" }

  const ignoreWords = new Set([
    "tablet", "tablets", "capsule", "capsules", "mg", "ml", "strip", "pack",
    "each", "for", "the", "and", "with", "oral", "use", "only", "not",
    "take", "before", "after", "food", "water", "day", "daily", "times",
    "composition", "storage", "store", "mfg", "batch", "expiry", "date",
  ])

  // Try full text search
  const lines = cleaned.split(/\n|\r/).filter(Boolean)
  for (const line of lines) {
    const results = searchMedicines(line.trim())
    if (results.length > 0) return { medicine: results[0], matchedTerm: line.trim() }
  }

  // Try individual words (longer first)
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !ignoreWords.has(w.toLowerCase()))
    .sort((a, b) => b.length - a.length)

  for (const word of words) {
    const results = searchMedicines(word)
    if (results.length > 0) return { medicine: results[0], matchedTerm: word }
  }

  // Fuzzy
  for (const word of words.slice(0, 8)) {
    const results = searchMedicinesFuzzy(word)
    if (results.length > 0) return { medicine: results[0], matchedTerm: word }
  }

  return { medicine: null, matchedTerm: cleaned.substring(0, 50) }
}

function MedicinesPageContent() {
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Medicine[]>([])
  const [showLiveScanner, setShowLiveScanner] = useState(false)
  const [activeTab, setActiveTab] = useState("search")
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [uploadMessage, setUploadMessage] = useState<string | null>(null)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [uploadProgress, setUploadProgress] = useState(0)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  const handleSearch = async (query?: string) => {
    const q = typeof query === "string" ? query : searchQuery
    if (!q.trim()) return

    setIsSearching(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 400))
      const results = await searchMedicinesAsync(q)
      setSearchResults(results)
      setSelectedMedicine(results[0] || null)
    } catch (error) {
      console.error("Search error:", error)
      setSearchResults([])
      setSelectedMedicine(null)
    } finally {
      setIsSearching(false)
    }
  }

  useEffect(() => {
    const q = searchParams.get("q")
    if (q) {
      setSearchQuery(q)
      setTimeout(() => handleSearch(q), 50)
    }
  }, [searchParams])

  const onChangeQuery = (val: string) => {
    setSearchQuery(val)
    if (val.trim()) {
      const next = getMedicineSuggestions(val)
      setSuggestions(next)
    } else {
      setSuggestions([])
    }
  }

  const pickSuggestion = (s: string) => {
    setSearchQuery(s)
    setSuggestions([])
    setTimeout(() => handleSearch(s), 50)
  }

  /** Handle image upload with real OCR */
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsSearching(true)
    setUploadStatus("processing")
    setUploadProgress(10)
    setUploadMessage("Initializing OCR engine...")

    try {
      // Step 1: Try OCR
      setUploadProgress(20)
      setUploadMessage("Reading text from image...")

      const Tesseract = await import("tesseract.js")
      const worker = await Tesseract.createWorker("eng")
      setUploadProgress(40)

      const imageUrl = URL.createObjectURL(file)
      const { data: { text, confidence } } = await worker.recognize(imageUrl)
      await worker.terminate()
      URL.revokeObjectURL(imageUrl)
      setUploadProgress(70)

      const ocrText = text?.trim() || ""

      if (ocrText.length >= 2) {
        setUploadMessage("Searching medicine database...")
        setUploadProgress(85)

        const { medicine, matchedTerm } = findMedicineFromOCR(ocrText)
        if (medicine) {
          setSearchQuery(medicine.name)
          setSearchResults([medicine])
          setSelectedMedicine(medicine)
          setActiveTab("search")
          setUploadStatus("success")
          setUploadMessage(`✅ Found: ${medicine.name} (detected "${matchedTerm}")`)
          setUploadProgress(100)
          return
        }

        // Also try async (OpenFDA) search with the longest detected word
        const words = ocrText.split(/\s+/).filter((w: string) => w.length >= 4).sort((a: string, b: string) => b.length - a.length)
        for (const word of words.slice(0, 3)) {
          const asyncResults = await searchMedicinesAsync(word)
          if (asyncResults.length > 0) {
            setSearchQuery(word)
            setSearchResults(asyncResults)
            setSelectedMedicine(asyncResults[0])
            setActiveTab("search")
            setUploadStatus("success")
            setUploadMessage(`✅ Found via online search: ${asyncResults[0].name}`)
            setUploadProgress(100)
            return
          }
        }
      }

      // Fallback: try filename
      const namePart = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ")
      if (namePart.length > 2) {
        const results = await searchMedicinesAsync(namePart)
        if (results.length > 0) {
          setSearchQuery(namePart)
          setSearchResults(results)
          setSelectedMedicine(results[0])
          setActiveTab("search")
          setUploadStatus("success")
          setUploadMessage(`Found from filename: ${results[0].name}`)
          setUploadProgress(100)
          return
        }
      }

      // Try barcode pattern in filename
      const digitsInName = namePart.replace(/\D/g, "")
      if (digitsInName.length >= 8) {
        const m = searchMedicineByBarcode(digitsInName)
        if (m) {
          setSearchQuery(m.name)
          setSearchResults([m])
          setSelectedMedicine(m)
          setActiveTab("search")
          setUploadStatus("success")
          setUploadMessage(`Found from barcode: ${m.name}`)
          setUploadProgress(100)
          return
        }
      }

      // Nothing found
      setUploadStatus("error")
      setUploadProgress(100)
      const detectedPreview = ocrText ? `Detected text: "${ocrText.substring(0, 80)}..." ` : ""
      setUploadMessage(
        `${detectedPreview}Could not match a medicine from this image. Please type the medicine name in the search box above.`
      )
      setActiveTab("search")
    } catch (error) {
      console.error(error)
      setUploadStatus("error")
      setUploadProgress(100)
      setUploadMessage("Error processing image. Please try again or type the medicine name.")
    } finally {
      setIsSearching(false)
    }
  }

  // Close suggestions when clicking outside
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        setSuggestions([])
      }
    }
    document.addEventListener("click", onDocClick)
    return () => document.removeEventListener("click", onDocClick)
  }, [])

  return (
    <div className="min-h-screen bg-transparent overflow-hidden">
      <Navbar />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="container mx-auto px-4 py-8"
      >
        {/* Page Header */}
        <motion.div variants={fadeIn} className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl md:text-[44px] font-normal font-serif text-[#17191c] tracking-[-0.66px] mb-4">Medicine Database</h2>
          <p className="text-[17px] text-[#777b86] max-w-3xl mx-auto leading-[1.35]">
            Search for medicines, compare details, and learn usage, dosage, precautions, and side effects. Use camera
            features for quick identification.
          </p>
        </motion.div>

        {/* Safety Warning */}
        <motion.div variants={fadeIn} className="mb-8">
          <Card className="bg-[#fbe1d1] rounded-3xl border-none shadow-none hover:shadow-md transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-6 w-6 text-[#5d2a1a] flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-[450] text-[#5d2a1a] mb-2">Important Medicine Safety Information</h4>
                  <p className="text-[#5d2a1a] text-sm mb-3">
                    Always consult with a healthcare professional before taking any medication. Check expiry dates,
                    dosage instructions, and potential side effects. Never share prescription medications.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-[#5d2a1a]/10 text-[#5d2a1a] border-none text-xs shadow-none hover:bg-[#5d2a1a]/20">Prescription Required</Badge>
                    <Badge className="bg-[#5d2a1a]/10 text-[#5d2a1a] border-none text-xs shadow-none hover:bg-[#5d2a1a]/20">Check Expiry Date</Badge>
                    <Badge className="bg-[#5d2a1a]/10 text-[#5d2a1a] border-none text-xs shadow-none hover:bg-[#5d2a1a]/20">Follow Dosage</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto sm:h-10 gap-1 sm:gap-0">
            <TabsTrigger value="search">By Medicine Name</TabsTrigger>
            <TabsTrigger value="camera">Camera Scan</TabsTrigger>
            <TabsTrigger value="upload">Upload Image</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            {/* Text Search with Suggestions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="h-5 w-5 mr-2" />
                  Search Medicines
                </CardTitle>
                <CardDescription>
                  Enter medicine name, brand name, or generic name to search our comprehensive database
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {uploadMessage && (
                  <div className={`p-3 rounded-lg flex items-start gap-2 mb-4 ${
                    uploadStatus === "success"
                      ? "bg-green-50 border border-green-200"
                      : "bg-amber-50 border border-amber-200"
                  }`}>
                    {uploadStatus === "success" ? (
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    )}
                    <p className={`text-sm ${uploadStatus === "success" ? "text-green-800" : "text-amber-800"}`}>{uploadMessage}</p>
                  </div>
                )}
                <div className="relative" ref={suggestionsRef}>
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Enter medicine name (e.g., Paracetamol, Crocin, Dolo 650)"
                      value={searchQuery}
                      onChange={(e) => onChangeQuery(e.target.value)}
                      className="flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault()
                          handleSearch()
                          setSuggestions([])
                        }
                      }}
                    />
                    <Button onClick={() => handleSearch()} disabled={isSearching || !searchQuery.trim()}>
                      {isSearching ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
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

                {/* Popular Searches */}
                <div>
                  <p className="text-sm text-gray-600 mb-2">Popular searches:</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Paracetamol", "Crocin", "Dolo 650", "Ibuprofen", "Azithromycin",
                      "Omeprazole", "Cetirizine", "Metformin", "Amlodipine", "Amoxicillin",
                      "Pantoprazole", "Vitamin D3",
                    ].map((medicine) => (
                      <Badge
                        key={medicine}
                        variant="outline"
                        className="cursor-pointer hover:bg-[#fafafb]"
                        onClick={() => pickSuggestion(medicine)}
                      >
                        {medicine}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Search Results */}
            {searchResults.length > 0 && selectedMedicine && (
              <div className="space-y-6">
                <BorderGlow borderRadius={24} className="mb-6">
                  <Card className="border-0 shadow-none bg-white dark:bg-zinc-900">
                    <CardHeader>
                    <CardTitle>{selectedMedicine.name}</CardTitle>
                    <CardDescription>{selectedMedicine.genericName}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-[#777b86]">
                            <span className="font-[450] text-[#17191c]">Brand:</span> {selectedMedicine.brand}
                          </div>
                          <div className="text-right">
                            <p className="font-[500] text-[#17191c]">₹{selectedMedicine.price}</p>
                            <div className="flex items-center justify-end space-x-1 mt-1">
                              <Star className="h-3 w-3 text-yellow-500 fill-current" />
                              <span className="text-xs text-[#777b86]">4.5</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-[#777b86]">
                          <span className="font-[450] text-[#17191c]">Strength:</span> {selectedMedicine.strength}
                        </div>
                        <div className="text-sm text-[#777b86]">
                          <span className="font-[450] text-[#17191c]">Form:</span> {selectedMedicine.form}
                        </div>
                        <div className="text-sm text-[#777b86]">
                          <span className="font-[450] text-[#17191c]">Manufacturer:</span> {selectedMedicine.manufacturer}
                        </div>

                        <div>
                          <h5 className="font-[450] text-[#17191c] mb-2">Uses & Indications</h5>
                          <p className="text-[#777b86] text-sm mb-2">{selectedMedicine.description}</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedMedicine.uses.map((use, index) => (
                              <Badge key={index} variant="outline" className="bg-[#f2f2f3] text-[#17191c] border-none shadow-none">
                                {use}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <h5 className="font-[450] text-[#17191c] mb-2">Dosage</h5>
                          <p className="text-[#777b86] text-sm">{selectedMedicine.dosage}</p>
                        </div>
                        <div>
                          <h5 className="font-[450] text-[#17191c] mb-2">Side Effects</h5>
                          <ul className="text-[#777b86] text-sm space-y-1">
                            {selectedMedicine.sideEffects.map((effect, index) => (
                              <li key={index}>• {effect}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h5 className="font-[450] text-[#17191c] mb-2">Precautions</h5>
                          <ul className="text-[#777b86] text-sm space-y-1">
                            {selectedMedicine.precautions.map((precaution, index) => (
                              <li key={index}>• {precaution}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </BorderGlow>

              {/* Buy This Medicine - Pharmacy Links */}
                <Card className="border-2 border-[#ececec]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5 text-[#17191c]" />
                      Buy {selectedMedicine.name}
                    </CardTitle>
                    <CardDescription>
                      Compare prices and buy from trusted Indian pharmacies
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PharmacyLinks
                      medicineName={selectedMedicine.name}
                      genericName={selectedMedicine.genericName}
                    />
                  </CardContent>
                </Card>

                {/* Multiple results selector */}
                {searchResults.length > 1 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Other Results ({searchResults.length - 1} more)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {searchResults.map((med) => (
                          <Badge
                            key={med.id}
                            variant={med.id === selectedMedicine?.id ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => setSelectedMedicine(med)}
                          >
                            {med.name} ({med.brand})
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {searchQuery && searchResults.length === 0 && !isSearching && (
              <Card>
                <CardContent className="p-8 text-center">
                  <Pill className="h-16 w-16 text-[#a3a6af] mx-auto mb-4" />
                  <h3 className="text-lg font-[450] text-[#17191c] mb-2">No medicines found</h3>
                  <p className="text-[#777b86] mb-4">
                    We couldn't find &ldquo;{searchQuery}&rdquo;. Try a different name or check the spelling.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Camera tab */}
          <TabsContent value="camera" className="space-y-6">
            <div className="max-w-2xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Camera className="h-5 w-5 mr-2" />
                    Live Camera Scan
                  </CardTitle>
                  <CardDescription>
                    Uses AI-powered OCR to read medicine names directly from your camera. Point at the medicine label for best results.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4">
                    <Button className="bg-[#17191c] hover:bg-[#17191c]/90 text-white rounded-full px-6" onClick={() => setShowLiveScanner(true)}>
                      <Activity className="h-4 w-4 mr-2" />
                      Start Live Scanner
                    </Button>
                    <p className="text-xs text-gray-500 mt-3">Requires camera permission • Uses Tesseract.js OCR</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="upload" className="space-y-6">
            {/* Upload with OCR */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Upload className="h-5 w-5 mr-2" />
                  Upload Medicine Image
                </CardTitle>
                <CardDescription>
                  Upload a photo of medicine packaging — our OCR engine will read the text and find the medicine
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {uploadMessage && (
                  <div className={`p-3 rounded-lg flex items-start gap-2 text-left ${
                    uploadStatus === "success"
                      ? "bg-green-50 border border-green-200"
                      : "bg-amber-50 border border-amber-200"
                  }`}>
                    {uploadStatus === "success" ? (
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                    )}
                    <p className={`text-sm ${uploadStatus === "success" ? "text-green-800" : "text-amber-800"}`}>{uploadMessage}</p>
                  </div>
                )}

                {/* Upload progress */}
                {uploadStatus === "processing" && (
                  <div className="space-y-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-sm text-blue-700 flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      {uploadMessage}
                    </p>
                  </div>
                )}

                <div className="border-2 border-dashed border-[#ececec] rounded-lg p-8 text-center">
                  <Upload className="h-16 w-16 text-[#a3a6af] mx-auto mb-4" />
                  <p className="text-[#777b86] mb-4">Take a clear photo of the medicine label or packaging</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload-tab"
                  />
                  <label
                    htmlFor="file-upload-tab"
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#17191c] text-white rounded-lg cursor-pointer hover:bg-[#2a2d32] transition-colors ${
                      uploadStatus === "processing" ? "opacity-50 pointer-events-none" : ""
                    }`}
                  >
                    {uploadStatus === "processing" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Choose Image
                      </>
                    )}
                  </label>
                  <p className="text-xs text-[#a3a6af] mt-2">Supports JPG, PNG, HEIC up to 10MB • Uses Tesseract.js OCR</p>
                </div>

                {/* Manual medicine name input */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-[#17191c]">Or type the medicine name from the label:</p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. Paracetamol 500mg, Crocin, Dolo..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") { handleSearch(); setActiveTab("search"); }}}
                      className="flex-1"
                    />
                    <Button
                      onClick={() => { handleSearch(); setActiveTab("search"); }}
                      disabled={!searchQuery.trim()}
                    >
                      <Search className="h-4 w-4 mr-1" />
                      Search
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>

        {/* Live Scanner Modal */}
        {showLiveScanner && (
          <LiveCameraScanner
            onMedicineFound={(m) => {
              setSelectedMedicine(m)
              setSearchResults(m ? [m] : [])
              setShowLiveScanner(false)
              setActiveTab("search")
            }}
            onClose={() => setShowLiveScanner(false)}
            autoStart
          />
        )}
      </motion.div>
    </div>
  )
}

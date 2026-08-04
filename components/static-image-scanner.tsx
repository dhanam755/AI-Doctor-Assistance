"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Scan, ImageIcon, Loader2, CheckCircle, AlertTriangle } from "lucide-react"
import { searchMedicines, searchMedicinesFuzzy, type Medicine } from "@/lib/medicine-database"

interface StaticImageScannerProps {
  onMedicineFound: (medicine: Medicine) => void
}

/**
 * Extract medicine-relevant text from an image using Tesseract.js OCR.
 * Falls back to filename heuristics if OCR yields nothing useful.
 */
async function performOCR(file: File): Promise<{ text: string; confidence: number }> {
  try {
    // Dynamically import Tesseract to avoid SSR issues and reduce initial bundle
    const Tesseract = await import("tesseract.js")
    const worker = await Tesseract.createWorker("eng")

    const imageUrl = URL.createObjectURL(file)
    const {
      data: { text, confidence },
    } = await worker.recognize(imageUrl)
    await worker.terminate()
    URL.revokeObjectURL(imageUrl)

    return { text: text.trim(), confidence }
  } catch (err) {
    console.error("Tesseract OCR error:", err)
    return { text: "", confidence: 0 }
  }
}

/**
 * Try to find a medicine from OCR-extracted text.
 * Splits text into tokens and tries progressively smaller search queries.
 */
function findMedicineFromText(rawText: string): { medicine: Medicine | null; matchedTerm: string } {
  if (!rawText) return { medicine: null, matchedTerm: "" }

  // Clean OCR text: remove special chars, normalize whitespace
  const cleaned = rawText
    .replace(/[^a-zA-Z0-9\s\-\.]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (!cleaned) return { medicine: null, matchedTerm: "" }

  // Common medicine keywords that indicate a relevant line
  const medicineIndicators = [
    "mg", "ml", "tablet", "capsule", "syrup", "injection", "cream",
    "ointment", "drops", "gel", "suspension", "solution", "inhaler",
    "strip", "vial", "amp", "sachet",
  ]

  // Split into lines and then words
  const lines = cleaned.split(/\n|\r/).filter(Boolean)
  const allTokens: string[] = []

  for (const line of lines) {
    const words = line.split(/\s+/).filter((w) => w.length >= 3)
    allTokens.push(...words)

    // Try the whole line first
    const lineResults = searchMedicines(line)
    if (lineResults.length > 0) {
      return { medicine: lineResults[0], matchedTerm: line }
    }
  }

  // Try individual tokens (prioritize longer tokens that look like medicine names)
  const sortedTokens = [...new Set(allTokens)]
    .filter((t) => t.length >= 3 && !medicineIndicators.includes(t.toLowerCase()))
    .sort((a, b) => b.length - a.length)

  for (const token of sortedTokens) {
    const results = searchMedicines(token)
    if (results.length > 0) {
      return { medicine: results[0], matchedTerm: token }
    }
  }

  // Try fuzzy matching as last resort
  for (const token of sortedTokens.slice(0, 10)) {
    const fuzzyResults = searchMedicinesFuzzy(token)
    if (fuzzyResults.length > 0) {
      return { medicine: fuzzyResults[0], matchedTerm: token }
    }
  }

  return { medicine: null, matchedTerm: cleaned.substring(0, 50) }
}

export default function StaticImageScanner({ onMedicineFound }: StaticImageScannerProps) {
  const [fileName, setFileName] = useState<string>("")
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle")
  const [statusText, setStatusText] = useState<string>("")
  const [preview, setPreview] = useState<string | null>(null)
  const [ocrText, setOcrText] = useState<string>("")
  const [progress, setProgress] = useState<number>(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const onSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    setStatus("processing")
    setStatusText("Initializing OCR engine...")
    setProgress(10)
    setOcrText("")

    const url = URL.createObjectURL(file)
    setPreview(url)

    try {
      // Step 1: OCR
      setStatusText("Reading text from image...")
      setProgress(30)

      const { text, confidence } = await performOCR(file)
      setProgress(70)
      setOcrText(text || "(No text detected)")

      if (!text) {
        // Fallback: try filename
        const namePart = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ")
        const fallbackResult = findMedicineFromText(namePart)
        if (fallbackResult.medicine) {
          setStatus("success")
          setStatusText(`Found from filename: ${fallbackResult.medicine.name}`)
          setProgress(100)
          onMedicineFound(fallbackResult.medicine)
          return
        }

        setStatus("error")
        setStatusText("Could not read text from this image. Try a clearer photo or type the medicine name below.")
        setProgress(100)
        return
      }

      // Step 2: Search medicine database
      setStatusText("Searching medicine database...")
      setProgress(85)

      const { medicine, matchedTerm } = findMedicineFromText(text)
      setProgress(100)

      if (medicine) {
        setStatus("success")
        setStatusText(`Detected "${matchedTerm}" → ${medicine.name} (${medicine.genericName})`)
        onMedicineFound(medicine)
      } else {
        setStatus("error")
        setStatusText(
          `OCR detected text but couldn't match a medicine. Detected: "${text.substring(0, 80)}..." — Try typing the medicine name below.`
        )
      }
    } catch (err) {
      console.error("Image scan error:", err)
      setStatus("error")
      setStatusText("Error processing image. Please try again or type the medicine name.")
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Upload Medicine Image (OCR)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <Input ref={inputRef} type="file" accept="image/*" onChange={onSelect} className="hidden" />
          <Button
            variant="outline"
            onClick={() => inputRef.current?.click()}
            className="w-full"
            disabled={status === "processing"}
          >
            {status === "processing" ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Scan className="h-4 w-4 mr-2" />
                Choose Image to Scan
              </>
            )}
          </Button>
        </div>

        {fileName && <p className="text-xs text-muted-foreground">{fileName}</p>}

        {preview && (
          <div className="rounded-md border overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview || "/placeholder.svg"}
              alt="Upload preview"
              className="w-full max-h-64 object-contain bg-black"
            />
          </div>
        )}

        {/* Progress bar */}
        {status === "processing" && (
          <div className="space-y-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-blue-700 flex items-center gap-2">
              <Loader2 className="h-3 w-3 animate-spin" />
              {statusText}
            </p>
          </div>
        )}

        {/* Success */}
        {status === "success" && (
          <div className="bg-green-50 border border-green-200 p-3 rounded-lg flex items-start gap-2">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-800">{statusText}</p>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">{statusText}</p>
          </div>
        )}

        {/* OCR detected text (collapsed) */}
        {ocrText && status !== "processing" && (
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer hover:text-foreground">Show detected text</summary>
            <pre className="mt-1 p-2 bg-muted rounded text-xs whitespace-pre-wrap max-h-32 overflow-y-auto">
              {ocrText}
            </pre>
          </details>
        )}
      </CardContent>
    </Card>
  )
}

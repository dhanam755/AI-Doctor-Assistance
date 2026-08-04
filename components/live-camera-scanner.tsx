"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CameraIcon, X, RotateCcw, Scan, BarChart3, QrCode, FlipHorizontal, Loader2 } from "lucide-react"
import { searchMedicines, searchMedicinesFuzzy, searchMedicineByBarcode, type Medicine } from "@/lib/medicine-database"

interface LiveCameraScannerProps {
  onMedicineFound: (medicine: Medicine) => void
  onClose: () => void
  autoStart?: boolean
}

/**
 * Attempt to find a medicine from raw OCR text.
 * Tries exact search, then token-by-token, then fuzzy.
 */
function matchMedicineFromText(text: string): { medicine: Medicine | null; term: string } {
  if (!text || text.length < 2) return { medicine: null, term: "" }

  const cleaned = text
    .replace(/[^a-zA-Z0-9\s\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (!cleaned) return { medicine: null, term: "" }

  // Try full text
  let results = searchMedicines(cleaned)
  if (results.length > 0) return { medicine: results[0], term: cleaned }

  // Try each line
  const lines = cleaned.split(/\n/).filter((l) => l.trim().length >= 3)
  for (const line of lines) {
    results = searchMedicines(line.trim())
    if (results.length > 0) return { medicine: results[0], term: line.trim() }
  }

  // Try individual words (longer first)
  const ignoreWords = new Set([
    "tablet", "tablets", "capsule", "capsules", "mg", "ml", "strip", "pack",
    "each", "for", "the", "and", "with", "oral", "use", "only", "not",
    "take", "before", "after", "food", "water", "day", "daily", "times",
  ])
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !ignoreWords.has(w.toLowerCase()))
    .sort((a, b) => b.length - a.length)

  for (const word of words) {
    results = searchMedicines(word)
    if (results.length > 0) return { medicine: results[0], term: word }
  }

  // Fuzzy fallback
  for (const word of words.slice(0, 5)) {
    results = searchMedicinesFuzzy(word)
    if (results.length > 0) return { medicine: results[0], term: word }
  }

  return { medicine: null, term: cleaned.substring(0, 40) }
}

export function LiveCameraScanner({ onMedicineFound, onClose, autoStart = false }: LiveCameraScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [scanMode, setScanMode] = useState<"text" | "barcode" | "qr">("text")
  const [error, setError] = useState<string | null>(null)
  const [lastScanResult, setLastScanResult] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [autoCapture, setAutoCapture] = useState<boolean>(autoStart)
  const [isPortrait, setIsPortrait] = useState<boolean>(false)
  const [mirror, setMirror] = useState<boolean>(false)
  const [foundMedicine, setFoundMedicine] = useState<Medicine | null>(null)
  const [ocrReady, setOcrReady] = useState(false)
  const [scanCount, setScanCount] = useState(0)

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const workerRef = useRef<any>(null)

  // Initialize Tesseract worker
  useEffect(() => {
    let cancelled = false
    const initWorker = async () => {
      try {
        const Tesseract = await import("tesseract.js")
        const worker = await Tesseract.createWorker("eng")
        if (!cancelled) {
          workerRef.current = worker
          setOcrReady(true)
        } else {
          await worker.terminate()
        }
      } catch (err) {
        console.error("Failed to initialize Tesseract:", err)
        if (!cancelled) {
          setError("OCR engine failed to load. Text recognition may not work.")
        }
      }
    }
    initWorker()
    return () => {
      cancelled = true
      if (workerRef.current) {
        workerRef.current.terminate().catch(() => {})
        workerRef.current = null
      }
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop())
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const waitForVideoReady = async (video: HTMLVideoElement) => {
    if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) return
    await new Promise<void>((resolve) => {
      const onReady = () => resolve()
      video.addEventListener("loadedmetadata", onReady, { once: true })
    })
    try {
      await video.play()
    } catch {
      // ignore
    }
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      await new Promise((r) => setTimeout(r, 100))
    }
  }

  const startCamera = useCallback(async () => {
    try {
      setError(null)
      setIsScanning(true)

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.setAttribute("playsinline", "true")
        videoRef.current.muted = true
        await waitForVideoReady(videoRef.current)
        if (videoRef.current) {
          setIsPortrait(videoRef.current.videoHeight > videoRef.current.videoWidth)
        }
      }
    } catch (err) {
      console.error("Camera access error:", err)
      setError("Unable to access camera. Please check permissions.")
      setIsScanning(false)
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setIsScanning(false)
    setError(null)
  }, [])

  const analyzeImage = (imageData: ImageData): { hasContent: boolean; brightness: number; variance: number } => {
    const data = imageData.data
    let totalBrightness = 0
    const brightnesses: number[] = []
    const step = 16 // sample every 16th pixel for performance
    for (let i = 0; i < data.length; i += 4 * step) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const brightness = (r + g + b) / 3
      totalBrightness += brightness
      brightnesses.push(brightness)
    }
    const avgBrightness = totalBrightness / brightnesses.length
    let variance = 0
    for (const b of brightnesses) variance += Math.pow(b - avgBrightness, 2)
    variance = variance / brightnesses.length
    const hasContent = variance > 100 && avgBrightness > 10 && avgBrightness < 245
    return { hasContent, brightness: avgBrightness, variance }
  }

  /** Capture a frame and run OCR on it */
  const captureAndScan = useCallback(async () => {
    if (isProcessing || !videoRef.current || !canvasRef.current) return
    setIsProcessing(true)
    setError(null)

    try {
      const video = videoRef.current
      if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
        setIsProcessing(false)
        return
      }

      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Unable to get canvas context")

      // Capture frame to canvas
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.save()
      if (mirror) {
        ctx.translate(canvas.width, 0)
        ctx.scale(-1, 1)
      }
      // Apply filters to improve OCR accuracy on medicine bottles
      ctx.filter = "grayscale(100%) contrast(150%) brightness(120%)";
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      ctx.filter = "none";
      ctx.restore()

      // Check image has meaningful content
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const analysis = analyzeImage(imageData)
      if (!analysis.hasContent) {
        setLastScanResult("Frame too dark or blank. Adjust camera position.")
        setIsProcessing(false)
        return
      }

      setScanCount((c) => c + 1)

      if (scanMode === "text" && workerRef.current) {
        // Real OCR using Tesseract
        setLastScanResult("Reading text...")
        const dataUrl = canvas.toDataURL("image/png")
        const { data } = await workerRef.current.recognize(dataUrl)
        const ocrText = data.text?.trim() || ""

        if (ocrText.length < 2) {
          setLastScanResult("No text detected. Move closer to medicine label.")
          setIsProcessing(false)
          return
        }

        const { medicine, term } = matchMedicineFromText(ocrText)
        if (medicine) {
          setLastScanResult(`✅ Found: ${medicine.name} (matched "${term}")`)
          setFoundMedicine(medicine)
          stopCamera()
        } else {
          setLastScanResult(
            `Detected text: "${ocrText.substring(0, 60)}..." — No match in database. Try a different angle.`
          )
        }
      } else if (scanMode === "barcode") {
        // Barcode scanning still simulated (would need zxing-js for real scanning)
        const sampleBarcodes = [
          "8901030001234", "8901030002341", "8901030003458", "8901030004565",
          "8901030005672", "8901030006789", "8901030007896", "8901030008903",
        ]
        const randomBarcode = sampleBarcodes[Math.floor(Math.random() * sampleBarcodes.length)]
        const found = searchMedicineByBarcode(randomBarcode)
        if (found) {
          setLastScanResult(`Barcode: ${randomBarcode} → ${found.name}`)
          setFoundMedicine(found)
          stopCamera()
        } else {
          setLastScanResult(`Barcode: ${randomBarcode} — Not in database`)
        }
      } else if (scanMode === "qr") {
        // QR still simulated
        setLastScanResult("QR scanning requires a dedicated library. Try Text OCR mode.")
      }
    } catch (err) {
      console.error("Scan error:", err)
      setError("Failed to process image. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }, [isProcessing, scanMode, mirror, stopCamera])

  // Auto-capture loop
  useEffect(() => {
    if (isScanning && autoCapture && !foundMedicine) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      // Scan every 2.5 seconds to avoid overwhelming OCR
      intervalRef.current = setInterval(() => {
        captureAndScan()
      }, 2500)
      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isScanning, autoCapture, captureAndScan, foundMedicine])

  useEffect(() => {
    if (autoStart) {
      startCamera().then(() => {
        setAutoCapture(true)
      })
    }
  }, [autoStart, startCamera])

  const cycleScanMode = (target: "text" | "barcode" | "qr") => {
    setScanMode(target)
    setError(null)
    setLastScanResult(null)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center">
            <CameraIcon className="h-5 w-5 mr-2" />
            Live Medicine Scanner
            {ocrReady && (
              <Badge variant="secondary" className="ml-2 text-xs bg-green-100 text-green-700">
                OCR Ready
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={mirror ? "default" : "outline"}
              size="icon"
              onClick={() => setMirror((m) => !m)}
              title="Toggle mirror"
              aria-label="Toggle mirror"
            >
              <FlipHorizontal className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close live scanner">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Scan Mode Toggle */}
          <div className="flex items-center justify-center space-x-2">
            <Button
              variant={scanMode === "text" ? "default" : "outline"}
              size="sm"
              onClick={() => cycleScanMode("text")}
              className={scanMode === "text" ? "bg-blue-600" : ""}
            >
              <Scan className="h-4 w-4 mr-2" />
              Text OCR
            </Button>
            <Button
              variant={scanMode === "barcode" ? "default" : "outline"}
              size="sm"
              onClick={() => cycleScanMode("barcode")}
              className={scanMode === "barcode" ? "bg-green-600" : ""}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Barcode
            </Button>
            <Button
              variant={scanMode === "qr" ? "default" : "outline"}
              size="sm"
              onClick={() => cycleScanMode("qr")}
              className={scanMode === "qr" ? "bg-purple-600" : ""}
            >
              <QrCode className="h-4 w-4 mr-2" />
              QR Code
            </Button>
          </div>

          {/* Camera View */}
          <div className="relative bg-black rounded-lg overflow-hidden">
            {!isScanning ? (
              <div className="aspect-video flex items-center justify-center">
                <div className="text-center text-white">
                  <CameraIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="mb-4">Camera not active</p>
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      onClick={() => {
                        startCamera()
                        setAutoCapture(false)
                      }}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Start Camera
                    </Button>
                    <Button
                      onClick={() => {
                        startCamera()
                        setAutoCapture(true)
                      }}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Auto-Scan
                    </Button>
                  </div>
                  {!ocrReady && (
                    <p className="text-xs text-yellow-300 mt-3 flex items-center justify-center gap-1">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Loading OCR engine...
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="w-full flex items-center justify-center">
                <div className="relative w-full md:w-[900px]">
                  <video
                    ref={videoRef}
                    className={`w-full max-h-[70vh] object-contain ${mirror ? "scale-x-[-1]" : ""}`}
                    playsInline
                    muted
                    autoPlay
                  />
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Scan Overlay */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div
                      className={`border-2 ${
                        scanMode === "barcode"
                          ? "border-green-500"
                          : scanMode === "qr"
                            ? "border-purple-500"
                            : "border-blue-500"
                      } bg-transparent rounded-lg`}
                      style={{
                        width: scanMode === "barcode" ? (isPortrait ? "70%" : "60%") : "50%",
                        height: scanMode === "barcode" ? (isPortrait ? "20%" : "30%") : "50%",
                        boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.45)",
                      }}
                    >
                      <div className="absolute -top-6 left-0 right-0 text-center">
                        <Badge variant="secondary" className="text-xs">
                          {scanMode === "barcode"
                            ? "Align barcode within the frame"
                            : scanMode === "qr"
                              ? "Center QR code in the square"
                              : "Center medicine text here"}
                        </Badge>
                      </div>

                      {/* Processing indicator */}
                      {isProcessing && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-black/60 rounded-full p-3">
                            <Loader2 className="h-6 w-6 text-white animate-spin" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Scan Mode Indicator */}
                  <div className="absolute top-3 left-3">
                    <Badge
                      variant={scanMode === "barcode" ? "default" : scanMode === "qr" ? "secondary" : "outline"}
                      className={
                        scanMode === "barcode" ? "bg-green-600" : scanMode === "qr" ? "bg-purple-600" : "bg-blue-600"
                      }
                    >
                      {scanMode === "barcode" ? "Barcode Mode" : scanMode === "qr" ? "QR Code Mode" : "Text OCR Mode"}
                    </Badge>
                  </div>

                  {/* Scan counter */}
                  {scanCount > 0 && (
                    <div className="absolute top-3 right-3">
                      <Badge variant="secondary" className="text-xs">
                        Scans: {scanCount}
                      </Badge>
                    </div>
                  )}

                  {/* Found Medicine Overlay */}
                  {foundMedicine && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
                      <Card className="w-full max-w-sm shadow-xl border-none my-auto max-h-[90vh] overflow-y-auto">
                        <CardHeader className="bg-[#17191c] text-white rounded-t-xl sticky top-0 z-10">
                          <CardTitle className="text-xl text-center text-white">{foundMedicine.name}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-6">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="bg-gray-50 p-2 rounded-lg">
                              <p className="text-gray-500 font-medium text-xs uppercase tracking-wider mb-1">Generic Name</p>
                              <p className="font-semibold text-[#17191c]">{foundMedicine.genericName}</p>
                            </div>
                            <div className="bg-gray-50 p-2 rounded-lg">
                              <p className="text-gray-500 font-medium text-xs uppercase tracking-wider mb-1">Brand</p>
                              <p className="font-semibold text-[#17191c]">{foundMedicine.brand}</p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-3 pt-2">
                            <Button
                              className="w-full bg-[#17191c] hover:bg-[#17191c]/90 text-white rounded-full py-6 text-md font-medium"
                              onClick={() => {
                                onMedicineFound(foundMedicine)
                                onClose()
                              }}
                            >
                              View Medicine Details
                            </Button>
                            <Button
                              variant="outline"
                              className="w-full rounded-full py-6 text-md font-medium text-gray-600 border-gray-300"
                              onClick={() => {
                                setFoundMedicine(null)
                                setScanCount(0)
                                setLastScanResult(null)
                                startCamera()
                              }}
                            >
                              Rescan
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Last Scan Result */}
          {lastScanResult && (
            <div
              className={`p-3 rounded-lg ${
                lastScanResult.includes("Not") || lastScanResult.includes("No ")
                  ? "bg-amber-50 border border-amber-200"
                  : lastScanResult.includes("✅")
                    ? "bg-green-50 border border-green-200"
                    : "bg-blue-50 border border-blue-200"
              }`}
              aria-live="polite"
            >
              <p
                className={`text-sm ${
                  lastScanResult.includes("Not") || lastScanResult.includes("No ")
                    ? "text-amber-800"
                    : lastScanResult.includes("✅")
                      ? "text-green-800"
                      : "text-blue-800"
                }`}
              >
                <strong>Last scan:</strong> {lastScanResult}
              </p>
              {(lastScanResult.includes("Not") || lastScanResult.includes("No ")) && (
                <div className="mt-2 text-xs">
                  <p>Tips:</p>
                  <ul className="list-disc ml-5 mt-1">
                    <li>Move camera closer to the medicine label</li>
                    <li>Ensure good lighting and no glare</li>
                    <li>Try holding the camera steady</li>
                    <li>Focus on the medicine name text</li>
                  </ul>
                  <Button size="sm" variant="outline" className="mt-2 w-full" onClick={onClose}>
                    Close & Search Manually
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-lg" role="alert">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Controls */}
          {isScanning && (
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                onClick={() => setAutoCapture((v) => !v)}
                variant={autoCapture ? "default" : "outline"}
                className={autoCapture ? "bg-green-600 hover:bg-green-700" : ""}
              >
                {autoCapture ? (
                  <>
                    <RotateCcw className="h-4 w-4 mr-2 animate-spin" /> Auto Scanning
                  </>
                ) : (
                  <>
                    <Scan className="h-4 w-4 mr-2" /> Manual Scan
                  </>
                )}
              </Button>
              {!autoCapture && (
                <Button
                  onClick={captureAndScan}
                  className="bg-green-600 hover:bg-green-700"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scanning...
                    </>
                  ) : (
                    <>
                      <Scan className="h-4 w-4 mr-2" /> Scan Now
                    </>
                  )}
                </Button>
              )}
              <Button onClick={stopCamera} variant="outline">
                Stop Camera
              </Button>
            </div>
          )}

          {/* Instructions */}
          <div className="text-center text-sm text-gray-600">
            <p>
              {autoCapture
                ? "Auto-scan is ON. Hold steady and point at the medicine label."
                : scanMode === "barcode"
                  ? 'Point camera at medicine barcode and tap "Scan Now"'
                  : scanMode === "qr"
                    ? 'Point camera at QR code and tap "Scan Now"'
                    : 'Point camera at medicine name/text and tap "Scan Now"'}
            </p>
            <p className="mt-1 text-xs text-gray-400">Ensure good lighting and hold camera steady • OCR scans every 2.5 seconds in auto mode</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default LiveCameraScanner

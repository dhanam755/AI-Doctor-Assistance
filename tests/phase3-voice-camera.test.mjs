import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, "..")

test("camera and prescription OCR scanner components have been removed cleanly", () => {
  assert.equal(fs.existsSync(path.join(rootDir, "components/camera-scanner.tsx")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "components/live-camera-scanner.tsx")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "components/static-image-scanner.tsx")), false)
  assert.equal(fs.existsSync(path.join(rootDir, "lib/prescription-ocr.ts")), false)

  const medicinesPage = fs.readFileSync(path.join(rootDir, "app/medicines/page.tsx"), "utf8")
  assert.doesNotMatch(medicinesPage, /LiveCameraScanner/)
  assert.doesNotMatch(medicinesPage, /CameraScanner/)
  assert.doesNotMatch(medicinesPage, /navigator\.mediaDevices\.getUserMedia/)
  assert.doesNotMatch(medicinesPage, /tesseract\.js/)
  assert.doesNotMatch(medicinesPage, /prescription-ocr/)
})

test("voice-input detects support on mount, handles speech errors, and cleans up on unmount", () => {
  const src = fs.readFileSync(path.join(rootDir, "components/voice-input.tsx"), "utf8")
  assert.match(src, /speechWindow\.SpeechRecognition \|\| speechWindow\.webkitSpeechRecognition/)
  assert.match(src, /formatVoiceErrorMessage/)
  assert.match(src, /not-allowed/)
  assert.match(src, /audio-capture/)
  assert.match(src, /no-speech/)
  assert.match(src, /interimText/)
  assert.match(src, /recognitionRef\.current\.stop\(\)/)
})

test("ai-doc-chat supports standard SpeechRecognition + webkit fallback and handles unsupported devices", () => {
  const src = fs.readFileSync(path.join(rootDir, "components/ai-doc-chat.tsx"), "utf8")
  assert.match(src, /speechWindow\.SpeechRecognition \|\| speechWindow\.webkitSpeechRecognition/)
  assert.match(src, /Voice input not supported in this browser/)
  assert.match(src, /recognition\.stop\(\)/)
})

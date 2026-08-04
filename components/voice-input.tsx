"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Mic, MicOff } from "lucide-react"

interface VoiceInputProps {
  onTranscript: (text: string) => void
  isRecording: boolean
  onRecordingChange: (recording: boolean) => void
}

export function VoiceInput({ onTranscript, isRecording, onRecordingChange }: VoiceInputProps) {
  const [isSupported, setIsSupported] = useState(true)
  const [lang, setLang] = useState("en-IN")
  const recognitionRef = useRef<any>(null)

  const startRecording = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setIsSupported(false)
      return
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang

    recognition.onstart = () => {
      onRecordingChange(true)
    }

    recognition.onresult = (event: any) => {
      let finalTranscript = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript
        }
      }

      if (finalTranscript) {
        onTranscript(finalTranscript)
      }
    }

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error)
      onRecordingChange(false)
    }

    recognition.onend = () => {
      onRecordingChange(false)
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  if (!isSupported) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Voice input is not supported in your browser</p>
      </div>
    )
  }

  return (
    <div className="text-center py-8 flex flex-col items-center">
      <div className="mb-6">
        <select 
          value={lang} 
          onChange={(e) => setLang(e.target.value)}
          disabled={isRecording}
          className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 outline-none focus:border-blue-500 disabled:opacity-50"
        >
          <option value="en-IN">English (India)</option>
          <option value="hi-IN">Hindi (हिंदी)</option>
          <option value="bn-IN">Bengali (বাংলা)</option>
        </select>
      </div>
      <Button
        onClick={toggleRecording}
        variant={isRecording ? "destructive" : "default"}
        size="lg"
        className="w-32 h-32 rounded-full mb-4"
      >
        {isRecording ? <MicOff className="h-8 w-8 animate-pulse" /> : <Mic className="h-8 w-8" />}
      </Button>
      <p className="text-gray-600 font-medium">{isRecording ? "Listening... Speak now" : "Tap the microphone to speak"}</p>
    </div>
  )
}

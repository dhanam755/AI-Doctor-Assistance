"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Send, Bot, User, Loader2, AlertTriangle, Heart, Stethoscope, MessageCircle, Mic, MicOff } from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

function parseInline(text: string) {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g)
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>
    }
    return <span key={index}>{part}</span>
  })
}

function renderMarkdown(text: string) {
  if (!text) return null
  const lines = text.split("\n")
  return lines.map((line, i) => {
    if (line.trim() === "") return <br key={i} />
    
    // Headers
    if (line.startsWith("### ")) {
      return <h3 key={i} className="text-lg font-bold mt-2 mb-1">{parseInline(line.slice(4))}</h3>
    }
    if (line.startsWith("## ")) {
      return <h2 key={i} className="text-xl font-bold mt-3 mb-2">{parseInline(line.slice(3))}</h2>
    }
    if (line.startsWith("# ")) {
      return <h1 key={i} className="text-2xl font-bold mt-4 mb-2">{parseInline(line.slice(2))}</h1>
    }

    // Lists
    if (line.match(/^[-*]\s+/)) {
      return <li key={i} className="ml-4 list-disc">{parseInline(line.replace(/^[-*]\s+/, ""))}</li>
    }
    if (line.match(/^\d+\.\s+/)) {
      return <li key={i} className="ml-4 list-decimal">{parseInline(line.replace(/^\d+\.\s+/, ""))}</li>
    }

    // Regular paragraph
    return <p key={i} className="mb-1">{parseInline(line)}</p>
  })
}

function getSuggestedQuestions(content: string) {
  const lower = content.toLowerCase()
  if (lower.includes("fever") || lower.includes("temperature")) return ["What foods should I eat during fever?", "How can I prevent this fever from spreading?", "Should I take antibiotics?"]
  if (lower.includes("headache") || lower.includes("migraine")) return ["Are there any specific exercises to reduce headache?", "Could this be related to my eyesight?", "What triggers should I avoid?"]
  if (lower.includes("heart") || lower.includes("chest")) return ["What are the warning signs of a heart attack?", "How can I improve my heart health?", "Should I take aspirin?"]
  if (lower.includes("stomach") || lower.includes("pain") || lower.includes("abdomen")) return ["What foods are safe for upset stomach?", "Could this be food poisoning?", "Is it okay to take antacids?"]
  if (lower.includes("cold") || lower.includes("cough")) return ["Is it safe to take steam inhalation?", "How long does a viral cough usually last?", "Which cough syrup is best for dry cough?"]
  if (lower.includes("blood pressure") || lower.includes("bp")) return ["How can I lower my blood pressure naturally?", "What is a normal BP reading?", "Is it okay to eat salt?"]
  if (lower.includes("sugar") || lower.includes("diabetes")) return ["What are good snacks for diabetics?", "How often should I check my blood sugar?", "What are the signs of low blood sugar?"]
  
  // Default suggestions
  return ["Can you explain more about this?", "What are the common side effects of these medicines?", "Are there any home remedies?"]
}

export function AIDocChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `👋 Hello! I'm Dr. AI, your virtual medical assistant. I'm here to provide a listening ear and preliminary health guidance.

How can I help you feel better today? You can discuss:
🩺 **Symptoms** - Describe what you're experiencing
💊 **Medications** - Questions about common Indian medicines or side effects
🧠 **Mental Health** - Support for anxiety, stress, or sleep issues
👶 **Child Health** - Guidance for your little ones

*Please remember: I provide general guidance, not a final medical diagnosis. Always consult a real doctor for treatment.*`,
      timestamp: new Date(),
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<any>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = "en-US"

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInputMessage(transcript)
        setIsListening(false)
      }

      recognitionRef.current.onerror = () => {
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    }
  }, [])

  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true)
      recognitionRef.current.start()
    }
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  function sendMessageFactory() {
    return async function sendMessage(this: void) {
      if (!inputMessage.trim() || isLoading) return

      const userMessage: Message = {
        id: Date.now().toString(),
        role: "user",
        content: inputMessage.trim(),
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMessage])
      setInputMessage("")
      setIsLoading(true)

      try {
        const response = await fetch("/api/chat-doctor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userMessage.content,
            // Send a simple, compact history to the server:
            chatHistory: messages.slice(-5).map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        })

        if (!response.ok) {
          throw new Error("Failed to get response")
        }

        const data = await response.json()

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: typeof data?.response === "string" ? data.response : "I had trouble generating a reply.",
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, assistantMessage])
      } catch (error) {
        console.error("Error:", error)
        const errorMessage: Message = {
          id: (Date.now() + 2).toString(),
          role: "assistant",
          content: `I’m having trouble connecting right now.

For immediate medical concerns:
🚑 Emergency: Call 102 (Ambulance) or 108 (Emergency Services)

You can also try:
- Using our symptom checker
- Finding doctors in your area
- Searching our medicine database`,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      } finally {
        setIsLoading(false)
      }
    }
  }

  const sendMessage = sendMessageFactory()

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const quickQuestions = [
    "I've had a high fever (102°F) and body ache for 2 days",
    "What should I do for severe chest pain and sweating?",
    "My blood sugar was 250 fasting this morning",
    "I have a throbbing headache on one side with nausea",
    "What are safe home remedies for my 3-year-old's cough?",
    "I'm feeling very anxious and having trouble sleeping",
  ]

  return (
    <div className="max-w-4xl mx-auto">
      {/* Emergency Alert */}
      <Alert className="mb-6 border-[#ececec] bg-[#fafafb]">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-[#17191c]">
          <strong>Medical Emergency?</strong> For life-threatening symptoms, call{" "}
          <Button
            variant="link"
            className="p-0 h-auto text-red-800 font-bold underline"
            onClick={() => window.open("tel:102", "_self")}
          >
            102 (Ambulance)
          </Button>{" "}
          or{" "}
          <Button
            variant="link"
            className="p-0 h-auto text-red-800 font-bold underline"
            onClick={() => window.open("tel:108", "_self")}
          >
            108 (Emergency)
          </Button>{" "}
          immediately.
        </AlertDescription>
      </Alert>

      <Card className="h-[600px] flex flex-col">
        <CardHeader className="border-b border-[#ececec]">
          <CardTitle className="flex items-center space-x-2">
            <div className="p-2 bg-[#f2f2f3] rounded-full">
              <Stethoscope className="h-5 w-5 text-[#17191c]" />
            </div>
            <span>AI Medical Assistant</span>
            <Badge variant="secondary" className="bg-[#f2f2f3] text-[#17191c]">
              Online
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start space-x-3 ${
                    message.role === "user" ? "flex-row-reverse space-x-reverse" : ""
                  }`}
                >
                  <div className={`p-2 rounded-full ${message.role === "user" ? "bg-[#f2f2f3]" : "bg-[#fbe1d1]"}`}>
                    {message.role === "user" ? (
                      <User className="h-4 w-4 text-[#17191c]" />
                    ) : (
                      <Bot className="h-4 w-4 text-[#5d2a1a]" />
                    )}
                  </div>
                  <div className={`flex-1 max-w-[80%] ${message.role === "user" ? "text-right" : ""}`}>
                    <div
                      className={`p-3 rounded-2xl ${
                        message.role === "user" ? "bg-[#17191c] text-white ml-auto" : "bg-[#f2f2f3] text-[#17191c]"
                      }`}
                    >
                      <div className="text-sm space-y-1">
                        {message.role === "user" ? message.content : renderMarkdown(message.content)}
                      </div>
                    </div>
                    <div className="text-xs text-[#a3a6af] mt-1">{message.timestamp.toLocaleTimeString()}</div>
                  </div>
                </div>
              ))}

              {!isLoading && messages.length > 1 && messages[messages.length - 1].role === "assistant" && (
                <div className="flex flex-wrap gap-2 mt-4 ml-12 mb-2">
                  <span className="text-xs text-[#a3a6af] w-full mb-1">Suggested follow-ups:</span>
                  {getSuggestedQuestions(messages[messages.length - 1].content).map((q, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      className="text-xs rounded-full bg-white hover:bg-[#f2f2f3]"
                      onClick={() => setInputMessage(q)}
                    >
                      {q}
                    </Button>
                  ))}
                </div>
              )}

              {isLoading && (
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-full bg-[#fbe1d1]">
                    <Bot className="h-4 w-4 text-[#5d2a1a]" />
                  </div>
                  <div className="flex-1">
                    <div className="p-3 rounded-2xl bg-[#f2f2f3] inline-block">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin text-[#17191c]" />
                        <span className="text-sm text-[#17191c] font-medium animate-pulse">Dr. AI is analyzing your symptoms...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </ScrollArea>

          {/* Quick Questions */}
          {messages.length === 1 && (
            <div className="p-4 border-t border-[#ececec] bg-[#fafafb]">
              <h4 className="text-sm font-medium text-[#17191c] mb-2">Quick Questions:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {quickQuestions.map((question, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="text-left justify-start h-auto p-2 text-xs bg-white hover:bg-[#fafafb] text-[#17191c]"
                    onClick={() => setInputMessage(question)}
                  >
                    <MessageCircle className="h-3 w-3 mr-2 flex-shrink-0" />
                    {question}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-[#ececec]">
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Describe your symptoms or ask a health question..."
                  disabled={isLoading}
                  className="pr-12"
                />
                {typeof window !== "undefined" && "webkitSpeechRecognition" in window && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                    onClick={isListening ? stopListening : startListening}
                    disabled={isLoading}
                  >
                    {isListening ? (
                      <MicOff className="h-4 w-4 text-red-500" />
                    ) : (
                      <Mic className="h-4 w-4 text-[#a3a6af]" />
                    )}
                  </Button>
                )}
              </div>
              <Button onClick={sendMessage} disabled={!inputMessage.trim() || isLoading} className="bg-[#17191c] text-white rounded-full">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-[#a3a6af] mt-2">
              Press Enter to send. This AI provides general health information only - consult healthcare professionals
              for medical advice.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Medical Disclaimer */}
      <Alert className="mt-4 border-[#ececec] bg-[#fafafb]">
        <Heart className="h-4 w-4 text-[#17191c]" />
        <AlertDescription className="text-[#17191c]">
          <strong>Medical Disclaimer:</strong> This AI assistant provides general health information for educational
          purposes only. It does not replace professional medical advice, diagnosis, or treatment. Always consult
          qualified healthcare professionals for medical concerns.
        </AlertDescription>
      </Alert>
    </div>
  )
}

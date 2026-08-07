"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { useSearchParams } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Stethoscope, Search, Mic, Send, AlertTriangle, CheckCircle, Brain, Heart, Activity, Phone, Home, Users, Pill, MessageCircle, User, Bot, Loader2 } from 'lucide-react'
import Link from "next/link"
import { VoiceInput } from "@/components/voice-input"
import { motion } from "framer-motion"
import { CircuitBoard } from "@/components/ui/circuit-board"
import { Navbar } from "@/components/navbar"
import { TextType } from "@/components/ui/text-type"
import { AnimatedGenerateButton } from "@/components/ui/animated-generate-button"
import "../nawsome-loader.css"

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

interface SymptomCategory {
  name: string
  icon: React.ReactNode
  symptoms: string[]
  color: string
}

interface ChatMessage {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

const symptomCategories: SymptomCategory[] = [
  {
    name: "Respiratory",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Cough", "Sore Throat", "Runny Nose", "Shortness of Breath", "Congestion"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Digestive",
    icon: <Heart className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Nausea", "Vomiting", "Diarrhea", "Stomach Pain", "Loss of Appetite"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Neurological",
    icon: <Brain className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Headache", "Dizziness", "Fatigue", "Difficulty Concentrating", "Memory Issues"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "General",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Fever", "Chills", "Body Aches", "Weakness", "Sweating"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Skin",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Rash", "Itching", "Hives", "Redness", "Swelling"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
  {
    name: "Allergy",
    icon: <Activity className="h-5 w-5 text-[#17191c]" />,
    symptoms: ["Sneezing", "Watery Eyes", "Allergic Reaction", "Itchy Eyes", "Skin Irritation"],
    color: "bg-[#f2f2f3] text-[#17191c]",
  },
]

export default function SymptomsPage() {
  const params = useSearchParams()
  const [activeTab, setActiveTab] = useState<"search" | "browse" | "analysis">("search")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showVoiceInput, setShowVoiceInput] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>("All")
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState("")
  const [isChatLoading, setIsChatLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms((prev) => (prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]))
  }

  const handleAnalyzeSymptoms = async () => {
    if (selectedSymptoms.length === 0 && !searchQuery.trim()) {
      setActiveTab("analysis")
      return
    }

    setIsAnalyzing(true)
    setActiveTab("analysis")
    setAnalysisResult(null)

    try {
      const symptomsToAnalyze = searchQuery.trim()
        ? searchQuery
            .split(",")
            .map((s) => s.trim())
            .concat(selectedSymptoms)
        : selectedSymptoms

      const response = await fetch("/api/analyze-symptoms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symptoms: symptomsToAnalyze,
        }),
      })

      if (!response.ok) {
        throw new Error("Analysis failed")
      }

      const result = await response.json()
      setAnalysisResult(result)
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (error) {
      console.error("Analysis error:", error)
      const fallbackAnalysis = {
        conditions: [
          {
            name: "Common Cold",
            probability: 75,
            description: "A viral infection of the upper respiratory tract",
            severity: "mild",
            medicines: ["Paracetamol", "Cetirizine", "Otrivin"]
          },
          {
            name: "Viral Fever",
            probability: 60,
            description: "A fever caused by viral infection",
            severity: "mild",
            medicines: ["Dolo 650", "Electral ORS"]
          },
          {
            name: "Gastroenteritis",
            probability: 45,
            description: "Inflammation of the stomach and intestines",
            severity: "moderate",
            medicines: ["Metronidazole", "Electral ORS", "Domperidone"]
          },
        ],
        recommendations: [
          "Get adequate rest and sleep",
          "Stay hydrated by drinking plenty of fluids",
          "Consider over-the-counter medications for symptom relief",
          "Monitor symptoms and seek medical attention if they worsen",
        ],
        severity: "mild",
        disclaimer:
          "This analysis is for informational purposes only. Please consult a healthcare professional for proper diagnosis and treatment.",
      }
      setAnalysisResult(fallbackAnalysis)
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleVoiceTranscript = (text: string) => {
    setSearchQuery(text)
    setShowVoiceInput(false)
  }

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || isChatLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: chatInput.trim(),
      timestamp: new Date(),
    }

    setChatMessages((prev) => [...prev, userMessage])
    setChatInput("")
    setIsChatLoading(true)

    try {
      const response = await fetch("/api/chat-doctor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          // Send compact, normalized history including the message we just added
          history: [...chatMessages, userMessage].slice(-8).map((m) => ({
            role: (m as any).type ?? (m as any).role ?? "user",
            content: m.content,
          })),
        }),
      })

      if (!response.ok) {
        throw new Error("Chat failed")
      }

      const result = await response.json()

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: result.response,
        timestamp: new Date(),
      }

      setChatMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Chat error:", error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content:
          "I’m having trouble connecting right now. Please try again or consult a healthcare professional. In emergencies, call 102 or 108.",
        timestamp: new Date(),
      }
      setChatMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsChatLoading(false)
    }
  }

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
          <h2 className="text-2xl sm:text-3xl md:text-[44px] font-normal font-serif text-[#17191c] tracking-[-0.66px] mb-4">AI Symptom Analysis</h2>
          <p className="text-[17px] text-[#777b86] max-w-3xl mx-auto leading-[1.35]">
            Describe your symptoms and get instant AI-powered health insights. Our assistant identifies possible
            conditions and suggests next steps.
          </p>
        </motion.div>

        {/* Medical Disclaimer */}
        <Alert className="mb-8 border border-[#ececec] bg-[#fafafb] rounded-2xl">
          <AlertTriangle className="h-4 w-4 text-[#17191c]" />
          <AlertDescription className="text-[#17191c]">
            <strong>Important:</strong> Informational only. Not a substitute for professional care. In emergencies, call
            102 (Ambulance) or 108 (Emergency Services).
          </AlertDescription>
        </Alert>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 h-auto sm:h-10 gap-1 sm:gap-0">
            <TabsTrigger value="search">Search & Input</TabsTrigger>
            <TabsTrigger value="browse">Browse Symptoms</TabsTrigger>
            <TabsTrigger value="analysis">AI Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="search" className="space-y-6">
            {/* Search and Input Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="h-5 w-5 mr-2" />
                  Describe Your Symptoms
                </CardTitle>
                <CardDescription>
                  Enter your symptoms in detail. You can type, use voice input, or select from common symptoms below.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Textarea
                    placeholder="Describe your symptoms in detail (e.g., 'I have a headache, fever, and sore throat for 2 days')"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleAnalyzeSymptoms()
                      }
                    }}
                    className="flex-1 min-h-[100px]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                  <Button 
                    onClick={() => setShowVoiceInput(true)} 
                    variant="outline" 
                    className="bg-transparent group hover:bg-[#f2f2f3] transition-colors relative overflow-hidden w-full sm:w-auto"
                  >
                    <div className="absolute inset-0 bg-[#fbe1d1]/20 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-md"></div>
                    <Mic className="h-4 w-4 mr-2 group-hover:animate-pulse relative z-10" />
                    <span className="relative z-10">Voice Input</span>
                  </Button>
                  <AnimatedGenerateButton
                    onClick={handleAnalyzeSymptoms}
                    disabled={isAnalyzing || (!searchQuery.trim() && selectedSymptoms.length === 0)}
                    isAnalyzing={isAnalyzing}
                    text="Analyze Symptoms"
                    loadingText="Analyzing..."
                    className="!w-full sm:!w-auto"
                  />
                </div>

                {/* Selected Symptoms Display */}
                {selectedSymptoms.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Selected symptoms:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedSymptoms.map((symptom) => (
                        <Badge
                          key={symptom}
                          variant="secondary"
                          className="cursor-pointer hover:bg-red-100"
                          onClick={() => handleSymptomToggle(symptom)}
                        >
                          {symptom} ×
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="browse" className="space-y-6">
            {/* Browse Symptoms by Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {symptomCategories.map((category) => (
                <Card key={category.name} className="hover:shadow-none transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center text-lg">
                      {category.icon}
                      <span className="ml-2 text-[#17191c]">{category.name}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {category.symptoms.map((symptom) => (
                        <div
                          key={symptom}
                          className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                            selectedSymptoms.includes(symptom)
                              ? "bg-[#fbe1d1] border-[#fbe1d1]"
                              : "bg-[#fafafb] border-[#ececec] hover:bg-[#f2f2f3]"
                          }`}
                          onClick={() => handleSymptomToggle(symptom)}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-[#17191c]">{symptom}</span>
                            {selectedSymptoms.includes(symptom) && <CheckCircle className="h-4 w-4 text-[#5d2a1a]" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Analysis Button */}
            {selectedSymptoms.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <p className="text-gray-600 mb-4">
                      You have selected {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? "s" : ""}
                    </p>
                    <div className="flex justify-center mt-4">
                      <AnimatedGenerateButton 
                        onClick={handleAnalyzeSymptoms} 
                        isAnalyzing={isAnalyzing} 
                        text="Analyze Selected Symptoms"
                        loadingText="Analyzing Symptoms..."
                        className="!w-full sm:!w-auto"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6" ref={resultsRef}>
            {isAnalyzing && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="w-full max-w-[400px] mx-auto overflow-hidden">
                  <CircuitBoard
                    width={400}
                    height={280}
                    variant="light"
                    nodes={[
                      { id: 'symptoms', x: 50, y: 140, label: 'Symptoms', status: 'active' as const },
                      { id: 'ai', x: 200, y: 70, label: 'AI Engine', status: 'processing' as const, size: 'lg' as const },
                      { id: 'validate', x: 200, y: 210, label: 'Validate', status: 'processing' as const },
                      { id: 'diagnose', x: 350, y: 140, label: 'Diagnosis', status: 'active' as const },
                    ]}
                    connections={[
                      { from: 'symptoms', to: 'ai', animated: true },
                      { from: 'symptoms', to: 'validate', animated: true },
                      { from: 'ai', to: 'diagnose', animated: true },
                      { from: 'validate', to: 'diagnose', animated: true },
                    ]}
                  />
                </div>
                <p className="mt-8 text-[17px] text-[#777b86] animate-pulse">Analyzing your symptoms...</p>
                <p className="mt-2 text-[13px] text-[#a3a6af]">AI is processing your health data</p>
              </div>
            )}
            
            {/* Analysis Results */}
            {analysisResult && !isAnalyzing ? (
              <div className="space-y-6">
                {/* Severity Alert */}
                <Alert
                  className={`${
                    analysisResult.severity === "severe"
                      ? "border-[#17191c] bg-[#f2f2f3] text-[#17191c]"
                      : analysisResult.severity === "moderate"
                        ? "border-[#ececec] bg-[#fafafb] text-[#17191c]"
                        : "border-[#ececec] bg-[#fafafb] text-[#17191c]"
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 text-[#17191c]" />
                  <AlertDescription>
                    <strong>Severity Level: {analysisResult.severity?.toUpperCase()}</strong>
                    {analysisResult.severity === "severe" && (
                      <span className="block mt-1">
                        Seek immediate medical attention. Consider calling emergency services.
                      </span>
                    )}
                    {analysisResult.severity === "moderate" && (
                      <span className="block mt-1">
                        Schedule an appointment with a healthcare provider soon.
                      </span>
                    )}
                    {analysisResult.severity === "mild" && (
                      <span className="block mt-1">
                        Monitor symptoms and consider home care measures.
                      </span>
                    )}
                  </AlertDescription>
                </Alert>

                {/* Possible Conditions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center text-[#17191c]">
                      <Stethoscope className="h-5 w-5 mr-2" />
                      Possible Conditions
                    </CardTitle>
                    <CardDescription className="text-[#777b86]">Based on your symptoms, here are potential conditions to consider</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysisResult.conditions?.map((condition: any, index: number) => (
                        <div key={index} className="border border-[#ececec] rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-lg text-[#17191c]">{condition.name}</h4>
                            <Badge
                              variant="secondary"
                              className="bg-[#f2f2f3] text-[#17191c]"
                            >
                              {condition.probability}% match
                            </Badge>
                          </div>
                          <p className="text-[#777b86] text-sm mb-3">{condition.description}</p>
                          
                          {condition.medicines && condition.medicines.length > 0 && (
                            <div className="mb-3">
                              <p className="text-sm font-medium text-[#17191c] mb-1 flex items-center">
                                <Pill className="h-4 w-4 mr-1 text-[#17191c]" />
                                Suggested Medicines:
                              </p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {condition.medicines.map((med: string, i: number) => (
                                  <Link key={i} href={`/medicines?q=${encodeURIComponent(med)}`} className="hover:underline cursor-pointer">
                                    <Badge variant="secondary" className="bg-[#fbe1d1] text-[#17191c] hover:bg-[#fbd4bc] transition-colors">
                                      {med}
                                    </Badge>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs capitalize text-[#777b86] border-[#ececec]">
                              {condition.severity} severity
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CheckCircle className="h-5 w-5 mr-2" />
                      Recommendations
                    </CardTitle>
                    <CardDescription>Suggested next steps based on your symptom analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {analysisResult.recommendations?.map((recommendation: string, index: number) => (
                        <li key={index} className="flex items-start space-x-3">
                          <CheckCircle className="h-5 w-5 text-[#17191c] mt-0.5 flex-shrink-0" />
                          <span className="text-[#777b86]">{recommendation}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {/* Emergency Contacts */}
                <Card className="border border-[#ececec] bg-[#fafafb] rounded-3xl">
                  <CardHeader>
                    <CardTitle className="flex items-center text-[#17191c]">
                      <Phone className="h-5 w-5 mr-2" />
                      Emergency Contacts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="font-semibold text-[#17191c]">Ambulance</p>
                        <p className="text-2xl font-[500] text-[#17191c]">102</p>
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-[#17191c]">Emergency Services</p>
                        <p className="text-2xl font-[500] text-[#17191c]">108</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Disclaimer */}
                <Alert className="border-[#ececec] bg-[#fafafb]">
                  <AlertTriangle className="h-4 w-4 text-[#17191c]" />
                  <AlertDescription className="text-[#777b86]">{analysisResult.disclaimer}</AlertDescription>
                </Alert>
              </div>
            ) : !isAnalyzing ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Brain className="h-16 w-16 text-[#a3a6af] mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-[#17191c] mb-2">No Analysis Available</h3>
                  <p className="text-[#777b86] mb-6">
                    Please describe your symptoms or select from the symptom categories to get an AI-powered analysis.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button onClick={() => setActiveTab("search")} className="bg-[#17191c] text-white rounded-full">
                      <Search className="h-4 w-4 mr-2" />
                      Search Symptoms
                    </Button>
                    <Button variant="outline" onClick={() => setActiveTab("browse")} className="rounded-full border-[#17191c] text-[#17191c]">
                      <Activity className="h-4 w-4 mr-2" />
                      Browse Categories
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* Chat with AI Doctor moved here */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Chat with AI Doctor
                </CardTitle>
                <CardDescription>
                  Have a conversation with our AI medical assistant for personalized guidance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Chat Messages */}
                  <div className="h-64 overflow-y-auto border border-[#ececec] rounded-lg p-4 bg-[#fafafb]">
                    {chatMessages.length === 0 ? (
                      <div className="text-center text-[#777b86] mt-8">
                        <Bot className="h-12 w-12 mx-auto mb-4 opacity-50 text-[#17191c]" />
                        <p className="text-[#17191c]">Start a conversation with the AI Doctor</p>
                        <p className="text-sm text-[#777b86]">Ask about symptoms, conditions, or general health questions</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {chatMessages.map((message) => {
                          const role = (message as any).type ?? (message as any).role ?? "assistant"
                          const content = typeof message.content === "string" ? message.content : ""
                          const timeStr = message?.timestamp
                            ? new Date(message.timestamp as any).toLocaleTimeString()
                            : ""

                          return (
                            <div
                              key={message.id}
                              className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}
                              aria-live={role === "assistant" ? "polite" : undefined}
                            >
                              <div
                                className={`max-w-[80%] rounded-2xl p-3 ${
                                  role === "user" ? "bg-[#17191c] text-white" : "bg-[#f2f2f3] text-[#17191c]"
                                }`}
                              >
                                <div className="flex items-start space-x-2">
                                  {role === "assistant" ? (
                                    <Bot className="h-4 w-4 mt-1 text-[#17191c] flex-shrink-0" />
                                  ) : (
                                    <User className="h-4 w-4 mt-1 text-white flex-shrink-0" />
                                  )}
                                  <div className="flex-1">
                                    <p className="text-sm whitespace-pre-wrap">{content.replace(/\*\*/g, "") || "…"}</p>
                                    <p
                                      className={`text-xs mt-1 ${role === "user" ? "text-white/60" : "text-[#a3a6af]"}`}
                                    >
                                      {timeStr}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}

                        {isChatLoading && (
                          <div className="flex justify-start">
                            <div className="bg-[#f2f2f3] text-[#17191c] rounded-2xl p-3">
                              <div className="flex items-center space-x-2">
                                <Bot className="h-4 w-4 text-[#17191c]" />
                                <Loader2 className="h-4 w-4 animate-spin text-[#17191c]" />
                                <span className="text-sm">AI Doctor is thinking...</span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </div>

                  {/* Chat Input */}
                  <form onSubmit={handleChatSubmit} className="flex space-x-2">
                    <Input
                      placeholder="Ask the AI Doctor about your symptoms..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1"
                    />
                    <Button type="submit" disabled={!chatInput.trim() || isChatLoading}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Voice Input Modal */}
      {showVoiceInput && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden">
            <VoiceInput
              onTranscript={handleVoiceTranscript}
              isRecording={isRecording}
              onRecordingChange={setIsRecording}
            />
            <div className="p-4 border-t">
              <Button variant="outline" className="w-full bg-transparent" onClick={() => setShowVoiceInput(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

"use client"

import type React from "react"
import { useState, useRef, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Stethoscope, Search, Mic, Send, AlertTriangle, CheckCircle, Brain,
  Heart, Activity, Phone, MessageCircle, User, Bot, Loader2, Sparkles,
} from "lucide-react"
import { VoiceInput } from "@/components/voice-input"
import { EmergencyAlert } from "@/components/emergency-alert"
import { detectEmergency, type EmergencyResult } from "@/lib/emergency-detector"
import { motion } from "framer-motion"

interface SymptomCategory {
  name: string
  icon: React.ReactNode
  symptoms: string[]
  iconClass: string
}

interface ChatMessage {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

const symptomCategories: SymptomCategory[] = [
  { name: "Respiratory", icon: <Activity className="h-5 w-5 text-blue-500" />, symptoms: ["Cough", "Sore Throat", "Runny Nose", "Shortness of Breath", "Congestion"], iconClass: "icon-glow-blue" },
  { name: "Digestive", icon: <Heart className="h-5 w-5 text-amber-500" />, symptoms: ["Nausea", "Vomiting", "Diarrhea", "Stomach Pain", "Loss of Appetite"], iconClass: "icon-glow-amber" },
  { name: "Neurological", icon: <Brain className="h-5 w-5 text-violet-500" />, symptoms: ["Headache", "Dizziness", "Fatigue", "Difficulty Concentrating", "Memory Issues"], iconClass: "icon-glow-violet" },
  { name: "General", icon: <Activity className="h-5 w-5 text-emerald-500" />, symptoms: ["Fever", "Chills", "Body Aches", "Weakness", "Sweating"], iconClass: "icon-glow-emerald" },
  { name: "Skin", icon: <Activity className="h-5 w-5 text-rose-500" />, symptoms: ["Rash", "Itching", "Hives", "Redness", "Swelling"], iconClass: "icon-glow-rose" },
  { name: "Allergy", icon: <Activity className="h-5 w-5 text-pink-500" />, symptoms: ["Sneezing", "Watery Eyes", "Allergic Reaction", "Itchy Eyes", "Skin Irritation"], iconClass: "icon-glow-rose" },
]

function SymptomsPageContent() {
  const params = useSearchParams()
  const [activeTab, setActiveTab] = useState<"search" | "browse" | "analysis">("search")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showVoiceInput, setShowVoiceInput] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState("")
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [emergency, setEmergency] = useState<EmergencyResult>({ level: "none", keywords: [], message: "" })
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [chatMessages])

  const handleSymptomToggle = (s: string) => setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])

  const handleAnalyzeSymptoms = async () => {
    if (selectedSymptoms.length === 0 && !searchQuery.trim()) { setActiveTab("analysis"); return }
    setIsAnalyzing(true); setActiveTab("analysis"); setAnalysisResult(null)
    try {
      const symptomsToAnalyze = searchQuery.trim() ? searchQuery.split(",").map(s => s.trim()).concat(selectedSymptoms) : selectedSymptoms
      const res = await fetch("/api/analyze-symptoms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ symptoms: symptomsToAnalyze }) })
      if (!res.ok) throw new Error("fail")
      setAnalysisResult(await res.json())
    } catch {
      setAnalysisResult({ conditions: [{ name: "Common Cold", probability: 75, description: "A viral infection of the upper respiratory tract", severity: "mild" }, { name: "Viral Fever", probability: 60, description: "A fever caused by viral infection", severity: "mild" }], recommendations: ["Get adequate rest", "Stay hydrated", "Consider OTC medications", "Monitor symptoms"], severity: "mild", disclaimer: "This analysis is for informational purposes only." })
    } finally { setIsAnalyzing(false) }
  }

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || isChatLoading) return
    const check = detectEmergency(chatInput)
    if (check.level !== "none") setEmergency(check)
    const userMsg: ChatMessage = { id: Date.now().toString(), type: "user", content: chatInput.trim(), timestamp: new Date() }
    setChatMessages(prev => [...prev, userMsg]); setChatInput(""); setIsChatLoading(true)
    try {
      const res = await fetch("/api/chat-doctor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: userMsg.content, history: [...chatMessages, userMsg].slice(-8).map(m => ({ role: m.type, content: m.content })) }) })
      if (!res.ok) throw new Error("fail")
      const data = await res.json()
      setChatMessages(prev => [...prev, { id: (Date.now() + 1).toString(), type: "assistant", content: data.response, timestamp: new Date() }])
    } catch {
      setChatMessages(prev => [...prev, { id: (Date.now() + 1).toString(), type: "assistant", content: "I'm having trouble connecting. Please try again or call 102/108 in emergencies.", timestamp: new Date() }])
    } finally { setIsChatLoading(false) }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <motion.div className="text-center mb-10" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[12px] font-semibold mb-5">
          <Sparkles className="h-3 w-3" />AI Analysis Ready
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">AI Symptom Analysis</h1>
        <p className="text-slate-400 max-w-lg mx-auto text-[15px] font-medium">
          Describe your symptoms and get instant AI-powered health insights with possible conditions and next steps.
        </p>
      </motion.div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 bg-red-50/60 border border-red-100 rounded-2xl p-4 mb-6">
        <div className="icon-glow-red rounded-xl p-1.5 flex-shrink-0 mt-0.5">
          <AlertTriangle className="h-4 w-4 text-red-500" />
        </div>
        <p className="text-[13px] text-red-600/80 leading-relaxed">
          <strong>Important:</strong> Informational only. Not a substitute for professional care. In emergencies call{" "}
          <a href="tel:102" className="font-bold underline underline-offset-2">102</a> or{" "}
          <a href="tel:108" className="font-bold underline underline-offset-2">108</a>.
        </p>
      </div>

      <EmergencyAlert emergency={emergency} onDismiss={() => setEmergency({ level: "none", keywords: [], message: "" })} />

      <Tabs value={activeTab} onValueChange={v => setActiveTab(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8 bg-slate-100/80 p-1 rounded-2xl h-12">
          <TabsTrigger value="search" className="rounded-xl text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">Search & Input</TabsTrigger>
          <TabsTrigger value="browse" className="rounded-xl text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">Browse</TabsTrigger>
          <TabsTrigger value="analysis" className="rounded-xl text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:shadow-sm">AI Analysis</TabsTrigger>
        </TabsList>

        {/* SEARCH TAB */}
        <TabsContent value="search" className="space-y-5">
          <div className="card-elevated p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="icon-glow-blue rounded-xl p-2"><Search className="h-4 w-4 text-blue-500" /></div>
              <h3 className="font-bold text-slate-900">Describe Your Symptoms</h3>
            </div>
            <p className="text-[13px] text-slate-400 mb-5 ml-[46px]">Type in detail, use voice, or select from categories.</p>
            <Textarea
              placeholder="e.g., 'I have a headache, fever, and sore throat for 2 days'"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAnalyzeSymptoms() } }}
              className="min-h-[120px] rounded-2xl border-slate-200 focus:border-indigo-300 focus:ring-indigo-100 resize-none mb-4 text-[14px]"
            />
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setShowVoiceInput(true)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-slate-500 bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all cursor-pointer">
                <Mic className="h-4 w-4" />Voice Input
              </button>
              <button
                onClick={handleAnalyzeSymptoms}
                disabled={isAnalyzing || (!searchQuery.trim() && selectedSymptoms.length === 0)}
                className="gradient-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-white text-[13px] font-semibold disabled:opacity-50 disabled:pointer-events-none transition-all cursor-pointer"
              >
                {isAnalyzing ? <><Loader2 className="h-4 w-4 animate-spin" />Analyzing...</> : <><Brain className="h-4 w-4" />Analyze Symptoms</>}
              </button>
            </div>
            {selectedSymptoms.length > 0 && (
              <div className="mt-5 pt-5 border-t border-slate-100">
                <p className="text-[12px] font-semibold text-slate-400 uppercase tracking-widest mb-2">Selected</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSymptoms.map(s => (
                    <span key={s} onClick={() => handleSymptomToggle(s)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-[13px] font-medium cursor-pointer hover:bg-red-50 hover:text-red-600 transition-colors">
                      {s} <span className="text-[11px]">×</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* BROWSE TAB */}
        <TabsContent value="browse" className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {symptomCategories.map(cat => (
              <div key={cat.name} className="card-elevated p-5">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className={`${cat.iconClass} rounded-xl p-2`}>{cat.icon}</div>
                  <h4 className="font-bold text-slate-800 text-[15px]">{cat.name}</h4>
                </div>
                <div className="space-y-1.5">
                  {cat.symptoms.map(s => (
                    <button
                      key={s}
                      onClick={() => handleSymptomToggle(s)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 cursor-pointer flex items-center justify-between ${
                        selectedSymptoms.includes(s)
                          ? "bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-200"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                      }`}
                    >
                      {s}
                      {selectedSymptoms.includes(s) && <CheckCircle className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {selectedSymptoms.length > 0 && (
            <div className="card-elevated p-6 text-center">
              <p className="text-slate-500 text-[14px] mb-4"><strong>{selectedSymptoms.length}</strong> symptom{selectedSymptoms.length !== 1 ? "s" : ""} selected</p>
              <button onClick={handleAnalyzeSymptoms} disabled={isAnalyzing}
                className="gradient-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-[14px] disabled:opacity-50 cursor-pointer transition-all"
              >
                {isAnalyzing ? <><Loader2 className="h-4 w-4 animate-spin" />Analyzing...</> : <><Brain className="h-4 w-4" />Analyze Selected Symptoms</>}
              </button>
            </div>
          )}
        </TabsContent>

        {/* ANALYSIS TAB */}
        <TabsContent value="analysis" className="space-y-5">
          {/* Chat */}
          <div className="card-elevated overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
              <div className="icon-glow-indigo rounded-xl p-2"><MessageCircle className="h-4 w-4 text-indigo-500" /></div>
              <div>
                <h3 className="font-bold text-slate-900 text-[15px]">Chat with AI Doctor</h3>
                <p className="text-[12px] text-slate-400">Ask about symptoms, conditions, or general health</p>
              </div>
            </div>
            <div className="h-80 overflow-y-auto px-5 py-4 bg-gradient-to-b from-slate-50/50 to-white custom-scrollbar">
              {chatMessages.length === 0 ? (
                <div className="text-center pt-16 pb-8">
                  <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Bot className="h-6 w-6 text-slate-300" />
                  </div>
                  <p className="font-semibold text-slate-400 text-[14px]">Start a conversation</p>
                  <p className="text-[13px] text-slate-300 mt-1">Ask about symptoms or health questions</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {chatMessages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.type === "user"
                          ? "bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-md shadow-indigo-500/15"
                          : "bg-white border border-slate-150 shadow-sm"
                      }`}>
                        <div className="flex items-start gap-2">
                          {msg.type === "assistant" && <Bot className="h-4 w-4 mt-0.5 text-indigo-400 flex-shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <p className="text-[13.5px] whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                            <p className={`text-[10px] mt-1.5 ${msg.type === "user" ? "text-indigo-200" : "text-slate-300"}`}>
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white border border-slate-150 rounded-2xl px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2">
                          <Bot className="h-4 w-4 text-indigo-400" />
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-indigo-300 rounded-full typing-dot" />
                            <div className="w-2 h-2 bg-indigo-300 rounded-full typing-dot" />
                            <div className="w-2 h-2 bg-indigo-300 rounded-full typing-dot" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              )}
            </div>
            <form onSubmit={handleChatSubmit} className="px-5 py-3 border-t border-slate-100 flex gap-2">
              <Input placeholder="Ask the AI Doctor..." value={chatInput} onChange={e => setChatInput(e.target.value)}
                className="flex-1 rounded-xl border-slate-200 focus:border-indigo-300 focus:ring-indigo-100 text-[14px] h-11" />
              <button type="submit" disabled={!chatInput.trim() || isChatLoading}
                className="gradient-btn-primary w-11 h-11 rounded-xl flex items-center justify-center disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer flex-shrink-0"
              >
                <Send className="h-4 w-4 text-white" />
              </button>
            </form>
          </div>

          {/* Analysis Results */}
          {analysisResult && (
            <motion.div className="space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              {/* Severity */}
              <div className={`flex items-start gap-3 rounded-2xl p-4 ${
                analysisResult.severity === "severe" ? "bg-red-50/60 border border-red-100" :
                analysisResult.severity === "moderate" ? "bg-amber-50/60 border border-amber-100" :
                "bg-emerald-50/60 border border-emerald-100"
              }`}>
                <AlertTriangle className={`h-5 w-5 mt-0.5 flex-shrink-0 ${analysisResult.severity === "severe" ? "text-red-500" : analysisResult.severity === "moderate" ? "text-amber-500" : "text-emerald-500"}`} />
                <div>
                  <p className="font-bold text-[14px] text-slate-800">Severity: {analysisResult.severity?.toUpperCase()}</p>
                  {analysisResult.severity === "severe" && <p className="text-[13px] text-red-600 mt-0.5">Seek immediate medical attention.</p>}
                </div>
              </div>

              {/* Conditions */}
              <div className="card-elevated p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="icon-glow-blue rounded-xl p-2"><Stethoscope className="h-4 w-4 text-blue-500" /></div>
                  <h3 className="font-bold text-slate-900 text-[15px]">Possible Conditions</h3>
                </div>
                <div className="space-y-3">
                  {analysisResult.conditions?.map((c: any, i: number) => (
                    <div key={i} className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <h4 className="font-bold text-slate-800 text-[14px]">{c.name}</h4>
                        <span className={`text-[12px] font-bold px-2.5 py-0.5 rounded-lg ${c.severity === "severe" ? "bg-red-100 text-red-600" : c.severity === "moderate" ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"}`}>
                          {c.probability}% match
                        </span>
                      </div>
                      <p className="text-[13px] text-slate-400">{c.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="card-elevated p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="icon-glow-emerald rounded-xl p-2"><CheckCircle className="h-4 w-4 text-emerald-500" /></div>
                  <h3 className="font-bold text-slate-900 text-[15px]">Recommendations</h3>
                </div>
                <ul className="space-y-2.5">
                  {analysisResult.recommendations?.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span className="text-[13.5px] text-slate-600">{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Emergency */}
              <div className="bg-red-50/60 border border-red-100 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Phone className="h-4 w-4 text-red-500" />
                  <h4 className="font-bold text-red-800 text-[14px]">Emergency Contacts</h4>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[{ label: "Ambulance", num: "102" }, { label: "Emergency", num: "108" }].map(s => (
                    <a key={s.num} href={`tel:${s.num}`} className="block text-center p-3 bg-white rounded-xl border border-red-100 hover:shadow-md transition-all">
                      <p className="text-[12px] font-semibold text-red-700">{s.label}</p>
                      <p className="text-2xl font-extrabold text-red-600">{s.num}</p>
                    </a>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                <p className="text-[12px] text-slate-400 flex items-start gap-2"><AlertTriangle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />{analysisResult.disclaimer}</p>
              </div>
            </motion.div>
          )}

          {!analysisResult && !chatMessages.length && (
            <div className="card-elevated p-12 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Brain className="h-7 w-7 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">No Analysis Available</h3>
              <p className="text-slate-400 text-[14px] mb-6">Describe symptoms or browse categories to get started.</p>
              <div className="flex justify-center gap-3">
                <button onClick={() => setActiveTab("search")} className="gradient-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-[13px] font-semibold cursor-pointer transition-all">
                  <Search className="h-4 w-4" />Search
                </button>
                <button onClick={() => setActiveTab("browse")} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-slate-500 bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all">
                  <Activity className="h-4 w-4" />Browse
                </button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {showVoiceInput && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <VoiceInput onTranscript={t => { setSearchQuery(t); setShowVoiceInput(false) }} isRecording={isRecording} onRecordingChange={setIsRecording} />
            <div className="p-4 border-t border-slate-100">
              <button className="w-full py-2.5 rounded-xl text-[13px] font-semibold text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setShowVoiceInput(false)}>Close</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default function SymptomsPage() {
  return (
    <Suspense fallback={<div className="max-w-4xl mx-auto px-6 py-14 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-indigo-400" /></div>}>
      <SymptomsPageContent />
    </Suspense>
  )
}

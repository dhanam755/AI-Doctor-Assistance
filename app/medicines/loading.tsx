import { Navbar } from "@/components/navbar"

export default function MedicinesLoading() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-pulse space-y-6">
        <div className="space-y-2 border-b border-[#e2e8f0] pb-6">
          <div className="w-40 h-6 bg-[#f0fdfa] rounded-full" />
          <div className="w-48 h-9 bg-slate-200 rounded-xl" />
          <div className="w-96 max-w-full h-5 bg-slate-100 rounded-lg" />
        </div>
        <div className="w-80 h-11 bg-white border border-[#e2e8f0] rounded-full" />
        <div className="bg-white rounded-2xl p-6 border border-[#e2e8f0] space-y-4">
          <div className="w-52 h-6 bg-slate-200 rounded-lg" />
          <div className="w-full h-11 bg-slate-100 rounded-xl" />
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="w-24 h-7 bg-slate-100 rounded-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

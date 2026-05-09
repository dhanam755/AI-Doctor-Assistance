export default function MedicinesLoading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="text-center mb-8">
        <div className="w-36 h-6 bg-emerald-100 rounded-full mx-auto mb-4" />
        <div className="w-56 h-10 bg-slate-200 rounded-xl mx-auto mb-3" />
        <div className="w-80 h-5 bg-slate-100 rounded-lg mx-auto" />
      </div>
      <div className="bg-amber-50 rounded-xl p-5 mb-6 border border-amber-200">
        <div className="flex gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex-shrink-0" />
          <div className="flex-1">
            <div className="w-32 h-4 bg-amber-200 rounded mb-2" />
            <div className="w-full h-4 bg-amber-100 rounded" />
          </div>
        </div>
      </div>
      <div className="w-full h-12 bg-slate-100 rounded-xl mb-6" />
      <div className="bg-white rounded-2xl p-6 border border-slate-100">
        <div className="w-40 h-6 bg-slate-200 rounded-lg mb-4" />
        <div className="w-full h-12 bg-slate-100 rounded-xl mb-4" />
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="w-24 h-7 bg-slate-100 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}

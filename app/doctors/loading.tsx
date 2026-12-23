import { Navbar } from "@/components/navbar"

export default function DoctorsLoading() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-pulse space-y-6">
        <div className="space-y-2 border-b border-[#e2e8f0] pb-6">
          <div className="w-36 h-6 bg-[#f0fdfa] rounded-full" />
          <div className="w-72 h-9 bg-slate-200 rounded-xl" />
          <div className="w-96 max-w-full h-5 bg-slate-100 rounded-lg" />
        </div>
        <div className="bg-white rounded-2xl border border-[#e2e8f0] p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="h-10 bg-slate-100 rounded-xl" />
            <div className="h-10 bg-slate-100 rounded-xl" />
            <div className="h-10 bg-slate-100 rounded-xl" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-[#e2e8f0] space-y-3">
              <div className="flex justify-between">
                <div className="w-28 h-5 bg-slate-100 rounded-full" />
                <div className="w-24 h-5 bg-slate-100 rounded-full" />
              </div>
              <div className="w-3/4 h-5 bg-slate-200 rounded" />
              <div className="w-full h-4 bg-slate-100 rounded" />
              <div className="w-2/3 h-4 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

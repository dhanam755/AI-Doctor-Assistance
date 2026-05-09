export default function SymptomsLoading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="text-center mb-8">
        <div className="w-32 h-6 bg-blue-100 rounded-full mx-auto mb-4" />
        <div className="w-64 h-10 bg-slate-200 rounded-xl mx-auto mb-3" />
        <div className="w-96 h-5 bg-slate-100 rounded-lg mx-auto" />
      </div>
      <div className="w-full h-12 bg-slate-100 rounded-xl mb-6" />
      <div className="bg-white rounded-2xl p-6 border border-slate-100 mb-4">
        <div className="w-40 h-6 bg-slate-200 rounded-lg mb-4" />
        <div className="w-full h-28 bg-slate-100 rounded-xl mb-4" />
        <div className="flex gap-3">
          <div className="w-32 h-10 bg-slate-100 rounded-xl" />
          <div className="w-40 h-10 bg-blue-100 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

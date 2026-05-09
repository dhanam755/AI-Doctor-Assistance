export default function HomeLoading() {
  return (
    <div className="animate-pulse">
      <div className="container mx-auto px-4 py-16 sm:py-24">
        <div className="text-center max-w-4xl mx-auto">
          <div className="w-48 h-7 bg-slate-200 rounded-full mx-auto mb-6" />
          <div className="w-3/4 h-12 bg-slate-200 rounded-xl mx-auto mb-4" />
          <div className="w-1/2 h-12 bg-slate-200 rounded-xl mx-auto mb-6" />
          <div className="w-2/3 h-6 bg-slate-100 rounded-lg mx-auto mb-10" />
          <div className="flex gap-3 justify-center">
            <div className="w-48 h-12 bg-blue-200 rounded-xl" />
            <div className="w-36 h-12 bg-slate-200 rounded-xl" />
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100">
              <div className="w-11 h-11 bg-slate-100 rounded-xl mx-auto mb-3" />
              <div className="w-16 h-8 bg-slate-200 rounded-lg mx-auto mb-2" />
              <div className="w-24 h-4 bg-slate-100 rounded-md mx-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

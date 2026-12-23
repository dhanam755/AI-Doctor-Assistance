export default function Loading() {
  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 py-12">
      <div className="flex items-center justify-center gap-2 text-sm text-[#475569]">
        <span className="h-4 w-4 rounded-full border-2 border-[#0369a1] border-t-transparent animate-spin" />
        <span>Loading clinical service...</span>
      </div>
    </div>
  )
}

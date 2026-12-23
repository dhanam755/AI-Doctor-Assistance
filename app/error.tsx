"use client"

import { useEffect } from "react"
import Link from "next/link"
import { RefreshCw, ShieldAlert, Home } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg border border-[#e2e8f0] bg-white rounded-2xl shadow-xs">
          <CardHeader className="text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#fff1f2] border border-[#fecdd3] text-[#be123c] flex items-center justify-center mx-auto">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl font-serif font-normal text-[#0f172a]">
              Service Temporarily Interrupted
            </CardTitle>
            <CardDescription className="text-sm text-[#475569]">
              We encountered an unexpected error while loading this clinical view. Your saved records remain safe.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            {error?.message && (
              <p className="text-xs text-[#64748b] bg-[#f8fafc] border border-[#e2e8f0] rounded-xl px-3 py-2">
                {error.message}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Button type="button" onClick={() => reset()} className="rounded-full px-6">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
              <Link href="/">
                <Button type="button" variant="outline" className="rounded-full px-6">
                  <Home className="h-4 w-4 mr-2" />
                  Return Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

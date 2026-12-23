"use client"

import Link from "next/link"
import { Home, Search, Stethoscope } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg border border-[#e2e8f0] bg-white rounded-2xl shadow-xs">
          <CardHeader className="text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#f0f9ff] border border-[#bae6fd] text-[#0369a1] flex items-center justify-center mx-auto">
              <Search className="h-6 w-6" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0369a1]">404 · Page Not Found</p>
            <CardTitle className="text-2xl font-serif font-normal text-[#0f172a]">
              We couldn&apos;t find that healthcare page
            </CardTitle>
            <CardDescription className="text-sm text-[#475569]">
              The page you requested may have moved or the link may be outdated. Choose a service below to continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-center gap-3 pt-1 pb-6">
            <Link href="/">
              <Button type="button" className="rounded-full px-6">
                <Home className="h-4 w-4 mr-2" />
                Return Home
              </Button>
            </Link>
            <Link href="/doctors">
              <Button type="button" variant="outline" className="rounded-full px-5">
                <Stethoscope className="h-4 w-4 mr-2" />
                Find Hospitals
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

"use client"

import Link from "next/link"
import { Calendar, ArrowLeft, ClipboardCheck, Stethoscope } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageBackButton } from "@/components/page-back-button"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function BookingComingSoonPage() {
  const { language, t } = useLanguage()

  return (
    <div className="min-h-screen bg-[#f8fafc] overflow-hidden">
      <Navbar />

      <main className="container mx-auto px-4 py-10 max-w-2xl space-y-5">
        <PageBackButton fallbackHref="/doctors" />
        <Card className="border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
          <CardHeader className="text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#f0f9ff] border border-[#bae6fd] flex items-center justify-center mx-auto">
              <Calendar className="h-6 w-6 text-[#0369a1]" />
            </div>
            <CardTitle className="text-2xl sm:text-3xl font-normal font-serif text-[#0f172a]">
              {language === "ta"
                ? "மருத்துவமனை முன்பதிவு & நிலை கண்காணிப்பு"
                : "Hospital Appointment Requests & Status"}
            </CardTitle>
            <CardDescription className="text-[#475569]">
              {language === "ta"
                ? "சரிபார்க்கப்பட்ட தமிழ்நாடு மருத்துவமனைகளில் முன்பதிவு கோரிக்கை சமர்ப்பிக்க மருத்துவர்கள் பக்கத்தைப் பயன்படுத்தவும், அல்லது உங்கள் குறிப்பு எண்ணுடன் முன்பதிவு நிலையைப் பார்க்கவும்."
                : "Submit an appointment request through our verified Tamil Nadu Hospitals directory, or track an existing request using your reference ID on the Appointments page."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild className="bg-[#0369a1] text-white rounded-full hover:bg-[#0284c7] w-full sm:w-auto">
              <Link href="/doctors">
                <Calendar className="h-4 w-4 mr-2" />
                {t.doctors.bookAppointment}
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-[#0369a1] text-[#0369a1] w-full sm:w-auto"
            >
              <Link href="/appointments">
                <ClipboardCheck className="h-4 w-4 mr-2" />
                {t.doctors.viewStatusPageLink}
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-[#ececec] text-[#17191c] w-full sm:w-auto"
            >
              <Link href="/symptoms">
                <Stethoscope className="h-4 w-4 mr-2" />
                {t.home.ctaSymptoms}
              </Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-full text-[#777b86] w-full sm:w-auto">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {t.common.back}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

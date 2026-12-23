"use client"

import Link from "next/link"
import { Building2, Calendar, ClipboardCheck, ShieldCheck, Sparkles, Video } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageHeader } from "@/components/page-header"
import { MedicalDisclaimer } from "@/components/medical-disclaimer"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function HumanTeleconsultationPage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <PageHeader
          fallbackHref="/doctors"
          breadcrumbLabel={t.teleconsultation.pageTitle}
          badge={t.teleconsultation.badge}
          badgeIcon={<Video className="h-3.5 w-3.5" />}
          title={t.teleconsultation.pageTitle}
          subtitle={t.teleconsultation.pageSubtitle}
        />

        {/* Strict Separation Notice (No Simulated Human Doctor Calls) */}
        <Card className="border border-amber-200 bg-amber-50/70 rounded-2xl shadow-none">
          <CardContent className="p-6 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-amber-800 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-sm text-amber-950">
              <p className="font-semibold">{t.teleconsultation.separationTitle}</p>
              <p className="text-xs leading-relaxed">{t.teleconsultation.separationBody}</p>
            </div>
          </CardContent>
        </Card>

        {/* Verified Human Consultation Workflow */}
        <Card className="border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
          <CardHeader>
            <CardTitle className="font-serif font-normal text-xl text-[#0f172a]">
              {t.teleconsultation.workflowTitle}
            </CardTitle>
            <CardDescription>{t.teleconsultation.workflowSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              { step: "1", title: t.teleconsultation.step1Title, desc: t.teleconsultation.step1Desc },
              { step: "2", title: t.teleconsultation.step2Title, desc: t.teleconsultation.step2Desc },
              { step: "3", title: t.teleconsultation.step3Title, desc: t.teleconsultation.step3Desc },
              { step: "4", title: t.teleconsultation.step4Title, desc: t.teleconsultation.step4Desc },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-4 space-y-1.5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#0369a1] text-white text-xs font-semibold">
                  {item.step}
                </span>
                <p className="font-semibold text-[#0f172a]">{item.title}</p>
                <p className="text-xs text-[#475569] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Action Links */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/doctors">
            <Button className="bg-[#0369a1] hover:bg-[#0284c7] text-white rounded-full px-6">
              <Building2 className="h-4 w-4 mr-2" />
              {t.doctors.bookAppointment}
            </Button>
          </Link>
          <Link href="/appointments">
            <Button variant="outline" className="rounded-full border-[#ececec] bg-white text-[#17191c]">
              <ClipboardCheck className="h-4 w-4 mr-2" />
              {t.doctors.viewStatusPageLink}
            </Button>
          </Link>
          <Link href="/ai-video-consultation">
            <Button variant="outline" className="rounded-full border-[#17191c] text-[#17191c]">
              <Sparkles className="h-4 w-4 mr-2" />
              {t.teleconsultation.tryAiVirtualDoctor}
            </Button>
          </Link>
          <Link href="/doctor-portal">
            <Button variant="ghost" className="rounded-full text-[#777b86]">
              <Calendar className="h-4 w-4 mr-2" />
              {t.doctorPortal.pageTitle}
            </Button>
          </Link>
        </div>

        <MedicalDisclaimer />
      </main>
    </div>
  )
}

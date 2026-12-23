"use client"

import { Card, CardContent } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

export function MedicalDisclaimer() {
  const { language, t } = useLanguage()
  const d = t.components.medicalDisclaimer

  return (
    <Card className="border border-[#e2e8f0] bg-white rounded-2xl">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 text-[#0369a1] flex-shrink-0 mt-0.5" />
          <div className="space-y-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
            <h4 className="font-semibold text-[#0f172a]">
              {language === "ta"
                ? "முக்கிய மருத்துவ, அவசர (112) & பாதுகாப்பு அறிவிப்புகள்"
                : "Important Medical, Emergency (112) & Clinical Disclaimers"}
            </h4>
            <p>
              <strong className="text-[#0f172a]">{d.medicalTitle}:</strong> {d.medicalBody}
            </p>
            <p>
              <strong className="text-[#0f172a]">{d.emergencyTitle}:</strong> {d.emergencyBody}
            </p>
            <p>
              <strong className="text-[#0f172a]">{d.aiTitle}:</strong> {d.aiBody}
            </p>
            <p>
              <strong className="text-[#0f172a]">{d.medicineSafetyTitle}:</strong> {d.medicineSafetyBody}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

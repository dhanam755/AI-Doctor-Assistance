"use client";

import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

export function Footer() {
  const { language, t } = useLanguage();
  const isTa = language === "ta";

  return (
    <footer className="bg-white border-t border-[#e2e8f0] mt-auto">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-[#0f172a]">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#f0f9ff] border border-[#bae6fd] text-[#0369a1] shrink-0">
                <Stethoscope className="h-4 w-4 shrink-0" />
              </span>
              <p className="text-base font-semibold font-serif">{t.nav.brand}</p>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {t.home.footerBrandDesc}
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#0f172a] mb-3">{t.home.footerLinksTitle}</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm text-[#475569]">
              <li>
                <Link href="/symptoms" className="hover:text-[#0369a1] transition-colors">
                  {t.nav.symptoms}
                </Link>
              </li>
              <li>
                <Link href="/medicines" className="hover:text-[#0369a1] transition-colors">
                  {t.nav.medicines}
                </Link>
              </li>
              <li>
                <Link href="/doctors" className="hover:text-[#0369a1] transition-colors">
                  {t.nav.doctors}
                </Link>
              </li>
              <li>
                <Link href="/appointments" className="hover:text-[#0369a1] transition-colors">
                  {t.nav.appointments}
                </Link>
              </li>
              <li>
                <Link href="/ai-video-consultation" className="hover:text-[#0369a1] transition-colors">
                  {t.nav.virtualDoctor}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#0369a1] transition-colors">
                  {t.nav.dashboard}
                </Link>
              </li>
              <li>
                <Link href="/records" className="hover:text-[#0369a1] transition-colors">
                  {t.nav.records}
                </Link>
              </li>
              <li>
                <Link href="/journey" className="hover:text-[#0369a1] transition-colors">
                  {isTa ? "நோயாளி பயணம்" : "Patient Journey"}
                </Link>
              </li>
              <li>
                <Link href="/teleconsultation" className="hover:text-[#0369a1] transition-colors">
                  {isTa ? "மனித மருத்துவர்" : "Teleconsultation"}
                </Link>
              </li>
              <li>
                <Link href="/doctor-portal" className="hover:text-[#0369a1] transition-colors">
                  {isTa ? "மருத்துவர் தளம்" : "Clinician Portal"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#0f172a]">{t.home.footerDisclaimerTitle}</p>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {t.home.footerDisclaimerBody}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

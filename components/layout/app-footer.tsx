import Link from "next/link"
import { Stethoscope, Heart, Shield, Phone } from "lucide-react"

export function AppFooter() {
  return (
    <>
      {/* Disclaimer */}
      <section className="border-t border-slate-100 bg-amber-50/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-start gap-3">
            <div className="icon-glow-amber rounded-xl p-2 flex-shrink-0 mt-0.5">
              <Shield className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <h4 className="text-[13px] font-bold text-slate-700 mb-1">Medical Disclaimer</h4>
              <p className="text-[13px] text-slate-500 leading-relaxed">
                This AI Doctor Assistance platform is for informational purposes only and should not replace professional
                medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 p-[9px] rounded-[14px]">
                  <Stethoscope className="h-[18px] w-[18px] text-white" />
                </div>
                <span className="text-[17px] font-bold tracking-tight">AI Doctor</span>
              </div>
              <p className="text-slate-400 text-[14px] leading-relaxed max-w-xs">
                Your trusted AI-powered healthcare companion for medical guidance and doctor consultations in India.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="text-[13px] font-bold text-slate-300 uppercase tracking-widest mb-4">Quick Links</h4>
              <ul className="space-y-2.5">
                {[
                  { label: "AI Symptom Checker", href: "/symptoms?tab=analysis&chat=1" },
                  { label: "Medicine Database", href: "/medicines" },
                  { label: "Find Doctors", href: "/doctors" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-slate-400 hover:text-white text-[14px] transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Emergency */}
            <div>
              <h4 className="text-[13px] font-bold text-slate-300 uppercase tracking-widest mb-4">Emergency</h4>
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                <p className="text-[13px] text-red-300 font-medium leading-relaxed">
                  <Phone className="inline h-3.5 w-3.5 mr-1 -mt-px" />
                  Call{" "}
                  <a href="tel:112" className="underline underline-offset-2 font-bold">112</a> (India Unified Emergency). Regional{" "}
                  <a href="tel:108" className="underline underline-offset-2 font-semibold">108</a> /{" "}
                  <a href="tel:102" className="underline underline-offset-2 font-semibold">102</a> availability varies by state/district.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/80 mt-10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-slate-500 text-[13px] flex items-center gap-1">
              © 2025 AI Doctor Assistance · Made with <Heart className="h-3 w-3 text-rose-400 fill-rose-400" /> for better healthcare
            </p>
            <p className="text-slate-600 text-[12px]">
              by Ashish Chandra Acharjee
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}

'use client';

import Link from 'next/link';
import {
  Stethoscope,
  Pill,
  Hospital,
  CalendarClock,
  FileHeart,
  Activity,
  ShieldAlert,
  ArrowRight,
  Lock,
  Languages,
  ClipboardCheck,
  Video,
  PhoneCall,
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { useLanguage } from '@/components/language-provider';

export default function Home() {
  const { language, t } = useLanguage();
  const isTa = language === 'ta';

  const services = [
    {
      href: '/symptoms',
      icon: Stethoscope,
      title: t.home.featureSymptomsTitle,
      description: t.home.featureSymptomsDesc,
      cta: t.home.ctaSymptoms,
      accent: 'text-[#0f766e] bg-[#f0fdfa] border-[#ccfbf1]',
    },
    {
      href: '/medicines',
      icon: Pill,
      title: t.home.featureMedicinesTitle,
      description: t.home.featureMedicinesDesc,
      cta: t.home.ctaMedicines,
      accent: 'text-[#0369a1] bg-[#f0f9ff] border-[#bae6fd]',
    },
    {
      href: '/doctors',
      icon: Hospital,
      title: t.home.featureDoctorsTitle,
      description: t.home.featureDoctorsDesc,
      cta: t.home.ctaDoctors,
      accent: 'text-[#0369a1] bg-[#f0f9ff] border-[#bae6fd]',
    },
    {
      href: '/ai-video-consultation',
      icon: Video,
      title: isTa ? 'மெய்நிகர் மருத்துவ ஆலோசனை' : 'Virtual Health Consultation',
      description: isTa
        ? 'தமிழ் மற்றும் ஆங்கில குரல் வழிமுறையுடன் மருத்துவத் தகவல்களைத் தெளிவாகப் பெறுங்கள் (இது மனித மருத்துவர் அல்ல).'
        : 'Guided Tamil and English voice health consultation to organize symptoms before seeing a clinician.',
      cta: isTa ? 'ஆலோசனை தொடங்கு' : 'Open Consultation',
      accent: 'text-[#0f766e] bg-[#f0fdfa] border-[#ccfbf1]',
    },
    {
      href: '/appointments',
      icon: CalendarClock,
      title: t.nav.appointments,
      description: t.nav.appointmentsDesc,
      cta: isTa ? 'நிலையைப் பார்' : 'Track Appointments',
      accent: 'text-[#334155] bg-[#f1f5f9] border-[#cbd5e1]',
    },
    {
      href: '/records',
      icon: FileHeart,
      title: t.nav.records,
      description: isTa
        ? 'தனிப்பட்ட மருத்துவப் பதிவுகள், மருந்துச்சீட்டுகள் மற்றும் நோயாளி பயணத்தை பாதுகாப்பாகப் பராமரிக்கவும்.'
        : 'Access personal medical records, uploaded prescriptions, and clinical follow-up history securely.',
      cta: isTa ? 'பதிவுகளைத் திற' : 'Open Medical Records',
      accent: 'text-[#0f766e] bg-[#f0fdfa] border-[#ccfbf1]',
    },
  ];

  const workflowSteps = [
    {
      step: '01',
      title: isTa ? 'அறிகுறிகளைப் பதிவு செய்யுங்கள்' : 'Document Symptoms',
      description: isTa
        ? 'கால அளவு, தீவிரம் மற்றும் மருத்துவ வரலாற்றை தமிழ் அல்லது ஆங்கிலத்தில் உள்ளிடவும். அவசர எச்சரிக்கைகள் முதலில் சரிபார்க்கப்படும்.'
        : 'Enter symptom onset, severity, and context in Tamil or English. Independent emergency red-flag screening runs before analysis.',
    },
    {
      step: '02',
      title: isTa ? 'மருந்து & மருத்துவப் பதிவுகள்' : 'Review Medicine Safety & Records',
      description: isTa
        ? 'மருந்துகளின் பயன்கள், முன்னெச்சரிக்கைகள் மற்றும் வடிவங்களைத் தேடுங்கள்; உங்கள் மருத்துவப் பதிவுகளையும் மருந்துச்சீட்டுகளையும் பாதுகாப்பாக நிர்வகிக்கவும்.'
        : 'Review clear medicine uses, precautions, and dosage forms, and organize your personal health records and prescriptions.',
    },
    {
      step: '03',
      title: isTa ? 'மருத்துவமனை & முன்பதிவு' : 'Coordinate Provider Care',
      description: isTa
        ? 'தமிழ்நாடு 38 மாவட்ட மருத்துவமனைகள் மற்றும் மருந்தகங்களைத் தேடி, முன்பதிவு கோரிக்கை நிலையைப் பின்தொடருங்கள்.'
        : 'Search healthcare facilities across all 38 Tamil Nadu districts, submit appointment requests, and track confirmation status.',
    },
  ];

  return (
    <div className="flex-1 bg-[#f8fafc] text-[#0f172a] flex flex-col">
      <Navbar />

      {/* Top Emergency & Clinical Safety Strip */}
      <div className="bg-[#fff1f2] border-b border-[#fecdd3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[#9f1239] font-medium">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{t.home.safetyBody}</span>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 font-semibold text-[#9f1239] hover:underline shrink-0"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            {isTa ? 'அவசர உதவி: 112 / 108' : 'Emergency (India): 112 / 108'}
          </a>
        </div>
      </div>

      <main className="flex-1">
        {/* Commercial Healthcare Hero */}
        <section className="bg-white border-b border-[#ececec]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f0f9ff] border border-[#bae6fd] text-xs font-semibold text-[#0369a1]">
                  <span className="w-2 h-2 rounded-full bg-[#0f766e]" />
                  <span>{t.home.badge}</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0f172a] leading-[1.15]">
                  {t.home.heroLine1}{' '}
                  <span className="text-[#0369a1]">{t.home.heroLine2}</span>
                </h1>

                <p className="text-base sm:text-lg text-[#475569] max-w-2xl leading-relaxed">
                  {t.home.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/symptoms"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0369a1] hover:bg-[#0284c7] text-white text-sm font-semibold transition-colors"
                  >
                    <Stethoscope className="w-4 h-4" />
                    <span>{t.home.ctaSymptoms}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/medicines"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#f8fafc] text-[#0f172a] border border-[#cbd5e1] text-sm font-semibold transition-colors"
                  >
                    <Pill className="w-4 h-4 text-[#0f766e]" />
                    <span>{t.home.ctaMedicines}</span>
                  </Link>
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#f8fafc] text-[#0f172a] border border-[#cbd5e1] text-sm font-semibold transition-colors"
                  >
                    <Hospital className="w-4 h-4 text-[#0369a1]" />
                    <span>{t.home.ctaDoctors}</span>
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#f3f4f6]">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#4b5563]">
                    <ShieldAlert className="w-4 h-4 text-[#059669] shrink-0" />
                    <span>{t.home.trustSafety}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#4b5563]">
                    <Languages className="w-4 h-4 text-[#0284c7] shrink-0" />
                    <span>{t.home.trustBilingual}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#4b5563]">
                    <ClipboardCheck className="w-4 h-4 text-[#374151] shrink-0" />
                    <span>{t.home.trustOcr}</span>
                  </div>
                </div>
              </div>

              {/* Clinical Operations Overview Panel */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#e5e7eb] bg-[#fafafb] p-6 space-y-5 shadow-xs">
                  <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">
                        {isTa ? 'நோயாளி சேவை மையம்' : 'Patient Care Portal'}
                      </p>
                      <h2 className="text-lg font-bold text-[#111827] mt-0.5">
                        {isTa ? 'விரைவான அணுகல்' : 'Quick Access Directory'}
                      </h2>
                    </div>
                    <Activity className="w-5 h-5 text-[#059669]" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/dashboard"
                      className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] hover:border-[#9ca3af] transition-colors"
                    >
                      <p className="text-xs text-[#6b7280] font-medium">{t.nav.dashboard}</p>
                      <p className="text-sm font-semibold text-[#111827] mt-1">
                        {isTa ? 'சுகாதார பார்வை' : 'Care Overview'}
                      </p>
                    </Link>
                    <Link
                      href="/journey"
                      className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] hover:border-[#9ca3af] transition-colors"
                    >
                      <p className="text-xs text-[#6b7280] font-medium">
                        {isTa ? 'நோயாளி பயணம்' : 'Patient Journey'}
                      </p>
                      <p className="text-sm font-semibold text-[#111827] mt-1">
                        {isTa ? 'சிகிச்சை நிலைகள்' : 'Care Timeline'}
                      </p>
                    </Link>
                    <Link
                      href="/appointments"
                      className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] hover:border-[#9ca3af] transition-colors"
                    >
                      <p className="text-xs text-[#6b7280] font-medium">{t.nav.appointments}</p>
                      <p className="text-sm font-semibold text-[#111827] mt-1">
                        {isTa ? 'குறியீடு தேடல்' : 'Status Lookup'}
                      </p>
                    </Link>
                    <Link
                      href="/records"
                      className="p-3.5 rounded-xl bg-white border border-[#e5e7eb] hover:border-[#9ca3af] transition-colors"
                    >
                      <p className="text-xs text-[#6b7280] font-medium">{t.nav.records}</p>
                      <p className="text-sm font-semibold text-[#111827] mt-1">
                        {isTa ? 'மருந்துச்சீட்டுகள்' : 'Vault & Records'}
                      </p>
                    </Link>
                  </div>

                  <div className="rounded-xl bg-white border border-[#e5e7eb] p-4 flex items-start gap-3">
                    <Lock className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <div className="text-xs text-[#4b5563] leading-relaxed">
                      <span className="font-semibold text-[#111827]">
                        {isTa ? 'தனியுரிமை & மருத்துவப் பாதுகாப்பு:' : 'Privacy & Clinical Safeguards:'}
                      </span>{' '}
                      {isTa
                        ? 'தனிப்பட்ட பதிவுகள் அங்கீகாரம் பெற்ற பிறகே காண்பிக்கப்படும். AI வழிகாட்டுதல் மனித மருத்துவரின் பரிந்துரைக்கு மாற்றாகாது.'
                        : 'Personal medical records require authentication and patient consent. Automated guidance never replaces a licensed clinician.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Integrated Healthcare Modules Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111827] tracking-tight">
              {t.home.featuresTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#4b5563] mt-2">
              {t.home.featuresSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Link
                  key={service.href}
                  href={service.href}
                  className="group rounded-2xl bg-white border border-[#e5e7eb] hover:border-[#9ca3af] p-6 flex flex-col justify-between transition-all shadow-2xs hover:shadow-sm"
                >
                  <div>
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${service.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#111827] group-hover:text-[#059669] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#4b5563] mt-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#f3f4f6] inline-flex items-center gap-1.5 text-sm font-semibold text-[#17191c]">
                    <span>{service.cta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Structured Clinical Workflow */}
        <section className="bg-white border-t border-[#ececec]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-[#111827]">
                {isTa ? 'மருத்துவ வழிமுறை எவ்வாறு செயல்படுகிறது' : 'How Clinical Support Works'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {workflowSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl bg-[#fafafb] border border-[#e5e7eb] p-5 space-y-2.5"
                >
                  <span className="inline-block text-xs font-bold tracking-wider text-[#0f766e] bg-[#f0fdfa] border border-[#ccfbf1] px-2.5 py-1 rounded-md">
                    {item.step}
                  </span>
                  <h3 className="text-base font-semibold text-[#111827]">{item.title}</h3>
                  <p className="text-sm text-[#4b5563] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

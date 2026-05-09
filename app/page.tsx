"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Stethoscope, Pill, Users, Brain, ArrowRight, Shield, Heart, Activity, Sparkles, Linkedin, Github, ChevronRight } from "lucide-react"
import { motion, useInView } from "framer-motion"
import { useRef } from "react"

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: [0.25, 0.4, 0.25, 1] } },
})

const features = [
  {
    icon: Stethoscope,
    title: "AI Symptom Checker",
    desc: "Describe symptoms in natural language and receive AI-powered health insights with possible conditions, severity levels, and personalized next steps.",
    href: "/symptoms?tab=analysis&chat=1",
    iconClass: "icon-glow-indigo",
    iconColor: "text-indigo-500",
    tag: "Most Popular",
  },
  {
    icon: Pill,
    title: "Medicine Database",
    desc: "Search 1000+ medicines with detailed dosage, side effects, drug interactions, and real INR pricing. Scan medicine strips with your camera.",
    href: "/medicines",
    iconClass: "icon-glow-emerald",
    iconColor: "text-emerald-500",
    tag: "1000+ Medicines",
  },
  {
    icon: Users,
    title: "Find Doctors",
    desc: "Browse 25+ verified specialists across Kolkata. View ratings, consultation fees, availability, and connect directly via phone.",
    href: "/doctors",
    iconClass: "icon-glow-violet",
    iconColor: "text-violet-500",
    tag: "Verified Profiles",
  },
]

const stats = [
  { value: "25+", label: "Verified Doctors", icon: Users, iconClass: "icon-glow-blue", iconColor: "text-blue-500" },
  { value: "1000+", label: "Medicines", icon: Pill, iconClass: "icon-glow-emerald", iconColor: "text-emerald-500" },
  { value: "AI", label: "Powered Analysis", icon: Brain, iconClass: "icon-glow-indigo", iconColor: "text-indigo-500" },
  { value: "24/7", label: "Emergency Help", icon: Shield, iconClass: "icon-glow-rose", iconColor: "text-rose-500" },
]

function AnimatedSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-60px" })
  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
        transition={{ duration: 0.7, ease: [0.25, 0.4, 0.25, 1] }}
      >
        {children}
      </motion.div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* ========== HERO ========== */}
      <section className="relative gradient-hero">
        {/* Animated decorative blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] pointer-events-none -z-0">
          <div className="absolute top-12 left-0 w-[340px] h-[340px] bg-indigo-200/30 rounded-full blur-[80px] animate-blob" />
          <div className="absolute top-32 right-0 w-[280px] h-[280px] bg-cyan-200/25 rounded-full blur-[80px] animate-blob" style={{ animationDelay: "-3s" }} />
          <div className="absolute bottom-0 left-1/4 w-[220px] h-[220px] bg-emerald-200/20 rounded-full blur-[60px] animate-blob" style={{ animationDelay: "-5s" }} />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-8 sm:pb-12 text-center">
          <motion.div {...fadeUp(0)}>
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[13px] font-semibold mb-8">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Healthcare for India
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp(0.1)}
            className="text-[2.75rem] sm:text-[3.5rem] lg:text-[4.25rem] font-extrabold leading-[1.08] tracking-tight text-slate-900 mb-6"
          >
            Your Intelligent
            <br />
            <span className="gradient-text-heal">Healthcare</span> Companion
          </motion.h1>

          <motion.p
            {...fadeUp(0.2)}
            className="text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
          >
            Get instant medical guidance, analyze symptoms with AI,<br className="hidden sm:block" />
            discover medicines, and connect with qualified doctors.
          </motion.p>

          <motion.div {...fadeUp(0.3)} className="flex items-center justify-center gap-3 flex-wrap">
            <Link href="/symptoms?tab=analysis&chat=1">
              <button className="gradient-btn-primary inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-semibold text-[15px] transition-all duration-300 cursor-pointer">
                <Stethoscope className="h-[18px] w-[18px]" />
                Check Symptoms
                <ArrowRight className="h-4 w-4 ml-0.5" />
              </button>
            </Link>
            <Link href="/doctors">
              <button className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white text-slate-700 font-semibold text-[15px] border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-px transition-all duration-300 cursor-pointer">
                <Users className="h-[18px] w-[18px]" />
                Find Doctors
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ========== STATS ========== */}
      <section className="relative -mt-2 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {stats.map((stat, i) => (
                <div key={i} className="card-elevated p-5 sm:p-6 text-center group cursor-default">
                  <div className={`w-11 h-11 ${stat.iconClass} rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className={`h-[18px] w-[18px] ${stat.iconColor}`} />
                  </div>
                  <div className="text-2xl sm:text-[28px] font-extrabold text-slate-900 mb-0.5 tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-[13px] text-slate-400 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ========== FEATURES ========== */}
      <section className="py-20 sm:py-28">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <AnimatedSection className="text-center mb-14">
            <p className="text-[13px] font-semibold text-indigo-500 uppercase tracking-widest mb-3">Features</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
              How Can We Help?
            </h2>
            <p className="text-slate-400 max-w-lg mx-auto font-medium">
              Choose a feature below to get started with your healthcare journey
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <AnimatedSection key={f.title}>
                <Link href={f.href} className="block h-full">
                  <div className="card-interactive p-7 sm:p-8 h-full flex flex-col group">
                    <div className="flex items-center justify-between mb-5">
                      <div className={`w-12 h-12 ${f.iconClass} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <f.icon className={`h-[22px] w-[22px] ${f.iconColor}`} />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                        {f.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors duration-300">
                      {f.title}
                    </h3>
                    <p className="text-[14px] text-slate-400 leading-relaxed flex-1 mb-4">
                      {f.desc}
                    </p>
                    <div className="flex items-center text-indigo-500 font-semibold text-[13px] group-hover:gap-2 transition-all duration-300">
                      Get Started
                      <ChevronRight className="h-4 w-4 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ========== ABOUT ========== */}
      <section className="pb-20 sm:pb-28">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <AnimatedSection>
            <div className="text-center mb-10">
              <p className="text-[13px] font-semibold text-indigo-500 uppercase tracking-widest mb-3">About</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                The Developer
              </h2>
            </div>

            <div className="card-elevated p-8 sm:p-10 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500 rounded-[22px] flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-500/20 animate-float">
                <span className="text-[22px] font-extrabold text-white">AA</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Ashish Chandra Acharjee</h3>
              <p className="text-[13px] text-slate-400 font-medium mb-5">Developer & AI Enthusiast</p>
              <p className="text-slate-500 leading-relaxed max-w-md mx-auto mb-6 text-[15px]">
                Passionate developer dedicated to solving real-world problems through AI and technology.
                AI Doctor Assistance was created to improve healthcare access for everyone.
              </p>
              <div className="flex gap-3 justify-center">
                <a href="https://www.linkedin.com/in/ashish-chandra-acharjee/" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 hover:border-slate-300 hover:shadow-sm hover:-translate-y-px transition-all duration-200"
                >
                  <Linkedin className="h-4 w-4" />LinkedIn
                </a>
                <a href="https://github.com/ashishacharjee" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 hover:border-slate-300 hover:shadow-sm hover:-translate-y-px transition-all duration-200"
                >
                  <Github className="h-4 w-4" />GitHub
                </a>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </div>
  )
}

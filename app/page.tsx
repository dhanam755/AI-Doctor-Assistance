'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Stethoscope,
  Brain,
  Pill,
  Activity,
  Search,
  MessageSquare,
  User,
  ArrowRight,
  ShieldCheck,
  Clock,
  Zap,
  Github,
  Linkedin
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { VantaCellsBg } from '@/components/ui/vanta-cells-bg';
import { TextType } from '@/components/ui/text-type';
import { Navbar } from '@/components/navbar';
import BorderGlow from '@/components/ui/border-glow';
import { AnimatedGenerateButton } from '@/components/ui/animated-generate-button';
import "./homepage-loader.css";

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  const [isPageLoading, setIsPageLoading] = useState(true);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 2500); // 2.5 seconds for the typing animation
    return () => clearTimeout(timer);
  }, []);

  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="nawsome-page-loader-container mb-16">
          <div className="loader-nawsome-page"></div>
          <div className="loader-nawsome-page"></div>
          <div className="loader-nawsome-page"></div>
        </div>
        <div className="text-center text-[20px] text-[#17191c] font-medium font-serif h-[40px]">
          <TextType 
            text={[
              "Analyzing health symptoms...", 
              "Searching medicine database...", 
              "Preparing AI Doctor..."
            ]}
            typingSpeed={40}
            pauseDuration={1200}
            deletingSpeed={20}
            showCursor={true}
            cursorCharacter="_"
            textColors={["#17191c"]}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-[#17191c] font-sans selection:bg-[#fbe1d1] selection:text-[#17191c] overflow-hidden relative">
      <VantaCellsBg />

      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 px-6">
          <div className="max-w-[1200px] mx-auto text-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="max-w-3xl mx-auto space-y-8"
            >
              <motion.div variants={fadeIn} className="inline-flex items-center space-x-2 bg-[#fbe1d1]/50 px-4 py-2 rounded-full">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <span className="text-sm font-medium">🚨 Emergency: 102 / 108</span>
              </motion.div>
              
              <motion.h2 variants={fadeIn} className="text-[36px] sm:text-[44px] md:text-[64px] leading-tight font-normal font-serif text-[#17191c] tracking-[-0.66px]">
                Your Health, Intelligently Guided
              </motion.h2>
              
              <motion.p variants={fadeIn} className="text-[17px] text-[#777b86] max-w-2xl mx-auto leading-relaxed">
                Experience the next generation of healthcare assistance. 
                Our AI-powered platform provides symptom analysis, medicine information, 
                and helps you find the right specialists.
              </motion.p>
              
              <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 w-full sm:w-auto">
                <Link href="/symptoms" className="w-full sm:w-auto">
                  <AnimatedGenerateButton 
                    text="Talk to AI Doctor" 
                    loadingText="Talk to AI Doctor"
                    className="!w-full sm:!w-auto"
                  />
                </Link>
                <Link href="/medicines" className="w-full sm:w-auto">
                  <button className="border border-[#17191c] bg-white/50 backdrop-blur-md text-[#17191c] text-[17px] px-8 py-3.5 rounded-full hover:bg-white transition-all flex items-center gap-2 w-full justify-center">
                    Search Medicines <Search className="w-4 h-4" />
                  </button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 px-6">
          <div className="max-w-[1200px] mx-auto">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {[
                { label: 'Medicines', value: '400+', icon: Pill },
                { label: 'Specialties', value: '17+', icon: User },
                { label: 'OCR Scanning', value: 'Supported', icon: Zap },
                { label: 'Available', value: '24/7', icon: Clock }
              ].map((stat, i) => (
                <motion.div key={i} variants={fadeIn} className="bg-[#f2f2f3] rounded-2xl p-6 flex flex-col items-center text-center">
                  <stat.icon className="w-6 h-6 text-[#17191c] mb-3 opacity-80" />
                  <div className="text-xl md:text-2xl font-serif text-[#17191c] mb-1">{stat.value}</div>
                  <div className="text-xs sm:text-sm text-[#777b86]">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-6">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-[32px] md:text-[44px] font-normal font-serif text-[#17191c] tracking-tight mb-4">
                Comprehensive Care Platform
              </h2>
              <p className="text-[17px] text-[#777b86]">Everything you need to manage your health intelligently.</p>
            </div>
            
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid md:grid-cols-3 gap-6"
            >
              {[
                {
                  title: 'AI Symptom Analysis',
                  desc: 'Describe how you feel, and our AI will provide potential causes and recommendations instantly.',
                  icon: Brain,
                  link: '/symptoms'
                },
                {
                  title: 'Medicine Database',
                  desc: 'Search our extensive database of medicines. View uses, side effects, and substitutes.',
                  icon: Pill,
                  link: '/medicines'
                },
                {
                  title: 'Doctor Finder',
                  desc: 'Find the right specialist for your specific symptoms or condition in your area.',
                  icon: Stethoscope,
                  link: '/doctors'
                }
              ].map((feature, i) => (
                <motion.div key={i} variants={fadeIn} className="h-full">
                  <BorderGlow borderRadius={24} className="h-full group">
                    <div className="bg-[#f2f2f3] dark:bg-zinc-900 rounded-2xl p-8 transition-colors h-full flex flex-col">
                      <div className="w-12 h-12 bg-[#fbe1d1] rounded-xl flex items-center justify-center mb-6">
                        <feature.icon className="w-6 h-6 text-[#17191c]" />
                      </div>
                      <h3 className="text-xl font-serif text-[#17191c] dark:text-white mb-3">{feature.title}</h3>
                      <p className="text-[#777b86] leading-relaxed mb-6 flex-grow">{feature.desc}</p>
                      <Link href={feature.link} className="inline-flex items-center text-[#17191c] dark:text-white font-medium group-hover:underline mt-auto">
                        Learn more <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </BorderGlow>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 px-6 bg-[#f2f2f3]/50">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-[32px] md:text-[44px] font-normal font-serif text-[#17191c] tracking-tight mb-4">
                How It Works
              </h2>
            </div>
            
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid md:grid-cols-3 gap-8 relative"
            >
              <div className="hidden md:block absolute top-1/2 left-0 w-full h-[1px] bg-[#ececec] -translate-y-1/2 z-0"></div>
              
              {[
                { step: '1', title: 'Describe', desc: 'Tell the AI about your symptoms or medical query in plain language.' },
                { step: '2', title: 'Analyze', desc: 'The system processes your input using advanced medical knowledge.' },
                { step: '3', title: 'Act', desc: 'Receive insights, medicine info, or specialist recommendations.' }
              ].map((step, i) => (
                <motion.div key={i} variants={fadeIn} className="relative z-10 bg-white rounded-2xl p-8 border border-[#ececec] shadow-sm">
                  <div className="w-10 h-10 bg-[#17191c] text-white rounded-full flex items-center justify-center font-serif text-lg mb-6">
                    {step.step}
                  </div>
                  <h3 className="text-xl font-serif text-[#17191c] mb-2">{step.title}</h3>
                  <p className="text-[#777b86]">{step.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* AI Chat CTA Section */}
        <section className="py-20 px-6">
          <div className="max-w-[1200px] mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-[#f2f2f3] rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-12 overflow-hidden relative"
            >
              <div className="md:w-1/2 space-y-6 z-10">
                <h2 className="text-[32px] md:text-[44px] font-normal font-serif text-[#17191c] tracking-tight leading-tight">
                  Ready for a consultation?
                </h2>
                <p className="text-[17px] text-[#777b86] max-w-md">
                  Start a chat with our AI medical assistant. It's fast, private, and available 24/7 to help you understand your health better.
                </p>
                <Link href="/symptoms?tab=analysis&chat=1" className="inline-block pt-4">
                  <AnimatedGenerateButton 
                    text="Start Consultation" 
                    loadingText="Start Consultation"
                  />
                </Link>
              </div>
              
              <div className="md:w-1/2 w-full z-10 relative">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#ececec] space-y-4">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#f2f2f3] flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-[#777b86]" />
                    </div>
                    <div className="bg-[#f2f2f3] rounded-2xl rounded-tl-sm p-3 px-4 text-sm text-[#17191c]">
                      I've been having a mild headache for two days and feel a bit tired.
                    </div>
                  </div>
                  <div className="flex gap-3 flex-row-reverse">
                    <div className="w-8 h-8 rounded-full bg-[#fbe1d1] flex items-center justify-center shrink-0">
                      <Brain className="w-4 h-4 text-[#17191c]" />
                    </div>
                    <div className="bg-[#17191c] text-white rounded-2xl rounded-tr-sm p-3 px-4 text-sm">
                      I understand you're feeling tired with a mild headache. Have you been drinking enough water lately, and getting enough sleep?
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* About / Developer Section */}
        <section className="py-20 px-6 border-t border-[#ececec]">
          <div className="max-w-[1200px] mx-auto text-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="max-w-2xl mx-auto space-y-6"
            >
              <h2 className="text-2xl font-serif text-[#17191c]">Developed by</h2>
              <h3 className="text-3xl font-serif text-[#17191c]">Ashish Chandra Acharjee</h3>
              <div className="flex items-center justify-center gap-4 pt-2">
                <a href="https://github.com/ashishacharjee" target="_blank" rel="noopener noreferrer" className="p-2 bg-[#f2f2f3] rounded-full hover:bg-[#ececec] transition-colors text-[#17191c]">
                  <Github className="w-5 h-5" />
                </a>
                <a href="https://www.linkedin.com/in/ashish-chandra-acharjee/" target="_blank" rel="noopener noreferrer" className="p-2 bg-[#f2f2f3] rounded-full hover:bg-[#ececec] transition-colors text-[#17191c]">
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
              <div className="flex justify-center pt-6">
                <p className="text-[#777b86] italic text-lg max-w-md">
                  "Empowering better health decisions through accessible, intelligent AI guidance—available whenever you need it."
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-[#ececec] bg-white">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Stethoscope className="h-5 w-5 text-[#777b86]" />
            <span className="text-sm font-serif text-[#777b86]">AI Doctor Assistance © {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
            <div className="text-sm text-[#777b86] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Disclaimer: For informational purposes only. Not medical advice.
            </div>
            <div className="text-sm text-[#777b86]">
              Emergency: 102 / 108
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

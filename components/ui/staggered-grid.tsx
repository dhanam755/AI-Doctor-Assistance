'use client'
import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'
import { FaGithub, FaLinkedin, FaTwitter, FaEnvelope } from 'react-icons/fa'

gsap.registerPlugin(ScrollTrigger)

export interface StaggeredGridProps {
    className?: string
    showFooter?: boolean
}

const apps = [
    { icon: FaEnvelope, label: "Email", href: "mailto:ashish.acharjee@example.com", subtitle: "Email Me" },
    { icon: FaLinkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/ashish-chandra-acharjee/", subtitle: "Connect on" },
    { icon: FaGithub, label: "GitHub", href: "https://github.com/ashishacharjee", subtitle: "View Repos" },
    { icon: FaTwitter, label: "Twitter", href: "https://twitter.com/ashishacharjee", subtitle: "Follow on" },
]

export function StaggeredGrid({ className, showFooter = true }: StaggeredGridProps) {
    const [isLoaded, setIsLoaded] = useState(false)
    const gridRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        setIsLoaded(true)
    }, [])

    useEffect(() => {
        if (!isLoaded) return

        // Animate the grid cards on scroll
        if (gridRef.current) {
            const items = gridRef.current.querySelectorAll('.grid__item')
            gsap.timeline({
                scrollTrigger: {
                    trigger: gridRef.current,
                    start: 'top bottom',
                    end: 'bottom bottom',
                    scrub: 1,
                },
            }).from(items, {
                yPercent: 150,
                autoAlpha: 0,
                stagger: 0.1,
                ease: 'sine.out',
            })
        }
    }, [isLoaded])

    return (
        <div className={cn('relative overflow-hidden w-full', className)}>
            {/* Developer Text — static */}
            <section className="grid place-items-center w-full relative pt-20 pb-8">
                <div className="max-w-3xl mx-auto space-y-6 text-center px-4">
                    <div className="inline-flex items-center bg-[#f2f2f3] px-4 py-2 rounded-full">
                        <span className="text-sm font-medium text-[#17191c] flex">
                            Developed by
                        </span>
                    </div>

                    <h2 className="text-[32px] md:text-[56px] font-normal font-serif text-[#17191c] leading-tight tracking-tight flex flex-wrap justify-center">
                        Ashish Chandra Acharjee
                    </h2>

                    <p className="text-[17px] md:text-[20px] text-[#777b86] leading-relaxed italic flex flex-wrap justify-center">
                        &quot;Empowering better health decisions through accessible, intelligent AI guidance—available whenever you need it.&quot;
                    </p>
                </div>
            </section>

            {/* 4 Social Link Cards */}
            <section className="grid place-items-center w-full relative pb-12">
                <div
                    ref={gridRef}
                    className="w-full max-w-[1200px] px-4 grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-4"
                >
                    {apps.map((app, i) => {
                        const Icon = app.icon
                        return (
                            <figure
                                key={app.label}
                                data-col={i}
                                onClick={() => window.open(app.href, '_blank')}
                                className="grid__item m-0 relative z-10 group cursor-pointer h-[160px] sm:h-[200px]"
                            >
                                <div className="w-full h-full rounded-xl overflow-hidden shadow-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center transition-all duration-500 ease-out group-hover:scale-105 group-hover:shadow-xl group-hover:border-transparent">
                                    {/* Hover overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/80 to-black opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0 rounded-xl" />

                                    {/* Content */}
                                    <div className="relative z-10 flex flex-col items-center justify-center gap-3">
                                        <Icon className="w-8 h-8 text-zinc-400 dark:text-zinc-500 transition-all duration-300 group-hover:text-white group-hover:scale-110" />

                                        <div className="text-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 delay-75">
                                            <span className="block text-[10px] font-medium text-white/90 uppercase tracking-wider mb-0.5">
                                                {app.subtitle}
                                            </span>
                                            <span className="block text-sm font-bold text-white tracking-tight">
                                                {app.label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </figure>
                        )
                    })}
                </div>
            </section>

            {/* Footer credits */}
            {showFooter && (
                <footer className="w-full px-4 sm:px-8 py-6 flex flex-col sm:flex-row gap-2 justify-center sm:justify-between items-center text-neutral-500 dark:text-neutral-400 text-xs tracking-wider">
                    <a
                        href="https://github.com/ashishacharjee"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:opacity-60 transition-opacity"
                    >
                        @ashishacharjee
                    </a>
                    <Link href="/" className="hover:opacity-60 transition-opacity">
                        AI Doctor Assistance
                    </Link>
                </footer>
            )}
        </div>
    )
}

export default StaggeredGrid

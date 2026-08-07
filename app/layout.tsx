import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Source_Serif_4 } from "next/font/google"
import Script from "next/script"
import "./globals.css"
import { BackgroundManager } from "@/components/background-manager"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sohne",
  weight: ["200", "400", "600", "700"],
  display: "swap",
})

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-signifier",
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "AI Doctor Assistance - Healthcare AI Platform",
  description:
    "AI-powered healthcare platform for symptom checking, medicine information, and doctor recommendations in India",
  generator: "v0.dev",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#17191c",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${sourceSerif.variable}`} suppressHydrationWarning>
      <head>
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r121/three.min.js" strategy="beforeInteractive" />
        <Script src="https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.cells.min.js" strategy="beforeInteractive" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#17191c" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <script dangerouslySetInnerHTML={{__html: `
          window.onerror = function(message, source, lineno, colno, error) {
            fetch('/api/log-error', { method: 'POST', body: JSON.stringify({ message, stack: error?.stack }) });
          };
          window.onunhandledrejection = function(event) {
            fetch('/api/log-error', { method: 'POST', body: JSON.stringify({ message: event.reason?.message, stack: event.reason?.stack }) });
          };
        `}} />
      </head>
      <body className={`${inter.className} antialiased min-h-screen bg-transparent relative`}>
        <BackgroundManager />
        {children}
      </body>
    </html>
  )
}

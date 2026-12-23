import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Source_Serif_4 } from "next/font/google"
import Script from "next/script"
import "./globals.css"
import { BackgroundManager } from "@/components/background-manager"
import { Footer } from "@/components/footer"
import { LanguageProvider } from "@/components/language-provider"
import { AuthProvider } from "@/components/auth-provider"
import { LocationProvider } from "@/components/location-provider"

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
  title: "AI Doctor Assistance - Clinical Care & Healthcare Platform",
  description:
    "Bilingual healthcare assistance platform for structured symptom assessment, drug safety reference, Tamil Nadu hospital directory, and patient records.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r121/three.min.js" strategy="afterInteractive" />
        <meta name="theme-color" content="#17191c" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <script dangerouslySetInnerHTML={{__html: `
          (function() {
            function reportClientError(msg, stack) {
              if (!msg || typeof msg !== 'string') return;
              fetch('/api/log-error/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: String(msg).slice(0, 500), stack: stack ? String(stack).slice(0, 1500) : undefined, source: window.location.pathname })
              }).catch(function() {});
            }
            window.onerror = function(message, _source, _lineno, _colno, error) {
              reportClientError(typeof message === 'string' ? message : 'Client error', error && error.stack);
            };
            window.onunhandledrejection = function(event) {
              var reason = event && event.reason;
              reportClientError(reason && reason.message ? reason.message : 'Unhandled promise rejection', reason && reason.stack);
            };
          })();
        `}} />
      </head>
      <body className={`${inter.className} antialiased min-h-screen bg-[#fafafb] relative flex flex-col`}>
        <LanguageProvider>
          <AuthProvider>
            <LocationProvider>
              <BackgroundManager />
              <div className="flex-1 flex flex-col">{children}</div>
              <Footer />
            </LocationProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}

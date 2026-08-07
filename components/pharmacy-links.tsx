"use client"

import React, { useEffect, useState } from "react"
import { ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

interface PharmacyLinksProps {
  medicineName: string
  genericName?: string
}

interface Pharmacy {
  name: string
  webUrl: string
  appScheme?: string
  playStore?: string
  color: string
  logoText: string
}

const pharmacies: Pharmacy[] = [
  {
    name: "PharmEasy",
    webUrl: "https://pharmeasy.in/search/all?name={query}",
    appScheme: "pharmeasy://",
    playStore: "https://play.google.com/store/apps/details?id=com.pharmeasy",
    color: "#10847E",
    logoText: "PE",
  },
  {
    name: "Netmeds",
    webUrl: "https://www.netmeds.com/catalogsearch/result?q={query}",
    appScheme: "netmeds://",
    playStore: "https://play.google.com/store/apps/details?id=com.netmeds.app",
    color: "#28A745",
    logoText: "NM",
  },
  {
    name: "Tata 1mg",
    webUrl: "https://www.1mg.com/search/all?name={query}",
    appScheme: "onemg://",
    playStore: "https://play.google.com/store/apps/details?id=com.aranoah.healthkart.plus",
    color: "#FF6F61",
    logoText: "1mg",
  },
  {
    name: "Apollo Pharmacy",
    webUrl: "https://www.apollopharmacy.in/search-medicines/{query}",
    appScheme: "apollopharmacy://",
    playStore: "https://play.google.com/store/apps/details?id=com.apollopharmacy",
    color: "#0751A6",
    logoText: "AP",
  },
  {
    name: "Zeelab Pharmacy",
    webUrl: "https://www.zeelabpharmacy.com/search?q={query}",
    playStore: "https://play.google.com/store/apps/details?id=com.zeelabpharmacy",
    color: "#FF9800",
    logoText: "ZP",
  },
]

const instantDeliveryApps: Pharmacy[] = [
  {
    name: "Swiggy Instamart",
    webUrl: "https://www.swiggy.com/instamart/search?q={query}",
    color: "#FC8019",
    logoText: "SI",
  },
  {
    name: "Blinkit",
    webUrl: "https://blinkit.com/s/?q={query}",
    color: "#F8CB46",
    logoText: "BK",
  },
  {
    name: "Zepto",
    webUrl: "https://www.zeptonow.com/search?q={query}",
    color: "#4A00B4",
    logoText: "ZP",
  },
  {
    name: "Flipkart Minutes",
    webUrl: "https://www.flipkart.com/search?q={query}",
    color: "#2874F0",
    logoText: "FM",
  }
]

export function PharmacyLinks({ medicineName, genericName }: PharmacyLinksProps) {
  const [isMobile, setIsMobile] = useState(false)
  const [showInstant, setShowInstant] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent))
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const query = encodeURIComponent(genericName || medicineName)

  const handlePharmacyClick = (pharmacy: Pharmacy) => {
    const webLink = pharmacy.webUrl.replace("{query}", query)
    if (isMobile && pharmacy.appScheme && pharmacy.playStore) {
      // Try to open app, fallback to playstore
      const now = Date.now()
      setTimeout(() => {
        if (Date.now() - now < 2000) {
          window.location.href = pharmacy.playStore!
        }
      }, 1500)
      window.location.href = pharmacy.appScheme
    } else {
      window.open(webLink, "_blank")
    }
  }

  return (
    <div className={cn("w-full space-y-4")}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pharmacies.map((pharmacy) => (
          <button
            key={pharmacy.name}
            onClick={() => handlePharmacyClick(pharmacy)}
            className="flex items-center justify-between p-4 bg-card hover:bg-accent rounded-xl border transition-all hover:shadow-md group text-left"
          >
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm"
                style={{ backgroundColor: pharmacy.color }}
              >
                {pharmacy.logoText}
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-foreground">{pharmacy.name}</span>
                <span className="text-xs text-muted-foreground">
                  {isMobile && pharmacy.appScheme ? "Open App" : "Search on Web"}
                </span>
              </div>
            </div>
            <ExternalLink className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </button>
        ))}
        
        {/* Instant Delivery Toggle Button */}
        <button
          onClick={() => setShowInstant(!showInstant)}
          className={cn(
            "flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-purple-50 hover:from-orange-100 hover:to-purple-100 rounded-xl border border-orange-100 transition-all hover:shadow-md group text-left",
            showInstant && "ring-2 ring-orange-200"
          )}
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-orange-400 to-purple-500 text-white shadow-sm overflow-hidden p-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-6 h-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-foreground">Instant Delivery</span>
              <span className="text-xs text-muted-foreground">
                10-20 mins delivery
              </span>
            </div>
          </div>
          <svg 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            className={cn("w-5 h-5 text-muted-foreground transition-transform", showInstant && "rotate-180")} 
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      </div>

      {showInstant && (
        <div className="pt-2 animate-in slide-in-from-top-4 fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {instantDeliveryApps.map((app) => (
              <button
                key={app.name}
                onClick={() => handlePharmacyClick(app)}
                className="flex items-center justify-between p-4 bg-card hover:bg-accent rounded-xl border transition-all hover:shadow-md group text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm overflow-hidden bg-white border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={`https://logo.clearbit.com/${app.name.toLowerCase().includes('swiggy') ? 'swiggy.com' : app.name.toLowerCase().includes('blinkit') ? 'blinkit.com' : app.name.toLowerCase().includes('zepto') ? 'zeptonow.com' : 'flipkart.com'}`}
                      alt={app.name}
                      className="w-full h-full object-cover p-1"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        if (target.nextElementSibling) {
                          (target.nextElementSibling as HTMLElement).style.display = 'flex';
                        }
                      }}
                    />
                    <div 
                      className="hidden w-full h-full items-center justify-center text-white font-bold text-xs"
                      style={{ backgroundColor: app.color }}
                    >
                      {app.logoText}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-semibold text-foreground text-sm">{app.name}</span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </button>
            ))}
          </div>
        </div>
      )}
      
      <p className="text-xs text-muted-foreground text-center italic mt-4">
        * Prices may vary. We do not sell medicines directly.
      </p>
    </div>
  )
}

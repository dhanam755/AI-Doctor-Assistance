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

export function PharmacyLinks({ medicineName, genericName }: PharmacyLinksProps) {
  const [isMobile, setIsMobile] = useState(false)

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
      </div>
      <p className="text-xs text-muted-foreground text-center italic">
        * Prices may vary. We do not sell medicines directly.
      </p>
    </div>
  )
}

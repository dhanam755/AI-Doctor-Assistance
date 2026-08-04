"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import "../app/capybara.css"

export default function Template({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true)
  const pathname = usePathname()

  useEffect(() => {
    // Show the capybara loader for 800ms on every route change
    setIsLoading(true)
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 800)

    return () => clearTimeout(timer)
  }, [pathname])

  if (isLoading && pathname !== "/") {
    return (
      <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center">
        <div className="capybaraloader">
          <div className="capybara">
            <div className="capyhead">
              <div className="capyear">
                <div className="capyear2"></div>
              </div>
              <div className="capyear"></div>
              <div className="capymouth">
                <div className="capylips"></div>
                <div className="capylips"></div>
              </div>
              <div className="capyeye"></div>
              <div className="capyeye"></div>
            </div>
            <div className="capyleg"></div>
            <div className="capyleg2"></div>
            <div className="capyleg2"></div>
            <div className="capy"></div>
          </div>
          <div className="loader">
            <div className="loaderline"></div>
          </div>
        </div>
        <p className="mt-8 text-[#17191c] font-serif tracking-wide opacity-70">Waddling to the next page...</p>
      </div>
    )
  }

  return <>{children}</>
}

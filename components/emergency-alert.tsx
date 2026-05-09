"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Phone, AlertTriangle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { EmergencyResult } from "@/lib/emergency-detector"

interface EmergencyAlertProps {
  emergency: EmergencyResult
  onDismiss: () => void
}

export function EmergencyAlert({ emergency, onDismiss }: EmergencyAlertProps) {
  if (emergency.level === "none") return null

  const isCritical = emergency.level === "critical"

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        className={`relative rounded-2xl border-2 p-5 mb-4 shadow-lg ${
          isCritical
            ? "bg-red-50 border-red-300 shadow-red-200/50"
            : "bg-amber-50 border-amber-300 shadow-amber-200/50"
        }`}
        role="alert"
        aria-live="assertive"
      >
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 h-7 w-7 p-0 opacity-60 hover:opacity-100"
          onClick={onDismiss}
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" />
        </Button>

        <div className="flex items-start gap-3">
          <div className={`p-2.5 rounded-xl ${isCritical ? "bg-red-100" : "bg-amber-100"}`}>
            <AlertTriangle className={`h-6 w-6 ${isCritical ? "text-red-600 animate-pulse" : "text-amber-600"}`} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className={`font-bold text-base mb-1 ${isCritical ? "text-red-800" : "text-amber-800"}`}>
              {isCritical ? "🚨 Medical Emergency Detected" : "⚠️ Urgent Medical Concern"}
            </h4>
            <p className={`text-sm leading-relaxed mb-3 ${isCritical ? "text-red-700" : "text-amber-700"}`}>
              {emergency.message}
            </p>

            {isCritical && (
              <div className="flex flex-wrap gap-2">
                <a href="tel:102">
                  <Button
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30 font-bold"
                  >
                    <Phone className="h-4 w-4 mr-1.5" />
                    Call 102 (Ambulance)
                  </Button>
                </a>
                <a href="tel:108">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-300 text-red-700 hover:bg-red-100 font-bold"
                  >
                    <Phone className="h-4 w-4 mr-1.5" />
                    Call 108 (Emergency)
                  </Button>
                </a>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

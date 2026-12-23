"use client"

import type React from "react"
import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { AlertTriangle, Loader2, Lock, ShieldCheck, UserPlus } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { PageBackButton } from "@/components/page-back-button"
import { useAuth } from "@/components/auth-provider"
import { useLanguage } from "@/components/language-provider"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-transparent">
          <Navbar />
          <div className="max-w-md mx-auto px-4 py-16 text-center text-sm text-[#777b86]">Loading...</div>
        </div>
      }
    >
      <AuthPageContent />
    </Suspense>
  )
}

function AuthPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login, register } = useAuth()
  const { t } = useLanguage()

  const [mode, setMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const nextUrl = searchParams.get("next")
  const safeRedirect = nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//") ? nextUrl : "/dashboard"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const res =
        mode === "login"
          ? await login(email.trim(), password)
          : await register({
              email: email.trim(),
              password,
              firstName: firstName.trim(),
              lastName: lastName.trim(),
              phone: phone.trim() || undefined,
              city: city.trim() || undefined,
            })

      if (!res.ok) {
        setError(res.error || "Authentication failed.")
        return
      }
      router.push(safeRedirect)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar />

      <main className="max-w-md mx-auto px-4 py-8 space-y-5">
        <PageBackButton fallbackHref="/" />
        <Card className="border border-[#e2e8f0] bg-white rounded-2xl shadow-2xs">
          <CardHeader className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#f0f9ff] border border-[#bae6fd] flex items-center justify-center mx-auto">
              {mode === "login" ? (
                <Lock className="h-5 w-5 text-[#0369a1]" />
              ) : (
                <UserPlus className="h-5 w-5 text-[#0369a1]" />
              )}
            </div>
            <h1 className="text-2xl font-normal font-serif text-[#0f172a] leading-none tracking-tight">
              {mode === "login" ? t.auth.signInTitle : t.auth.registerTitle}
            </h1>
            <CardDescription className="text-[#475569] text-sm">{t.auth.subtitle}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-start gap-2"
              >
                <AlertTriangle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="auth-first-name" className="text-xs font-medium text-[#17191c] block">
                      {t.auth.firstNameLabel} *
                    </label>
                    <Input
                      id="auth-first-name"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="rounded-xl border-[#ececec]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="auth-last-name" className="text-xs font-medium text-[#17191c] block">
                      {t.auth.lastNameLabel} *
                    </label>
                    <Input
                      id="auth-last-name"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="rounded-xl border-[#ececec]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="auth-email" className="text-xs font-medium text-[#17191c] block">
                  {t.auth.emailLabel} *
                </label>
                <Input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border-[#ececec]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="auth-password" className="text-xs font-medium text-[#17191c] block">
                  {t.auth.passwordLabel} *
                </label>
                <Input
                  id="auth-password"
                  type="password"
                  required
                  minLength={mode === "register" ? 8 : 1}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl border-[#ececec]"
                />
                {mode === "register" && (
                  <p className="text-[11px] text-[#777b86]">{t.auth.passwordHint}</p>
                )}
              </div>

              {mode === "register" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="auth-phone" className="text-xs font-medium text-[#17191c] block">
                      {t.auth.phoneLabel}
                    </label>
                    <Input
                      id="auth-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="rounded-xl border-[#ececec]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="auth-city" className="text-xs font-medium text-[#17191c] block">
                      {t.auth.cityLabel}
                    </label>
                    <Input
                      id="auth-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="rounded-xl border-[#ececec]"
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#0369a1] text-white rounded-full h-11 hover:bg-[#0284c7]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {mode === "login" ? t.auth.signingIn : t.auth.creatingAccount}
                  </>
                ) : mode === "login" ? (
                  t.auth.signInButton
                ) : (
                  t.auth.registerButton
                )}
              </Button>
            </form>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login")
                  setError(null)
                }}
                className="text-xs font-medium text-[#17191c] underline underline-offset-4 hover:text-[#777b86]"
              >
                {mode === "login" ? t.auth.switchToRegister : t.auth.switchToSignIn}
              </button>
            </div>

            <div className="rounded-2xl bg-[#fafafb] border border-[#ececec] p-3 text-[11px] text-[#777b86] flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-[#17191c] shrink-0 mt-0.5" />
              <span>{t.auth.privacyNote}</span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

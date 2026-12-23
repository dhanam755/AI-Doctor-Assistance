"use client"

import * as React from "react"

export const AUTH_TOKEN_STORAGE_KEY = "ai-doctor-auth-token"
const AUTH_USER_CACHE_KEY = "ai-doctor-auth-user"

export interface AuthUser {
  id: number
  email: string
  first_name: string
  last_name: string
  role: "patient" | "doctor" | "admin" | string
  age?: number | null
  gender?: string | null
  phone?: string | null
  city?: string | null
  state?: string | null
  blood_group?: string | null
  emergency_contact?: string | null
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  register: (data: {
    email: string
    password: string
    firstName: string
    lastName: string
    phone?: string
    city?: string
    state?: string
  }) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  refreshProfile: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue>({
  user: null,
  token: null,
  isLoading: true,
  login: async () => ({ ok: false, error: "AuthProvider not mounted" }),
  register: async () => ({ ok: false, error: "AuthProvider not mounted" }),
  logout: () => {},
  refreshProfile: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [token, setToken] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  const clearSession = React.useCallback(() => {
    setUser(null)
    setToken(null)
    try {
      window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
      window.sessionStorage.removeItem(AUTH_USER_CACHE_KEY)
    } catch {
      // ignore storage errors
    }
  }, [])

  const fetchProfile = React.useCallback(
    async (bearer: string) => {
      try {
        const res = await fetch("/api/auth/", {
          headers: { Authorization: `Bearer ${bearer}` },
          cache: "no-store",
        })
        if (!res.ok) {
          clearSession()
          return
        }
        const data = await res.json().catch(() => null)
        if (data?.user) {
          setUser(data.user as AuthUser)
          setToken(bearer)
          try {
            window.sessionStorage.setItem(AUTH_USER_CACHE_KEY, JSON.stringify(data.user))
          } catch {
            // ignore
          }
        } else {
          clearSession()
        }
      } catch {
        // Keep token on transient network error, just stop loading
      }
    },
    [clearSession],
  )

  React.useEffect(() => {
    let mounted = true
    const init = async () => {
      try {
        const saved = window.sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
        const cachedUserRaw = window.sessionStorage.getItem(AUTH_USER_CACHE_KEY)
        if (saved && cachedUserRaw && mounted) {
          try {
            const parsed = JSON.parse(cachedUserRaw) as AuthUser
            setUser(parsed)
            setToken(saved)
            setIsLoading(false)
          } catch {
            // ignore corrupt cache
          }
        }
        if (saved && mounted) {
          await fetchProfile(saved)
        }
      } catch {
        // ignore storage errors
      } finally {
        if (mounted) setIsLoading(false)
      }
    }
    void init()
    return () => {
      mounted = false
    }
  }, [fetchProfile])

  const login = React.useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email, password }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.access_token) {
        return { ok: false, error: data?.error || "Invalid email or password." }
      }
      const nextToken = String(data.access_token)
      try {
        window.sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, nextToken)
      } catch {
        // ignore
      }
      setToken(nextToken)
      if (data.user) {
        setUser(data.user as AuthUser)
      } else {
        await fetchProfile(nextToken)
      }
      return { ok: true }
    } catch {
      return { ok: false, error: "Unable to reach authentication service." }
    }
  }, [fetchProfile])

  const register = React.useCallback(
    async (payload: {
      email: string
      password: string
      firstName: string
      lastName: string
      phone?: string
      city?: string
      state?: string
    }) => {
      try {
        const res = await fetch("/api/auth/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "register", ...payload }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data?.access_token) {
          return { ok: false, error: data?.error || "Registration failed." }
        }
        const nextToken = String(data.access_token)
        try {
          window.sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, nextToken)
        } catch {
          // ignore
        }
        setToken(nextToken)
        if (data.user) {
          setUser(data.user as AuthUser)
        } else {
          await fetchProfile(nextToken)
        }
        return { ok: true }
      } catch {
        return { ok: false, error: "Unable to reach authentication service." }
      }
    },
    [fetchProfile],
  )

  const refreshProfile = React.useCallback(async () => {
    if (token) {
      await fetchProfile(token)
    }
  }, [token, fetchProfile])

  const value = React.useMemo(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      logout: clearSession,
      refreshProfile,
    }),
    [user, token, isLoading, login, register, clearSession, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  return React.useContext(AuthContext)
}

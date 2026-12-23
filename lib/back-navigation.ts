export const ROUTE_FALLBACKS: Array<{
  match: (pathname: string) => boolean
  href: string
  label: { en: string; ta: string }
}> = [
  { match: (p) => p.startsWith("/records"), href: "/dashboard", label: { en: "Back to Dashboard", ta: "முகப்புப் பலகைக்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/journey"), href: "/dashboard", label: { en: "Back to Dashboard", ta: "முகப்புப் பலகைக்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/discharge-summary"), href: "/dashboard", label: { en: "Back to Dashboard", ta: "முகப்புப் பலகைக்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/appointments"), href: "/doctors", label: { en: "Back to Hospitals & Doctors", ta: "மருத்துவமனைகள் பக்கத்திற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/teleconsultation"), href: "/doctors", label: { en: "Back to Hospitals & Doctors", ta: "மருத்துவமனைகள் பக்கத்திற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/doctor-portal"), href: "/doctors", label: { en: "Back to Hospitals & Doctors", ta: "மருத்துவமனைகள் பக்கத்திற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/booking-coming-soon"), href: "/doctors", label: { en: "Back to Hospitals & Doctors", ta: "மருத்துவமனைகள் பக்கத்திற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/medicines"), href: "/", label: { en: "Back to Home", ta: "முகப்பிற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/doctors"), href: "/", label: { en: "Back to Home", ta: "முகப்பிற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/symptoms"), href: "/", label: { en: "Back to Home", ta: "முகப்பிற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/ai-video-consultation"), href: "/", label: { en: "Back to Home", ta: "முகப்பிற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/dashboard"), href: "/", label: { en: "Back to Home", ta: "முகப்பிற்குத் திரும்பு" } },
  { match: (p) => p.startsWith("/auth"), href: "/", label: { en: "Back to Home", ta: "முகப்பிற்குத் திரும்பு" } },
]

export function resolveFallbackRoute(pathname: string): { href: string; label: { en: string; ta: string } } {
  const found = ROUTE_FALLBACKS.find((entry) => entry.match(pathname))
  return found ? { href: found.href, label: found.label } : { href: "/", label: { en: "Back to Home", ta: "முகப்பிற்குத் திரும்பு" } }
}

export function resolveBackTarget(
  historyStack: string[],
  currentPathname: string,
  fallbackHref: string,
): { target: string; usedHistory: boolean } {
  for (let i = historyStack.length - 1; i >= 0; i--) {
    const candidate = historyStack[i]
    if (!candidate) continue
    const candidatePath = candidate.split("?")[0]
    if (candidatePath && candidatePath !== currentPathname) {
      return { target: candidate, usedHistory: true }
    }
  }
  return { target: fallbackHref, usedHistory: false }
}

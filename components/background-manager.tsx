"use client";

import { usePathname } from "next/navigation";
import { BackgroundAnimationSecondary } from "@/components/ui/background-animation-secondary";

export function BackgroundManager() {
  const pathname = usePathname();
  
  // Don't show the secondary background on the homepage
  if (pathname === "/") return null;
  
  return <BackgroundAnimationSecondary />;
}

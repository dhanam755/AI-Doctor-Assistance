'use client';

import React, { useEffect, useRef, useState } from 'react';

interface VantaEffect {
  destroy: () => void
}

interface VantaCellsOptions {
  el: HTMLDivElement
  mouseControls: boolean
  touchControls: boolean
  gyroControls: boolean
  minHeight: number
  minWidth: number
  scale: number
  color1: number
  color2: number
  size: number
  speed: number
}

interface VantaWindow extends Window {
  VANTA?: {
    CELLS?: (options: VantaCellsOptions) => VantaEffect
  }
}

export function VantaCellsBg() {
  const vantaRef = useRef<HTMLDivElement>(null);
  const [vantaEffect, setVantaEffect] = useState<VantaEffect | null>(null);

  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      if (typeof window !== 'undefined') {
        const vantaWindow = window as VantaWindow
        if (!vantaWindow.VANTA?.CELLS) return
        setVantaEffect(
          vantaWindow.VANTA.CELLS({
            el: vantaRef.current,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            color1: 0x17191c, // dark color matching Steep design
            color2: 0xfbe1d1, // blush peach
            size: 1.5,
            speed: 1.5
          })
        );
      }
    }
    return () => {
      if (vantaEffect) vantaEffect.destroy();
    };
  }, [vantaEffect]);

  return (
    <div 
      ref={vantaRef} 
      className="absolute inset-0 z-[-1] opacity-30" 
    />
  );
}

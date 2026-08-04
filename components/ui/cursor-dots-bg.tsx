'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface CursorDotsBgProps {
  className?: string;
  dotColor?: string;
  activeColor?: string;
  lineColor?: string;
}

export function CursorDotsBg({
  className,
  dotColor = 'rgba(23, 25, 28, 0.15)', // #17191c with opacity
  activeColor = '#fbe1d1', // blush peach
  lineColor = 'rgba(251, 225, 209, 0.5)',
}: CursorDotsBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const mouse = {
      x: -1000,
      y: -1000,
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initDots();
    };
    window.addEventListener('resize', handleResize);

    const DOT_SPACING = 30;
    const INTERACTION_RADIUS = 150;
    let dots: { x: number; y: number; baseX: number; baseY: number; active: number }[] = [];

    const initDots = () => {
      dots = [];
      for (let x = 0; x < width; x += DOT_SPACING) {
        for (let y = 0; y < height; y += DOT_SPACING) {
          dots.push({ x, y, baseX: x, baseY: y, active: 0 });
        }
      }
    };

    initDots();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Update dots
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        
        const dx = mouse.x - dot.baseX;
        const dy = mouse.y - dot.baseY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < INTERACTION_RADIUS) {
          const force = (INTERACTION_RADIUS - distance) / INTERACTION_RADIUS;
          const pushX = (dx / distance) * force * 20;
          const pushY = (dy / distance) * force * 20;
          
          dot.x += ((dot.baseX - pushX) - dot.x) * 0.2;
          dot.y += ((dot.baseY - pushY) - dot.y) * 0.2;
          dot.active += (1 - dot.active) * 0.2;
        } else {
          dot.x += (dot.baseX - dot.x) * 0.1;
          dot.y += (dot.baseY - dot.y) * 0.1;
          dot.active += (0 - dot.active) * 0.1;
        }
      }

      // Draw lines between active dots
      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const dotA = dots[i];
        if (dotA.active < 0.1) continue;

        for (let j = i + 1; j < dots.length; j++) {
          const dotB = dots[j];
          if (dotB.active < 0.1) continue;

          const dx = dotA.x - dotB.x;
          const dy = dotA.y - dotB.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < DOT_SPACING * 1.5) {
            ctx.beginPath();
            ctx.moveTo(dotA.x, dotA.y);
            ctx.lineTo(dotB.x, dotB.y);
            
            // Set alpha based on activity and distance
            const alpha = Math.min(dotA.active, dotB.active) * (1 - dist / (DOT_SPACING * 1.5));
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = lineColor.replace(/rgba\((.*?),\s*[\d.]+\)/, `rgba($1, ${alpha})`); // Safe fallback
            
            // Or simpler if we know it's a solid hex color:
            if (!lineColor.startsWith('rgba')) {
                ctx.globalAlpha = alpha;
                ctx.strokeStyle = lineColor;
            }

            ctx.stroke();
            ctx.globalAlpha = 1.0;
          }
        }
      }

      // Draw dots
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 1.5 + dot.active, 0, Math.PI * 2);
        
        if (dot.active > 0.05) {
          ctx.fillStyle = activeColor;
        } else {
          ctx.fillStyle = dotColor;
        }
        
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [dotColor, activeColor, lineColor]);

  return (
    <canvas
      ref={canvasRef}
      className={cn('fixed inset-0 pointer-events-none -z-10', className)}
    />
  );
}

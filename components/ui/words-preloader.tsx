"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const words = [
  "Hello",
  "नमस्ते", 
  "নমস্কার", 
  "నమస్కారం",
  "வணக்கம்",
  "ನಮಸ್ಕಾರ",
  "നമസ്കാരം",
  "سلام",
  "Bonjour",
  "Welcome to AI Doctor Assistance"
];

const opacity = {
  initial: { opacity: 0 },
  enter: { opacity: 0.75, transition: { duration: 1, delay: 0.2 } },
};

const slideUp = {
  initial: { top: 0 },
  exit: {
    top: "-100vh",
    transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] as [number, number, number, number], delay: 0.2 },
  },
};

export function WordsPreloader() {
  const [index, setIndex] = useState(0);
  const [dimension, setDimension] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setDimension({ width: window.innerWidth, height: window.innerHeight });
  }, []);

  useEffect(() => {
    if (index === words.length - 1) return;
    
    const timeout = setTimeout(
      () => {
        setIndex(index + 1);
      },
      index === 0 ? 900 : 600
    );
    return () => clearTimeout(timeout);
  }, [index]);

  const initialPath = `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2} ${dimension.height + 300} 0 ${dimension.height} L0 0`;
  const targetPath = `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2} ${dimension.height} 0 ${dimension.height} L0 0`;

  const curve = {
    initial: {
      d: initialPath,
      transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] },
    },
    exit: {
      d: targetPath,
      transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] as [number, number, number, number], delay: 0.3 },
    },
  };

  return (
    <motion.div
      variants={slideUp}
      initial="initial"
      exit="exit"
      className="fixed inset-0 z-[9999] flex items-center justify-center"
    >
      {dimension.width > 0 && (
        <>
          <AnimatePresence mode="wait">
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="absolute z-10 flex items-center text-white text-xl sm:text-4xl md:text-7xl text-center px-4 font-sans font-bold tracking-tighter"
            >
              {words[index]}
            </motion.p>
          </AnimatePresence>
          <svg className="absolute top-0 w-full h-[calc(100%+300px)] pointer-events-none">
            <motion.path
              variants={curve}
              initial="initial"
              exit="exit"
              fill="#17191c"
            />
          </svg>
        </>
      )}
    </motion.div>
  );
}

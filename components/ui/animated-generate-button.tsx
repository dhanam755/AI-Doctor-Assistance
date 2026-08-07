"use client"

import * as React from "react"
import "./animated-generate-button.css"

interface AnimatedGenerateButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isAnalyzing?: boolean;
  text?: string;
  loadingText?: string;
}

export function AnimatedGenerateButton({ 
  isAnalyzing, 
  text = "Analyze", 
  loadingText = "Analyzing", 
  className, 
  onClick, 
  disabled, 
  ...props 
}: AnimatedGenerateButtonProps) {
  return (
    <div className={`btn-wrapper ${className || ""}`}>
      <button 
        className={`gen-btn ${isAnalyzing ? "analyzing" : ""} ${className?.includes('w-full') ? 'w-full' : ''}`} 
        onClick={onClick}
        disabled={disabled || isAnalyzing}
        {...props}
      >
        <svg className="btn-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"
          ></path>
        </svg>

        <div className="txt-wrapper">
          <div className="txt-1">
            {text.split('').map((char, i) => (
              <span key={`text-${i}`} className="btn-letter">{char === ' ' ? '\u00A0' : char}</span>
            ))}
          </div>
          <div className="txt-2">
            {loadingText.split('').map((char, i) => (
              <span key={`loading-${i}`} className="btn-letter">{char === ' ' ? '\u00A0' : char}</span>
            ))}
          </div>
        </div>
      </button>
    </div>
  )
}

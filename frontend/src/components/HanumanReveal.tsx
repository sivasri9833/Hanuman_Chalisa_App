import React, { useState, useEffect, useMemo } from 'react';

interface HanumanRevealProps {
  currentChaupai: number; // 0 to 40
  totalChaupais: number; // 40
  imageUrl: string;
}

export const HanumanReveal: React.FC<HanumanRevealProps> = ({
  currentChaupai,
  totalChaupais,
  imageUrl
}) => {
  const [imageError, setImageError] = useState(false);
  const [prevChaupai, setPrevChaupai] = useState(currentChaupai);
  const [triggerGlow, setTriggerGlow] = useState(false);

  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => setImageError(false);
    img.onerror = () => setImageError(true);
  }, [imageUrl]);

  useEffect(() => {
    if (currentChaupai > prevChaupai) {
      setTriggerGlow(true);
      const timer = setTimeout(() => setTriggerGlow(false), 1500);
      setPrevChaupai(currentChaupai);
      return () => clearTimeout(timer);
    }
    setPrevChaupai(currentChaupai);
  }, [currentChaupai, prevChaupai]);

  const showFull = currentChaupai >= totalChaupais;

  // Progressive reveal: bottom-up emergence with soft brush edges
  const revealPercent = useMemo(() => {
    if (currentChaupai === 0) return 0;
    if (showFull) return 100;
    // Map 1→8%, 10→28%, 20→52%, 30→76%, 39→96%
    const ratio = currentChaupai / totalChaupais;
    return Math.min(96, 8 + ratio * 88);
  }, [currentChaupai, showFull, totalChaupais]);

  // Clip-path: image emerges from bottom like golden light lifting mist
  const clipPath = showFull
    ? 'none'
    : `polygon(
        0% 100%,
        0% ${100 - revealPercent}%,
        5% ${100 - revealPercent - 3}%,
        15% ${100 - revealPercent + 1}%,
        30% ${100 - revealPercent - 2}%,
        50% ${100 - revealPercent + 2}%,
        70% ${100 - revealPercent - 1}%,
        85% ${100 - revealPercent + 1}%,
        95% ${100 - revealPercent - 2}%,
        100% ${100 - revealPercent}%,
        100% 100%
      )`;

  const maskStyle: React.CSSProperties = showFull
    ? {}
    : {
        clipPath,
        WebkitClipPath: clipPath,
      };

  // Radial face glow that expands with progress
  const faceGlowRadius = showFull ? 80 : 15 + (revealPercent / 100) * 55;

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#050302]">
      
      <div className="absolute inset-0 bg-gradient-to-b from-[#100705] to-[#050302]" />

      {/* Golden ambient light centered on Hanuman's face */}
      <div 
        className="absolute inset-0 transition-all duration-1000 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse ${faceGlowRadius}% ${faceGlowRadius * 0.7}% at 50% 35%, rgba(212,175,55,0.22) 0%, transparent 70%)`,
          opacity: currentChaupai > 0 ? 1 : 0.15,
        }}
      />

      {/* Incremental glow burst on each chaupai advance */}
      <div 
        className={`absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(215,145,55,0.35)_0%,transparent_45%)] transition-opacity duration-700 pointer-events-none ${
          triggerGlow ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Mist layer that fades as image reveals */}
      {!showFull && (
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
          style={{
            opacity: Math.max(0, 1 - revealPercent / 100),
            background: 'linear-gradient(to top, rgba(10,7,5,0.95) 0%, rgba(10,7,5,0.6) 40%, rgba(10,7,5,0.3) 70%, transparent 100%)',
          }}
        />
      )}

      {/* Main Hanuman image with progressive clip reveal */}
      {!imageError ? (
        <div 
          className="absolute inset-0 bg-cover bg-no-repeat transition-all duration-1000 ease-out"
          style={{
            ...maskStyle,
            backgroundImage: `url(${imageUrl})`,
            backgroundPosition: 'center 12%',
            filter: showFull
              ? 'brightness(1.08) contrast(1.05) saturate(1.12)'
              : 'sepia(0.1) contrast(1.08) brightness(0.85)',
          }}
        />
      ) : (
        <div 
          className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-1000 p-8"
          style={maskStyle}
        >
          <svg 
            viewBox="0 0 100 100" 
            className="w-48 h-48 text-[#d4af37]/20 filter drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]"
            style={{ animation: 'spin 40s linear infinite' }}
          >
            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
            <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="0.75" />
            {Array.from({ length: 8 }).map((_, i) => (
              <path
                key={i}
                d="M 50 12 C 45 30, 55 30, 50 50 C 45 30, 55 30, 50 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                transform={`rotate(${i * 45} 50 50)`}
              />
            ))}
            <circle cx="50" cy="50" r="6" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
          <span className="text-[10px] tracking-[0.3em] font-semibold text-[#d4af37]/60 mt-4 uppercase">
            Sankat Mochan
          </span>
        </div>
      )}

      {/* Golden light sweep at reveal boundary */}
      {!showFull && currentChaupai > 0 && (
        <div
          className="absolute left-0 right-0 h-16 pointer-events-none transition-all duration-1000"
          style={{
            bottom: `${revealPercent - 5}%`,
            background: 'linear-gradient(to top, rgba(212,175,55,0.4) 0%, rgba(249,217,118,0.15) 50%, transparent 100%)',
            filter: 'blur(8px)',
          }}
        />
      )}

      {/* Devotional particles rising at reveal edge */}
      {currentChaupai > 0 && !showFull && (
        <div className="sparkle-particles">
          {Array.from({ length: Math.min(currentChaupai + 3, 20) }).map((_, idx) => {
            const size = 1 + (idx % 3);
            const duration = 2 + (idx % 4);
            const delay = (idx * 0.3) % 2;
            const x = 10 + (idx * 17) % 80;
            const y = 100 - revealPercent + (idx % 5) * 2;

            return (
              <div
                key={idx}
                className="absolute rounded-full bg-gradient-to-t from-[#f9d976] to-[#d4af37] opacity-70"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  left: `${x}%`,
                  top: `${Math.max(5, y)}%`,
                  animation: `particle-rise ${duration}s infinite ease-out`,
                  animationDelay: `${delay}s`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Full reveal golden glow + particles */}
      {showFull && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(212,175,55,0.25)_0%,transparent_60%)] pointer-events-none animate-pulse" />
          <div className="sparkle-particles opacity-60">
            {Array.from({ length: 25 }).map((_, idx) => (
              <div
                key={idx}
                className="absolute rounded-full bg-[#f9d976]"
                style={{
                  width: `${1 + (idx % 2)}px`,
                  height: `${1 + (idx % 2)}px`,
                  left: `${(idx * 7) % 100}%`,
                  top: `${(idx * 11) % 100}%`,
                  animation: `particle-rise ${2 + (idx % 3)}s infinite ease-out`,
                  animationDelay: `${(idx * 0.2) % 2}s`,
                }}
              />
            ))}
          </div>
        </>
      )}

      <style>{`
        @keyframes particle-rise {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          15% { opacity: 0.9; }
          85% { opacity: 0.7; }
          100% { transform: translateY(-40px) scale(0.2); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

import React, { useState } from 'react';
import { Sparkles, Flame } from 'lucide-react';
import type { StrengthMessage } from '../data/strengthMessages';

interface HomeScreenProps {
  dayNumber: number;
  strengthMessage: StrengthMessage;
  streak: number;
  completedToday: boolean;
  onStart: () => void;
  bgImage: string;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  dayNumber,
  strengthMessage,
  streak,
  completedToday,
  onStart,
  bgImage
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative flex flex-col justify-between w-full min-h-dvh overflow-hidden px-6 py-8 select-none">
      
      {/* Immersive Background Artwork / Fallback */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-no-repeat transition-all duration-1000"
        style={{
          backgroundImage: imageError 
            ? 'none' 
            : `url(${bgImage})`,
          backgroundColor: '#0a0705',
          backgroundPosition: 'center 15%',
        }}
      >
        {/* Dynamic Fallback Background Styling */}
        {imageError && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0f0a] via-[#0f0a07] to-[#050302]">
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-[#aa7c11] opacity-10 blur-[100px]" />
          </div>
        )}
        
        {/* Layered vignette — keeps text readable while showing Hanuman art */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0705] via-[#0a0705]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0a0705] via-[#0a0705]/80 to-transparent" />
      </div>

      {/* Floating Sparkles Background */}
      <div className="sparkle-particles opacity-30">
        <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-yellow-400 rounded-full animate-ping duration-1000" />
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-yellow-500 rounded-full animate-pulse" />
        <div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-amber-400 rounded-full animate-pulse" />
      </div>

      {/* Image Preloader to catch error states */}
      {!imageError && bgImage && (
        <img 
          src={bgImage} 
          alt="Preloader" 
          className="hidden" 
          onError={() => setImageError(true)} 
        />
      )}

      {/* Top Header Section */}
      <div className="relative z-10 flex flex-col items-center mt-6 text-center">
        <div className="text-3xl animate-bounce duration-1000 mb-2">🪔</div>
        <h1 
          className="font-ornament text-2xl font-bold tracking-[0.2em] text-[#f9d976] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          style={{ fontFamily: 'var(--font-ornament)' }}
        >
          JAI HANUMAN
        </h1>
        <p className="text-xs tracking-[0.35em] text-[#bda697] mt-1 font-light uppercase">
          Daily Devotional Practice
        </p>
      </div>

      {/* Mid Strength Card Section */}
      <div className="relative z-10 my-auto flex flex-col items-center max-w-sm mx-auto w-full">
        {/* Day Number Badge */}
        <div className="mb-4 px-4 py-1 rounded-full border border-[#d4af37]/30 bg-black/40 backdrop-blur-md">
          <span className="text-sm font-semibold tracking-widest text-[#f9d976]">
            DAY {dayNumber}
          </span>
        </div>

        {/* Strength Message Panel */}
        <div className="relative w-full p-6 text-center border border-[#d4af37]/15 rounded-2xl bg-black/60 backdrop-blur-md shadow-2xl">
          {/* Gold Decorative Corner Brackets */}
          <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-[#d4af37]/40" />
          <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-[#d4af37]/40" />
          <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-[#d4af37]/40" />
          <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-[#d4af37]/40" />

          <p className="text-[#bda697] text-xs font-semibold tracking-widest uppercase mb-3">
            Today's Strength
          </p>
          <blockquote className="font-serif text-lg md:text-xl text-[#f4eae1] leading-relaxed italic px-2">
            "{strengthMessage.message}"
          </blockquote>
          
          <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent mx-auto my-4" />
          
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#d4af37]">
            <Sparkles size={13} className="animate-pulse" />
            <span className="font-sans uppercase tracking-[0.1em] text-[10px]">
              Theme: {strengthMessage.category}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Start Action Section */}
      <div className="relative z-10 flex flex-col items-center gap-5 mt-auto mb-4 w-full">
        
        {/* Start Button */}
        <button 
          onClick={onStart}
          className="btn-gold w-full max-w-xs py-4 text-base font-bold shadow-lg shadow-[#d4af37]/20"
        >
          {completedToday ? "REVIEW TODAY'S CHALISA" : "START TODAY'S CHALISA"}
        </button>

        {/* Streak Counter display */}
        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5">
          <Flame size={16} className="text-orange-500 fill-orange-500" />
          <span className="text-xs font-medium text-[#f4eae1]">
            <strong className="text-[#f9d976]">{streak} Day</strong> Streak
          </span>
          <span className="text-[10px] text-[#bda697] border-l border-white/10 pl-2">
            Keep the practice alive
          </span>
        </div>

      </div>

      {/* Subtle bottom screen lighting */}
      <div className="sunrise-glow" />

    </div>
  );
};

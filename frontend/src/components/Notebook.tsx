import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { openingDohas, closingDoha, chaupais } from '../data/chalisa';
import type { Verse } from '../data/chalisa';
import { ChaupaiPage } from './ChaupaiPage';
import { PageTurn } from './PageTurn';
import { ProgressBar } from './ProgressBar';
import { HanumanReveal } from './HanumanReveal';

interface NotebookProps {
  currentChaupai: number;
  completedToday?: boolean;
  onPageChange: (index: number) => void;
  onComplete: () => void;
  bgImage: string;
  defaultLanguage: 'hindi' |'telugu'| 'transliteration' | 'meaning';
  animationIntensity: 'none' | 'subtle' | 'full';
  playPageTurnSound: () => void;
  playBellSound: () => void;
}

export const Notebook: React.FC<NotebookProps> = ({
  currentChaupai,
  onPageChange,
  onComplete,
  bgImage,
  defaultLanguage,
  animationIntensity,
  playPageTurnSound,
  playBellSound
}) => {
  const [direction, setDirection] = useState(1);
  const [isPeeking, setIsPeeking] = useState(false);

  // Total pages = 2 (opening dohas) + 40 (chaupais) + 1 (closing doha) = 43 total entries
  // To match the reveal ratio, we map:
  // - index 0: Opening doha 1 & 2 (Progress 0/40)
  // - index 1 to 40: Chaupai 1 to 40 (Progress 1 to 40 / 40)
  // - index 41: Closing doha (Progress 40/40)
  const TOTAL_PAGES = 42; // index 0 to 41

  const handleNext = () => {
    if (currentChaupai < TOTAL_PAGES - 1) {
      setDirection(1);
      playPageTurnSound();
      onPageChange(currentChaupai + 1);
    } else if (currentChaupai === TOTAL_PAGES - 1) {
      // Completed last Doha, trigger bell sound and complete
      playBellSound();
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentChaupai > 0) {
      setDirection(-1);
      playPageTurnSound();
      onPageChange(currentChaupai - 1);
    }
  };

  // Get active verse data based on page index
  const getActiveVerse = (): { verse: Verse; type: 'doha-start' | 'chaupai' | 'doha-end' } => {
    if (currentChaupai === 0) {
      // Opening Dohas are rendered together on page index 0
      return {
        verse: {
          id: 0,
          hindi: `${openingDohas[0].hindi}\n\n${openingDohas[1].hindi}`,
          telugu: `${openingDohas[0].telugu}\n\n${openingDohas[1].telugu}`,
          transliteration: `${openingDohas[0].transliteration}\n\n${openingDohas[1].transliteration}`,
          meaning: `1. ${openingDohas[0].meaning}\n\n2. ${openingDohas[1].meaning}`
        },
        type: 'doha-start'
      };
    }
    if (currentChaupai === TOTAL_PAGES - 1) {
      return { verse: closingDoha, type: 'doha-end' };
    }
    // Chaupais index 1 to 40 map directly to array elements 0 to 39
    return { verse: chaupais[currentChaupai - 1], type: 'chaupai' };
  };

  const { verse, type } = getActiveVerse();
  const progressRatio = currentChaupai === 0 ? 0 : currentChaupai > 40 ? 40 : currentChaupai;

  return (
    <div className="relative flex flex-col justify-between w-full min-h-dvh overflow-hidden select-none bg-[#050302]">
      
      {/* Hanuman Reveal Canvas positioned in the background */}
      <HanumanReveal 
        currentChaupai={progressRatio} 
        totalChaupais={40} 
        imageUrl={bgImage} 
      />

      {/* Header bar */}
      <div className="relative z-10 w-full px-5 py-4 glass-panel flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-ornament text-base font-bold tracking-widest text-[#f9d976]">
              श्री हनुमान चालीसा
            </h2>
            <p className="text-[9px] tracking-widest text-[#bda697] uppercase">
              Shree Hanuman Chalisa Daily
            </p>
          </div>
          
          {/* Peeking toggle button to temporarily fade the book and see the canvas */}
          <button
            onClick={() => setIsPeeking(!isPeeking)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d4af37]/20 bg-[#d4af37]/5 text-[#f9d976] text-[10px] tracking-wider uppercase transition-all active:scale-95 cursor-pointer"
          >
            {isPeeking ? <EyeOff size={12} /> : <Eye size={12} />}
            <span>{isPeeking ? "Read" : "Peek"}</span>
          </button>
        </div>

        {/* Golden Progress Indicator */}
        <ProgressBar current={progressRatio} total={40} />
      </div>

      {/* Main Book Body Area */}
      <div 
        className="relative z-10 flex-1 w-full max-w-md mx-auto flex items-center justify-center p-5 transition-opacity duration-500"
        style={{ opacity: isPeeking ? 0.04 : 1, pointerEvents: isPeeking ? 'none' : 'auto' }}
      >
        
        {/* Sacred Parchment Card Frame */}
        <div className="w-full parchment sacred-border rounded-xl p-6 md:p-8 flex flex-col justify-between min-h-[440px] shadow-2xl">
          
          {/* Gold Decorative Corner Highlights */}
          <div className="gold-corner corner-tl" />
          <div className="gold-corner corner-tr" />
          <div className="gold-corner corner-bl" />
          <div className="gold-corner corner-br" />

          {/* Animating page-turn wrapper */}
          <PageTurn 
            pageKey={currentChaupai} 
            direction={direction} 
            animationIntensity={animationIntensity}
          >
            <ChaupaiPage 
              verse={verse} 
              type={type} 
              defaultView={defaultLanguage} 
            />
          </PageTurn>

        </div>
      </div>

      {/* Footer Navigation Bar */}
      <div 
        className="relative z-10 w-full px-6 py-5 glass-panel flex justify-between items-center gap-4 "
        //transition-opacity duration-300"
        //style={{ opacity: isPeeking ? 0.1 : 1, pointerEvents: isPeeking ? 'none' : 'auto' }}
      >
        {/* Back Button */}
        <button
          onClick={handlePrev}
          disabled={currentChaupai === 0}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-[#f4eae1] border border-white/10 text-xs font-semibold uppercase tracking-wider transition-all active:scale-95 cursor-pointer bg-white/5 ${
            currentChaupai === 0 ? 'opacity-30 cursor-not-allowed border-none' : 'hover:bg-white/10'
          }`}
        >
          <ArrowLeft size={14} />
          <span>Prev</span>
        </button>

        {/* Page counter display */}
        <div className="flex flex-col items-center">
          <span className="font-serif text-sm font-bold text-[#f9d976]">
            {progressRatio} / 40
          </span>
          <span className="text-[9px] tracking-widest text-[#bda697] uppercase">
            Chaupais
          </span>
        </div>

        {/* Next Button */}
        <button
          onClick={handleNext}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#d4af37] text-[#0a0705] text-xs font-bold uppercase tracking-wider transition-all active:scale-95 hover:bg-[#f9d976] cursor-pointer shadow-lg"
        >
          <span>{currentChaupai === TOTAL_PAGES - 1 ? 'Reveal' : 'Next'}</span>
          <ArrowRight size={14} />
        </button>
      </div>

    </div>
  );
};

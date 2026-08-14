import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import confetti from 'canvas-confetti';


interface CompletionScreenProps {
  streak: number;
  totalDays: number;
  onReturn: () => void;
  onReadAgain: () => void;
  bgImage: string;
}


export const CompletionScreen: React.FC<CompletionScreenProps> = ({
  streak,
  totalDays,
  onReturn,
  onReadAgain,
  bgImage
}) => {
  const [imageError, setImageError] = useState(false);
  const [fadedIn, setFadedIn] = useState(false);
  // const [viewingChalisaAgain, setViewingChalisaAgain] = useState(false);
  // Trigger screen fade-in sequence and celebration fireworks
  useEffect(() => {
    setFadedIn(true);

    // Fire fireworks celebration confetti
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors: ['#d4af37', '#f9d976', '#58181a']
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors: ['#d4af37', '#f9d976', '#58181a']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    
    // Tiny delay to allow components to mount
    const timer = setTimeout(frame, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`relative flex flex-col justify-between w-full min-h-dvh overflow-hidden px-6 py-10 transition-opacity duration-1500 select-none ${
      fadedIn ? 'opacity-100' : 'opacity-0'
    }`}>
      
      {/* Background Revealed Hanuman Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-no-repeat transition-all duration-1000"
        style={{
          backgroundImage: imageError ? 'none' : `url(${bgImage})`,
          backgroundColor: '#050302',
          backgroundPosition: 'center 12%',
        }}
      >
        {imageError && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#1a0f0a] via-[#050302] to-black" />
        )}
        
        {/* Completion overlay — lighter so full Hanuman image shines through */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0705] via-[#0a0705]/60 to-[#0a0705]/30" />
      </div>

      {/* Sparks floating upwards */}
      <div className="sparkle-particles opacity-40">
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-[#f9d976] animate-pulse"
            style={{
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              left: `${Math.random() * 100}%`,
              bottom: `${Math.random() * 50}%`,
              animationDuration: `${Math.random() * 3 + 2}s`
            }}
          />
        ))}
      </div>
       {/* <div>
        <button onClick={()=>setViewingChalisaAgain(true)}>ReadAgain</button>
      </div>  */}
      
      {/* Hidden preloader */}
      {!imageError && bgImage && (
        <img 
          src={bgImage} 
          alt="Preload" 
          className="hidden" 
          onError={() => setImageError(true)} 
        />
      )}

      {/* Top Completion Header */}
      <div className="relative z-10 text-center mt-6 flex flex-col items-center">
        {/* Glowing Diya icon */}
        <div className="text-4xl diya-glow mb-4">🪔</div>

        <h1 className="font-serif text-xl md:text-2xl text-[#f4eae1] tracking-wide mt-2 leading-relaxed px-4">
          You completed today's Hanuman Chalisa.
        </h1>
      </div>
      
      {/* <div>
        <button onClick={()=>setViewingChalisaAgain(true)}>ReadAgain</button>
      </div> */}

      {/* Mid Achievements Panel */}
      <div className="relative z-10 my-auto flex flex-col items-center max-w-sm mx-auto w-full gap-5">
        
        {/* Core Devotional Message Card */}
        <div className="w-full text-center p-6 border border-[#d4af37]/15 rounded-2xl bg-black/60 backdrop-blur-md shadow-2xl relative">
          
          {/* Decorative side brackets */}
          <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-[#d4af37]/30" />
          <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-[#d4af37]/30" />
          <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-[#d4af37]/30" />
          <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-[#d4af37]/30" />

          <p className="font-serif text-sm text-[#f4eae1] leading-relaxed mb-4">
            Remember Hanuman's strength.<br />
            Carry it into your day.
          </p>

          <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent mx-auto my-4" />

          <div className="flex flex-col gap-2 font-serif text-[#f9d976] text-sm tracking-wider">
            <div>Be courageous.</div>
            <div>Be disciplined.</div>
            <div>Keep moving.</div>
          </div>

          <div className="mt-6 text-lg tracking-widest text-[#f9d976] font-ornament">
            🙏 JAI HANUMAN 🙏
          </div>
        </div>

        {/* Streak & Cumulative stats widgets */}
        <div className="w-full grid grid-cols-2 gap-3.5">
          {/* Streak widget */}
          <div className="p-4 rounded-xl border border-white/5 bg-white/5 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-orange-500 flex items-center gap-1 font-serif">
              🔥 {streak}
            </span>
            <span className="text-[10px] tracking-widest uppercase text-[#bda697] mt-1 text-center">
              Day Streak
            </span>
          </div>

          {/* Total completions widget */}
          <div className="p-4 rounded-xl border border-white/5 bg-white/5 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-[#f9d976] flex items-center gap-1 font-serif">
              🙏 {totalDays}
            </span>
            <span className="text-[10px] tracking-widest uppercase text-[#bda697] mt-1 text-center">
              Total Sessions
            </span>
          </div>
        </div>

      </div>

      {/* Bottom Action Footer */}
      <div className="relative z-10 flex flex-col items-center gap-4 mt-auto mb-2 w-full">
        <button
          onClick={onReturn}
          className="btn-gold w-full max-w-xs py-4 text-base font-bold shadow-lg"
        >
          RETURN TOMORROW
        </button>
        <button
          onClick={onReadAgain}
          className="btn-gold w-full max-w-xs py-4 text-base font-bold shadow-lg"
        >
            Read Again
        </button>
        <div className="flex items-center gap-1 text-[9px] tracking-wider text-[#bda697] uppercase">
          <Heart size={9} className="text-[#58181a] fill-[#58181a]" />
          <span>Keep your practice active tomorrow</span>
        </div>
      </div>

      {/* Bottom sunrise aura */}
      <div className="sunrise-glow" />

    </div>
  );
};

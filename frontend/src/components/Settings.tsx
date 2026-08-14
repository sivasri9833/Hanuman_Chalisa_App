import React, { useState } from 'react';
import { Settings as SettingsIcon, Volume2, VolumeX, ShieldAlert, Sparkles, Languages } from 'lucide-react';

interface SettingsProps {
  language: 'hindi' | 'telugu'|'transliteration' | 'meaning';
  onLanguageChange: (lang: 'hindi' | 'transliteration' | 'meaning') => void;
  soundEnabled: boolean;
  onSoundToggle: (val: boolean) => void;
  bgVolume: number;
  onBgVolumeChange: (vol: number) => void;
  fxVolume: number;
  onFxVolumeChange: (vol: number) => void;
  animationIntensity: 'none' | 'subtle' | 'full';
  onAnimationChange: (val: 'none' | 'subtle' | 'full') => void;
  onResetAll: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  language,
  onLanguageChange,
  soundEnabled,
  onSoundToggle,
  bgVolume,
  onBgVolumeChange,
  fxVolume,
  onFxVolumeChange,
  animationIntensity,
  onAnimationChange,
  onResetAll
}) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleResetClick = () => {
    if (showResetConfirm) {
      onResetAll();
      setShowResetConfirm(false);
      alert("All history has been reset.");
    } else {
      setShowResetConfirm(true);
    }
  };

  return (
    <div className="relative w-full min-h-dvh flex flex-col justify-start px-6 py-8 bg-gradient-to-b from-[#0a0705] to-[#140d0a] select-none text-[#f4eae1]">
      
      {/* Background radial highlight */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-[#58181a] opacity-[0.05] blur-[90px] pointer-events-none" />

      {/* Header section */}
      <div className="relative z-10 text-center mt-6 mb-8 flex flex-col items-center">
        <div className="w-10 h-10 rounded-full border border-[#d4af37]/20 flex items-center justify-center bg-[#d4af37]/5 text-[#f9d976] mb-3 animate-pulse">
          <SettingsIcon size={18} />
        </div>
        <h1 className="font-serif text-xl tracking-wider text-[#f4eae1]">
          Sadhana Settings
        </h1>
        <p className="text-[10px] tracking-widest text-[#bda697] uppercase mt-1">
          Customize Your Daily Practice
        </p>
      </div>

      {/* Settings Container Panel */}
      <div className="relative z-10 w-full max-w-sm mx-auto flex flex-col gap-5">
        
        {/* Language setting */}
        <div className="p-5 border border-white/5 bg-white/5 rounded-2xl flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#f9d976] tracking-wider uppercase mb-1">
            <Languages size={15} />
            <span>Default Scripture View</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['hindi', 'transliteration', 'meaning'] as const).map(lang => (
              <button
                key={lang}
                onClick={() => onLanguageChange(lang)}
                className={`py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer ${
                  language === lang
                    ? 'bg-[#d4af37] text-[#0a0705] shadow-lg'
                    : 'text-[#bda697] border border-white/5 bg-white/5 hover:bg-white/10'
                }`}
              >
                {lang === 'transliteration' ? 'English Script' : lang}
              </button>
            ))}
          </div>
        </div>

        {/* Audio settings */}
        <div className="p-5 border border-white/5 bg-white/5 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#f9d976] tracking-wider uppercase">
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>Devotional Sounds</span>
            </div>
            
            <button
              onClick={() => onSoundToggle(!soundEnabled)}
              className={`w-10 h-5.5 rounded-full p-0.5 transition-all duration-300 cursor-pointer ${
                soundEnabled ? 'bg-[#d4af37]' : 'bg-stone-800'
              }`}
            >
              <div 
                className={`w-4.5 h-4.5 rounded-full bg-white transition-all transform ${
                  soundEnabled ? 'translate-x-4.5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {soundEnabled && (
            <div className="flex flex-col gap-3.5 mt-1">
              {/* Background Volume slider */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[10px] text-[#bda697] tracking-wider">
                  <span>Chant Volume</span>
                  <span>{Math.round(bgVolume * 100)}%</span>
                </div>
                <input 
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={bgVolume}
                  onChange={(e) => onBgVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-[#d4af37] h-1 bg-stone-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* FX Volume slider */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[10px] text-[#bda697] tracking-wider">
                  <span>Bells & Ambient Volume</span>
                  <span>{Math.round(fxVolume * 100)}%</span>
                </div>
                <input 
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={fxVolume}
                  onChange={(e) => onFxVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-[#d4af37] h-1 bg-stone-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {/* Animations setting */}
        <div className="p-5 border border-white/5 bg-white/5 rounded-2xl flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#f9d976] tracking-wider uppercase mb-1">
            <Sparkles size={15} />
            <span>Page transitions</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['none', 'subtle', 'full'] as const).map(intensity => (
              <button
                key={intensity}
                onClick={() => onAnimationChange(intensity)}
                className={`py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer ${
                  animationIntensity === intensity
                    ? 'bg-[#d4af37] text-[#0a0705] shadow-lg'
                    : 'text-[#bda697] border border-white/5 bg-white/5 hover:bg-white/10'
                }`}
              >
                {intensity === 'none' ? 'Disable' : intensity}
              </button>
            ))}
          </div>
        </div>

        {/* Danger zone / Reset */}
        <div className="p-5 border border-red-500/10 bg-red-950/5 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-red-400 tracking-wider uppercase">
            <ShieldAlert size={15} />
            <span>Danger Zone</span>
          </div>

          <p className="text-[10px] text-stone-400 leading-relaxed">
            Resetting clears your streak counters, completed dates history, answers to challenges, and resets today's progress. This cannot be undone.
          </p>

          <button
            onClick={handleResetClick}
            className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
              showResetConfirm 
                ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse'
                : 'text-red-400 border border-red-500/25 bg-transparent hover:bg-red-950/20'
            }`}
          >
            {showResetConfirm ? "Confirm Clear Data" : "Reset All Progress"}
          </button>
          
          {showResetConfirm && (
            <button 
              onClick={() => setShowResetConfirm(false)}
              className="text-center text-[10px] text-[#bda697] uppercase tracking-wider hover:underline"
            >
              Cancel
            </button>
          )}
        </div>

      </div>

      {/* Sunrise bottom glow */}
      <div className="sunrise-glow" />

    </div>
  );
};

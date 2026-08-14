import React, { useState } from 'react';
import { ShieldAlert, BookOpen } from 'lucide-react';

interface DailyChallengeProps {
  challengeText: string;
  savedAnswer: string;
  isSaved: boolean;
  onSave: (answer: string) => void;
  onProceed: () => void;
}

export const DailyChallenge: React.FC<DailyChallengeProps> = ({
  challengeText,
  savedAnswer,
  isSaved,
  onSave,
  onProceed
}) => {
  const [answer, setAnswer] = useState(savedAnswer || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim()) {
      onSave(answer);
    }
  };

  return (
    <div className="relative flex flex-col justify-center items-center w-full min-h-dvh px-6 py-12 select-none bg-gradient-to-b from-[#0a0705] to-[#140d0a]">
      
      {/* Background Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(88,24,26,0.15)_0%,transparent_70%)]" />
      <div className="sunrise-glow opacity-30" />

      {/* Main card */}
      <div className="relative z-10 w-full max-w-md p-8 parchment border border-[#d4af37]/30 rounded-2xl shadow-2xl flex flex-col items-center">
        
        {/* Sacred Framing corners */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#d4af37]/60" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#d4af37]/60" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#d4af37]/60" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#d4af37]/60" />

        <div className="w-12 h-12 rounded-full border border-[#58181a]/20 flex items-center justify-center bg-[#58181a]/5 text-[#58181a] mb-5">
          <ShieldAlert size={24} className="animate-pulse" />
        </div>

        <h2 className="font-serif text-2xl text-[#300a0b] tracking-wider mb-2 text-center">
          Today's Challenge
        </h2>
        
        <p className="font-sans text-sm font-semibold text-[#58181a] uppercase tracking-widest mb-6">
          Mental Fortitude
        </p>

        <p className="font-serif text-base text-[#4a3325] text-center mb-6 leading-relaxed italic">
          "{challengeText}"
        </p>

        <form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-5">
          {isSaved ? (
            <div className="w-full p-4 rounded-xl border border-[#d4af37]/40 bg-[#fbf5e6] text-[#300a0b] text-center font-serif italic leading-relaxed shadow-inner">
              "{savedAnswer}"
            </div>
          ) : (
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="I will face today's challenges with calm strength..."
              maxLength={200}
              className="w-full h-28 p-4 rounded-xl border border-stone-300 bg-stone-50/50 text-stone-800 placeholder-stone-400 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-[#d4af37] focus:border-[#d4af37] resize-none shadow-inner"
              style={{ userSelect: 'text' }}
            />
          )}

          {!isSaved ? (
            <button
              type="submit"
              disabled={!answer.trim()}
              className={`btn-gold w-full py-3.5 text-sm font-semibold ${!answer.trim() ? 'opacity-50 cursor-not-allowed shadow-none' : ''}`}
            >
              Commit Answer
            </button>
          ) : (
            <button
              type="button"
              onClick={onProceed}
              className="btn-gold w-full py-3.5 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <BookOpen size={16} />
              Begin Chalisa
            </button>
          )}
        </form>

        {isSaved && (
          <p className="text-[10px] text-[#8c6239] mt-3 tracking-widest uppercase">
            Answer saved to local journal
          </p>
        )}
      </div>

    </div>
  );
};

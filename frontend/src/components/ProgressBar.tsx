import React from 'react';

interface ProgressBarProps {
  current: number;
  total: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
  // Cap reading current chaupai index at total for rendering math
  const progressCount = Math.max(0, Math.min(current, total));
  const percentage = total > 0 ? Math.round((progressCount / total) * 100) : 0;

  return (
    <div className="w-full flex flex-col gap-1.5 select-none">
      <div className="flex justify-between items-center text-[10px] tracking-[0.2em] font-medium text-[#bda697]">
        <span>READING PROGRESS</span>
        <span className="font-semibold text-[#f9d976]">{percentage}%</span>
      </div>
      
      {/* Outer track */}
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
        
        {/* Inner Gold Progress fill */}
        <div 
          className="h-full bg-gradient-to-r from-[#aa7c11] via-[#d4af37] to-[#aa7c11] rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(212,175,55,0.4)]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

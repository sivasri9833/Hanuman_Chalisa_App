import React from 'react';
import { Calendar as CalendarIcon, Award } from 'lucide-react';

interface CalendarProps {
  completionHistory: string[]; // List of YYYY-MM-DD
  streak: number;
  totalCompletedDays: number;
}

export const Calendar: React.FC<CalendarProps> = ({
  completionHistory,
  streak,
  totalCompletedDays
}) => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const monthNames = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
  ];

  // Generate calendar days for the current month
  const getDaysInMonth = (month: number, year: number) => {
    const date = new Date(year, month, 1);
    const days = [];
    
    // Day of the week of first day (0 is Sunday, convert to Monday-start: Monday is 0)
    let startDayOfWeek = date.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6; // Sunday becomes index 6

    // Add empty placeholder cells for days of previous month
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    // Add actual days of current month
    const totalDays = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(year, month, d));
    }

    return days;
  };

  const calendarDays = getDaysInMonth(currentMonth, currentYear);
  const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

  // Helper to format Date as YYYY-MM-DD key for history lookup
  const formatDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  return (
    <div className="relative w-full min-h-dvh flex flex-col justify-start px-6 py-8 bg-gradient-to-b from-[#0a0705] to-[#140d0a] select-none text-[#f4eae1]">
      
      {/* Sun glow flare backlighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-[#aa7c11] opacity-[0.05] blur-[80px] pointer-events-none" />

      {/* Header section */}
      <div className="relative z-10 text-center mt-6 mb-8 flex flex-col items-center">
        <div className="w-10 h-10 rounded-full border border-[#d4af37]/20 flex items-center justify-center bg-[#d4af37]/5 text-[#f9d976] mb-3">
          <CalendarIcon size={18} />
        </div>
        <h1 className="font-serif text-xl tracking-wider text-[#f4eae1]">
          Sadhana Calendar
        </h1>
        <p className="text-[10px] tracking-widest text-[#bda697] uppercase mt-1">
          Your Devotional Consistency
        </p>
      </div>

      {/* Main Calendar Card */}
      <div className="relative z-10 w-full max-w-sm mx-auto parchment sacred-border rounded-xl p-5 shadow-2xl text-[#2b1f15] mb-6">
        
        {/* Decorative corner scrolls */}
        <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-[#d4af37]" />
        <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-[#d4af37]" />
        <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-[#d4af37]" />
        <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-[#d4af37]" />

        {/* Month Header Banner */}
        <div className="text-center w-full pb-3 border-b border-[#8c6239]/20 mb-4 flex flex-col items-center">
          <span className="font-ornament text-sm font-bold tracking-[0.15em] text-[#58181a]">
            {monthNames[currentMonth]} {currentYear}
          </span>
        </div>

        {/* Weekdays indicator */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-[#8c6239] mb-2 uppercase">
          {weekDays.map((day, idx) => (
            <div key={idx} className="w-8 py-1">{day}</div>
          ))}
        </div>

        {/* Calendar days grid */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className="w-8 h-8" />;
            }

            const dayVal = day.getDate();
            const dateStr = formatDateKey(day);
            const isCompleted = completionHistory.includes(dateStr);
            const isTodayDate = formatDateKey(today) === dateStr;

            return (
              <div 
                key={dateStr}
                className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-semibold relative transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-[#58181a]/10 text-[#58181a] border border-[#d4af37]/45' 
                    : isTodayDate
                      ? 'border border-[#58181a] text-[#58181a]'
                      : 'text-stone-700'
                }`}
              >
                {isCompleted ? (
                  <span className="text-[15px] diya-glow filter drop-shadow-[0_1px_3px_rgba(212,175,55,0.4)]" title="Recited">🪔</span>
                ) : (
                  dayVal
                )}

                {/* Tiny marker if today is not completed */}
                {isTodayDate && !isCompleted && (
                  <div className="absolute bottom-1 w-1 h-1 rounded-full bg-[#58181a]" />
                )}
              </div>
            );
          })}
        </div>

      </div>

      {/* Stats summaries widget */}
      <div className="relative z-10 w-full max-w-sm mx-auto grid grid-cols-2 gap-4">
        
        {/* Practice streak widget */}
        <div className="p-4 border border-[#d4af37]/10 bg-black/40 backdrop-blur-md rounded-xl flex items-center gap-3">
          <span className="text-xl">🔥</span>
          <div>
            <div className="text-[9px] tracking-widest text-[#bda697] uppercase">Streak</div>
            <div className="text-sm font-bold text-[#f9d976]">{streak} Days</div>
          </div>
        </div>

        {/* Total days widget */}
        <div className="p-4 border border-[#d4af37]/10 bg-black/40 backdrop-blur-md rounded-xl flex items-center gap-3">
          <Award size={18} className="text-[#f9d976]" />
          <div>
            <div className="text-[9px] tracking-widest text-[#bda697] uppercase">Total Recited</div>
            <div className="text-sm font-bold text-[#f4eae1]">{totalCompletedDays} Sessions</div>
          </div>
        </div>

      </div>

      {/* Sunrise bottom glow */}
      <div className="sunrise-glow" />

    </div>
  );
};

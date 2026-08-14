import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Disc } from 'lucide-react';

interface AudioPlayerProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  audioError: boolean;
  isLoading: boolean;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  isPlaying,
  currentTime,
  duration,
  audioError,
  isLoading,
  onTogglePlay,
  onSeek,
}) => {
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSeek(parseFloat(e.target.value));
  };

  if (audioError) {
    return (
      <div className="w-full py-3 px-4 rounded-xl border border-red-500/20 bg-red-950/20 backdrop-blur-md flex items-center justify-center gap-2 select-none">
        <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-red-400">
          Audio Chant Unavailable
        </span>
      </div>
    );
  }

  return (
    <div className="w-full py-4 px-5 rounded-2xl border border-[#d4af37]/15 bg-black/60 backdrop-blur-md flex flex-col gap-3 select-none">
      
      {/* Upper info panel */}
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <Disc 
            size={14} 
            className={`text-[#d4af37] ${isPlaying ? 'animate-spin' : ''}`} 
            style={{ animationDuration: '6s' }}
          />
          <span className="text-xs font-semibold tracking-wider text-[#f4eae1]">
            Shree Hanuman Chalisa
          </span>
          <span className="text-[9px] text-[#bda697] tracking-[0.1em] border border-white/10 rounded px-1.5 py-0.5 uppercase bg-white/5">
            Chant
          </span>
        </div>
        
        <span className="text-[10px] font-mono text-[#bda697]">
          {formatTime(currentTime)} / {formatTime(duration || 447)}
        </span>
      </div>

      {/* Progress track slider */}
      <input 
        type="range"
        min={0}
        max={duration || 100}
        value={currentTime}
        onChange={handleSliderChange}
        className="gold-slider"
      />

      {/* Control panel buttons */}
      <div className="flex items-center justify-between w-full mt-0.5">
        
        {/* Replay */}
        <button 
          onClick={() => onSeek(0)}
          className="text-[#bda697] hover:text-[#f4eae1] transition-colors p-1"
          title="Restart Chant"
        >
          <RotateCcw size={15} />
        </button>

        {/* Play/Pause Button */}
        <button 
          onClick={onTogglePlay}
          disabled={isLoading}
          className="w-10 h-10 rounded-full bg-[#d4af37] flex items-center justify-center text-[#0a0705] hover:scale-105 active:scale-95 transition-transform shadow-lg cursor-pointer"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-[#0a0705] border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={18} fill="#0a0705" />
          ) : (
            <Play size={18} fill="#0a0705" className="ml-0.5" />
          )}
        </button>

        {/* Volume controls */}
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="text-[#bda697] hover:text-[#f4eae1] transition-colors p-1"
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          
          <input 
            type="range" 
            min={0} 
            max={1} 
            step={0.05} 
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              setVolume(v);
              setIsMuted(false);
              // Audio context volume is managed in parent hook, this feeds back if needed
            }}
            className="w-12 h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#d4af37]"
          />
        </div>

      </div>

    </div>
  );
};

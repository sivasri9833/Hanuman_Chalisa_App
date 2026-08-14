import { useState, useEffect, useRef } from 'react';
import Hanuman_Chalisa from "./Hanuman_Chalisa.mp3";
// Web Audio API Synthesis Helpers
class AudioSynth {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a metallic, rich, resonant temple bell sound
  playTempleBell(volume: number = 0.5) {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Master gain node
      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(volume * 0.4, now + 0.01);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.0); // long ringing decay
      masterGain.connect(this.ctx.destination);

      // Bell frequencies (fundamental and partials to create metallic/inharmonic sound)
      const frequencies = [440, 554, 659, 880, 1200, 1600];
      const gains = [1.0, 0.6, 0.4, 0.3, 0.15, 0.1];

      frequencies.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        // Use sine for primary resonance and triangle/sine mix
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;

        // Apply slight detuning for natural warmth
        osc.detune.value = (Math.random() - 0.5) * 8;

        oscGain.gain.setValueAtTime(gains[idx], now);
        // High frequency partials decay faster
        const decayConstant = 3.5 / (idx * 0.5 + 1);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, now + decayConstant);

        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 4.5);
      });
    } catch (error) {
      console.warn("Web Audio Bell synth failed", error);
    }
  }

  // Play a quick, dry paper page-rustle sound
  playPageFlip(volume: number = 0.3) {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const duration = 0.25;

      // 1. Create a buffer of white noise
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // 2. Play the noise buffer
      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // 3. Filter noise to sound like paper (bandpass filter)
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, now);
      // Sweep the filter frequency down to simulate the sliding movement
      filter.frequency.exponentialRampToValueAtTime(300, now + duration);
      filter.Q.setValueAtTime(3.0, now);

      // 4. Envelope gain
      const gainNode = this.ctx.createGain();
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(volume * 0.5, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noiseNode.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      noiseNode.start(now);
      noiseNode.stop(now + duration + 0.1);
    } catch (e) {
      console.warn("Web Audio PageFlip synth failed", e);
    }
  }

  // Set up a low-volume ambient diya flame hum/crackling loop
  createDiyaAmbience(volume: number = 0.1) {
    try {
      this.initCtx();
      if (!this.ctx) return null;
      const now = this.ctx.currentTime;

      // Low frequency hum
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(60, now); // low fire/earth hum

      // Lowpass filter to make it soft
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(120, now);

      // Soft crackle LFO
      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(4, now); // 4Hz flicker

      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(15, now); // amplitude flicker

      // Master Gain for Diya
      const gainNode = this.ctx.createGain();
      gainNode.gain.setValueAtTime(volume * 0.15, now);

      // Connect LFO to filter frequency to create flickering warmth
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(now);
      lfo.start(now);

      return {
        stop: () => {
          try {
            osc.stop();
            lfo.stop();
          } catch {}
        },
        setVolume: (v: number) => {
          gainNode.gain.setValueAtTime(v * 0.15, this.ctx?.currentTime || 0);
        }
      };
    } catch (e) {
      console.warn("Web Audio Diya Ambience synth failed", e);
      return null;
    }
  }
}

export const synth = new AudioSynth();


const DEFAULT_AUDIO_URL = Hanuman_Chalisa;
//const DEFAULT_AUDIO_URL ="https://www.jiosaavn.com/song/hanuman-chalisa-fast-by-shankar-mahadevan/Fl8-AEcJTmM"
//const DEFAULT_AUDIO_URL ="https://cs9-21v4.vkuseraudio.net/s/v1/acmp/fw6Jb_PN0hfDsA6-BUwqOY_4jZjJh7ikKo366rASvhgHe_cZ9aindVA7W--4aTnvnezk_XdDaZ2LWgGJCDcX7BrNu_8YX43x6RGiElcFjRUu2yePb3dYe2r_-QSHdGqV4YbRIK12UyMDdAWgTP3hHUt9XHWGkT4gtIjaJDWvnMVnftBKYg.mp3?siren=1";
export const useAudio = (soundSettings: { enableSound: boolean; bgVolume: number; fxVolume: number }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const diyaAmbienceRef = useRef<{ stop: () => void; setVolume: (v: number) => void } | null>(null);

  // Initialize main audio element
  useEffect(() => {
    const audio = new Audio(DEFAULT_AUDIO_URL);
    audio.preload = "none"; // load on demand
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoading(false);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      console.warn("Chant audio stream loading failed.");
      setAudioError(true);
      setIsLoading(false);
      setIsPlaying(false);
    };
    const onEnded = () => setIsPlaying(false);
    const onWaiting = () => setIsLoading(true);
    const onPlaying = () => setIsLoading(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      if (diyaAmbienceRef.current) {
        diyaAmbienceRef.current.stop();
      }
    };
  }, []);

  // Update volume when settings change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = soundSettings.bgVolume;
    }
  }, [soundSettings.bgVolume]);

  // Sync Diya Ambience sound
  useEffect(() => {
    if (soundSettings.enableSound) {
      if (!diyaAmbienceRef.current) {
        diyaAmbienceRef.current = synth.createDiyaAmbience(soundSettings.fxVolume);
      } else {
        diyaAmbienceRef.current.setVolume(soundSettings.fxVolume);
      }
    } else {
      if (diyaAmbienceRef.current) {
        diyaAmbienceRef.current.stop();
        diyaAmbienceRef.current = null;
      }
    }
  }, [soundSettings.enableSound, soundSettings.fxVolume]);

  const togglePlay = () => {
    if (audioError || !audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      setIsLoading(true);
      audioRef.current.play().catch(err => {
        console.warn("Chant audio play failed", err);
        setAudioError(true);
        setIsLoading(false);
      });
    }
  };

  const seek = (time: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const playBell = () => {
    if (soundSettings.enableSound) {
      synth.playTempleBell(soundSettings.fxVolume);
    }
  };

  const playPageTurn = () => {
    if (soundSettings.enableSound) {
      synth.playPageFlip(soundSettings.fxVolume);
    }
  };

  return {
    isPlaying,
    currentTime,
    duration,
    audioError,
    isLoading,
    togglePlay,
    seek,
    playBell,
    playPageTurn
  };
};

//const DEFAULT_AUDIO_URL = "https://archive.org/download/hanuman-chalisa-i-gulshan-kumar-i-hariharan-full-hd-video-i-shree-hanuman-chalisa/SHREE%20HANUMAN%20CHALISA%20%28%20HARIHARAN%20%29%20Full%20Lyrical%20Video%20%E0%A5%A5%20Lyrical%20Devotional%20Chant.mp3";

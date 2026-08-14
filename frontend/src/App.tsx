import { useState, useEffect } from 'react';
import { useDailyProgress } from './hooks/useDailyProgress';
import { useStreak } from './hooks/useStreak';
import { useAudio } from './hooks/useAudio';
import { strengthMessages } from './data/strengthMessages';
import { hanumanImages } from './data/hanumanImages';
import { getDayOfYear } from './utils/dateUtils';
import { storage } from './utils/storage';

// Component Imports
import { HomeScreen } from './components/HomeScreen';
import { Notebook } from './components/Notebook';
import { CompletionScreen } from './components/CompletionScreen';
import { Calendar } from './components/Calendar';
import { Settings } from './components/Settings';
import { Navigation } from './components/Navigation';
import type { TabType } from './components/Navigation';
import { AudioPlayer } from './components/AudioPlayer';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [isReadingAgain, setIsReadingAgain] = useState(false);
  
  // Custom Settings States
  const [language, setLanguage] = useState<'hindi' |'telugu'| 'transliteration' | 'meaning'>(() => 
    storage.get<'hindi' | 'telugu'| 'transliteration' | 'meaning'>('settings_language', 'telugu')
  );
  
  const [animationIntensity, setAnimationIntensity] = useState<'none' | 'subtle' | 'full'>(() => 
    storage.get<'none' | 'subtle' | 'full'>('settings_animations', 'none')
  );

  const [soundSettings, setSoundSettings] = useState(() => 
    storage.get('settings_sound', {
      enableSound: true,
      bgVolume: 0.5,
      fxVolume: 0.6
    })
  );

  // Sync settings helper
  const updateSoundSettings = (updater: Partial<typeof soundSettings>) => {
    setSoundSettings((prev: any) => {
      const updated = { ...prev, ...updater };
      storage.set('settings_sound', updated);
      return updated;
    });
  };

  // Retrieve progress and streak state hooks
  const {
    currentChaupai,
    completedToday,
    setCurrentChaupai,
    setCompletedToday,
    resetTodayProgress
  } = useDailyProgress();

  const {
    streak,
    totalCompletedDays,
    completionHistory,
    completeDay,
    resetAllProgress
  } = useStreak();

  // Retrieve devotional audio player / synthesizer hook
  const {
    isPlaying,
    currentTime,
    duration,
    audioError,
    isLoading,
    togglePlay,
    seek,
    playBell,
    playPageTurn
  } = useAudio(soundSettings);

  // Trigger bell ring on first home load to set ambient vibe
  useEffect(() => {
    if (soundSettings.enableSound) {
      // Small timeout to allow user interaction context (browser requirement for audio playing)
      const timer = setTimeout(() => {
        playBell();
      }, 1000);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compute deterministic indices for the daily rotations
  const dayOfYear = getDayOfYear();
  
  const dailyImage = hanumanImages[dayOfYear % hanumanImages.length];
  // const dailyImage = "/images/hanuman-32.jpg";
  const strengthMessage = strengthMessages[dayOfYear % strengthMessages.length];

  // Action: User completes the 40 chaupais and concluding Doha
  // const handleCompleteChalisa = () => {
  //   setCompletedToday(true);
  //   completeDay();
  //   playBell();
  //   setActiveTab('chalisa'); // Shift view to render completion card
  // };
  const handleCompleteChalisa = () => {
  // Only increase the streak on the first completion of the day
  if (!completedToday) {
    setCompletedToday(true);
    completeDay();
  }

  playBell();
  setIsReadingAgain(false);
  setActiveTab('chalisa');
};
//   const handleCompleteChalisa = () => {
//   setCompletedToday(true);

//   if (!completedToday) {
//     completeDay();
//   }

//   playBell();
//   setViewingChalisaAgain(false);
//   setActiveTab('chalisa');
// };
  const handleResetAll = () => {
    resetAllProgress();
    resetTodayProgress();
    setActiveTab('home');
  };

  // Layout Router selector
  const renderTabContent = () => {
    switch (activeTab) {
      case 'chalisa':
        // If they already completed the Sadhana for the day, directly show completion banner
        // if (completedToday) {
        //   return (
        //     <CompletionScreen
        //       streak={streak}
        //       totalDays={totalCompletedDays}
        //       onReturn={() => setActiveTab('home')}
        //       bgImage={dailyImage}
        //     />
        //   );
        // }
        if (completedToday && !isReadingAgain) {
  return (
    <CompletionScreen
      streak={streak}
      totalDays={totalCompletedDays}
      onReturn={() => setActiveTab('home')}
      onReadAgain={() => {
        setIsReadingAgain(true);
        setCurrentChaupai(0);
      }}
      bgImage={dailyImage}
    />
  );
}

        // Show reading notebook directly (strength message shown on home screen)
        return (
          <div className="flex-1 flex flex-col justify-between">
            <Notebook
              currentChaupai={currentChaupai}
              completedToday={completedToday}
              onPageChange={setCurrentChaupai}
              onComplete={handleCompleteChalisa}
              bgImage={dailyImage}
              defaultLanguage={language}
              animationIntensity={animationIntensity}
              playPageTurnSound={playPageTurn}
              playBellSound={playBell}
            />
            {/* Audio player rendered embedded below parchment inside margin */}
            <div className="px-5 pb-4 -mt-2 bg-[#050302] z-10">
              <AudioPlayer
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
                audioError={audioError}
                isLoading={isLoading}
                onTogglePlay={togglePlay}
                onSeek={seek}
              />
            </div>
          </div>
        );

      case 'calendar':
        return (
          <Calendar
            completionHistory={completionHistory}
            streak={streak}
            totalCompletedDays={totalCompletedDays}
          />
        );

      case 'settings':
        return (
          <Settings
            language={language}
            onLanguageChange={(l) => {
              setLanguage(l);
              storage.set('settings_language', l);
            }}
            soundEnabled={soundSettings.enableSound}
            onSoundToggle={(val) => updateSoundSettings({ enableSound: val })}
            bgVolume={soundSettings.bgVolume}
            onBgVolumeChange={(v) => updateSoundSettings({ bgVolume: v })}
            fxVolume={soundSettings.fxVolume}
            onFxVolumeChange={(v) => updateSoundSettings({ fxVolume: v })}
            animationIntensity={animationIntensity}
            onAnimationChange={(a) => {
              setAnimationIntensity(a);
              storage.set('settings_animations', a);
            }}
            onResetAll={handleResetAll}
          />
        );

      case 'home':
      default:
        return (
          <HomeScreen
            dayNumber={dayOfYear}
            strengthMessage={strengthMessage}
            streak={streak}
            completedToday={completedToday}
            onStart={() => {
              // Redirect to Chalisa reader tab
              setActiveTab('chalisa');
            }}
            bgImage={dailyImage}
          />
        );
    }
  };

  return (
    <div className="w-full min-h-dvh flex items-center justify-center bg-stone-950 font-sans overflow-x-hidden">
      
      {/* Container constraints: Centered mobile layout for desktop monitors */}
      <div className="w-full max-w-[460px] min-h-dvh bg-black flex flex-col shadow-2xl relative border-x border-[#d4af37]/10 overflow-hidden">
        
        {/* Render active layout block */}
        <main className={`flex-1 flex flex-col ${activeTab === 'calendar' || activeTab === 'settings' ? 'overflow-y-auto' : 'overflow-hidden'}`}>
          {renderTabContent()}
        </main>

        {/* Core navigation bar */}
        <Navigation 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          completedToday={completedToday} 
        />
        
      </div>
    </div>
  );
}

export default App;

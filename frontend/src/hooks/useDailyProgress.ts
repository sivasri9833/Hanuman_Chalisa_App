import { useState, useEffect } from 'react';
import { storage } from '../utils/storage';
import { formatDateKey } from '../utils/dateUtils';

export interface DailyState {
  date: string;
  currentChaupai: number;
  completedToday: boolean;
  challengeAnswer: string;
  challengeSaved: boolean;
}

const DEFAULT_DAILY_STATE = (date: string): DailyState => ({
  date,
  currentChaupai: 0, // 0 = Opening Dohas, 1-40 = Chaupais, 41 = Closing Doha
  completedToday: false,
  challengeAnswer: '',
  challengeSaved: false,
});

export const useDailyProgress = () => {
  const todayStr = formatDateKey();
  const [dailyState, setDailyState] = useState<DailyState>(() => {
    const saved = storage.get<DailyState | null>('hanuman_chalisa_daily_state', null);
    if (saved && saved.date === todayStr) {
      return saved;
    }
    // If it's a new day, return defaults for today
    const newState = DEFAULT_DAILY_STATE(todayStr);
    storage.set('hanuman_chalisa_daily_state', newState);
    return newState;
  });

  useEffect(() => {
    // Monitor if day flips while app is open
    const interval = setInterval(() => {
      const currentToday = formatDateKey();
      if (dailyState.date !== currentToday) {
        const newState = DEFAULT_DAILY_STATE(currentToday);
        setDailyState(newState);
        storage.set('hanuman_chalisa_daily_state', newState);
      }
    }, 10000); // check every 10 seconds

    return () => clearInterval(interval);
  }, [dailyState.date]);

  const updateDailyState = (updater: Partial<DailyState>) => {
    setDailyState(prev => {
      const updated = { ...prev, ...updater };
      storage.set('hanuman_chalisa_daily_state', updated);
      return updated;
    });
  };

  const setCurrentChaupai = (index: number) => {
    updateDailyState({ currentChaupai: index });
  };

  const setCompletedToday = (val: boolean) => {
    updateDailyState({ completedToday: val });
  };

  const saveChallengeAnswer = (answer: string) => {
    updateDailyState({ challengeAnswer: answer, challengeSaved: true });
  };

  const resetTodayProgress = () => {
    const fresh = DEFAULT_DAILY_STATE(todayStr);
    setDailyState(fresh);
    storage.set('hanuman_chalisa_daily_state', fresh);
  };

  return {
    currentChaupai: dailyState.currentChaupai,
    completedToday: dailyState.completedToday,
    challengeAnswer: dailyState.challengeAnswer,
    challengeSaved: dailyState.challengeSaved,
    setCurrentChaupai,
    setCompletedToday,
    saveChallengeAnswer,
    resetTodayProgress,
    todayStr
  };
};

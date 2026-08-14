import { useState } from 'react';
import { storage } from '../utils/storage';
import { formatDateKey, isYesterday, isToday } from '../utils/dateUtils';

export interface UserState {
  streak: number;
  totalCompletedDays: number;
  lastCompletedDate: string | null;
  completionHistory: string[];
}

const DEFAULT_USER_STATE: UserState = {
  streak: 0,
  totalCompletedDays: 0,
  lastCompletedDate: null,
  completionHistory: []
};

export const useStreak = () => {
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = storage.get<UserState>('hanuman_chalisa_user_state', DEFAULT_USER_STATE);
    
    // Check if streak is broken (last completed date is older than yesterday)
    if (saved.lastCompletedDate) {
      const isCon = isToday(saved.lastCompletedDate) || isYesterday(saved.lastCompletedDate);
      if (!isCon) {
        // Streak is broken
        const updated = { ...saved, streak: 0 };
        storage.set('hanuman_chalisa_user_state', updated);
        return updated;
      }
    }
    return saved;
  });

  const completeDay = () => {
    const todayStr = formatDateKey();
    
    // Prevent double completions on the same day raising the streak
    if (userState.lastCompletedDate === todayStr) {
      return;
    }

    setUserState(prev => {
      const wasYesterdayCompleted = prev.lastCompletedDate ? isYesterday(prev.lastCompletedDate) : false;
      const hasPriorCompletion = prev.lastCompletedDate !== null;
      
      let newStreak = prev.streak;
      if (!hasPriorCompletion || wasYesterdayCompleted) {
        newStreak += 1;
      } else if (!isToday(prev.lastCompletedDate || '')) {
        // If streak was broken but not updated before
        newStreak = 1;
      }

      const updatedHistory = prev.completionHistory.includes(todayStr)
        ? prev.completionHistory
        : [...prev.completionHistory, todayStr];

      const updated: UserState = {
        streak: newStreak,
        totalCompletedDays: prev.totalCompletedDays + 1,
        lastCompletedDate: todayStr,
        completionHistory: updatedHistory
      };

      storage.set('hanuman_chalisa_user_state', updated);
      return updated;
    });
  };

  const resetAllProgress = () => {
    storage.remove('hanuman_chalisa_user_state');
    storage.remove('hanuman_chalisa_daily_state');
    setUserState(DEFAULT_USER_STATE);
  };

  return {
    streak: userState.streak,
    totalCompletedDays: userState.totalCompletedDays,
    lastCompletedDate: userState.lastCompletedDate,
    completionHistory: userState.completionHistory,
    completeDay,
    resetAllProgress
  };
};

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  completeLesson, initialProgress, restartCourse, type ThemePref, refillHearts, sanitizeProgress, setHearts, type Progress,
} from '../engine/progress';

type Actions = {
  setNickname: (name: string, dailyGoal: number) => void;
  finishLesson: (o: { lessonId: string; perfect: boolean; practice: boolean; heartsLeft: number }) => {
    xpGained: number;
    streakIncreased: boolean;
  };
  saveHearts: (hearts: number) => void;
  refill: () => void;
  setSetting: (key: 'haptics' | 'sfx' | 'music', value: boolean) => void;
  reset: () => void;
  restart: () => void;
  setTheme: (theme: ThemePref) => void;
};

export const useProgress = create<Progress & Actions>()(
  persist(
    (set, get) => ({
      ...initialProgress,
      setNickname: (nickname, dailyGoal) => set({ nickname: nickname.trim().slice(0, 24), dailyGoal }),
      finishLesson: (o) => {
        const r = completeLesson(pick(get()), { ...o, now: new Date() });
        set(r.progress);
        return { xpGained: r.xpGained, streakIncreased: r.streakIncreased };
      },
      saveHearts: (hearts) => set(setHearts(pick(get()), hearts, Date.now())),
      refill: () => {
        const cur = pick(get());
        const next = refillHearts(cur, Date.now());
        if (next !== cur) set(next);
      },
      setSetting: (key, value) => set({ [key]: value } as Partial<Progress>),
      reset: () => set({ ...initialProgress }),
      restart: () => set(restartCourse(pick(get()))),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'pypath/progress',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => pick(s),
      merge: (persisted, current) => ({ ...current, ...sanitizeProgress(persisted) }),
    },
  ),
);

function pick(s: Progress & Partial<Actions>): Progress {
  return sanitizeProgress({
    version: 1, nickname: s.nickname, dailyGoal: s.dailyGoal, xp: s.xp, xpByDay: s.xpByDay, streak: s.streak,
    longestStreak: s.longestStreak, lastActiveDay: s.lastActiveDay, hearts: s.hearts, heartsLostAt: s.heartsLostAt,
    completedLessons: s.completedLessons, haptics: s.haptics, sfx: s.sfx, music: s.music, theme: s.theme,
  });
}

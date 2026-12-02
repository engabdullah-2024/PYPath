import { MAX_HEARTS } from './session.ts';

export const HEART_REFILL_MS = 4 * 60 * 60 * 1000;

export type ThemePref = 'system' | 'light' | 'dark';

export type Progress = {
  version: 1;
  nickname: string;
  dailyGoal: number;
  xp: number;
  xpByDay: Record<string, number>;
  streak: number;
  longestStreak: number;
  lastActiveDay: string | null;
  hearts: number;
  /** ms timestamp when the first heart was lost since hearts were last full */
  heartsLostAt: number | null;
  completedLessons: string[];
  haptics: boolean;
  sfx: boolean;
  music: boolean;
  theme: ThemePref;
};

export const initialProgress: Progress = {
  version: 1,
  nickname: '',
  dailyGoal: 20,
  xp: 0,
  xpByDay: {},
  streak: 0,
  longestStreak: 0,
  lastActiveDay: null,
  hearts: MAX_HEARTS,
  heartsLostAt: null,
  completedLessons: [],
  haptics: true,
  sfx: true,
  music: true,
  theme: 'system',
};

export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  c.setDate(c.getDate() + n);
  return c;
}

/** Streak as it should be shown now (0 if a whole day was missed). */
export function visibleStreak(p: Progress, now: Date): number {
  if (!p.lastActiveDay) return 0;
  if (p.lastActiveDay === dayKey(now) || p.lastActiveDay === dayKey(addDays(now, -1))) return p.streak;
  return 0;
}

export function xpReward(perfect: boolean, practice: boolean): number {
  return practice ? 5 : 10 + (perfect ? 5 : 0);
}

export function completeLesson(
  p: Progress,
  o: { lessonId: string; perfect: boolean; practice: boolean; heartsLeft: number; now: Date },
): { progress: Progress; xpGained: number; streakIncreased: boolean } {
  const today = dayKey(o.now);
  const gained = xpReward(o.perfect, o.practice);
  let streak = p.streak;
  let streakIncreased = false;
  if (p.lastActiveDay !== today) {
    streak = p.lastActiveDay === dayKey(addDays(o.now, -1)) ? p.streak + 1 : 1;
    streakIncreased = true;
  }
  const hearts = o.practice ? MAX_HEARTS : Math.max(0, Math.min(MAX_HEARTS, o.heartsLeft));
  return {
    xpGained: gained,
    streakIncreased,
    progress: {
      ...p,
      xp: p.xp + gained,
      xpByDay: { ...p.xpByDay, [today]: (p.xpByDay[today] ?? 0) + gained },
      streak,
      longestStreak: Math.max(p.longestStreak, streak),
      lastActiveDay: today,
      hearts,
      heartsLostAt: hearts >= MAX_HEARTS ? null : p.heartsLostAt ?? o.now.getTime(),
      completedLessons: p.completedLessons.includes(o.lessonId) ? p.completedLessons : [...p.completedLessons, o.lessonId],
    },
  };
}

/** Record hearts after a lesson was left early. */
export function setHearts(p: Progress, hearts: number, now: number): Progress {
  const h = Math.max(0, Math.min(MAX_HEARTS, hearts));
  return { ...p, hearts: h, heartsLostAt: h >= MAX_HEARTS ? null : p.heartsLostAt ?? now };
}

/** Refill hearts once enough time has passed since the first one was lost. */
export function refillHearts(p: Progress, now: number): Progress {
  if (p.hearts >= MAX_HEARTS || p.heartsLostAt === null) return p;
  if (now - p.heartsLostAt >= HEART_REFILL_MS) return { ...p, hearts: MAX_HEARTS, heartsLostAt: null };
  return p;
}

export function msUntilRefill(p: Progress, now: number): number | null {
  if (p.hearts >= MAX_HEARTS || p.heartsLostAt === null) return null;
  return Math.max(0, p.heartsLostAt + HEART_REFILL_MS - now);
}

export type LessonStatus = 'done' | 'current' | 'locked';

/** Lessons unlock in strict order. */
export function lessonStatuses(orderedIds: string[], completed: string[]): Record<string, LessonStatus> {
  const done = new Set(completed);
  const out: Record<string, LessonStatus> = {};
  let currentAssigned = false;
  orderedIds.forEach((id, i) => {
    if (done.has(id)) out[id] = 'done';
    else if (!currentAssigned && (i === 0 || done.has(orderedIds[i - 1]))) {
      out[id] = 'current';
      currentAssigned = true;
    } else out[id] = 'locked';
  });
  return out;
}

/** Start the course over: clears learning progress, keeps name, goal and settings. */
export function restartCourse(p: Progress): Progress {
  return {
    ...initialProgress,
    nickname: p.nickname,
    dailyGoal: p.dailyGoal,
    haptics: p.haptics,
    sfx: p.sfx,
    music: p.music,
    theme: p.theme,
  };
}

/** Merge persisted data safely; anything malformed falls back to defaults. */
export function sanitizeProgress(raw: unknown): Progress {
  if (!raw || typeof raw !== 'object') return initialProgress;
  const r = raw as Partial<Progress>;
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  return {
    version: 1,
    nickname: typeof r.nickname === 'string' ? r.nickname.slice(0, 24) : '',
    dailyGoal: [10, 20, 30].includes(r.dailyGoal as number) ? (r.dailyGoal as number) : 20,
    xp: Math.max(0, num(r.xp, 0)),
    xpByDay: r.xpByDay && typeof r.xpByDay === 'object' ? r.xpByDay : {},
    streak: Math.max(0, num(r.streak, 0)),
    longestStreak: Math.max(0, num(r.longestStreak, 0)),
    lastActiveDay: typeof r.lastActiveDay === 'string' ? r.lastActiveDay : null,
    hearts: Math.max(0, Math.min(MAX_HEARTS, num(r.hearts, MAX_HEARTS))),
    heartsLostAt: typeof r.heartsLostAt === 'number' ? r.heartsLostAt : null,
    completedLessons: Array.isArray(r.completedLessons) ? r.completedLessons.filter((x) => typeof x === 'string') : [],
    haptics: typeof r.haptics === 'boolean' ? r.haptics : true,
    sfx: typeof r.sfx === 'boolean' ? r.sfx : true,
    music: typeof r.music === 'boolean' ? r.music : true,
    theme: r.theme === 'light' || r.theme === 'dark' ? r.theme : 'system',
  };
}

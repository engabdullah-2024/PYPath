import type { Step } from '../content/schema.ts';

export const MAX_HEARTS = 5;

export type SessionState = {
  /** indices into steps; wrong answers are appended again */
  queue: number[];
  pos: number;
  /** step indices answered correctly (or learn cards read) */
  done: number[];
  hearts: number;
  mistakes: number;
  practice: boolean;
  phase: 'answering' | 'feedback' | 'finished' | 'outOfHearts';
  lastCorrect: boolean | null;
};

export type SessionAction = { type: 'answer'; correct: boolean } | { type: 'continue' };

export function startSession(steps: Step[], hearts: number, practice: boolean): SessionState {
  return {
    queue: steps.map((_, i) => i),
    pos: 0,
    done: [],
    hearts,
    mistakes: 0,
    practice,
    phase: steps.length ? 'answering' : 'finished',
    lastCorrect: null,
  };
}

export function currentIndex(s: SessionState): number | null {
  return s.pos < s.queue.length ? s.queue[s.pos] : null;
}

export function progressFraction(s: SessionState, total: number): number {
  return total ? s.done.length / total : 1;
}

export function sessionReducer(steps: Step[]) {
  return (s: SessionState, a: SessionAction): SessionState => {
    const idx = currentIndex(s);
    if (idx === null) return s;
    const step = steps[idx];
    if (a.type === 'answer') {
      if (s.phase !== 'answering' || step.type === 'learn') return s;
      if (a.correct) {
        return { ...s, phase: 'feedback', lastCorrect: true, done: s.done.includes(idx) ? s.done : [...s.done, idx] };
      }
      const hearts = s.practice ? s.hearts : Math.max(0, s.hearts - 1);
      return { ...s, phase: 'feedback', lastCorrect: false, hearts, mistakes: s.mistakes + 1, queue: [...s.queue, idx] };
    }
    // continue
    if (step.type === 'learn' && s.phase === 'answering') {
      return advance({ ...s, done: s.done.includes(idx) ? s.done : [...s.done, idx] });
    }
    if (s.phase !== 'feedback') return s;
    if (!s.practice && s.hearts <= 0) return { ...s, phase: 'outOfHearts' };
    return advance(s);
  };
}

function advance(s: SessionState): SessionState {
  const pos = s.pos + 1;
  return { ...s, pos, lastCorrect: null, phase: pos >= s.queue.length ? 'finished' : 'answering' };
}

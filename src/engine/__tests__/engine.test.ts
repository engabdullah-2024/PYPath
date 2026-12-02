import { grade, codeFailureReason } from '../check';
import { startSession, sessionReducer, currentIndex, progressFraction } from '../session';
import {
  completeLesson, initialProgress, lessonStatuses, refillHearts, setHearts, visibleStreak,
  sanitizeProgress, dayKey, restartCourse, HEART_REFILL_MS, msUntilRefill,
} from '../progress';
import type { Step } from '../../content/schema';

const ok = { stdout: 'Hi Ali\n', stderr: '', error: null };

describe('grade', () => {
  it('grades mcq by index', () => {
    const s = { id: 'a', type: 'mcq', prompt: '', choices: ['x', 'y'], answer: 1, explanation: '' } as const;
    expect(grade(s, { kind: 'choice', index: 1 }).correct).toBe(true);
    expect(grade(s, { kind: 'choice', index: 0 })).toEqual({ correct: false, expected: 'y' });
  });
  it('grades fill in order and shows the completed code', () => {
    const s = { id: 'a', type: 'fill', prompt: '', code: '___ f(): ___', bank: ['def', 'pass', 'if'], answer: ['def', 'pass'], explanation: '' } as const;
    expect(grade(s, { kind: 'fill', chips: ['def', 'pass'] }).correct).toBe(true);
    expect(grade(s, { kind: 'fill', chips: ['pass', 'def'] }).correct).toBe(false);
    expect(grade(s, { kind: 'fill', chips: ['def'] }).correct).toBe(false);
    expect(grade(s, { kind: 'fill', chips: [] }).expected).toBe('def f(): pass');
  });
  it('grades typed output ignoring outer and trailing whitespace', () => {
    const s = { id: 'a', type: 'output', prompt: '', code: '', typed: true, answer: '5', explanation: '' } as const;
    expect(grade(s, { kind: 'typed', text: ' 5 \n' }).correct).toBe(true);
    expect(grade(s, { kind: 'typed', text: '6' }).correct).toBe(false);
  });
  it('grades code by stdout and errors', () => {
    const s = { id: 'a', type: 'code', prompt: '', starter: '', solution: 's', expectedOutput: 'Hi Ali', explanation: '' } as const;
    expect(grade(s, { kind: 'code', run: ok }).correct).toBe(true);
    expect(grade(s, { kind: 'code', run: { ...ok, stdout: 'Hi' } }).correct).toBe(false);
    const err = { ...ok, error: { type: 'NameError', message: "name 'x' is not defined", line: 2, phase: 'code' as const } };
    expect(grade(s, { kind: 'code', run: err }).correct).toBe(false);
    expect(codeFailureReason(s, err)).toBe("NameError on line 2: name 'x' is not defined");
    expect(codeFailureReason(s, { ...ok, stdout: 'x' })).toContain('Expected output');
  });
});

describe('session', () => {
  const steps: Step[] = [
    { id: 'l', type: 'learn', title: 't', body: 'b' },
    { id: 'q1', type: 'mcq', prompt: '', choices: ['a', 'b'], answer: 0, explanation: '' },
    { id: 'q2', type: 'mcq', prompt: '', choices: ['a', 'b'], answer: 0, explanation: '' },
  ];
  const reduce = sessionReducer(steps);

  it('re-queues wrong answers and finishes when all are right', () => {
    let s = startSession(steps, 5, false);
    s = reduce(s, { type: 'answer', correct: true }); // ignored on learn
    expect(s.phase).toBe('answering');
    s = reduce(s, { type: 'continue' });
    expect(currentIndex(s)).toBe(1);
    s = reduce(s, { type: 'answer', correct: false });
    expect(s.hearts).toBe(4);
    s = reduce(s, { type: 'continue' });
    s = reduce(s, { type: 'answer', correct: true });
    s = reduce(s, { type: 'continue' });
    expect(currentIndex(s)).toBe(1); // retry
    expect(progressFraction(s, steps.length)).toBeCloseTo(2 / 3);
    s = reduce(s, { type: 'answer', correct: true });
    s = reduce(s, { type: 'continue' });
    expect(s.phase).toBe('finished');
    expect(s.mistakes).toBe(1);
    expect(progressFraction(s, steps.length)).toBe(1);
  });

  it('stops when hearts run out, but not in practice', () => {
    let s = startSession(steps, 1, false);
    s = reduce(s, { type: 'continue' });
    s = reduce(s, { type: 'answer', correct: false });
    s = reduce(s, { type: 'continue' });
    expect(s.phase).toBe('outOfHearts');
    let p = startSession(steps, 0, true);
    p = reduce(p, { type: 'continue' });
    p = reduce(p, { type: 'answer', correct: false });
    p = reduce(p, { type: 'continue' });
    expect(p.phase).toBe('answering');
    expect(p.hearts).toBe(0);
  });

  it('ignores a second answer while feedback is showing', () => {
    let s = startSession(steps, 5, false);
    s = reduce(s, { type: 'continue' });
    s = reduce(s, { type: 'answer', correct: false });
    const again = reduce(s, { type: 'answer', correct: false });
    expect(again).toBe(s);
  });
});

describe('progress', () => {
  const d = (s: string) => new Date(`${s}T10:00:00`);

  it('awards xp and builds a streak across days', () => {
    let { progress, xpGained, streakIncreased } = completeLesson(initialProgress, { lessonId: 'u1-l1', perfect: true, practice: false, heartsLeft: 5, now: d('2026-12-01') });
    expect(xpGained).toBe(15);
    expect(streakIncreased).toBe(true);
    expect(progress.streak).toBe(1);
    ({ progress, streakIncreased } = completeLesson(progress, { lessonId: 'u1-l2', perfect: false, practice: false, heartsLeft: 3, now: d('2026-12-01') }));
    expect(streakIncreased).toBe(false);
    expect(progress.xp).toBe(25);
    expect(progress.xpByDay['2026-12-01']).toBe(25);
    expect(progress.hearts).toBe(3);
    ({ progress } = completeLesson(progress, { lessonId: 'u1-l3', perfect: false, practice: false, heartsLeft: 3, now: d('2026-12-02') }));
    expect(progress.streak).toBe(2);
    ({ progress } = completeLesson(progress, { lessonId: 'u1-l3', perfect: false, practice: true, heartsLeft: 0, now: d('2026-12-05') }));
    expect(progress.streak).toBe(1);
    expect(progress.longestStreak).toBe(2);
    expect(progress.hearts).toBe(5);
    expect(progress.completedLessons).toEqual(['u1-l1', 'u1-l2', 'u1-l3']);
  });

  it('shows streak 0 after a missed day', () => {
    const p = { ...initialProgress, streak: 4, lastActiveDay: '2026-12-01' };
    expect(visibleStreak(p, d('2026-12-02'))).toBe(4);
    expect(visibleStreak(p, d('2026-12-03'))).toBe(0);
  });

  it('refills hearts after 4 hours', () => {
    const p = setHearts(initialProgress, 2, 1000);
    expect(refillHearts(p, 1000 + HEART_REFILL_MS - 1).hearts).toBe(2);
    expect(msUntilRefill(p, 1000)).toBe(HEART_REFILL_MS);
    expect(refillHearts(p, 1000 + HEART_REFILL_MS).hearts).toBe(5);
  });

  it('unlocks lessons in order', () => {
    expect(lessonStatuses(['a', 'b', 'c'], [])).toEqual({ a: 'current', b: 'locked', c: 'locked' });
    expect(lessonStatuses(['a', 'b', 'c'], ['a'])).toEqual({ a: 'done', b: 'current', c: 'locked' });
    expect(lessonStatuses(['a', 'b', 'c'], ['a', 'b', 'c'])).toEqual({ a: 'done', b: 'done', c: 'done' });
  });

  it('restarts the course but keeps name and settings', () => {
    const p = { ...initialProgress, nickname: 'Abdalla', dailyGoal: 30, music: false, theme: 'dark' as const, xp: 300, streak: 4, longestStreak: 9, hearts: 1, heartsLostAt: 5, completedLessons: ['u1-l1'], xpByDay: { '2026-12-01': 20 } };
    const r = restartCourse(p);
    expect(r).toEqual({ ...initialProgress, nickname: 'Abdalla', dailyGoal: 30, music: false, theme: 'dark' });
  });

  it('sanitizes corrupt storage', () => {
    expect(sanitizeProgress('nope')).toEqual(initialProgress);
    const s = sanitizeProgress({ xp: 'x', hearts: 99, completedLessons: [1, 'u1-l1'], dailyGoal: 7 });
    expect(s.xp).toBe(0);
    expect(s.hearts).toBe(5);
    expect(s.completedLessons).toEqual(['u1-l1']);
    expect(s.dailyGoal).toBe(20);
    expect(s.theme).toBe('system');
    expect(sanitizeProgress({ theme: 'dark' }).theme).toBe('dark');
  });

  it('formats local day keys', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

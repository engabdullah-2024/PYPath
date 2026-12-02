import type { Unit } from './schema.ts';

export function normalizeOutput(s: string): string {
  return s.replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
}

/** Structural checks that do not need Python. Returns a list of problems. */
export function validateUnit(unit: Unit): string[] {
  const errs: string[] = [];
  if (!unit.lessons.length) errs.push(`${unit.id}: no lessons`);
  unit.lessons.forEach((l, li) => {
    if (l.id !== `${unit.id}-l${li + 1}`) errs.push(`${l.id}: lesson id should be ${unit.id}-l${li + 1}`);
    const graded = l.steps.filter((s) => s.type !== 'learn');
    if (graded.length < 4) errs.push(`${l.id}: needs at least 4 graded steps (has ${graded.length})`);
    if (l.steps.length > 14) errs.push(`${l.id}: too long (${l.steps.length} steps, max 14)`);
    for (const s of l.steps) {
      if (!s.id.startsWith(l.id + '-')) errs.push(`${s.id}: id must start with ${l.id}-`);
      switch (s.type) {
        case 'learn':
          if (!s.body.trim()) errs.push(`${s.id}: empty body`);
          break;
        case 'mcq':
          if (s.choices.length < 2 || s.choices.length > 4) errs.push(`${s.id}: needs 2-4 choices`);
          if (!(s.answer >= 0 && s.answer < s.choices.length)) errs.push(`${s.id}: answer index out of range`);
          if (new Set(s.choices).size !== s.choices.length) errs.push(`${s.id}: duplicate choices`);
          break;
        case 'fill': {
          const blanks = s.code.split('___').length - 1;
          if (blanks === 0) errs.push(`${s.id}: no ___ blanks`);
          if (blanks !== s.answer.length) errs.push(`${s.id}: ${blanks} blanks but ${s.answer.length} answers`);
          const bank = [...s.bank];
          for (const a of s.answer) {
            const i = bank.indexOf(a);
            if (i < 0) errs.push(`${s.id}: answer "${a}" missing from bank (count duplicates too)`);
            else bank.splice(i, 1);
          }
          if (bank.length < 1) errs.push(`${s.id}: bank needs at least 1 distractor`);
          if (s.bank.length > 8) errs.push(`${s.id}: bank too big (max 8 chips)`);
          break;
        }
        case 'output':
          if ('typed' in s) { if (!s.answer.trim()) errs.push(`${s.id}: empty typed answer`); }
          else if (!(s.answer >= 0 && s.answer < s.choices.length)) errs.push(`${s.id}: answer index out of range`);
          break;
        case 'code':
          if (s.expectedOutput === undefined && !s.tests) errs.push(`${s.id}: needs expectedOutput or tests`);
          break;
      }
    }
  });
  return errs;
}

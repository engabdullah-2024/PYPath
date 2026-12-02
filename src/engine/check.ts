import type { GradedStep } from '../content/schema.ts';
import { normalizeOutput } from '../content/validate.ts';
import type { RunResult } from '../python/harness.ts';

export type Answer =
  | { kind: 'choice'; index: number }
  | { kind: 'fill'; chips: string[] }
  | { kind: 'typed'; text: string }
  | { kind: 'code'; run: RunResult };

export type Grade = { correct: boolean; expected: string };

export function expectedAnswer(step: GradedStep): string {
  switch (step.type) {
    case 'mcq':
      return step.choices[step.answer];
    case 'fill': {
      let i = 0;
      return step.code.replace(/___/g, () => step.answer[i++] ?? '___');
    }
    case 'output':
      return 'typed' in step ? step.answer : step.choices[step.answer];
    case 'code':
      return step.solution;
  }
}

export function grade(step: GradedStep, answer: Answer): Grade {
  const expected = expectedAnswer(step);
  let correct = false;
  switch (step.type) {
    case 'mcq':
      correct = answer.kind === 'choice' && answer.index === step.answer;
      break;
    case 'fill':
      correct =
        answer.kind === 'fill' &&
        answer.chips.length === step.answer.length &&
        answer.chips.every((c, i) => c === step.answer[i]);
      break;
    case 'output':
      if ('typed' in step) {
        correct = answer.kind === 'typed' && normalizeOutput(answer.text.trim()) === normalizeOutput(step.answer.trim());
      } else {
        correct = answer.kind === 'choice' && answer.index === step.answer;
      }
      break;
    case 'code':
      correct =
        answer.kind === 'code' &&
        !answer.run.error &&
        (step.expectedOutput === undefined ||
          normalizeOutput(answer.run.stdout) === normalizeOutput(step.expectedOutput));
      break;
  }
  return { correct, expected };
}

/** Plain-English reason a code answer failed, for the feedback sheet. */
export function codeFailureReason(step: GradedStep, run: RunResult): string | null {
  if (step.type !== 'code') return null;
  if (run.error) {
    if (run.error.phase === 'tests') return 'Your code ran, but it does not do what the task asks yet.';
    return `${run.error.type}${run.error.line ? ` on line ${run.error.line}` : ''}: ${run.error.message}`;
  }
  if (step.expectedOutput !== undefined && normalizeOutput(run.stdout) !== normalizeOutput(step.expectedOutput)) {
    return `Expected output:\n${step.expectedOutput}`;
  }
  return null;
}

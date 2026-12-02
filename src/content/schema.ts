// Lesson content types. Content files must only `import type` from here.

type Base = {
  /** unique across the whole app, e.g. "u3-l2-e4" */
  id: string;
};

/** A teaching card: no grading, just read and continue. */
export type LearnStep = Base & {
  type: 'learn';
  title: string;
  /** Plain text. Wrap code words in `backticks` to render them as inline code. */
  body: string;
  code?: string;
};

export type McqStep = Base & {
  type: 'mcq';
  prompt: string;
  code?: string;
  choices: readonly string[];
  /** index into choices */
  answer: number;
  explanation: string;
};

/** Code with `___` gaps filled by tapping word chips. */
export type FillStep = Base & {
  type: 'fill';
  prompt: string;
  code: string;
  /** chips shown to the learner: every answer plus distractors */
  bank: readonly string[];
  /** correct chip for each `___`, in order */
  answer: readonly string[];
  explanation: string;
};

/** Predict what the code prints. */
export type OutputStep = Base & {
  type: 'output';
  prompt: string;
  code: string;
  stdin?: readonly string[];
  explanation: string;
} & ({ choices: readonly string[]; answer: number } | { typed: true; answer: string });

/** Write and run real Python. */
export type CodeStep = Base & {
  type: 'code';
  prompt: string;
  starter: string;
  solution: string;
  stdin?: readonly string[];
  /** exact stdout the solution prints (trailing spaces per line ignored) */
  expectedOutput?: string;
  /** python assert statements run after the learner's code, same namespace */
  tests?: string;
  hint?: string;
  explanation: string;
};

export type Step = LearnStep | McqStep | FillStep | OutputStep | CodeStep;
export type GradedStep = Exclude<Step, LearnStep>;

export type Lesson = {
  id: string; // "u3-l2"
  title: string;
  description: string;
  steps: Step[];
};

export type Unit = {
  id: string; // "u3"
  number: number;
  title: string;
  description: string;
  lessons: Lesson[];
};

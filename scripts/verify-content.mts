// Validates every lesson and runs every code/output step in real Python (Pyodide).
// Usage: node scripts/verify-content.ts [unitFile ...]
import { readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { HARNESS, stdinText } from '../src/python/harness.ts';
import { validateUnit, normalizeOutput } from '../src/content/validate.ts';
import type { Unit } from '../src/content/schema.ts';

const require = createRequire(import.meta.url);
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dir = join(root, 'src/content/units');
const files = process.argv.slice(2).length
  ? process.argv.slice(2).map((f) => resolve(f))
  : readdirSync(dir).filter((f) => /^unit\d+\.ts$/.test(f)).sort().map((f) => join(dir, f));

const { loadPyodide } = require('pyodide');
const py = await loadPyodide();
py.runPython(HARNESS);
const runFn = py.globals.get('__pypath_run');
const run = (code: string, stdin?: string[], tests?: string) =>
  JSON.parse(runFn(code, stdinText(stdin), tests ?? '')) as { stdout: string; error: any };

let problems = 0;
let checked = 0;
const ids = new Set<string>();
for (const file of files) {
  const unit: Unit = (await import(pathToFileURL(file).href)).default;
  const errs = validateUnit(unit);
  for (const l of unit.lessons) for (const s of l.steps) {
    if (ids.has(s.id)) errs.push(`duplicate id ${s.id}`);
    ids.add(s.id);
    if (s.type === 'code') {
      checked++;
      const r = run(s.solution, s.stdin, s.tests);
      if (r.error) errs.push(`${s.id}: solution raised ${r.error.type}: ${r.error.message} (line ${r.error.line})`);
      else if (s.expectedOutput !== undefined && normalizeOutput(r.stdout) !== normalizeOutput(s.expectedOutput))
        errs.push(`${s.id}: expectedOutput mismatch\n   expected: ${JSON.stringify(s.expectedOutput)}\n   actual:   ${JSON.stringify(r.stdout)}`);
      const starter = run(s.starter, s.stdin, s.tests);
      const starterPasses = !starter.error && (s.expectedOutput === undefined || normalizeOutput(starter.stdout) === normalizeOutput(s.expectedOutput));
      if (starterPasses) errs.push(`${s.id}: starter code already passes; the learner has nothing to do`);
    }
    if (s.type === 'output') {
      checked++;
      const r = run(s.code, s.stdin);
      const expected = 'typed' in s ? s.answer : s.choices[s.answer];
      const actual = r.error ? `${r.error.type}` : r.stdout;
      if (normalizeOutput(actual) !== normalizeOutput(expected ?? ''))
        errs.push(`${s.id}: output answer mismatch\n   declared: ${JSON.stringify(expected)}\n   actual:   ${JSON.stringify(actual)}`);
      if (!('typed' in s)) {
        const outs = s.choices.map(normalizeOutput);
        if (new Set(outs).size !== outs.length) errs.push(`${s.id}: duplicate choices`);
      }
    }
  }
  console.log(`${errs.length ? '✗' : '✓'} ${unit.id} ${unit.title}: ${unit.lessons.length} lessons, ${unit.lessons.reduce((n, l) => n + l.steps.length, 0)} steps`);
  for (const e of errs) console.log('   - ' + e);
  problems += errs.length;
}
console.log(`\n${checked} runnable steps executed in Pyodide. ${problems} problem(s).`);
process.exit(problems ? 1 : 0);

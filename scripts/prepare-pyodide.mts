// Builds assets/pyodide/ from the pyodide npm package so it can ship inside the APK.
// Runs on postinstall (also on EAS build servers). Output is git-ignored.
import { mkdirSync, copyFileSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RUNNER_HTML, PYODIDE_VERSION } from '../src/python/runnerHtml.ts';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, 'node_modules/pyodide');
const out = join(root, 'assets/pyodide');
const pkg = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8'));
if (pkg.version !== PYODIDE_VERSION) {
  throw new Error(`pyodide npm version ${pkg.version} != PYODIDE_VERSION ${PYODIDE_VERSION}; update src/python/runnerHtml.ts`);
}
mkdirSync(out, { recursive: true });
for (const f of ['pyodide.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  copyFileSync(join(src, f), join(out, f));
}
// Turn the ES module into a classic script: Android WebView will not import modules from file://.
let asm = readFileSync(join(src, 'pyodide.asm.mjs'), 'utf8');
const exportStmt = 'export default _createPyodideModule;';
if (!asm.includes(exportStmt)) throw new Error('pyodide.asm.mjs export not found; the conversion needs updating');
asm = asm.replaceAll('import.meta.url', '(window.__pyBase + "pyodide.asm.js")');
asm = asm.replace(exportStmt, 'window.__createPyodideModule = _createPyodideModule;');
writeFileSync(join(out, 'pyodide.asm.js'), asm);
writeFileSync(join(out, 'runner.html'), RUNNER_HTML);
console.log(`[pypath] pyodide ${PYODIDE_VERSION} prepared in assets/pyodide (${existsSync(join(out, 'pyodide.asm.js')) ? 'ok' : 'missing'})`);

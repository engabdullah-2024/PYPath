// Python run harness shared by the in-app runner (WebView/Pyodide) and the
// content verification script (Node/Pyodide). Keep both behaviours identical.
export const HARNESS = String.raw`
import sys, io, json, traceback

def __pypath_run(code, stdin_text, tests):
    out = io.StringIO()
    err = io.StringIO()
    old = (sys.stdout, sys.stderr, sys.stdin)
    sys.stdout, sys.stderr = out, err
    sys.stdin = io.StringIO(stdin_text)
    ns = {"__name__": "__main__"}
    error = None
    phase = "code"
    try:
        exec(compile(code, "main.py", "exec"), ns)
        if tests:
            phase = "tests"
            exec(compile(tests, "tests.py", "exec"), ns)
    except BaseException as e:
        line = None
        if isinstance(e, SyntaxError) and e.filename == "main.py":
            line = e.lineno
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == "main.py":
                line = fr.lineno
        msg = str(e)
        if isinstance(e, EOFError):
            msg = "input() was called more times than this exercise provides input lines"
        error = {"type": type(e).__name__, "message": msg, "line": line, "phase": phase}
    finally:
        sys.stdout, sys.stderr, sys.stdin = old
    return json.dumps({"stdout": out.getvalue(), "stderr": err.getvalue(), "error": error})
`;

export type RunError = { type: string; message: string; line: number | null; phase: 'code' | 'tests' };
export type RunResult = { stdout: string; stderr: string; error: RunError | null };

export function stdinText(lines?: readonly string[]): string {
  return lines && lines.length ? lines.join('\n') + '\n' : '';
}

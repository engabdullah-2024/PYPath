import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView as RNWebView } from 'react-native-webview';
import { stdinText, type RunResult } from './harness';
import { PYODIDE_CDN, RUNNER_HTML } from './runnerHtml';

// react-native-webview's published prop types collapse to `never` with React 19.3 types,
// so describe the props this file uses.
type WebViewMessageEvent = { nativeEvent: { data: string } };
type WebViewHandle = { injectJavaScript: (js: string) => void };
type WebViewLikeProps = {
  ref?: React.Ref<WebViewHandle>;
  source: { uri: string } | { html: string; baseUrl: string };
  originWhitelist?: string[];
  javaScriptEnabled?: boolean;
  allowFileAccess?: boolean;
  allowFileAccessFromFileURLs?: boolean;
  allowUniversalAccessFromFileURLs?: boolean;
  mixedContentMode?: 'never' | 'always' | 'compatibility';
  cacheEnabled?: boolean;
  onMessage?: (e: WebViewMessageEvent) => void;
  onError?: () => void;
  onHttpError?: () => void;
  onRenderProcessGone?: () => void;
};
const WebView = RNWebView as unknown as React.ComponentType<WebViewLikeProps>;

const LOCAL_RUNNER = 'file:///android_asset/pyodide/runner.html';
const BOOT_TIMEOUT_MS = 45_000;
/** Start the engine after the app is on screen so it doesn't slow down launch. */
const ARM_DELAY_MS = 2_500;
export const RUN_TIMEOUT_MS = 5_000;

export type PythonStatus = 'loading' | 'ready' | 'failed';

type RunOptions = { stdin?: readonly string[]; tests?: string };
type Ctx = { status: PythonStatus; run: (code: string, o?: RunOptions) => Promise<RunResult>; retry: () => void; warmUp: () => void };

const PythonContext = createContext<Ctx | null>(null);

const internalError = (message: string, type = 'EngineError'): RunResult => ({
  stdout: '',
  stderr: '',
  error: { type, message, line: null, phase: 'code' },
});

/**
 * Keeps one hidden WebView with Pyodide alive for the whole app.
 * Tries the copy bundled in the APK first (offline), then the CDN (Expo Go / dev).
 */
export function PythonProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<'local' | 'cdn'>('local');
  const [generation, setGeneration] = useState(0);
  const [status, setStatus] = useState<PythonStatus>('loading');
  const [armed, setArmed] = useState(false);
  const warmUp = useCallback(() => setArmed(true), []);
  useEffect(() => {
    const t = setTimeout(() => setArmed(true), ARM_DELAY_MS);
    return () => clearTimeout(t);
  }, []);
  const webRef = useRef<WebViewHandle>(null);
  const pending = useRef<{ id: number; resolve: (r: RunResult) => void; timer: ReturnType<typeof setTimeout> } | null>(null);
  const nextId = useRef(1);
  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const fail = useCallback(() => {
    if (mode === 'local') {
      setMode('cdn');
      setGeneration((g) => g + 1);
      setStatus('loading');
    } else {
      setStatus('failed');
    }
  }, [mode]);

  // boot watchdog
  useEffect(() => {
    if (!armed || status !== 'loading') return;
    const t = setTimeout(fail, BOOT_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [armed, status, generation, fail]);

  const settle = useCallback((r: RunResult) => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    p.resolve(r);
  }, []);

  const onMessage = useCallback(
    (e: WebViewMessageEvent) => {
      let msg: { type: string; id?: number; result?: RunResult; message?: string };
      try {
        msg = JSON.parse(e.nativeEvent.data);
      } catch {
        return;
      }
      if (msg.type === 'ready') setStatus('ready');
      else if (msg.type === 'boot-failed') fail();
      else if (msg.type === 'result' && msg.result && pending.current?.id === msg.id) settle(msg.result);
    },
    [fail, settle],
  );

  const restart = useCallback(() => {
    setStatus('loading');
    setGeneration((g) => g + 1);
  }, []);

  const run = useCallback(
    (code: string, o: RunOptions = {}) =>
      new Promise<RunResult>((resolve) => {
        if (statusRef.current !== 'ready' || !webRef.current) {
          resolve(internalError('Python is still starting. Try again in a moment.'));
          return;
        }
        if (pending.current) settle(internalError('Run cancelled.'));
        const id = nextId.current++;
        const timer = setTimeout(() => {
          if (pending.current?.id !== id) return;
          pending.current = null;
          resolve(internalError('Your code ran for more than 5 seconds. Check for a loop that never ends.', 'TimeoutError'));
          restart(); // the WebView is stuck in the loop; start a fresh one
        }, RUN_TIMEOUT_MS);
        pending.current = { id, resolve, timer };
        const payload = JSON.stringify({ id, code, stdin: stdinText(o.stdin), tests: o.tests ?? '' });
        webRef.current.injectJavaScript(`window.__run && window.__run(${payload}); true;`);
      }),
    [restart, settle],
  );

  const retry = useCallback(() => {
    setMode('local');
    restart();
  }, [restart]);

  useEffect(() => () => {
    if (pending.current) clearTimeout(pending.current.timer);
  }, []);

  const value = useMemo(() => ({ status, run, retry, warmUp }), [status, run, retry, warmUp]);

  return (
    <PythonContext.Provider value={value}>
      {children}
      {Platform.OS !== 'web' && armed && (
        <View style={styles.hidden} pointerEvents="none">
          <WebView
            key={`${mode}-${generation}`}
            ref={webRef}
            source={mode === 'local' ? { uri: LOCAL_RUNNER } : { html: RUNNER_HTML, baseUrl: PYODIDE_CDN }}
            originWhitelist={['*']}
            javaScriptEnabled
            allowFileAccess
            allowFileAccessFromFileURLs
            allowUniversalAccessFromFileURLs
            mixedContentMode="never"
            cacheEnabled
            onMessage={onMessage}
            onError={fail}
            onHttpError={fail}
            onRenderProcessGone={restart}
          />
        </View>
      )}
    </PythonContext.Provider>
  );
}

export function usePython(): Ctx {
  const ctx = useContext(PythonContext);
  if (!ctx) throw new Error('usePython must be used inside PythonProvider');
  return ctx;
}

const styles = StyleSheet.create({
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0, left: -10, top: -10, overflow: 'hidden' },
});

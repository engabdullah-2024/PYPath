import { HARNESS } from './harness.ts';

export const PYODIDE_VERSION = '314.0.8';
export const PYODIDE_CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

/**
 * Page loaded in a hidden WebView. Works from file:///android_asset/pyodide/ (bundled,
 * offline) and from the CDN (Expo Go fallback). Messages to RN: ready, boot-failed, result.
 */
export const RUNNER_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>PyPath runner</title></head><body>
<script>
(function () {
  var BASE = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  window.__pyBase = BASE;
  window.__post = function (m) {
    var s = JSON.stringify(m);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
    else (window.__posted = window.__posted || []).push(m);
  };
  window.__xhr = function (url, type) {
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest();
      x.open('GET', url, true);
      x.responseType = type;
      x.onload = function () {
        if ((x.status === 200 || x.status === 0) && x.response) res(x.response);
        else rej(new Error('Could not load ' + url));
      };
      x.onerror = function () { rej(new Error('Could not load ' + url)); };
      x.send();
    });
  };
  // Chromium cannot fetch() file:// URLs. Pyodide fetches its wasm and stdlib, so route
  // those through XHR, which Android WebView allows with allowFileAccessFromFileURLs.
  var realFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = String((input && input.url) || input);
    if (url.indexOf('file:') === 0) {
      return window.__xhr(url, 'arraybuffer').then(function (buf) {
        return new Response(buf, { status: 200, headers: { 'Content-Type': /\\.wasm$/.test(url) ? 'application/wasm' : 'application/octet-stream' } });
      });
    }
    return realFetch.apply(this, arguments);
  };
  WebAssembly.instantiateStreaming = function (src, imports) {
    return Promise.resolve(src)
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (b) { return WebAssembly.instantiate(b, imports); });
  };
  window.onerror = function (msg) {
    if (!window.__booted) window.__post({ type: 'boot-failed', message: String(msg) });
  };
})();
</script>
<script src="pyodide.js"></script>
<script>
// Bundled builds ship pyodide.asm.js (classic script). On the CDN it does not exist and
// loadPyodide imports pyodide.asm.mjs itself, so a load error here is expected there.
if (location.protocol === 'file:') document.write('<script src="pyodide.asm.js"><\\/script>');
</script>
<script>
(async function () {
  try {
    if (typeof loadPyodide !== 'function') throw new Error('pyodide.js did not load');
    var opts = { indexURL: window.__pyBase };
    if (location.protocol === 'file:') {
      if (!window.__createPyodideModule) throw new Error('pyodide.asm.js did not load');
      opts.createPyodideModule = window.__createPyodideModule;
      var lockBuf = await window.__xhr(window.__pyBase + 'pyodide-lock.json', 'arraybuffer');
      opts.lockFileContents = JSON.parse(new TextDecoder().decode(lockBuf));
    }
    var py = await loadPyodide(opts);
    py.runPython(${JSON.stringify(HARNESS)});
    var runFn = py.globals.get('__pypath_run');
    window.__run = function (msg) {
      var result;
      try {
        result = JSON.parse(runFn(msg.code, msg.stdin || '', msg.tests || ''));
      } catch (e) {
        result = { stdout: '', stderr: '', error: { type: 'InternalError', message: String((e && e.message) || e), line: null, phase: 'code' } };
      }
      window.__post({ type: 'result', id: msg.id, result: result });
    };
    window.__booted = true;
    window.__post({ type: 'ready' });
  } catch (e) {
    window.__post({ type: 'boot-failed', message: String((e && e.message) || e) });
  }
})();
</script>
</body></html>
`;

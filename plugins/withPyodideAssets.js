// Expo config plugin: copies assets/pyodide into the Android app's assets so the WebView
// can load it from file:///android_asset/pyodide/ with no network.
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withPyodideAssets(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const root = cfg.modRequest.projectRoot;
      const from = path.join(root, 'assets', 'pyodide');
      if (!fs.existsSync(path.join(from, 'runner.html'))) {
        throw new Error('assets/pyodide is missing. Run: npm run prepare:pyodide');
      }
      const to = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'assets', 'pyodide');
      fs.mkdirSync(to, { recursive: true });
      for (const f of fs.readdirSync(from)) fs.copyFileSync(path.join(from, f), path.join(to, f));
      return cfg;
    },
  ]);
};

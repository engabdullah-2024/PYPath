// Renders PyPath icons and splash images from the logo mark "< Coily />".
// node scripts/gen-icons.cjs
const { chromium } = require('playwright');
const C = { blue: '#2F6FDB', yel: '#FFD43B', ink: '#16213E', cloud: '#F6F8FC' };
const head = (fill = C.blue, belly = C.yel, face = true, edge = '#1F4FA8') => `<g transform="translate(132 86) scale(1.42) translate(-132 -74)">
  ${edge ? `<ellipse cx="132" cy="78" rx="38" ry="33" fill="${edge}"/>` : ''}
  <ellipse cx="132" cy="74" rx="38" ry="33" fill="${fill}"/><ellipse cx="132" cy="88" rx="24" ry="14" fill="${belly}"/>
  ${face ? `<ellipse cx="116" cy="54" rx="9" ry="5" fill="#fff" opacity=".25"/>
  <circle cx="118" cy="66" r="11" fill="#fff"/><circle cx="146" cy="66" r="11" fill="#fff"/>
  <circle cx="121" cy="68" r="5.5" fill="${C.ink}"/><circle cx="149" cy="68" r="5.5" fill="${C.ink}"/>
  <circle cx="123" cy="65" r="2" fill="#fff"/><circle cx="151" cy="65" r="2" fill="#fff"/>
  <path d="M124 88q8 6 16 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<circle cx="118" cy="66" r="9" fill="#000"/><circle cx="146" cy="66" r="9" fill="#000"/>`}</g>`;
const mark = (ink, h = head()) => `<path d="M62 42 L22 85 L62 128" stroke="${ink}" stroke-width="19" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  ${h}
  <path d="M207 132 L228 38" stroke="${ink}" stroke-width="19" stroke-linecap="round"/>
  <path d="M244 42 L276 85 L244 128" stroke="${ink}" stroke-width="19" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
// place the 264x150 mark centred in a square of size `box` at `scale`
const placed = (box, scale, inner) => `<g transform="translate(${box / 2} ${box / 2}) scale(${scale}) translate(-149 -85)">${inner}</g>`;
const files = {
  'icon.png': [1024, `<rect width="1024" height="1024" fill="${C.yel}"/>${placed(1024, 2.95, mark(C.ink))}`],
  // adaptive foreground: keep inside the ~66% safe zone
  'android-icon-foreground.png': [1024, placed(1024, 2.15, mark(C.ink))],
  'android-icon-background.png': [1024, `<rect width="1024" height="1024" fill="${C.yel}"/>`],
  'android-icon-monochrome.png': [1024, placed(1024, 2.15, mark('#fff', head('#fff', '#fff', false, '')))],
  'splash-icon.png': [1024, placed(1024, 3.2, mark(C.ink))],
  'splash-icon-dark.png': [1024, placed(1024, 3.2, mark(C.cloud))],
  'favicon.png': [96, `<rect width="96" height="96" rx="22" fill="${C.yel}"/>${placed(96, 0.28, mark(C.ink))}`],
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, [size, body]] of Object.entries(files)) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg></body></html>`);
    await p.locator('svg').screenshot({ path: `assets/images/${name}`, omitBackground: true });
  }
  await b.close();
  console.log('icons written');
})();

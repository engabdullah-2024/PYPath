// Renders PyPath icons and splash images from the logo: Coily's head (the first, approved icon).
// node scripts/gen-icons.cjs
const { chromium } = require('playwright');
const C = { blue: '#2F6FDB', yel: '#FFD43B', ink: '#16213E' };
// Coily's head, centred on (132,76) in its own coordinates; width 76, height 66
const head = (fill = C.blue, belly = C.yel, face = true) => `
  <ellipse cx="132" cy="74" rx="38" ry="33" fill="${fill}"/><ellipse cx="132" cy="88" rx="24" ry="14" fill="${belly}"/>
  ${face ? `<circle cx="118" cy="66" r="11" fill="#fff"/><circle cx="146" cy="66" r="11" fill="#fff"/>
  <circle cx="121" cy="68" r="5.5" fill="${C.ink}"/><circle cx="149" cy="68" r="5.5" fill="${C.ink}"/>
  <circle cx="123" cy="65" r="2" fill="#fff"/><circle cx="151" cy="65" r="2" fill="#fff"/>
  <path d="M124 88q8 6 16 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>` : `<circle cx="118" cy="66" r="9" fill="#000"/><circle cx="146" cy="66" r="9" fill="#000"/>`}`;
const placed = (box, scale, inner) => `<g transform="translate(${box / 2} ${box / 2 + scale * 2}) scale(${scale}) translate(-132 -76)">${inner}</g>`;
const files = {
  'icon.png': [1024, `<rect width="1024" height="1024" fill="${C.yel}"/>${placed(1024, 7.2, head())}`],
  'android-icon-foreground.png': [1024, placed(1024, 5.6, head())],
  'android-icon-background.png': [1024, `<rect width="1024" height="1024" fill="${C.yel}"/>`],
  'android-icon-monochrome.png': [1024, placed(1024, 5.6, head('#fff', '#fff', false))],
  // splash: head fills ~90% of the image width (shown at 200dp)
  'splash-icon.png': [1024, placed(1024, 12, head())],
  'splash-icon-dark.png': [1024, placed(1024, 12, head())],
  'favicon.png': [96, `<rect width="96" height="96" rx="22" fill="${C.yel}"/>${placed(96, 0.68, head())}`],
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

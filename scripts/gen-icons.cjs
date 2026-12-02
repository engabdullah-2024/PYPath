// Renders PyPath icons/splash from the brand SVG. node scripts/gen-icons.cjs
const { chromium } = require('playwright');
const C = { blue: '#2F6FDB', deep: '#1F4FA8', yel: '#FFD43B', ink: '#16213E', red: '#FF4D5E' };
const head = (fill = C.blue, belly = C.yel, eyes = true) => `
  <ellipse cx="132" cy="74" rx="38" ry="33" fill="${fill}"/><ellipse cx="132" cy="88" rx="24" ry="14" fill="${belly}"/>
  ${eyes ? `<circle cx="118" cy="66" r="11" fill="#fff"/><circle cx="146" cy="66" r="11" fill="#fff"/>
  <circle cx="121" cy="68" r="5.5" fill="${C.ink}"/><circle cx="149" cy="68" r="5.5" fill="${C.ink}"/>
  <circle cx="123" cy="65" r="2" fill="#fff"/><circle cx="151" cy="65" r="2" fill="#fff"/>
  <path d="M124 88q8 6 16 0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}`;
const coily = `<ellipse cx="100" cy="184" rx="70" ry="9" fill="#0B1224" opacity=".18"/>
  <path d="M40 172q-12-34 30-38h62q34 0 34 26t-34 18H64" stroke="${C.deep}" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path d="M40 166q-10-30 30-32h62q30 0 30 22t-30 16H64" stroke="${C.blue}" stroke-width="26" fill="none" stroke-linecap="round"/>
  <path d="M50 160q-2-18 22-20h58q24 0 24 16" stroke="${C.yel}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="14 10"/>
  <path d="M150 140q14-40-6-60" stroke="${C.blue}" stroke-width="26" fill="none" stroke-linecap="round"/>
  <ellipse cx="132" cy="74" rx="38" ry="33" fill="${C.blue}"/><ellipse cx="132" cy="88" rx="24" ry="14" fill="${C.yel}"/>
  <path d="M109 68q9-11 18 0M137 68q9-11 18 0" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M120 84q12 16 24 0z" fill="${C.ink}"/><path d="M126 90q6 5 12 0" fill="${C.red}"/>`;
const files = {
  // full icon: yellow tile with Coily's head (legacy + store icon)
  'icon.png': `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="${C.yel}"/><g transform="translate(512 540) scale(7.2) translate(-132 -76)">${head()}</g></svg>`,
  // adaptive icon foreground: head inside the 66% safe zone, transparent
  'android-icon-foreground.png': `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><g transform="translate(512 530) scale(5.6) translate(-132 -76)">${head()}</g></svg>`,
  'android-icon-background.png': `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${C.yel}"/></svg>`,
  'android-icon-monochrome.png': `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><g transform="translate(512 530) scale(5.6) translate(-132 -76)">${head('#fff', '#fff', false)}<circle cx="118" cy="66" r="9" fill="#000"/><circle cx="146" cy="66" r="9" fill="#000"/></g></svg>`,
  'splash-icon.png': `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 200 200">${coily}</svg>`,
  'favicon.png': `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 1024 1024"><rect width="1024" height="1024" rx="220" fill="${C.yel}"/><g transform="translate(512 540) scale(7.2) translate(-132 -76)">${head()}</g></svg>`,
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, svg] of Object.entries(files)) {
    const size = name === 'favicon.png' ? 96 : 1024;
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await p.locator('svg').screenshot({ path: `assets/images/${name}`, omitBackground: true });
  }
  await b.close();
  console.log('icons written');
})();

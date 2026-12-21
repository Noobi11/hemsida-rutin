// mobile-test: finds the scroll twitch on phones.
//
// A phone browser shows and hides its address bar while you scroll. That changes the
// viewport height (here 740 px <-> 812 px). If the page reacts to that change (a hero
// that uses vh/dvh, a canvas that resizes, a sticky section that recalculates), the
// content jumps. That is the twitch.
//
// This tool emulates an iPhone, scrolls each page in steps, and at every step toggles the
// viewport height like the address bar does. It then compares the layout. Any change is
// a twitch. It also reports horizontal overflow and console errors.
//
// Usage:
//   node tools/mobile-test.mjs <base-url> [/path ...] [--watch ".hero,#pricing canvas"]
//   In Git Bash on Windows, put MSYS_NO_PATHCONV=1 in front, or the paths get rewritten.
//
// --watch adds selectors to measure (height, and size of canvas elements).
// Exit code 1 when a page has a problem, so you can use it in CI.
import { launch, collectErrors, sleep, arg, IPHONE_UA } from './lib/cdp.mjs';

const args = process.argv.slice(2);
const base = args[0]?.replace(/\/$/, '');
if (!base) { console.log('Usage: node tools/mobile-test.mjs <base-url> [/path ...] [--watch "sel1,sel2"]'); process.exit(2); }
const watch = (arg(args, '--watch') || '').split(',').map((s) => s.trim()).filter(Boolean);
const paths = args.slice(1).filter((a, i, all) => !a.startsWith('--') && all[i] !== '--watch' && all[i - 1] !== '--watch');
if (!paths.length) paths.push('/');

const W = 390, H_BAR = 740, H_NOBAR = 812; // address bar shown / hidden
const { send, ev, on, close } = await launch();
const errs = [];
collectErrors(on, errs);
const device = (h) => send('Emulation.setDeviceMetricsOverride', { width: W, height: h, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setUserAgentOverride', { userAgent: IPHONE_UA });
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'pointer', value: 'coarse' }, { name: 'hover', value: 'none' }] });
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');

// What we measure. Every value must stay the same when only the viewport height changes.
const MEASURE = `(() => {
  const root = getComputedStyle(document.documentElement);
  const inFlow = (e) => { const s = getComputedStyle(e); return !/fixed|absolute/.test(s.position) && s.visibility !== 'hidden' && s.display !== 'none'; };
  const out = {
    vp: root.getPropertyValue('--vp').trim() || root.getPropertyValue('--app-h').trim() || null,
    doc: document.documentElement.scrollHeight,
    win: innerHeight,
    wide: document.documentElement.scrollWidth > innerWidth ? document.documentElement.scrollWidth : 0,
  };
  // Top position of every section and of the footer: catches content that moves.
  out.tops = [...document.querySelectorAll('main > *, body > section, footer')].filter(inFlow).slice(0, 30)
    .map((e) => Math.round(e.getBoundingClientRect().top + scrollY));
  // Height of the first screen-tall block (most heroes), and of any canvas.
  // inFlow skips fixed, absolute and hidden elements (a closed mobile menu may resize; nobody sees it).
  const hero = [...document.querySelectorAll('header ~ *, main > *')].find((e) => inFlow(e) && e.offsetHeight > innerHeight * 0.6);
  out.hero = hero ? hero.offsetHeight : null;
  out.canvas = [...document.querySelectorAll('canvas')].slice(0, 5).map((c) => c.width + 'x' + c.height);
  for (const s of ${JSON.stringify(watch)}) {
    const e = document.querySelector(s);
    out[s] = e ? (e.tagName === 'CANVAS' ? e.width + 'x' + e.height : e.offsetHeight) : null;
  }
  return out;
})()`;

// The browser reports a page height of at least the window height. So a short page grows with
// the window without anything moving, and only a height above that is a twitch.
const diff = (a, b) => Object.keys(a).filter((k) => k !== 'win' && (k !== 'doc' || b.doc !== Math.max(a.doc, b.win)) && JSON.stringify(a[k]) !== JSON.stringify(b[k]))
  .map((k) => `${k}: ${JSON.stringify(a[k])} -> ${JSON.stringify(b[k])}`);

let failed = 0;
for (const path of paths) {
  errs.length = 0;
  await device(H_BAR);
  await send('Page.navigate', { url: base + path });
  await sleep(4500);
  const start = await ev(MEASURE);
  const problems = [];
  if (start.wide) problems.push(`page is wider than the screen: ${start.wide}px`);
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const y = Math.round(Math.max(0, start.doc - H_BAR) * i / steps);
    await ev(`window.scrollTo({ top: ${y}, behavior: 'instant' })`); await sleep(250);
    const a = await ev(MEASURE);
    await device(H_NOBAR); await sleep(300); const b = await ev(MEASURE);
    await device(H_BAR); await sleep(300); const c = await ev(MEASURE);
    const d1 = diff(a, b), d2 = diff(a, c);
    if (d1.length) problems.push(`TWITCH at scroll ${y}, address bar hidden: ${d1.join('; ')}`);
    if (d2.length) problems.push(`TWITCH at scroll ${y}, address bar back: ${d2.join('; ')}`);
    if (a.wide) problems.push(`scroll ${y}: wider than the screen, ${a.wide}px`);
  }
  const uniq = [...new Set(problems)].slice(0, 8);
  const errors = [...new Set(errs)].slice(0, 5);
  if (uniq.length || errors.length) failed++;
  console.log(`\n${path}  ${uniq.length ? 'PROBLEM' : 'OK'}  (--vp ${start.vp ?? 'not set'}, page height ${start.doc}${start.hero ? ', hero ' + start.hero : ''})`);
  uniq.forEach((x) => console.log('  - ' + x));
  errors.forEach((x) => console.log('  ! error: ' + x));
}
close();
console.log(failed ? `\n${failed} page(s) with problems` : '\nAll pages OK');
process.exit(failed ? 1 : 0);

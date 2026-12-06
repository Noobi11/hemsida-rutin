// review: checks every page of a site on four devices.
// For each page and device it reports:
//  - a page wider than the screen, and elements that stick out to the right (and are not clipped)
//  - broken images, images taller than 1.3 screens, stretched images (wrong aspect ratio)
//  - text smaller than 10.5 px, and text that overflows its box
//  - console errors, and pages that do not answer 200
// It reads the pages from /sitemap.xml and adds one unknown URL to check the 404 page.
//
// Usage:
//   node tools/review.mjs <base-url> [--shots folder] [--pages /a,/b] [--devices mobile,tablet,laptop,large]
//     [--reveal "in"]   class to add to [data-reveal]/.reveal elements, so scroll animations are finished
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, collectErrors, sleep, arg, IPHONE_UA, DESKTOP_UA } from './lib/cdp.mjs';

const args = process.argv.slice(2);
const base = args[0]?.replace(/\/$/, '');
if (!base) { console.log('Usage: node tools/review.mjs <base-url> [--shots folder] [--pages /a,/b] [--devices mobile,tablet,laptop,large]'); process.exit(2); }
const shots = arg(args, '--shots');
const reveal = arg(args, '--reveal') || 'in';
const DEVICES = {
  mobile: { width: 375, height: 740, mobile: true, dpr: 2 },
  tablet: { width: 768, height: 1024, mobile: true, dpr: 2 },
  laptop: { width: 1280, height: 800, mobile: false, dpr: 1 },
  large: { width: 1920, height: 1080, mobile: false, dpr: 1 },
};
const devices = (arg(args, '--devices') || 'mobile,tablet,laptop,large').split(',');
let pages = arg(args, '--pages')?.split(',');
if (!pages) {
  const xml = await (await fetch(base + '/sitemap.xml')).text();
  pages = [...xml.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
  pages.push('/this-page-does-not-exist-404');
}
if (shots) mkdirSync(shots, { recursive: true });

const { send, ev, on, close } = await launch();
const errs = [];
let status = 0;
collectErrors(on, errs);
on((method, p) => { if (method === 'Network.responseReceived' && p.type === 'Document') status = p.response.status; });
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');

const CHECK = `(() => {
  const W = innerWidth, H = innerHeight, out = [];
  const clipped = (el) => { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (/(hidden|clip|auto|scroll)/.test(s.overflowX + s.overflow)) { const r = e.getBoundingClientRect(); if (r.right <= W + 1) return true; } } return false; };
  if (document.documentElement.scrollWidth > W + 1) out.push('page is ' + document.documentElement.scrollWidth + ' px wide');
  const wide = new Set();
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el); if (s.position === 'fixed' || s.display === 'none' || s.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.right > W + 2 && !clipped(el) && !el.closest('[aria-hidden="true"], svg, canvas')) wide.add(el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : '') + ' (' + Math.round(r.right) + ')');
  }
  if (wide.size) out.push('sticks out: ' + [...wide].slice(0, 4).join(', '));
  for (const img of document.images) {
    const r = img.getBoundingClientRect(); if (!r.width) continue;
    const src = (img.getAttribute('src') || '').split('/').slice(-2).join('/');
    if (img.complete && img.naturalWidth === 0) out.push('broken image ' + src);
    if (r.height > H * 1.3) out.push('very tall image ' + src + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (img.naturalWidth && getComputedStyle(img).objectFit === 'fill') { const a = img.naturalWidth / img.naturalHeight, b = r.width / r.height; if (Math.abs(a / b - 1) > .04) out.push('stretched image ' + src + ' (' + a.toFixed(2) + ' shown as ' + b.toFixed(2) + ')'); }
    if (!img.getAttribute('width') || !img.getAttribute('height')) out.push('image without width/height ' + src);
  }
  const small = new Set();
  for (const el of document.querySelectorAll('p, li, a, span, dd, dt, label, button, small, figcaption, td, th, h1, h2, h3, h4')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || el.closest('[aria-hidden="true"], .sr-only, svg')) continue;
    const r = el.getBoundingClientRect(); if (!r.width) continue;
    if (parseFloat(s.fontSize) < 10.5) small.add(Math.round(parseFloat(s.fontSize)) + 'px ' + el.textContent.trim().slice(0, 24));
    if (el.scrollWidth > el.clientWidth + 2 && s.overflow === 'visible' && s.display !== 'inline' && s.whiteSpace !== 'nowrap') out.push('text overflows: ' + el.textContent.trim().slice(0, 40));
  }
  if (small.size) out.push('small text: ' + [...small].slice(0, 3).join(' | '));
  return [...new Set(out)];
})()`;

const report = [];
let n = 0;
for (const name of devices) {
  const d = DEVICES[name];
  await send('Emulation.setDeviceMetricsOverride', { width: d.width, height: d.height, deviceScaleFactor: d.dpr, mobile: d.mobile });
  await send('Emulation.setTouchEmulationEnabled', { enabled: d.mobile, maxTouchPoints: d.mobile ? 5 : 0 });
  await send('Emulation.setUserAgentOverride', { userAgent: d.mobile ? IPHONE_UA : DESKTOP_UA });
  for (const page of pages) {
    errs.length = 0; status = 0;
    await send('Page.navigate', { url: base + page }); await sleep(1800);
    // Scroll through the page so lazy images and reveal animations load, then go back up.
    const h = await ev('document.documentElement.scrollHeight');
    for (let y = 0; y < h; y += d.height * 0.8) { await ev(`scrollTo(0, ${y})`); await sleep(90); }
    await ev(`document.querySelectorAll('[data-reveal], .reveal').forEach((x) => x.classList.add(${JSON.stringify(reveal)})); scrollTo(0, 0)`); await sleep(500);
    const found = await ev(CHECK);
    const is404 = page.includes('404');
    if (is404 && status !== 404) found.unshift(`unknown URL answers ${status}, not 404`);
    if (!is404 && status && status !== 200) found.unshift('HTTP ' + status);
    const real = errs.filter((x) => !(is404 && x.includes(page))); // the 404 itself is expected
    if (real.length) found.push('console: ' + [...new Set(real)].slice(0, 2).join(' | '));
    if (found.length) report.push(`${name.padEnd(6)} ${page}\n   - ${found.join('\n   - ')}`);
    if (shots) {
      const hh = Math.min(await ev('document.documentElement.scrollHeight'), 16000);
      const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 60, captureBeyondViewport: true, clip: { x: 0, y: 0, width: d.width, height: hh, scale: Math.min(1, 520 / d.width) } });
      if (shot?.data) writeFileSync(join(shots, `${name}${page.replace(/\//g, '_') || '_home'}.jpg`), Buffer.from(shot.data, 'base64'));
    }
    n++;
  }
}
close();
console.log(report.length ? report.join('\n') : 'No problems found.');
console.log(`\n${n} page views checked (${pages.length} pages x ${devices.length} devices), ${report.length} with remarks.`);
process.exit(report.length ? 1 : 0);

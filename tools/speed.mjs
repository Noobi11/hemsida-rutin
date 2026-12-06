// speed: mobile performance, like Lighthouse but with Chrome directly.
// Slow 4G and a 4x slower CPU. Measures FCP, LCP (largest content shown), CLS (how much
// the page jumps), number of requests and transferred size.
// Usage: node tools/speed.mjs <base-url> /page /page2 ...
import { launch, sleep } from './lib/cdp.mjs';

const [baseArg, ...pagesArg] = process.argv.slice(2);
if (!baseArg) { console.log('Usage: node tools/speed.mjs <base-url> /page ...'); process.exit(2); }
const base = baseArg.replace(/\/$/, '');
const pages = pagesArg.length ? pagesArg : ['/'];
const { send, ev, on, close } = await launch();
let bytes = 0, reqs = 0;
on((method, p) => { if (method === 'Network.loadingFinished') { bytes += p.encodedDataLength; reqs++; } });
await send('Page.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await send('Emulation.setCPUThrottlingRate', { rate: 4 });
await send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__lcp = 0; window.__cls = 0;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });` });
let bad = 0;
for (const page of pages) {
  bytes = 0; reqs = 0;
  await send('Network.clearBrowserCache');
  await send('Page.navigate', { url: base + page }); await sleep(12000);
  const r = await ev(`({ lcp: Math.round(__lcp), cls: +__cls.toFixed(3), fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0) })`);
  const grade = (v, good, ok) => v <= good ? 'good' : v <= ok ? 'ok' : 'POOR';
  if (r.lcp > 4000 || r.cls > 0.25) bad++;
  console.log(`${page.padEnd(30)} FCP ${(r.fcp / 1000).toFixed(1)} s | LCP ${(r.lcp / 1000).toFixed(1)} s (${grade(r.lcp, 2500, 4000)}) | CLS ${r.cls} (${grade(r.cls, 0.1, 0.25)}) | ${reqs} requests | ${(bytes / 1024).toFixed(0)} KB`);
}
close();
process.exit(bad ? 1 : 0);

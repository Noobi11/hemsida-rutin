// Small Chrome DevTools Protocol helper for the tools in this folder.
// Needs Node 22 or later (global WebSocket and fetch).
// Set CHROME_PATH if Chrome or Edge is not found.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

export const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
export const DESKTOP_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function findChrome() {
  const c = CANDIDATES.find((p) => p && existsSync(p));
  if (!c) throw new Error('Chrome or Edge not found. Set CHROME_PATH to the browser executable.');
  return c;
}

/** Start headless Chrome and connect to its first page. Returns { send, ev, on, close }. */
export async function launch({ port = 9300 + Math.floor(Math.random() * 600), extraArgs = [] } = {}) {
  const prof = mkdtempSync(join(tmpdir(), 'cdp-'));
  const proc = spawn(findChrome(), ['--headless=new', `--remote-debugging-port=${port}`, '--hide-scrollbars', `--user-data-dir=${prof}`, ...extraArgs, 'about:blank']);
  let list;
  for (let i = 0; i < 75 && !list; i++) {
    try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch { await sleep(200); }
  }
  if (!list) { proc.kill(); throw new Error('Chrome did not start.'); }
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
    if (m.method) for (const fn of listeners) fn(m.method, m.params);
  });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  const on = (fn) => listeners.push(fn);
  const close = () => { ws.close(); proc.kill(); };
  return { send, ev, on, close };
}

/** Collect console errors, uncaught exceptions and failed loads into the given array. */
export function collectErrors(on, errs, { ignore = /favicon/ } = {}) {
  on((method, p) => {
    if (method === 'Runtime.exceptionThrown') errs.push(p.exceptionDetails.exception?.description?.split('\n')[0] || p.exceptionDetails.text);
    if (method === 'Runtime.consoleAPICalled' && p.type === 'error') errs.push(p.args.map((a) => a.value ?? a.description).join(' '));
    if (method === 'Log.entryAdded' && p.entry.level === 'error' && !ignore.test(p.entry.url || '')) errs.push(`${p.entry.text} ${p.entry.url || ''}`.trim());
  });
}

export function arg(args, key) { const i = args.indexOf(key); return i >= 0 ? args[i + 1] : null; }

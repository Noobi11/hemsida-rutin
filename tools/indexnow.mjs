// IndexNow: tells Bing (and so ChatGPT search), Yandex, Seznam, Naver and others which pages
// changed, so they crawl them at once. Google does not use IndexNow; it reads sitemap.xml. (lesson 79)
//
// Setup, once per site:
//   1. Make a key: node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
//   2. Put a file <key>.txt with the key as its only text in the build folder (public/, dist/ ...).
//   3. Copy this file to the site's scripts/ and add "indexnow": "node scripts/indexnow.mjs public".
//
// Run after every push that changes pages, once the deploy is live:
//   node tools/indexnow.mjs <build-folder> [--all] [--state file]
// It reads the pages from sitemap.xml and sends only pages whose HTML changed since the last run
// (hashes in indexnow-sent.json, next to the build folder). Commit that file after each run.
// --all sends every page in the sitemap.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const all = args.includes('--all') && args.splice(args.indexOf('--all'), 1);
const stateArg = opt('--state');
const pub = resolve(args[0] || ['public', 'dist', 'out', 'build'].find((d) => existsSync(d)) || '.');
const stateFile = stateArg ? resolve(stateArg) : join(dirname(pub), 'indexnow-sent.json');

const keyFile = readdirSync(pub).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error(`No IndexNow key file (32 hex characters + .txt) in ${pub}. See the setup at the top.`);
const key = keyFile.slice(0, -4);

const urls = [...readFileSync(join(pub, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urls.length) throw new Error('No <loc> in sitemap.xml');
const host = new URL(urls[0]).host;
const fileFor = (url) => {
  const p = decodeURIComponent(new URL(url).pathname).slice(1);
  const tries = p === '' ? ['index.html'] : p.endsWith('/') ? [`${p}index.html`] : [`${p}.html`, `${p}/index.html`, p];
  return tries.map((t) => join(pub, t)).find((f) => existsSync(f));
};
const sent = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {};
const hashes = {};
for (const url of urls) {
  const f = fileFor(url);
  if (f) hashes[url] = createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16);
  else console.warn('No built file for', url, '(sent anyway with --all)');
}
const changed = urls.filter((u) => all ? true : hashes[u] && sent[u] !== hashes[u]);
// Pages sent before that are no longer in the sitemap: removed or redirected. Send them once more, so the redirect is found.
const gone = Object.keys(sent).filter((u) => !urls.includes(u));
if (!changed.length && !gone.length) { console.log('IndexNow: no changed pages.'); process.exit(0); }

// The key file must be live before the search engines check it.
const keyUrl = `https://${host}/${keyFile}`;
const live = await fetch(keyUrl).then((r) => (r.ok ? r.text() : '')).catch(() => '');
if (live.trim() !== key) throw new Error(`${keyUrl} is not live yet. Wait for the deploy and run again.`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: keyUrl, urlList: [...changed, ...gone] }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${changed.length} page(s) and ${gone.length} removed:\n  ${[...changed, ...gone].join('\n  ')}`);
if (res.status === 200 || res.status === 202) {
  const done = Object.fromEntries(changed.filter((u) => hashes[u]).map((u) => [u, hashes[u]]));
  const next = Object.fromEntries(Object.entries({ ...sent, ...done }).filter(([u]) => !gone.includes(u)));
  writeFileSync(stateFile, `${JSON.stringify(next, null, 2)}\n`);
  console.log('Commit', stateFile);
} else {
  process.exitCode = 1;
}

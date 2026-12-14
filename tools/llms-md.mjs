// llms-md: makes the AI copies of a built site (llmstxt.org). Lesson 70.
//  - a markdown copy of every page that llms.txt links to:
//      /tjanster        -> tjanster.md
//      /guider/hall/    -> guider/hall/index.html.md
//      /                -> index.html.md
//  - llms-full.txt: the top of llms.txt (name, summary, facts) and the text of all those pages
//  - <link rel="alternate" type="text/markdown"> in the <head> of each page, so tools find the copy
// It takes the text in <main> (or <body> without header, nav and footer) and converts it to
// markdown. No dependencies. Run it after the build, on the build folder. It is safe to run again.
// Copy this file into the site's scripts/ folder and add it to the build command.
//
// Usage: node llms-md.mjs <build-folder> <site-url>
//   node scripts/llms-md.mjs dist https://example.se
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [root, siteArg] = process.argv.slice(2);
if (!root || !siteArg) { console.log('Usage: node llms-md.mjs <build-folder> <site-url>'); process.exit(2); }
const site = siteArg.replace(/\/$/, '');
const llmsFile = join(root, 'llms.txt');
if (!existsSync(llmsFile)) { console.log(`No llms.txt in ${root}. Write llms.txt first (lesson 18).`); process.exit(1); }
const llms = readFileSync(llmsFile, 'utf8').replace(/\r\n/g, '\n');

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', aring: 'å', auml: 'ä', ouml: 'ö', Aring: 'Å', Auml: 'Ä', Ouml: 'Ö', eacute: 'é', times: '×', middot: '·', copy: '©', shy: '' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);
const abs = (href) => (href.startsWith('/') ? site + href : href);

function toMarkdown(html) {
  let h = html.match(/<main[\s>][\s\S]*?<\/main>/i)?.[0]
    ?? (html.match(/<body[\s\S]*?<\/body>/i)?.[0] ?? html).replace(/<(header|nav|footer)[\s>][\s\S]*?<\/\1>/gi, '');
  h = h
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|svg|noscript|template|form|iframe|video|picture|nav|select)[\s>][\s\S]*?<\/\1>/gi, '')
    .replace(/<(?:img|br|hr|input|source|wbr)\b[^>]*aria-hidden="true"[^>]*>/gi, '') // void elements: no closing tag
    .replace(/<((?!(?:img|br|hr|input|source|wbr)\b)[a-z0-9]+)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]*class="[^"]*\b(skip-link|mobil|mobile|mobile-only)\b[^"]*"[^>]*>[\s\S]*?<\/[a-z]+>/gi, '')
    .replace(/\s+/g, ' ');
  h = h
    .replace(/<h([1-6])[^>]*>(.*?)<\/h\1>/gi, (_, n, t) => `\n\n${'#'.repeat(+n)} ${t.replace(/<[^>]+>/g, '').trim()}\n\n`)
    .replace(/<a\s[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, (_, href, t) => {
      const text = t.replace(/<[^>]+>/g, '').trim();
      return !text ? '' : href.startsWith('#') || href.startsWith('javascript') ? text : `[${text}](${abs(href)})`;
    })
    // A bold label shown as a block by CSS ("<b>Short answer</b>The answer") needs a space after it.
    .replace(/<(strong|b)(\s[^>]*)?>(.*?)<\/\1>([\p{L}\d])?/giu, (_, _t, _a, t, next) => (t.trim() ? `**${t.trim()}**${next ? ' ' + next : ''}` : next ?? ''))
    .replace(/<(em|i)(\s[^>]*)?>(.*?)<\/\1>/gi, (_, _t, _a, t) => (t.trim() ? `*${t.trim()}*` : ''))
    .replace(/<summary[^>]*>(.*?)<\/summary>/gi, '\n\n**$1**\n\n')
    .replace(/<dt[^>]*>(.*?)<\/dt>/gi, '\n\n**$1**\n')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/t[hd]>\s*<t[hd][^>]*>/gi, ' | ')
    .replace(/<tr[^>]*>\s*<t[hd][^>]*>/gi, '\n| ')
    .replace(/<\/t[hd]>\s*<\/tr>/gi, ' |')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|div|section|article|ul|ol|dl|dd|table|blockquote|details|figure|figcaption|header|footer|aside)[^>]*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');
  return decode(h)
    .split('\n').map((l) => l.trim()).join('\n')
    .replace(/^-$/gm, '') // a list item that holds blocks (a price card) leaves an empty "-"
    .replace(/\n{3,}/g, '\n\n')
    .replace(/(\n- [^\n]*)\n\n(?=- )/g, '$1\n')
    .trim();
}

// The pages that llms.txt links to, in llms.txt order, without duplicates.
const paths = [...new Set([...llms.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)]
  .map((m) => m[1]).filter((u) => u.startsWith(site + '/') || u === site)
  .map((u) => u.slice(site.length).split('#')[0] || '/')
  .filter((p) => !/\.\w+$/.test(p)))];

const found = (p) => {
  const clean = p.replace(/^\/|\/$/g, '');
  const tries = clean ? [`${clean}.html`, `${clean}/index.html`] : ['index.html'];
  return tries.map((t) => join(root, t)).find(existsSync);
};
const mdPath = (p) => (p === '/' ? 'index.html.md' : p.endsWith('/') ? `${p.slice(1)}index.html.md` : `${p.slice(1)}.md`);

const parts = [];
const missing = [];
for (const p of paths) {
  const file = found(p);
  if (!file) { missing.push(p); continue; }
  let html = readFileSync(file, 'utf8');
  // The page's H1 is the title of the copy. Without an H1, the <title> is.
  let body = toMarkdown(html);
  let title = body.match(/^# (.*)$/m)?.[1];
  if (title) body = body.replace(/^# .*$\n*/m, '').trim();
  else title = decode(html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim() ?? p);
  const md = `# ${title}\n\nSource: ${site}${p}\n\n${body}\n`;
  writeFileSync(join(root, mdPath(p)), md);
  parts.push(md.trim());
  const link = `<link rel="alternate" type="text/markdown" href="/${mdPath(p)}">`;
  if (!html.includes('type="text/markdown"')) {
    html = html.replace(/<\/head>/i, `${link}</head>`);
    writeFileSync(file, html);
  }
}

// The top of llms.txt: the H1, the summary and the facts, until the first link section.
const intro = llms.split(/\n## /)[0].trim();
writeFileSync(join(root, 'llms-full.txt'), [intro, ...parts].join('\n\n---\n\n') + '\n');
console.log(`llms-md: ${parts.length} markdown copies and llms-full.txt in ${root}`);
if (missing.length) console.log(`  no HTML file for: ${missing.join(', ')}`);

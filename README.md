# hemsida-rutin: the website routine

A checklist, lessons, code snippets and test tools for every website we build.
Claude Code reads it through a skill, once per project: after the main build, when the
bug-fixing phase starts, or before launch.

The most important rule: **no scroll twitch on phones.** See section 0 in `ROUTINE.md`.

## Contents

| Path | What it is |
|---|---|
| `ROUTINE.md` | The checklist: before you build, while you build, before launch, after launch |
| `LESSONS.md` | Every lesson, with the site where it came from. Add new ones at the end |
| `snippets/` | Code to copy: viewport lock, head basics, background video, robots.txt, vercel.json, llms.txt, JSON-LD, favicon set |
| `tools/mobile-test.mjs` | Finds the scroll twitch: emulates an iPhone and toggles the address bar height while it scrolls |
| `tools/review.mjs` | Every page from the sitemap on four devices: overflow, broken or stretched images, small text, console errors, 404 status |
| `tools/seo.py` | Built HTML: h1, canonical, og:image, lang, JSON-LD, alt text, `#` links, thin pages, broken links, noindex pages in the sitemap, robots.txt blocks, robots/sitemap/llms.txt/llms-full.txt |
| `tools/llms-md.mjs` | After the build: a markdown copy of every page in `llms.txt`, `llms-full.txt`, and the `text/markdown` link in each page |
| `tools/titles.py` | Built HTML: title and description length, duplicates, same site name at the end |
| `tools/overlap.py` | Built HTML: pages that are almost copies of each other (city pages, product pages) |
| `tools/speed.mjs` | FCP, LCP, CLS, requests and size on slow 4G |
| `tools/indexnow.mjs` | After each deploy: sends the changed pages from the sitemap to IndexNow (Bing, ChatGPT search) |
| `skills/website-routine/` | The Claude Code skill that loads the routine |

## Install in Claude Code

As a plugin (you need read access to this repo):

```
/plugin marketplace add Noobi11/hemsida-rutin
/plugin install website-routine@hemsida-rutin
```

Or as a personal skill: clone the repo and copy `skills/website-routine` to
`~/.claude/skills/website-routine`. Then write the clone path in the local rules file below.

Optional: make `~/.claude/website-routine.local.md` with your own rules (where client repos
live, what needs approval, hosting habits). The skill reads it. It is never committed.

## Use the tools without Claude

Needs Node 22 or later, Python 3.11 or later, and Chrome or Edge. No packages.
Set `CHROME_PATH` if the browser is not found.

```bash
node tools/mobile-test.mjs http://localhost:3000 / /services /contact
node tools/review.mjs https://test-address.vercel.app --shots shots
node tools/llms-md.mjs out https://example.com
python tools/seo.py out --routes auth,dashboard
node tools/indexnow.mjs public
python tools/titles.py out
python tools/overlap.py out
node tools/speed.mjs https://test-address.vercel.app /
```

All tools exit with code 1 when they find a problem, so you can use them in CI.

## Add a lesson

After a large fix: add it to the end of `LESSONS.md`, add or change the step in `ROUTINE.md`,
and fix the snippet or tool if it was wrong. One commit per lesson. Keep keys, passwords and
private client data out of the repo.

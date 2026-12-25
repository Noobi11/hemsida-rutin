---
name: website-routine
description: Use ONCE per website project, at one of these points - the main build of a website or landing page is done, the bug-fixing phase starts, or the site is about to launch - or when the user asks for the website routine or checklist. Do not use it for every small website change. Gives the checklist for SEO, GEO (llms.txt, AI crawlers), site name and favicon in Google, accessibility, mobile scroll twitch, video, menus, forms and launch, plus test tools.
---

# Website routine

The repo root is two folders above this file. If this skill was copied to `~/.claude/skills`, the
root is the clone path in the local rules file (see step 2). The root holds:

- `ROUTINE.md`: the checklist. Read it before you start, and follow it.
- `LESSONS.md`: why each step exists. Read the lesson when a step is not clear.
- `snippets/`: code to copy (viewport lock, head basics, background video, robots.txt,
  vercel.json, llms.txt, JSON-LD, favicon set).
- `tools/`: test tools and `indexnow.mjs` (Node 22+ and Python 3.11+, no packages needed).

## When to use it

Once per project, not at every change. It costs time and usage. Use it at one of these points:

- the main build is done,
- the bug-fixing phase starts, or
- the site is about to launch.

Also use it when the owner asks for it. If you already ran it in this project or session, do
not run it again. Run only the tools again when you need to check a fix.

## What to do

1. Read `ROUTINE.md` in full, one time.
2. Read the local rules file if it exists: `~/.claude/website-routine.local.md`. Its rules come
   before the routine (for example: where client repos live, what needs approval).
3. Section 0 (the scroll twitch) is not optional. Every screen-tall element uses the locked
   `--vp` height from `snippets/viewport-lock.html`. Never vh, svh, dvh or innerHeight.
4. On an existing site, first report which steps are missing. Fix only what the owner agrees to.
5. Before you say a site is ready, run the tools and show the output:
   - `node <root>/tools/mobile-test.mjs <url> <every page>` (must show no TWITCH)
   - `node <root>/tools/review.mjs <url>`
   - `python <root>/tools/seo.py <build-folder>` and `python <root>/tools/titles.py <build-folder>`
   - `python <root>/tools/overlap.py <build-folder>` (pages that are almost copies of each other)
   - `node <root>/tools/speed.mjs <url> /`
   On Windows Git Bash, put `MSYS_NO_PATHCONV=1` in front of the Node commands.
6. Never push a site live without the owner's approval.

## Keep the routine up to date

After a large fix, a bug that took time, or a new rule from the owner:

1. Add a lesson at the end of `LESSONS.md` (number, rule, date, site, what happened, fix).
2. If it changes what to do, add or change a step in `ROUTINE.md` with the lesson number.
3. If a snippet or tool was wrong, fix it in the repo.
4. Write the change in the git clone of the repo, not in a plugin cache folder. The local rules
   file says where the clone is. If you do not know, ask.
5. Commit. Push only when the owner says so.

Write in short, clear English. Do not put passwords, keys or private client data in the repo.

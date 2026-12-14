# titles: checks titles and descriptions of every built page: missing, length, duplicates,
# and that every title ends with the same site name ("... | Name").
# Usage: python tools/titles.py [build-folder] [--all]   (--all prints every page, not only those with remarks)
import collections, glob, html, os, re, sys

sys.stdout.reconfigure(encoding='utf-8')
pos = [a for a in sys.argv[1:] if not a.startswith('--')]
root = pos[0] if pos else next((d for d in ('dist', 'out', 'build') if os.path.isdir(d)), None)
if not root:
    sys.exit('No build folder found. Give the folder: python tools/titles.py out')
rows = []
for f in glob.glob(f'{root}/**/*.html', recursive=True):
    t = open(f, encoding='utf8').read()
    # 404 pages and noindex pages are not in search results, so their titles do not count.
    if os.path.basename(f) in ('404.html', '_not-found.html') or re.search(r'<meta[^>]+name="robots"[^>]+noindex', t):
        continue
    m = re.search(r'<title>(.*?)</title>', t, re.S)
    ti = html.unescape(m.group(1)).strip() if m else ''
    d = re.search(r'<meta name="description" content="([^"]*)"', t)
    rows.append((os.path.relpath(f, root).replace(os.sep, '/'), ti, html.unescape(d.group(1)) if d else ''))
tc = collections.Counter(r[1] for r in rows)
dc = collections.Counter(r[2] for r in rows)
suffix = collections.Counter(r[1].rsplit(' | ', 1)[1] for r in rows if ' | ' in r[1]).most_common(1)
site = suffix[0][0] if suffix else None
bad = 0
for p, ti, d in sorted(rows):
    issues = []
    if not ti: issues.append('no title')
    elif len(ti) > 62: issues.append(f'title {len(ti)} chars')  # Bing warns over 70, Google cuts near 60 (lesson 72)
    # The home page may start with the name instead ("Name | What it is"), as Google suggests.
    home = p in ('index.html',)
    if ti and site and not ti.endswith(' | ' + site) and ti != site and not (home and ti.startswith(site + ' | ')):
        issues.append(f'title does not end with "| {site}"')
    if not d: issues.append('no description')
    elif len(d) > 155: issues.append(f'description {len(d)} chars')
    elif len(d) < 100: issues.append(f'short description {len(d)}')
    if ti and tc[ti] > 1: issues.append('duplicate title')
    if d and dc[d] > 1: issues.append('duplicate description')
    if issues: bad += 1
    if issues or '--all' in sys.argv:
        print(f'{p} | {", ".join(issues) or "ok"} | {ti} | {d}')
print(len(rows), 'pages,', bad, 'with remarks', f'(site name: {site})' if site else '')
sys.exit(1 if bad else 0)

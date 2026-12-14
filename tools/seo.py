# seo: checks every built HTML page.
# Reports: not exactly one h1, no canonical, no og:image, no lang, broken JSON-LD,
# images without alt, links with '#' to sections, thin pages, and broken internal links.
# Usage: python tools/seo.py [build-folder]   (default: the first of dist, out, build that exists)
import glob, html, json, os, re, sys

sys.stdout.reconfigure(encoding='utf-8')
root = sys.argv[1] if len(sys.argv) > 1 else next((d for d in ('dist', 'out', 'build') if os.path.isdir(d)), None)
if not root:
    sys.exit('No build folder found. Build the site, or give the folder: python tools/seo.py out')
pages = {}
for f in glob.glob(f'{root}/**/*.html', recursive=True):
    p = '/' + os.path.relpath(f, root).replace(os.sep, '/').replace('index.html', '').removesuffix('.html')
    pages[p.rstrip('/') or '/'] = open(f, encoding='utf8').read()
files = {'/' + os.path.relpath(f, root).replace(os.sep, '/') for f in glob.glob(f'{root}/**/*', recursive=True) if os.path.isfile(f)}
bad = 0
for p, t in sorted(pages.items()):
    if p in ('/404', '/_not-found', '/404.html'):
        continue
    body = re.sub(r'<script.*?</script>|<style.*?</style>|<noscript.*?</noscript>', '', t, flags=re.S)
    issues = []
    h1 = len(re.findall(r'<h1[\s>]', body))
    if h1 != 1: issues.append(f'{h1} h1')
    if 'rel="canonical"' not in t: issues.append('no canonical')
    if 'property="og:image"' not in t: issues.append('no og:image')
    if not re.search(r'<html[^>]*\blang=', t): issues.append('no lang on <html>')
    if 'name="description"' not in t: issues.append('no description')
    for m in re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S):
        try: json.loads(html.unescape(m))
        except Exception: issues.append('broken JSON-LD')
    noalt = re.findall(r'<img(?![^>]*\balt=)[^>]*src="([^"]+)"', body)
    if noalt: issues.append('img without alt: ' + ', '.join(noalt[:2]))
    # Bing counts alt="" as missing; allow it only on decorative images with aria-hidden (lesson 72).
    emptyalt = [m for m in re.findall(r'<img\b[^>]*>', body) if re.search(r'\balt=""', m) and 'aria-hidden="true"' not in m]
    if emptyalt: issues.append(f'{len(emptyalt)} img with empty alt and no aria-hidden')
    # '/#section' links point at a section of another page: use a real URL (lesson 12).
    # '#id' is fine when the id is on this page (a table of contents); otherwise it is broken.
    ids = set(re.findall(r'\bid="([^"]+)"', body))
    hashlinks = sorted(h for h in set(re.findall(r'href="(/[\w/-]*#[\w-]+|#[\w-]+)"', body))
                       if not (h.startswith('#') and h[1:] in ids))
    if hashlinks: issues.append('# links (use real URLs): ' + ', '.join(hashlinks[:3]))
    words = len(re.findall(r'\w+', html.unescape(re.sub(r'<[^>]+>', ' ', body))))
    if words < 250: issues.append(f'thin page ({words} words)')
    for href in set(re.findall(r'href="(/[^"#?]*)', body)):
        h = href.rstrip('/') or '/'
        if h not in pages and href not in files and h + '.html' not in files and not h.startswith(('/_next', '/_astro', '/assets')):
            issues.append('broken link ' + href)
    if issues:
        bad += 1
        print(p, '|', '; '.join(issues))
for need in ('/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt'):
    if need not in files: print('MISSING', need); bad += 1
print(len(pages), 'pages,', bad, 'with remarks')
sys.exit(1 if bad else 0)

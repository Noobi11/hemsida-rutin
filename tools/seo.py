# seo: checks every built HTML page.
# Reports: not exactly one h1, no canonical, no og:image, no lang, broken JSON-LD,
# images without alt, links with '#' to sections, thin pages, broken internal links,
# noindex pages that are in the sitemap, WebSite JSON-LD off the home page,
# forms without WebMCP attributes, names, labels or autocomplete, CDN scripts without integrity,
# and a robots.txt that blocks everything or blocks AI search bots.
# Usage: python tools/seo.py [build-folder] [--routes auth,dropmap]   (no leading / : Git Bash rewrites it)
#   --routes: paths the server answers that are not files (Express, rewrites); links to them are ok.
#   Paths under a Disallow line in robots.txt are also treated as server routes.
import glob, html, json, os, re, sys

sys.stdout.reconfigure(encoding='utf-8')
args = sys.argv[1:]
routes = []
if '--routes' in args:
    i = args.index('--routes'); routes = ['/' + r.strip('/') for r in args[i + 1].split(',') if r.strip('/')]; del args[i:i + 2]
root = args[0] if args else next((d for d in ('dist', 'out', 'build') if os.path.isdir(d)), None)
if not root:
    sys.exit('No build folder found. Build the site, or give the folder: python tools/seo.py out')
pages = {}
for f in glob.glob(f'{root}/**/*.html', recursive=True):
    p = '/' + os.path.relpath(f, root).replace(os.sep, '/').replace('index.html', '').removesuffix('.html')
    pages[p.rstrip('/') or '/'] = open(f, encoding='utf8').read()
files = {'/' + os.path.relpath(f, root).replace(os.sep, '/') for f in glob.glob(f'{root}/**/*', recursive=True) if os.path.isfile(f)}
robots = open(f'{root}/robots.txt', encoding='utf8').read() if os.path.isfile(f'{root}/robots.txt') else ''
routes += [d for d in re.findall(r'(?im)^\s*Disallow:\s*(/\S+)', robots)]
sitemap = open(f'{root}/sitemap.xml', encoding='utf8').read() if os.path.isfile(f'{root}/sitemap.xml') else ''
inmap = {re.sub(r'^https?://[^/]+', '', u).rstrip('/') or '/' for u in re.findall(r'<loc>([^<]+)</loc>', sitemap)}
bad = 0
noindex = []
for p, t in sorted(pages.items()):
    # 404 pages and search console verification files are not content.
    if p in ('/404', '/_not-found', '/404.html') or re.match(r'/(google[0-9a-f]+|BingSiteAuth|yandex_[0-9a-f]+)$', p):
        continue
    # A noindex page is not checked as content, but it must not be in the sitemap.
    if re.search(r'<meta[^>]+name="robots"[^>]+noindex', t):
        noindex.append(p)
        if p in inmap: print(p, '| noindex, but listed in sitemap.xml'); bad += 1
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
        try: data = json.loads(html.unescape(m))
        except Exception: issues.append('broken JSON-LD'); continue
        # WebSite JSON-LD only on the home page (lesson 1).
        if p != '/' and '"WebSite"' in json.dumps(data): issues.append('WebSite JSON-LD off the home page')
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
    # Forms for AI agents (declarative WebMCP, lessons 71 and 83): toolname + tooldescription together,
    # every field has a name, and a <label>, aria-label or toolparamdescription. Personal fields get autocomplete.
    labels = set(re.findall(r'<label[^>]*\bfor="([^"]+)"', body))
    for form in re.findall(r'<form\b.*?</form>', body, re.S):
        tag = re.match(r'<form\b[^>]*>', form).group(0)
        tn, td = 'toolname=' in tag, 'tooldescription=' in tag
        if not tn and not td: issues.append('form without toolname/tooldescription')
        elif tn != td: issues.append('form has only one of toolname/tooldescription')
        for fld in re.findall(r'<(?:input|textarea|select)\b[^>]*>', form):
            if re.search(r'type="(hidden|submit|button|reset|image)"', fld): continue
            name = re.search(r'\bname="([^"]+)"', fld)
            if not name: issues.append('form field without name'); continue
            fid = re.search(r'\bid="([^"]+)"', fld)
            inlabel = re.search(r'<label\b[^>]*>(?:(?!</label>).)*' + re.escape(fld), form, re.S)
            if not (fid and fid.group(1) in labels) and not inlabel and 'aria-label' not in fld and 'toolparamdescription=' not in fld:
                issues.append(f'field "{name.group(1)}" without label or toolparamdescription')
            if re.search(r'type="(email|tel)"|name="(name|namn|email|e-post|phone|telefon)"', fld) and not re.search(r'autocomplete=', fld, re.I):
                issues.append(f'field "{name.group(1)}" without autocomplete')
    # Scripts from a public CDN need integrity + crossorigin (subresource integrity).
    cdn = [u for u in re.findall(r'<script[^>]*\bsrc="(https://(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)[^"]*)"(?![^>]*integrity)', t)]
    if cdn: issues.append('CDN script without integrity: ' + cdn[0])
    words = len(re.findall(r'\w+', html.unescape(re.sub(r'<[^>]+>', ' ', body))))
    if words < 250: issues.append(f'thin page ({words} words)')
    for href in set(re.findall(r'href="(/[^"#?]*)', body)):
        h = href.rstrip('/') or '/'
        if h not in pages and href not in files and h + '.html' not in files and not h.startswith(('/_next', '/_astro', '/assets')) \
                and not any(h == r.rstrip('/') or h.startswith(r.rstrip('/') + '/') for r in routes):
            issues.append('broken link ' + href)
    if issues:
        bad += 1
        print(p, '|', '; '.join(issues))
for need in ('/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt'):
    if need not in files: print('MISSING', need); bad += 1
# robots.txt: "Disallow: /" for every bot is right only on a test address (lesson 62).
# AI search bots must not be blocked, or the site is not in ChatGPT, Claude or Perplexity answers (lesson 19).
groups = re.split(r'(?im)^(?=\s*User-agent:)', robots)
for g in groups:
    agents = [a.strip().lower() for a in re.findall(r'(?im)^\s*User-agent:\s*(.+)$', g)]
    if agents and re.search(r'(?im)^\s*Disallow:\s*/\s*$', g):
        ai = [a for a in agents if a == '*' or re.search(r'gpt|oai-|chatgpt|claude|anthropic|perplexity|bingbot|google-extended|applebot', a)]
        if ai: print('robots.txt blocks', ', '.join(ai), '(ok only on a test address)'); bad += 1
if noindex: print('noindex (not checked):', ', '.join(noindex))
print(len(pages), 'pages,', bad, 'with remarks')
sys.exit(1 if bad else 0)

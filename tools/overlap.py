"""overlap: finds pages in a build folder that are almost copies of each other. Lesson 90.

City, region and product pages that say the same with another name count as doorway pages for Google.
The tool compares the text in <main> (or <body> without header, nav and footer) in groups of five words
and shows how much of the shorter page is also on the other page.

    python tools/overlap.py <build-folder> [subfolder ...] [--max 50]

    python tools/overlap.py dist                      pages in the same folder are compared
    python tools/overlap.py dist it-konsult hemsidor  only these folders, also with each other

Over 80 % is a copy. Under 50 % is the goal for city pages. Prices and other parts that must be the same
raise the number, so read the repeated text before you decide. Exit code 1 when a pair is over --max.
"""
import argparse, html, re, sys
from itertools import combinations
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
N = 5


def words(path):
    s = path.read_text(encoding="utf-8", errors="replace")
    m = re.search(r"<main[\s>].*?</main>", s, re.S | re.I)
    s = m.group(0) if m else re.sub(r"<(head|header|nav|footer)\b.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<(script|style|svg|template|noscript)\b.*?</\1>", " ", s, flags=re.S | re.I)
    return re.findall(r"\w+", html.unescape(re.sub(r"<[^>]+>", " ", s)).lower())


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("build", type=Path)
    a.add_argument("folders", nargs="*")
    a.add_argument("--max", type=float, default=50)
    o = a.parse_args()
    if not o.build.is_dir():
        a.error(f"no such folder: {o.build}")
    roots = [o.build / f for f in o.folders] or [o.build]
    for r in roots:
        if not r.is_dir():
            a.error(f"no such folder: {r}")
    pages = {}
    for f in sorted({f for r in roots for f in r.rglob("*.html")}):
        w = words(f)
        if len(w) >= 40:
            pages[f] = {tuple(w[i:i + N]) for i in range(len(w) - N + 1)}
    key = (lambda f: "all") if o.folders else (lambda f: f.parent.parent if f.name == "index.html" else f.parent)
    pairs = []
    for x, y in combinations(pages, 2):
        if key(x) == key(y):
            pairs.append((100 * len(pages[x] & pages[y]) / min(len(pages[x]), len(pages[y])), x, y))
    pairs.sort(key=lambda p: -p[0])
    high = [p for p in pairs if p[0] > o.max]
    for v, x, y in high[:25] or pairs[:3]:
        print(f"{v:5.0f} %  {x.relative_to(o.build).as_posix()}  {y.relative_to(o.build).as_posix()}")
    if pairs:
        print(f"{len(pages)} pages, {len(pairs)} pairs, average {sum(p[0] for p in pairs) / len(pairs):.0f} %, "
              f"{len(high)} over {o.max:g} %")
    else:
        print("Nothing to compare.")
    return 1 if high else 0


if __name__ == "__main__":
    sys.exit(main())

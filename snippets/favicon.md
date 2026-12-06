# Favicon and logo set (lessons 3–5)

## Files

| File | Size | Notes |
|---|---|---|
| `favicon.ico` | 16, 32, 48 in one file | In the site root. Google and old browsers ask for it. |
| `icon.svg` | square viewBox | Sharp in every tab. Transparent background. |
| `icon-48.png`, `icon-96.png`, `icon-192.png` | 48, 96, 192 | Google uses multiples of 48 px. |
| `apple-touch-icon.png` | 180x180 | Solid background (iOS shows black behind transparency). No rounded corners. |
| `logo-512.png` | 512x512 | Organization logo in JSON-LD. Square. |
| `og.png` | 1200x630 | Share image. One per language if the text differs. |

The icon is square and centred, with a small margin. Google crops it to a circle, so keep the
mark inside the middle 80 %. Never stretch a wide logo into a square: put it in a square with
space around it, or use only the symbol.

## Head tags

```html
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/icon.svg" type="image/svg+xml" />
<link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96" />
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
```

Next.js App Router: put `icon.svg`, `apple-icon.png` and `favicon.ico` in `app/`. Next adds the
tags to every route.

## Make the PNG and ICO files from the SVG

With headless Chrome or Edge (render large, then scale down; small window sizes render badly):

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --hide-scrollbars --default-background-color=00000000 --window-size=1024,1024 --screenshot=icon-1024.png "file:///C:/path/icon.svg"
```

Then with Python and Pillow:

```python
from PIL import Image
big = Image.open("icon-1024.png")
for s in (48, 96, 192, 512):
    big.resize((s, s), Image.LANCZOS).save(f"icon-{s}.png")
big.save("favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
```

## Check

- The tab icon is sharp on a light and a dark browser theme.
- The Google result shows the icon after the next crawl (it can take weeks, lesson 24).
- `https://example.com/favicon.ico` answers 200.

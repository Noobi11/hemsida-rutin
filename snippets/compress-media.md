# Compress images and video (lesson 33, 34)

Both commands remove all metadata (EXIF, XMP, encoder notes), so no file shows the tool that made it.
Give files descriptive names in the site's language, without tool names: `blastring-blasterskap.webp`, not `gemini-123.png`.

## Images (sharp, Node)

Resize to about 2x the size on screen, then WebP. Logos keep alpha.

```js
// npm i --no-save sharp
const sharp = require('sharp');
await sharp('in.jpg').resize({ width: 1024 }).webp({ quality: 78 }).toFile('out.webp');
await sharp('logo.png').resize({ height: 192 }).webp({ quality: 90, alphaQuality: 100 }).toFile('logo.webp');
```

Favicons: `png({ compressionLevel: 9, palette: true })`. Share image: 1200x630 with a solid background (a transparent PNG shows black on some platforms).

## Background video (ffmpeg)

`npx ffmpeg-static` gives a binary without a system install. No audio, no metadata, faststart:

```sh
ffmpeg -i in.mp4 -an -map_metadata -1 -map_chapters -1 -c:v libx264 -preset slow -crf 27 \
  -pix_fmt yuv420p -movflags +faststart -fflags +bitexact -flags:v +bitexact out.mp4
# Mobile copy: add -vf scale=720:1280
```

CRF 27 halved a 10 s 1080p hero video (6.2 MB to 3.1 MB) with no visible change under a dark overlay.

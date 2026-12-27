# Jurassic Learning logo and site icons

**Owner rule, 23 Dec 2026: use only the official badge.** Never redraw, generate or enlarge it.

Official file: `jurassic-english-logo-200.png` (200 x 178, SHA-256 starts `1e674b75`), from the approved Google Drive folder.
A larger master was not available, so no file here shows the badge above 200 px.

| File | Made from the official file |
|---|---|
| `public/jurassic-english-logo-200.png` | Exact copy. The Organization logo in the structured data |
| `public/favicon*.png`, `favicon.ico`, `apple-touch-icon.png` | Reduced by `official-icons.sh <logo> <public folder>` |
| `public/favicon.svg` | The official file embedded unchanged |
| `public/icon-192.png`, `icon-512.png` | Reduced to 192 px; 200 px badge centred on a clear 512 px canvas |
| `public/images/og/*.jpg` | Official badge at 200 px on the navy panel |

The lettering cannot be read at 16 and 32 px. That is a limit of the full badge at that size.

## Retired, kept for the record: do not use

`jurassic-english-logo-1024.png`, `jurassic-english-mark-512.png` and the three Python scripts made the flat badge used from 11 Nov to 23 Dec 2026. The original notes follow.

Source: the Jurassic Learning badge Jay supplied on 11 Nov 2026 (a JPEG with a checkerboard background baked in).

| File | Use |
|---|---|
| `jurassic-english-logo-1024.png` | Full badge, transparent background |
| `jurassic-english-mark-512.png` | Small-size mark: the T-rex head from the same artwork in a gold ring |
| `public/favicon.ico` (16, 32, 48), `favicon-16x16.png`, `favicon-32x32.png`, `favicon.svg` | Browser tab: the mark, because the ribbon text cannot be read below about 48 px |
| `public/apple-touch-icon.png` (180) | Full badge on brand navy `#101820` (iOS paints transparency black) |
| `public/icon-192.png`, `icon-512.png` | Full badge, transparent. `icon-512.png` is also the Organization logo in the structured data |

To rebuild from a new source image (Python 3 with Pillow and NumPy):

1. `python3 01-cutout.py <source.jpg> logo-cutout.png` removes the checkerboard and squares the canvas.
2. `python3 02-mark.py logo-cutout.png mark.png 835 515 350` cuts the head (centre x, centre y, radius in cut-out pixels) and draws the ring.
3. `python3 03-icons.py logo-cutout.png mark.png ../../public .` writes every icon file.

`index.html` and `public/404.html` link the ICO and PNG icons only, so browsers use the size-tuned PNGs. `favicon.svg` stays for the older static film pages that link it.

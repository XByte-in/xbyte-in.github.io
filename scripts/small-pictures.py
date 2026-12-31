#!/usr/bin/env python3
"""Makes smaller copies of every game screen, 240 and 360 pixels wide (<screen>-240.webp, <screen>-360.webp), and the
small logos for the pages. The browser picks the copy that fits its screen, so phones download far less.

Run it after scripts/game-screens.py, scripts/brainiac.py or scripts/logo.py: python3 scripts/small-pictures.py
"""
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

WIDTHS = (240, 360)  # Keep in step with SCREEN_WIDTHS in src/data/games.ts.
images = Path(__file__).resolve().parent.parent / 'public/images'
COPY = re.compile(r'-(\d+)$')


def shrink(path):
    image = Image.open(path).convert('RGB')
    for width in WIDTHS:
        size = (width, round(image.height * width / image.width))
        image.resize(size, Image.LANCZOS).save(path.with_name(f'{path.stem}-{width}.webp'), quality=76, method=6)


screens = [p for p in sorted(images.glob('*/screens/*/*/*.webp')) if not COPY.search(p.stem)]
with ThreadPoolExecutor(6) as pool:
    list(pool.map(shrink, screens))
for name in ('logo', 'logo-dark'):
    logo = Image.open(images / f'{name}.png').convert('RGBA')
    for width in (108, 176):  # The header and footer (up to 38 px on a sharp screen), and the page for clients (88 px).
        logo.resize((width, width), Image.LANCZOS).save(images / f'{name}-{width}.webp', quality=88, method=6)
print(f'wrote {len(screens) * len(WIDTHS)} small screens and 4 small logos')

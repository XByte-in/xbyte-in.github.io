#!/usr/bin/env python3
"""Makes the site's logo and tab icons from the XByte logo, with a transparent background.

The source logo is black and four colours on solid white. White becomes transparent, which leaves the ring, the
lettering and the X. Black on transparent cannot be seen on a dark background, so a second version is made for
dark browser tab bars and the site's dark theme, with the black parts turned white and the colours kept.

    python3 scripts/logo.py <path to the Block-UnBlock project>
"""
import sys
from pathlib import Path
from PIL import Image

game = Path(sys.argv[1] if len(sys.argv) > 1 else '../Block-UnBlock')
public = Path(__file__).resolve().parent.parent / 'public'
source = Image.open(game / 'Assets/_Game/Art/Splash/CompanyLogo.png').convert('RGB')

def cut_out(image, for_dark):
    out = Image.new('RGBA', image.size)
    src, dst = image.load(), out.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b = src[x, y]
            # How far the pixel is from white. Solid ink is fully opaque; only the soft edge against the white
            # background is partly transparent, and there the white that was mixed in is taken back out.
            alpha = min(1.0, (255 - min(r, g, b)) / 255 * 4)
            if alpha <= 0:
                continue
            r, g, b = (max(0, min(255, round((c - (1 - alpha) * 255) / alpha))) for c in (r, g, b))
            if for_dark and max(r, g, b) - min(r, g, b) < 48:  # black and grey ink, not the coloured parts
                r, g, b = 255 - r, 255 - g, 255 - b
            dst[x, y] = (r, g, b, round(alpha * 255))
    return out

for name, image in (('', cut_out(source, False)), ('-dark', cut_out(source, True))):
    image.resize((256, 256), Image.LANCZOS).save(public / f'images/logo{name}.png', optimize=True)
    image.resize((192, 192), Image.LANCZOS).save(public / f'favicon{name}.png', optimize=True)
    image.save(public / f'favicon{name}.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
print('wrote logo, favicon .png and .ico, each in a version for light and for dark backgrounds')

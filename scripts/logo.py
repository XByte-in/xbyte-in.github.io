#!/usr/bin/env python3
"""Makes the site's logo and tab icons from the XByte logo, with a transparent background.

The source logo is black and four colours on solid white. White becomes transparent, which leaves the ring, the
lettering and the X. Black on transparent cannot be seen on a dark background, so a second version is made for
dark browser tab bars and the site's dark theme, with the black parts turned white and the colours kept.

The header logo is the whole badge. The tab icon is the X mark alone: at 16 px the badge's ring and lettering
are too small to read, and the mark fills the square.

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

# Where the X mark sits in the 1024 px logo (the ink between the ring and the lettering), as a centred square
# with a little air around it.
MARK = (386, 261, 636, 534)
side = max(MARK[2] - MARK[0], MARK[3] - MARK[1]) + 1 + 20
cx, cy = (MARK[0] + MARK[2] + 1) // 2, (MARK[1] + MARK[3] + 1) // 2
mark_box = (cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)

for name, image in (('', cut_out(source, False)), ('-dark', cut_out(source, True))):
    image.resize((256, 256), Image.LANCZOS).save(public / f'images/logo{name}.png', optimize=True)
    mark = image.crop(mark_box)
    mark.resize((192, 192), Image.LANCZOS).save(public / f'favicon{name}.png', optimize=True)
    mark.resize((256, 256), Image.LANCZOS).save(public / f'favicon{name}.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# Phones put the home-screen icon on their own background and do not keep transparency: the mark on white.
touch = Image.new('RGB', (180, 180), 'white')
small = cut_out(source, False).crop(mark_box).resize((132, 132), Image.LANCZOS)
touch.paste(small, (24, 24), small)
touch.save(public / 'apple-touch-icon.png', optimize=True)
print('wrote the logo (whole badge) and the tab icons (X mark), each for light and for dark backgrounds')

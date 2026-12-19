#!/usr/bin/env python3
"""Draws the light-theme version of Block Unblock's banner (public/images/block-unblock/light/feature.webp).

The dark banner is the Play Store feature graphic, which exists only as a finished picture. This redraws the same
layout (title, tagline, app icon, coloured dots) on the game's light-theme background, with the game's own font and
icon, so the website's light theme has a banner that matches it.

    python3 scripts/feature-light.py <path to the Block-UnBlock project>
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

game = Path(sys.argv[1] if len(sys.argv) > 1 else '../Block-UnBlock')
out = Path(__file__).resolve().parent.parent / 'public/images/block-unblock/light/feature.webp'
W, H, K = 1024, 500, 2  # drawn at twice the size and scaled down, for smooth edges

NAVY, RED, TAGLINE = (29, 24, 64), (255, 61, 74), (74, 64, 128)
fonts = game / 'Assets/_Game/Resources/Fonts'
bold = lambda size: ImageFont.truetype(str(fonts / 'Nunito-ExtraBold.ttf'), size * K)
semi = lambda size: ImageFont.truetype(str(fonts / 'Nunito-SemiBold.ttf'), size * K)

# Background: the light theme's lavender, a little deeper towards the top right like the dark banner.
image = Image.new('RGB', (W * K, H * K))
pixels = image.load()
top_left, bottom_left, top_right = (226, 219, 255), (243, 240, 255), (196, 182, 255)
for y in range(H * K):
    for x in range(W * K):
        u, v = x / (W * K), y / (H * K)
        glow = max(0.0, u - 0.35) / 0.65 * (1 - 0.55 * v)
        base = [top_left[i] + (bottom_left[i] - top_left[i]) * v for i in range(3)]
        pixels[x, y] = tuple(round(base[i] + (top_right[i] - base[i]) * glow) for i in range(3))
image = image.convert('RGBA')

def soft_shadow(draw_shape, blur, alpha, offset):
    layer = Image.new('RGBA', image.size, (0, 0, 0, 0))
    draw_shape(ImageDraw.Draw(layer), (40, 24, 110, alpha), offset)
    image.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur * K)))

def dot(cx, cy, size, colour, radius):
    box = lambda o=0: ((cx - size / 2) * K, (cy - size / 2 + o) * K, (cx + size / 2) * K, (cy + size / 2 + o) * K)
    soft_shadow(lambda d, c, o: d.rounded_rectangle(box(o), radius * K, fill=c), 5, 70, 5)
    ImageDraw.Draw(image).rounded_rectangle(box(), radius * K, fill=colour)

# The coloured dots, where the dark banner has them.
dot(543, 93, 46, (255, 122, 107), 13)
dot(603, 93, 46, (255, 201, 60), 13)
dot(959, 79, 40, (73, 176, 244), 13)
dot(575, 345, 28, (76, 184, 255), 14)
dot(560, 440, 40, (165, 139, 255), 13)
dot(655, 438, 34, (253, 154, 73), 17)
dot(925, 405, 50, (255, 111, 174), 14)
dot(990, 268, 36, (47, 199, 154), 18)

# The app icon as a rounded tile with a shadow.
size, left, top, radius = 330, 640, 80, 74
tile = lambda o=0: (left * K, (top + o) * K, (left + size) * K, (top + size + o) * K)
soft_shadow(lambda d, c, o: d.rounded_rectangle(tile(o), radius * K, fill=c), 16, 120, 14)
icon = Image.open(game / 'StoreListing/images/icon-512.png').convert('RGBA').resize((size * K, size * K), Image.LANCZOS)
mask = Image.new('L', icon.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, icon.width - 1, icon.height - 1), radius * K, fill=255)
image.paste(icon, (left * K, top * K), mask)

# Title and tagline.
draw = ImageDraw.Draw(image)
def text(xy, words, font, fill, shadow=True):
    if shadow:
        soft_shadow(lambda d, c, o: d.text((xy[0] * K, (xy[1] + o) * K), words, font=font, fill=c), 3, 60, 4)
    ImageDraw.Draw(image).text((xy[0] * K, xy[1] * K), words, font=font, fill=fill)

text((62, 118), 'Block', bold(112), NAVY)
text((62, 232), 'Unblock', bold(112), RED)
text((66, 372), 'Place. Slide. Unblock.', semi(44), TAGLINE, shadow=False)

out.parent.mkdir(parents=True, exist_ok=True)
image.convert('RGB').resize((W, H), Image.LANCZOS).save(out, quality=86, method=6)
print(f'wrote {out} ({out.stat().st_size} bytes)')

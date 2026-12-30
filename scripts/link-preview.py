#!/usr/bin/env python3
"""Draws the picture people see when a page of the site is shared in a chat or on social media.

It shows the XByte logo and name next to a hand of cards with screens of every game in public/images/, like the
top of the home page. Run it again after adding a game or renewing its screenshots.

    python3 scripts/link-preview.py        (needs Pillow, and a Mac for its system font)
"""
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

root = Path(__file__).resolve().parent.parent
images = root / 'public/images'
W, H, X = 1200, 630, 2  # drawn at twice the size, then made smaller for smooth edges
CARDS, SPREAD, CARD_W = 6, 66, 218

# The games in the site's own order.
ids = re.findall(r"^    id: '([^']+)'", (root / 'src/data/games.ts').read_text(), re.M)
each = max(1, CARDS // len(ids))
sets = [sorted((images / i / 'screens/en/dark').glob('*.webp'))[:each] for i in ids]
cards = [s[n] for n in range(each) for s in sets if n < len(s)]

out = Image.new('RGBA', (W * X, H * X), '#ffffff')
glow = Image.new('RGBA', out.size, (0, 0, 0, 0))
draw = ImageDraw.Draw(glow)
draw.ellipse((620 * X, -260 * X, 1420 * X, 420 * X), fill=(66, 113, 214, 60))
draw.ellipse((-300 * X, 430 * X, 420 * X, 900 * X), fill=(233, 170, 40, 50))
out.alpha_composite(glow.filter(ImageFilter.GaussianBlur(110 * X)))

w, h = CARD_W * X, round(CARD_W * 875 / 540) * X
pivot = (880 * X, 588 * X)
for n, path in enumerate(cards):
    angle = n * SPREAD / max(1, len(cards) - 1) - (SPREAD / 2 if len(cards) > 1 else 0)
    screen = Image.open(path).convert('RGB')
    screen = screen.crop((0, 0, 540, 875)).resize((w, h), Image.LANCZOS).convert('RGBA')
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), 26 * X, fill=255)
    screen.putalpha(mask)
    ImageDraw.Draw(screen).rounded_rectangle((0, 0, w - 1, h - 1), 26 * X, outline=(150, 140, 210, 255), width=2 * X)
    layer = Image.new('RGBA', out.size, (0, 0, 0, 0))
    layer.alpha_composite(screen, (pivot[0] - w // 2, pivot[1] - round(h * 1.2)))
    layer = layer.rotate(-angle, Image.BICUBIC, center=pivot)
    shadow = Image.new('RGBA', out.size, (20, 10, 60, 0))
    shadow.putalpha(layer.getchannel('A').filter(ImageFilter.GaussianBlur(12 * X)).point(lambda a: a * 45 // 100))
    out.alpha_composite(shadow, (0, 8 * X))
    out.alpha_composite(layer)

def font(size, weight):
    f = ImageFont.truetype('/System/Library/Fonts/SFNS.ttf', size * X)
    f.set_variation_by_name(weight)
    return f

logo = Image.open(images / 'logo.png').convert('RGBA').resize((132 * X, 132 * X), Image.LANCZOS)
out.alpha_composite(logo, (72 * X, 128 * X))
draw = ImageDraw.Draw(out)
draw.text((70 * X, 282 * X), 'XByte', font=font(92, 'Heavy'), fill='#0d1017')
draw.text((74 * X, 402 * X), 'Software solutions\nand games', font=font(38, 'Medium'), fill='#525a6b', spacing=8 * X)
for n, colour in enumerate(('#d6453d', '#3f6fd1', '#4d9a4a', '#e0a021')):  # the stripe at the top of every page
    draw.rectangle((n * W * X // 4, 0, (n + 1) * W * X // 4, 10 * X), fill=colour)

out.convert('RGB').resize((W, H), Image.LANCZOS).save(images / 'og.jpg', quality=88, optimize=True)
print('public/images/og.jpg', len(cards), 'cards from', ', '.join(ids))

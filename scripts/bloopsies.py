#!/usr/bin/env python3
"""Brings the website's Bloopsies card in step with the game: its pictures (icon, banners, every screen in 18 languages
and both themes) into public/images/bloopsies/, and its texts (the bl.* and shot.bloopsies.* lines) into src/locales/*.json.

In the game project, capture the screens and make the store listing first (its StoreListing/README.md says how), then:
    python3 scripts/bloopsies.py <path to the bloopsies project>
and after it scripts/game-pages.py and scripts/small-pictures.py. The texts are the store listing's own
(StoreListing/texts.py there): change them there, not here.
"""
import json
import shutil
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

site = Path(__file__).resolve().parent.parent
game = Path(sys.argv[1] if len(sys.argv) > 1 else '../bloopsies').resolve()
sys.dont_write_bytecode = True
sys.path.insert(0, str(game / 'StoreListing'))
from texts import TEXTS  # noqa: E402

# Keep in step with `screenshots` in src/data/games.ts. They have the first captions of the store listing.
SCREENS = ['01_home', '02_sort', '03_asleep', '04_picture', '05_lock', '06_hard']
out = site / 'public/images/bloopsies'
if out.exists():
    shutil.rmtree(out)
(out / 'light').mkdir(parents=True)
images = game / 'StoreListing/images'
Image.open(images / 'icon-512.png').resize((176, 176), Image.LANCZOS).save(out / 'icon.webp', quality=86, method=6)
Image.open(images / 'feature-graphic-1024x500.png').save(out / 'feature.webp', quality=84, method=6)
Image.open(images / 'feature-light-website.png').save(out / 'light/feature.webp', quality=84, method=6)


def screen(job):
    language, theme, name = job
    image = Image.open(game / 'Logs/Screenshots/store' / language / theme / f'{name}.png').convert('RGB')
    folder = out / 'screens' / language / theme
    folder.mkdir(parents=True, exist_ok=True)
    image.resize((540, 960), Image.LANCZOS).save(folder / f'{name}.webp', quality=80, method=6)


jobs = [(language, theme, name) for language in TEXTS for theme in ('dark', 'light') for name in SCREENS]
with ThreadPoolExecutor(6) as pool:
    list(pool.map(screen, jobs))


def put(lines, mine, after, own):
    """Replaces the lines that start with `own` by `mine`, under the last line that starts with `after`."""
    lines = [x for x in lines if not x.startswith(f'  "{own}')]
    at = max(n for n, x in enumerate(lines) if x.startswith(f'  "{after}')) + 1
    lines[at:at] = [f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},' for k, v in mine.items()]
    return lines


for language, t in TEXTS.items():
    path = site / 'src/locales' / f'{language}.json'
    captions = [c.replace('\n', '' if language in ('ja', 'zh-Hans', 'zh-Hant') else ' ') for c in t['captions']]
    lines = path.read_text().split('\n')
    lines = put(lines, {'bl.tagline': t['short'], 'bl.description': t['intro'], 'bl.feature.levels': captions[0],
                        'bl.feature.sleepers': captions[2]}, 'br.', 'bl.')
    lines = put(lines, {f'shot.bloopsies.{name}': c for name, c in zip(SCREENS, captions)}, 'shot.brainiac.', 'shot.bloopsies.')
    path.write_text('\n'.join(lines))
    json.loads(path.read_text())
print(len(jobs), 'screens,', len(TEXTS), 'languages')

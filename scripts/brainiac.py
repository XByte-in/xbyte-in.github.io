#!/usr/bin/env python3
"""Brings the website's Brainiac card in step with the game: its pictures (icon, banners, every screen in 18 languages
and both themes) into public/images/brainiac/, and its texts (the br.* lines) into src/locales/*.json.

In the game project, capture the screens and make the store listing first (its scripts/store-listing.py says how), then:
    python3 scripts/brainiac.py <path to the brainiac project>
The texts are the store listing's own (StoreListing/texts.py there): change them there, not here.
"""
import json
import re
import shutil
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

site = Path(__file__).resolve().parent.parent
game = Path(sys.argv[1] if len(sys.argv) > 1 else '../brainiac').resolve()
sys.dont_write_bytecode = True
sys.path.insert(0, str(game / 'StoreListing'))
from texts import TEXTS  # noqa: E402

# Keep in step with `screenshots` in src/data/games.ts.
SCREENS = ['01_home', '02_question', '03_pattern', '04_order', '05_speed', '07_badges']
out = site / 'public/images/brainiac'
if out.exists():
    shutil.rmtree(out)
(out / 'light').mkdir(parents=True)
images = game / 'StoreListing/images'
Image.open(images / 'icon-512.png').resize((176, 176), Image.LANCZOS).save(out / 'icon.webp', quality=86, method=6)
Image.open(images / 'feature-graphic-1024x500.png').save(out / 'feature.webp', quality=84, method=6)
Image.open(images / 'feature-light-website.png').save(out / 'light/feature.webp', quality=84, method=6)


def screen(job):
    language, theme, name = job
    image = Image.open(game / 'Logs/Screenshots' / language / theme / f'{name}.png').convert('RGB')
    folder = out / 'screens' / language / theme
    folder.mkdir(parents=True, exist_ok=True)
    image.resize((540, 960), Image.LANCZOS).save(folder / f'{name}.webp', quality=80, method=6)


jobs = [(language, theme, name) for language in TEXTS for theme in ('dark', 'light') for name in SCREENS]
with ThreadPoolExecutor(6) as pool:
    list(pool.map(screen, jobs))

# The names of the four ways to play, as the game itself calls them.
table = (game / 'Assets/Brainiac/Core/StringTable.cs').read_text()
names = {mode: re.findall(r'"((?:[^"\\]|\\.)*)"', re.search(r'\("%s", new\[\] \{(.*?)\}\)' % key, table).group(1))
         for mode, key in (('play', 'play'), ('daily', 'daily_title'), ('puzzle', 'puzzle_title'), ('speed', 'speed_title'))}
for index, (language, t) in enumerate(TEXTS.items()):
    path = site / 'src/locales' / f'{language}.json'
    line = lambda caption: caption.replace('\n', '' if language in ('ja', 'zh-Hans', 'zh-Hant') else ' ')
    mine = {'br.tagline': t['short'], 'br.description': t['intro']}
    for mode, text in zip(names, t['modes']):
        mine[f'br.mode.{mode}.name'] = names[mode][index]
        mine[f'br.mode.{mode}'] = text
    mine['br.feature.subjects'] = line(t['captions'][0])
    mine['br.feature.level'] = line(t['captions'][1])
    # Line by line, so the file keeps its blank lines and its order: the br.* block goes under the bu.* one.
    lines = [x for x in path.read_text().split('\n') if not x.startswith('  "br.')]
    at = max(n for n, x in enumerate(lines) if x.startswith('  "bu.')) + 1
    lines[at:at] = [f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},' for k, v in mine.items()]
    path.write_text('\n'.join(lines))
    json.loads(path.read_text())
print(len(jobs), 'screens,', len(TEXTS), 'languages')

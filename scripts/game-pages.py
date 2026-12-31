#!/usr/bin/env python3
"""Writes the text of each game's own page (/games/<id>/) in 18 languages, and the picture shown when it is shared.

The text is the game's Google Play listing (StoreListing/text/ in the game's project): change it there, not here.
The four ways to play are left out, because the page shows them from src/locales/; Bloopsies has none, so its steps stay.
Run it after scripts/brainiac.py and scripts/bloopsies.py, which clear their game's picture folder:

    python3 scripts/game-pages.py [folder that holds the game projects, by default the one next to this project]
"""
import re
import sys
from pathlib import Path
from PIL import Image

site = Path(__file__).resolve().parent.parent
projects = Path(sys.argv[1] if len(sys.argv) > 1 else site.parent)
GAMES = {'block-unblock': 'Block-UnBlock', 'brainiac': 'brainiac', 'bloopsies': 'bloopsies'}  # the game's id here, and its project's folder
STORE = {'en': 'en-US', 'de': 'de-DE', 'es': 'es-ES', 'fr': 'fr-FR', 'it': 'it-IT', 'ja': 'ja-JP', 'ko': 'ko-KR',
         'nl': 'nl-NL', 'pl': 'pl-PL', 'pt': 'pt-BR', 'ru': 'ru-RU', 'tr': 'tr-TR', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW'}


def sentence_case(text, language):
    """The store's headings are in capitals, because it has no other way to mark one."""
    if text != text.upper():
        return text
    if language == 'tr':
        text = text.replace('İ', 'i').replace('I', 'ı')
    text = text.lower()
    return ('İ' if language == 'tr' and text[0] == 'i' else text[0].upper()) + text[1:]


for game, folder in GAMES.items():
    for path in sorted((site / 'src/locales').glob('*.json')):
        language = path.stem
        store = (projects / folder / 'StoreListing/text' / f'{STORE.get(language, language)}.md').read_text()
        parts = [p.split('\n', 1)[1].strip() for p in re.split(r'^## ', store, flags=re.M)[1:]]
        title, description = parts[0], parts[2]
        intro, *rest = description.split('\n\n')
        if game != 'bloopsies':
            rest = rest[1:]
        out = [f'# {title}', intro]
        for block in rest:
            heading, _, body = block.partition('\n')
            if body:  # a line on its own is the closing slogan
                out += [f'## {sentence_case(heading, language)}', re.sub(r'^(• |\d\. )', '- ', body, flags=re.M)]
        target = site / 'src/content/games' / language / f'{game}.md'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text('\n\n'.join(out) + '\n')
    images = site / 'public/images' / game
    Image.open(images / 'feature.webp').convert('RGB').save(images / 'og.jpg', quality=88, optimize=True)
    print(game, 'done')

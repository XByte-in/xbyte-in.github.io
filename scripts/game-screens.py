#!/usr/bin/env python3
"""Makes the website's Block Unblock screenshots: every screen, in each of the game's 18 languages, in the game's
dark and light theme (public/images/block-unblock/screens/<language>/<theme>/<screen>.webp).

The pictures come from the game's own captures, which its screenshot tool writes for every language:

    <Unity> -batchmode -quit -projectPath . -executeMethod BlockUnblock.EditorTools.ScreenshotTool.CaptureStore
    python3 scripts/game-screens.py <path to the Block-UnBlock project>

Run both again after a visual change to the game. Like the store set (the game's scripts/store-screenshots.py), the
empty 170 px strip at the bottom of each capture is cropped off.
"""
import shutil
import sys
from pathlib import Path
from PIL import Image

game = Path(sys.argv[1] if len(sys.argv) > 1 else '../Block-UnBlock')
captures = game / 'Logs/Screenshots/store'
out = Path(__file__).resolve().parent.parent / 'public/images/block-unblock/screens'

LANGUAGES = ['en', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'tr', 'id', 'vi', 'pl', 'nl', 'ja', 'ko', 'zh-Hans', 'zh-Hant', 'ar', 'th']
# Website name -> capture name. Keep in step with `screenshots` in src/data/games.ts.
SCREENS = {
    'dark': {'01_home': '0d_home_level8', '02_block': '1b_faces', '03_unblock': '4_unblock',
             '04_block_unblock': '7_hybrid', '05_memory': '9b_memory_recall', '07_stickers': '0e_stickers'},
    'light': {'01_home': 'L0_home', '02_block': 'L2_block', '03_unblock': 'L3_unblock',
              '04_block_unblock': 'L5_hybrid', '06_solved': 'L4_unblock_win'},
}
EMPTY_STRIP = 170

if out.exists():
    shutil.rmtree(out)
count = 0
for language in LANGUAGES:
    for theme, screens in SCREENS.items():
        folder = out / language / theme
        folder.mkdir(parents=True)
        for name, capture in screens.items():
            image = Image.open(captures / language / f'{capture}.png').convert('RGB')
            if image.size != (1080, 1920):
                raise SystemExit(f'{language}/{capture}.png is {image.size}, expected 1080 x 1920')
            image.crop((0, 0, 1080, 1920 - EMPTY_STRIP)).resize((540, 875), Image.LANCZOS).save(folder / f'{name}.webp', quality=78, method=6)
            count += 1
print(f'wrote {count} screenshots for {len(LANGUAGES)} languages')

# Crops screenshots/*.png (1908x933 LinkedIn captures) to the store's required 1280x800.
# Run: python3 tools/make-screenshots.py
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
BOX = (240, 0, 1680, 900)  # LinkedIn's centered content column, 16:10
SIZE = (1280, 800)


def main():
    out = ROOT / 'store-assets' / 'screenshots'
    out.mkdir(parents=True, exist_ok=True)
    for src in sorted((ROOT / 'screenshots').glob('*.png')):
        Image.open(src).convert('RGB').crop(BOX).resize(SIZE, Image.LANCZOS).save(out / src.name)
        print(out / src.name)


if __name__ == '__main__':
    main()

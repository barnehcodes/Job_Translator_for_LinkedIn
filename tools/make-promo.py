# Renders store-assets/promo-440x280.png, the Chrome Web Store small promo tile.
# Run after make-icons.py: python3 tools/make-promo.py
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BG, FG, MUTED = (79, 70, 229), (255, 255, 255), (199, 210, 254)
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
REGULAR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def main():
    img = Image.new('RGB', (440, 280), BG)
    d = ImageDraw.Draw(img)
    icon = Image.open(ROOT / 'icons' / 'icon128.png').resize((96, 96), Image.LANCZOS)
    img.paste(icon, (172, 32), icon)
    d.text((220, 160), 'Job Translator', font=ImageFont.truetype(BOLD, 30), fill=FG, anchor='mm')
    d.text((220, 194), 'for LinkedIn', font=ImageFont.truetype(BOLD, 20), fill=FG, anchor='mm')
    d.text((220, 238), 'Read every job post in your language', font=ImageFont.truetype(REGULAR, 15), fill=MUTED, anchor='mm')
    out = ROOT / 'store-assets'
    out.mkdir(exist_ok=True)
    img.save(out / 'promo-440x280.png')


if __name__ == '__main__':
    main()

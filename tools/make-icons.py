# Renders icons/icon{16,32,48,128}.png: a rounded tile showing a source letter card ("Ä") behind a translated one ("A").
# Run: python3 tools/make-icons.py
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / 'icons'
BG, FG, ACCENT = (79, 70, 229), (255, 255, 255), (253, 224, 71)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
S = 512  # draw large, downscale for smooth edges


def render():
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((16, 16, S - 16, S - 16), radius=110, fill=BG)
    # Back card with the source letter, front card with the translated one.
    d.rounded_rectangle((70, 70, 300, 300), radius=40, fill=FG)
    d.text((185, 185), 'Ä', font=ImageFont.truetype(FONT, 170), fill=BG, anchor='mm')
    d.rounded_rectangle((212, 212, 442, 442), radius=40, fill=ACCENT, outline=BG, width=14)
    d.text((327, 330), 'A', font=ImageFont.truetype(FONT, 170), fill=BG, anchor='mm')
    return img


def main():
    OUT.mkdir(exist_ok=True)
    big = render()
    for size in (16, 32, 48, 128):
        big.resize((size, size), Image.LANCZOS).save(OUT / f'icon{size}.png')


if __name__ == '__main__':
    main()

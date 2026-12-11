#!/usr/bin/env python3
"""Makes the printable QR gift card (front and back PNG plus a 2 page PDF) in card/.
Needs Pillow and segno (pip install pillow segno). Run from the repo root: python3 tools/make_card.py
The card only contains the public game link, no names."""
import re, os
from PIL import Image
import segno

URL = 'https://bookofsidequests.github.io/five-star-driver/'
SCALE = 8                      # virtual pixel -> real pixels (155 x 218 virtual = 1240 x 1744, about A6 at 300 dpi)
VW, VH = 155, 218
INK, CREAM, GOLD, SKY, RED = (36, 30, 48), (255, 248, 232), (248, 200, 56), (156, 212, 240), (184, 40, 46)

# ---- the game's own 5x7 font, read straight from src/font.js ----
src = open('src/font.js').read()
GLYPHS = {}
for m in re.finditer(r"(?:'(.)'|\b(\w)\b): '([0-9a-v]{7})'", src):
    GLYPHS[m.group(1) or m.group(2)] = m.group(3)

def text_w(s, k=1): return max(0, len(s) * 6 - 1) * k

def draw_text(im, s, x, y, k=1, color=INK, shadow=None, align='left'):
    s = s.upper()
    if align == 'center': x -= text_w(s, k) // 2
    px = im.load()
    def put(ox, oy, col):
        for i, ch in enumerate(s):
            g = GLYPHS.get(ch)
            if not g or ch == ' ': continue
            for r, c in enumerate(g):
                bits = int(c, 32)
                for b in range(5):
                    if bits & (16 >> b):
                        for dy in range(k):
                            for dx in range(k):
                                X, Y = x + ox + i * 6 * k + b * k + dx, y + oy + r * k + dy
                                if 0 <= X < VW and 0 <= Y < VH: px[X, Y] = col
    if shadow: put(k, k, shadow)
    put(0, 0, color)

def load(path): return Image.open(path).convert('RGBA')
def paste(im, sprite, x, y): im.paste(sprite, (int(x), int(y)), sprite)

def front():
    im = Image.new('RGBA', (VW, VH), SKY + (255,))
    # hills, grass, road
    paste(im, load('assets/town/backdrops/port_hills.png'), -110, 72)
    for gy in range(168, VH, 32):
        for gx in range(0, VW, 32):
            t = 'grass_a' if (gx // 32 + gy // 32) % 2 else 'grass_b'
            paste(im, load(f'assets/town/tiles/{t}.png'), gx, gy)
    for gx in range(0, VW, 32): paste(im, load('assets/town/tiles/road_10.png'), gx, 168)
    # scenery
    paste(im, load('assets/town/houses/house_home_0.png'), 6, 168 - 84)
    paste(im, load('assets/town/props/christmas_tree_0.png'), 92, 168 - 88)
    paste(im, load('assets/vehicles/car_right_0.png'), 46, 168 + 16 + 16 - 48)
    # title
    draw_text(im, 'FIVE STAR', VW // 2, 8, 2, GOLD, INK, 'center')
    draw_text(im, 'DRIVER', VW // 2, 28, 3, CREAM, INK, 'center')
    for i in range(5): paste(im, load('assets/town/ui/star_full.png'), 8 + i * 28, 54)
    # footer band
    for y in range(203, VH):
        for x in range(VW): im.putpixel((x, y), INK + (255,))
    draw_text(im, 'MERRY CHRISTMAS', VW // 2, 207, 1, GOLD, None, 'center')
    return im

def back():
    im = Image.new('RGBA', (VW, VH), CREAM + (255,))
    for x in range(VW):
        for y in range(VH):
            if x < 3 or y < 3 or x >= VW - 3 or y >= VH - 3: im.putpixel((x, y), INK + (255,))
            elif x < 5 or y < 5 or x >= VW - 5 or y >= VH - 5: im.putpixel((x, y), GOLD + (255,))
    draw_text(im, 'SCAN TO PLAY', VW // 2, 12, 2, INK, None, 'center')
    qr = segno.make(URL, error=segno.consts.ERROR_LEVELS['L'] if hasattr(segno.consts, 'ERROR_LEVELS') else 'l', micro=False)
    n = qr.symbol_size(border=0)[0]
    k, quiet = 3, 3
    side = n * k + quiet * 2 * k
    qx, qy = (VW - side) // 2, 32
    for y in range(side):
        for x in range(side): im.putpixel((qx + x, qy + y), (255, 255, 255, 255))
    for ry, row in enumerate(qr.matrix):
        for rx, dark in enumerate(row):
            if dark:
                for dy in range(k):
                    for dx in range(k):
                        im.putpixel((qx + quiet * k + rx * k + dx, qy + quiet * k + ry * k + dy), INK + (255,))
    y = qy + side + 7
    draw_text(im, 'BOOKOFSIDEQUESTS', VW // 2, y, 1, INK, None, 'center')
    draw_text(im, 'GITHUB.IO/', VW // 2, y + 10, 1, INK, None, 'center')
    draw_text(im, 'FIVE-STAR-DRIVER', VW // 2, y + 20, 1, INK, None, 'center')
    draw_text(im, 'BEST ON A PHONE', VW // 2, y + 36, 1, RED, None, 'center')
    draw_text(im, 'SOUND ON FOR MUSIC', VW // 2, y + 46, 1, RED, None, 'center')
    draw_text(im, 'TO', 12, 203, 1, INK); draw_text(im, 'FROM', 80, 203, 1, INK)
    for x in list(range(28, 72)) + list(range(106, VW - 12)): im.putpixel((x, 211), INK + (255,))
    return im, qr

def big(im): return im.convert('RGB').resize((VW * SCALE, VH * SCALE), Image.NEAREST)

if __name__ == '__main__':
    os.makedirs('card', exist_ok=True)
    f = big(front()); b_im, qr = back(); b = big(b_im)
    f.save('card/five-star-driver-card-front.png', dpi=(300, 300))
    b.save('card/five-star-driver-card-back.png', dpi=(300, 300))
    f.save('card/five-star-driver-card.pdf', save_all=True, append_images=[b], resolution=300)
    print('saved', f.size, 'QR modules', qr.symbol_size(border=0)[0])

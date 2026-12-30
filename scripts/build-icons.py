"""The icon: the three-barred cross, cut on a grid of sixteen so that a tab shows every stitch."""
from PIL import Image

BONE, GOLD, COPPER, CLOTH = '#e8e2d2', '#dcba67', '#c5824f', '#050404'
ROWS = [
    '................',
    '.......##.......',
    '.......##.......',
    '.....gggggg.....',
    '.......##.......',
    '..############..',
    '..############..',
    '.......##.......',
    '.......##.......',
    '....cc.##.......',
    '....ccc##.......',
    '......cccc......',
    '.......##ccc....',
    '.......##.cc....',
    '.......##.......',
    '................',
]
INK = {'#': BONE, 'g': GOLD, 'c': COPPER, '.': CLOTH}
icon = Image.new('RGB', (16, 16))
for y, row in enumerate(ROWS):
    for x, mark in enumerate(row):
        icon.putpixel((x, y), tuple(bytes.fromhex(INK[mark][1:])))
for size in (192, 512):
    icon.resize((size, size), Image.NEAREST).quantize(4).save(f'icon-{size}.png', optimize=True)

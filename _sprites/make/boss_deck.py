# The deck for the fight with the Kraken, from the very ship of the levels: its rail, its boards, its side.
# Run from _sprites: python3 make/boss_deck.py   ->   bosses/deck.png (40 rows of rail, 62 of deck, then the side of the ship)
from PIL import Image

A = '../assets/arcade/pirate/ship-'
rail, road, soil = [Image.open(A + n + '.webp').convert('RGBA') for n in ('roadside', 'road', 'soil')]
W, RAIL = 1040, 40
rows = [road.crop((0, a, 384, b)) for a, b in ((10, 16), (16, 24), (24, 34), (34, 44), (24, 34), (34, 44), (44, 52))]
deck = sum(r.height for r in rows)
out = Image.new('RGBA', (W, RAIL + deck + 192), (0, 0, 0, 0))
for x in range(0, W, 130): out.paste(rail.crop((150, 44, 280, 84)), (x, 0))
y = RAIL
for i, r in enumerate(rows):
    for x in range(-384, W, 384): out.paste(r, (x + (i * 97) % 384, y))
    y += r.height
while y < out.height:
    for x in range(0, W, 192): out.paste(soil, (x, y))
    y += 96
out.save('bosses/deck.png', optimize=True)
print(out.size, deck)

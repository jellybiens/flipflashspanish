# The ogre and the king, with a skeleton

- `king-v0.png`, `king-v1.png`, `ogre-v0.png`, `ogre-v1.png`: the owner's drawings, cut out: from the front, and turned by 45 degrees. All pixels of the bosses come from these; nothing is redrawn except what lies hidden behind an arm, a weapon or a lantern.
- `bossrig.py`: the skeleton. Parts are carried by bones; the trunk bends, so that the feet stay where they are. A cell of a frame is 2.5 pixels of the drawing and takes the colour most of them have.
- `king.py`, `ogre.py`: which part is where, the joints, what lies behind, the closed eyes, the king's pistol (the one on his chest).
- `king_moves.py`, `ogre_moves.py`: every frame of every move, as angles. u, f: upper arm and forearm of the arm with the weapon; w: the weapon; uR, fR: the other arm; v: which drawing.
- `pack.py`: all frames into `../bosses/<name>-moves.png`, their wounds into `-moves-hurt.png`, the places into `.json`. About two and a half minutes each: `python3 pack.py king ../bosses`.

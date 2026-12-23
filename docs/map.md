# World map: drawing and performance

Measured with Chromium at 360x740, 3x pixels, on a four times slower processor, everything unlocked. Time per frame is
the median over 45 frames; 16 ms is 60 frames a second. A phone's graphics chip differs, so read these as comparisons.

## What was slow

Before, the whole map was one SVG of about 3,600 elements, and each frame rewrote its transform and two inherited
CSS variables.

| Zooming out, per frame | ms |
|---|---|
| Working out styles again: the variables reached every element | 94 |
| Layout: SVG text is laid out again whenever its scale changes (231 texts) | 58 |
| Sorting into layers and painting, worse because of endless small animations | 65 |
| Drawing the shapes | 32 |

So the number of shapes was not the main problem; touching all of them in every frame was.

## Stage 3: move the map as one piece

The world keeps its own coordinates and is moved by one CSS transform. Names and the flag live in a layer that does not
scale. Places grow in four steps instead of continuously. Animations stop when zoomed out.

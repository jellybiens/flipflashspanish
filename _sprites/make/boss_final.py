# The trolls and ghosts in flatter, cartoon-like colours (the ogre and the king: ../bosses-rig). Run from _sprites: python3 make/boss_final.py
import json
import numpy as np
from PIL import Image,ImageFilter
from colorsys import rgb_to_hsv,hsv_to_rgb
for n in('trolls','ghosts'):
    im=Image.open(f'bosses/{n}.png').convert('RGBA');w,h=100,140;out=Image.new('RGBA',im.size)
    for i in range(12):
        c=im.crop((i%6*w,i//6*h,i%6*w+w,i//6*h+h));a=np.asarray(c).copy();on=a[...,3]>127
        rgb=Image.fromarray(a[...,:3])
        if n=='ghosts':rgb=rgb.filter(ImageFilter.ModeFilter(3)).filter(ImageFilter.MedianFilter(3))   # the trolls are too small for that: their eyes would go
        b=np.asarray(rgb).astype(float)
        px=b[on];q=Image.fromarray(px.reshape(1,-1,3).astype(np.uint8)).quantize(18 if n=='ghosts' else 26,Image.Quantize.MEDIANCUT,kmeans=6);pal=np.asarray(q.getpalette()[:54 if n=='ghosts' else 78]).reshape(-1,3);k=np.asarray(q)[0]
        new=[]
        for r in pal:
            H,S,V=rgb_to_hsv(*(r/255));V=min(1,max(0,(V-.42)*1.25+(.52 if n=='ghosts' else .5)))
            if n=='trolls' and .14<H<.3 and S>.35:H=H*.6+.3*.4          # a clear green, like the goblins of the levels
            new.append([255*v for v in hsv_to_rgb(H,min(1,S*1.3),V)])
        o=np.zeros_like(a);o[on,:3]=np.asarray(new)[k];o[on,3]=255
        p=np.pad(on,1);edge=on&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]);o[edge]=(24,14,28,255)
        out.paste(Image.fromarray(o),(i%6*w,i//6*h))
    out.save(f'bosses/{n}-flat.png',optimize=True)

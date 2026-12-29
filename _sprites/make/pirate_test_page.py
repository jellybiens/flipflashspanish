"""the pictures and times for _animation-tester/: run in _sprites after the other pirate scripts: python3 make/pirate_test_page.py"""
from PIL import Image
import glob,json,os,shutil
from concurrent.futures import ThreadPoolExecutor
O='../_animation-tester/';os.makedirs(O+'img',exist_ok=True);data={}
def one(f):
    n=os.path.basename(f)[:-4];Image.open(f).save(f'{O}img/{n}.webp',lossless=True,method=5,exact=False);return n,os.path.getsize(f'{O}img/{n}.webp')
with ThreadPoolExecutor(8) as p:print(sum(s for _,s in p.map(one,sorted(glob.glob('pirates/*.png'))))//1024,'KB')
for f in sorted(glob.glob('pirates/*.json')):data[os.path.basename(f)[:-5]]=json.load(open(f))
shutil.copy('../src/features/adventure/arcade/dust.js',O+'dust.js')          # the enemies crumble as in the first world
json.dump(data,open(O+'moves.json','w'),separators=(',',':'))

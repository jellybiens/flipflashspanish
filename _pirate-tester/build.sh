# Builds the page into dist-tester/: the tester around the real game (test build, so the driver can reach its names). Run in the repository.
set -e
[ "$1" = again ] || npx vite build --mode test --logLevel error
rm -rf dist-tester && mkdir -p dist-tester
cp _pirate-tester/index.html _pirate-tester/tester.css _pirate-tester/tester.js dist-tester/
cp -r dist-test dist-tester/game
rm -rf dist-tester/game/sw.js dist-tester/game/manifest.json dist-tester/game/assets/maps
cp _pirate-tester/driver.js dist-tester/game/
python3 - <<'P'
import re
f='dist-tester/game/index.html';s=open(f).read()
s=re.sub(r'\s*<link rel="manifest"[^>]*>','',s).replace('</body>','<script type="module" src="./driver.js"></script>\n</body>')
open(f,'w').write(s)
P
find dist-tester -type f | wc -l; du -sh dist-tester
# The pictures go into the script, so that the page is a handful of files.
python3 - <<'P'
import base64,glob,os,re,shutil
G='dist-tester/game/';f=glob.glob(G+'app/*.js')[0];s=open(f).read();used=set()
def data(m):
    p=G+m[1]
    if not os.path.exists(p):return m[0]
    used.add(p);return 'data:image/webp;base64,'+base64.b64encode(open(p,'rb').read()).decode()
s=re.sub(r'(assets/arcade/[\w./-]+\.webp)(\?v=\w+)?',data,s);open(f,'w').write(s)
print(len(used),'pictures,',len(s)//1000,'kB');shutil.rmtree(G+'assets')
P
find dist-tester -type f

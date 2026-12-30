"""all moves of the enemies on the pirate ship. As with the goblins the standing pictures (drafts/pirates/chosen/) are taken apart and turned at the joints;
what lay under a limb is filled with the colours beside it. They look to the left. Run in _sprites: python3 make/pirate_enemies_move.py [who ...]
Writes pirates/<who>.png, its colours as <who>-<colour>.png, and <who>.json."""
from rig import *
import json,sys,os
from multiprocessing import Pool
D='drafts/pirates/chosen/'
def tailof(a):
    """the mermaid's tail without the skirt that lies over it"""
    h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w];red=(a[...,3]>0)&(a[...,0].astype(int)>a[...,1].astype(int)+24)&(X<150);skirt=grow(red,True)&(red|dark(a,40));return ~skirt
def hair(a):
    h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w];v=a[...,:3].astype(int);red=v[...,0]>v[...,1]+20
    return inside([(4,0),(48,0),(52,14),(74,22),(80,50),(74,50.5),(66,47.5),(58,42),(50,40),(42,46),(40,52),(36,46),(28,48),(4,48)],w,h)&(a[...,3]>0)&~(red&(X>58))
def backof(w,h):
    """the mermaid's whole back as it is under the hair, with the cloth round it high up, just behind the arm"""
    c=Canvas(w,h,h);P=lambda *q:[(x*S,y*S) for x,y in q]
    def fn(D,k):
        D.polygon(P((56,40),(64,42),(72,46),(79,50),(88,52),(88,71),(66,71),(62,56)),fill=k('55ad9b'))          # the light follows the round of the waist
        D.polygon(P((56,40),(64,42),(72,46),(79,50),(88,52),(88,56),(80,55),(72,52),(66,50),(58,47)),fill=k('8cd4a8'))
        D.polygon(P((62,61),(70,62),(80,63.5),(88,62),(88,71),(62,71)),fill=k('348883'));D.polygon(P((62,67),(74,67.5),(88,66),(88,71),(62,71)),fill=k('17717a'))
        D.polygon(P((56,59),(61,55),(65,50),(68,45),(69.500,42),(75,46),(73,49.500),(69,55),(64,60),(56,65)),fill=k('4a0820'));D.polygon(P((56,59),(61,55),(65,50),(68,45),(69.500,42),(73.600,45),(71.600,48.500),(67.500,53.800),(62.500,58.500),(56,62)),fill=k('85102c'))
    c.draw(fn);return c.a
TAILUP=7          # the fish-man's tail higher than it was drawn
SLIT='16060a'          # the inside of the clumsy one's mouth: a colour of its own, so that the teeth find it
MOUTH=[(32,34.500),(36,32.800),(41,31.600),(47,31.100),(53,31.600),(58,33),(62,35.300)]
def teeth(c,to,up):
    """drawn anew in every picture, pixel by pixel along the open mouth, so that turning never spoils them: three wide, a gap, pointed. to: from the figure to the picture"""
    P=np.array([to(*p) for p in MOUTH]);T=np.linspace(0,1,241);u=np.linspace(0,1,len(P));X,Y=np.interp(T,u,P[:,0]),np.interp(T,u,P[:,1])
    if abs(X[-1]-X[0])<abs(Y[-1]-Y[0]):main,side,flat=Y,X,False
    else:main,side,flat=X,Y,True
    if main[-1]<main[0]:main,side=main[::-1],side[::-1]
    sg=1 if (up[1] if flat else up[0])<0 else -1;n=0
    for t in range(math.ceil(main[0]),int(main[-1])+1):
        m=round(float(np.interp(t+.5,main,side)));col=[(t,m+sg*k) if flat else (m+sg*k,t) for k in range(-4,5)];col=[(x,y) for x,y in col if 0<=x<c.w and 0<=y<c.h and tuple(c.a[y,x,:3])==hexa(SLIT)[:3]]
        if len(col)<3:continue
        for k in(1,2):          # above them the dark gum, below them the open mouth
            if k<len(col)-1 and n%4<3 and (k==1 or n%4==1):x,y=col[k];c.a[y,x]=hexa('fbf6e6')+(255,)
        n+=1
def mended(who,a,peg=True):
    """what was missing or in the way in the standing pictures"""
    h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w];put=lambda x,y,c:a.__setitem__((y,x),hexa(c)+(255,))
    if who=='captain':
        for y,row in enumerate(('kkkkk','kwwek','kwwek','sssss'),35):          # his right eye
            for x,q in enumerate(row,60):put(x,y,dict(k='1a0c10',w='f3e4c4',e='181018',s='b88068')[q])
        a[(X>=36)&(X<=67)&(Y>=(116+(X>63)*3))&((Y>=121)|(X>=45))]=0;c=Canvas(w,h,h);P=lambda *q:[(x*S,y*S) for x,y in q]          # his boot, whole
        c.draw(lambda D,k:(D.polygon(P((50,119),(63.5,119),(64,132),(65,136),(41,136),(41,132),(43.5,129.5),(49,128)),fill=k('4e342c')),D.polygon(P((59,119),(63.5,119),(64,132),(65,133),(58,133)),fill=k('34211e')),D.polygon(P((51.5,121),(54.5,121),(55,129),(50,131.500),(44,132),(45,130.500),(50,129.500)),fill=k('6e4a3a')),D.polygon(P((41,133.500),(65,133.500),(65,136),(41,136)),fill=k('221618')),D.polygon(P((49.5,126),(64,126),(64,128),(49.5,128)),fill=k('241518')),D.polygon(P((52,125.500),(56,125.500),(56,128.700),(52,128.700)),fill=k('c89a48'))))
        c.draw(lambda D,k:(D.polygon(P((46,114),(65,114),(66,121),(46,121)),fill=k('4e342c')),D.polygon(P((60,114),(65,114),(66,121),(60,121)),fill=k('34211e')),D.polygon(P((48,116),(57,116),(57,118),(48,118)),fill=k('6e4a3a'))))
        m=c.a[...,3]>0;m&=(Y>=114);a[m]=c.a[m]
    if who=='hammerhead':       # the small fin under the tail looked like a blob
        for x in range(115,127):
            yb=round(90-(x-115)*6/9);a[yb+1:95,x]=0;put(x,yb,'000000')
            for y in range(yb-4,yb):
                if a[y,x,3]==0 or a[y,x,:3].max()<30:put(x,y,'5f7f9c' if y>yb-3 and x<121 else '141c4c')
    if who=='goby':             # the small fin over the tail only looked like a blob: the back goes straight down
        a[(X>=63)&(X<=66)&(Y>=37)&(Y<=44)]=0;v=a[...,:3].astype(int);m=(X>=56)&(X<=61)&(Y>=38)&(Y<=43)&((v[...,1]>95)|dark(a,40));b=heal(a,m,~dark(a,60));a[m]=b[m];a[36:46,62]=K+(255,)
    if who=='fishman':          # the trousers whole at the back, the tail comes out behind them
        v=a[...,:3].astype(int);m=(X>=34)&(X<=39)&(Y>=61)&(Y<=72)&(a[...,3]>0)&(v[...,2]>=v[...,0]);a[m]=hexa('4e3026')+(255,)
        a[(X>=29)&(X<=34)&(Y>=74)&(Y<=78)]=0;put(34,74,'000000');a[(X>=39)&(X<=49)&(Y>=68)&(Y<=79)]=0
        c=Canvas(w,h,h);R=lambda *q:[(x*S,y*S) for x,y in q];c.draw(lambda D,k:(D.polygon(R((37,70.5),(44,71.2),(48,69.6),(50.5,67),(51,74.4),(46,75.4),(41,76.8),(37,77)),fill=k('17627a')),D.polygon(R((37,74),(45,73.6),(51,72.4),(51,74.4),(46,75.4),(41,76.8),(37,77)),fill=k('0f4a5c')),D.polygon(R((40,71),(45,71.4),(48,70),(48,71.4),(44,72.4),(40,72.2)),fill=k('238a92'))))
        q=(c.a[...,3]>0)&(X>=39)&(X<=50)&((a[...,3]==0)|((X<=49)&(Y>=68)));a[q]=c.a[q]
        for x,y in((38,61),(38,62),(39,63),(39,64),(39,65),(39,66),(39,67),(39,68),(39,69),(39,70),(39,71),(38,72),(38,73)):put(x,y,'000000')
        for y in range(64,73):          # the crease in the trousers looked like something hanging
            for x in range(27,33):
                if a[y,x,3] and a[y,x,:3].max()<60:put(x,y,'6e4a2e')
        a[(X>=23)&(X<=30)&(Y>=68)&(Y<=75)]=0
        for x in range(24,31):put(x,67,'000000')
        for y in range(68,74):put(31,y,'000000');put(32,y,'4e3026')
        a[(X>=18)&(X<=21)&(Y==73)]=hexa('125066')+(255,)
        t=(X>=40)&(Y>=54)&(a[...,3]>0)&~((X<=42)&(Y<=61));q=np.zeros_like(a);q[t]=a[t];a[t]=0;q=shift(q,0,-TAILUP);m=(q[...,3]>0)&(a[...,3]==0);a[m]=q[m]
    if who=='clumsy':           # the specks where his teeth were: plain belly, the mouth is drawn in the pose
        edge=np.interp(np.arange(h),[27,30,34,37],[60,61.500,65,66.500])[:,None];v=a[...,:3].astype(int);z=(X>=30)&(X<=66)&(Y>=28)&(Y<=37)&(a[...,3]>0)&~((abs(v-np.array(hexa('b1a18a')[:3])).sum(-1)<30)&(Y>=34)&(X>=35)&(X<=53))
        a[z&(X<=edge)]=hexa('d6c6a0')+(255,);a[z&(X>edge)]=hexa('2a4070')+(255,)
    if who=='clumsy' and peg:
        v=a[...,:3].astype(int);m=(X>=63)&(X<=79)&(Y>=90)&((v[...,2]>v[...,0]+14)|(Y>=94)|((X>=70)&(Y>=91)));a[m]=0          # his own left leg is of wood
        e=(a[...,3]>0)&~dark(a,30)&(X>=63)&(X<=79)&(Y>=86);z=grow(e)&(a[...,3]==0)&(X<=78);a[z]=K+(255,)
    if who=='mermaid':
        tl=tailof(a)&(X>=118)&(X<=138)&(Y>=46)&(Y<=66)&(a[...,3]>0);red=(a[...,0].astype(int)>a[...,1].astype(int)+24);spot=tl&dark(a,40)&~grow(red&(X<150));b=heal(a,spot,~red);a[spot]=b[spot];spot=(X>=128)&(X<=136)&(Y>=58)&(Y<=66)&(dark(a,60)|red)&(a[...,3]>0);b=heal(a,spot,~red);a[spot]=b[spot]
        m=(X>=66)&(X<=80)&(Y>=46)&(Y<=50)&red&(Y<48+(X-66)*.12);a[m]=hexa('16361f')+(255,)
        m=(X>=66)&(X<=86)&(Y>=47)&(Y<=70)&~hair(a);q=backof(w,h);m&=q[...,3]>0;a[m]=q[m]
        hem=np.interp(np.arange(h),[46,48,51,54,57,61,65,68,71],[79,81.500,84,85.600,86.400,86.400,85.300,83.600,81.500])[:,None];z=(Y>=48)&(Y<=70)          # her skirt: a hem round the waist, its shadow on the skin
        v=a[...,:3].astype(int);skin=v[...,1]>v[...,0];m=z&(X>hem)&(X<=90)&(skin|(dark(a,40)&(X<=89)));t=np.array([hexa(('6c0c30','8a2248','6c0c30','4c0424')[min(3,(y-48)//6)]) for y in range(48,71)])
        for y in range(48,71):a[y,m[y],:3]=t[y-48];a[y,m[y],3]=255
        m=z&(X>hem-1)&(X<=hem);a[m]=(20,6,14,255);m=z&(X>hem)&(X<=hem+1.500);a[m]=hexa('9c2c50')+(255,)
        m=z&(X>hem-3.500)&(X<=hem-1)&(a[...,3]>0);v=a[m][:,:3].astype(int);a[m,:3]=(v*np.array((.62,.74,.78))).astype(np.uint8)
        m=(X>=60)&(X<=68)&(Y>=22)&(Y<=31)&((a[...,3]==0)|dark(a,40));a[m]=hexa('16361f')+(255,);m=(X>=61)&(X<=67)&(Y>=24)&(Y<=30)&((X+Y)%4==0);a[m]=hexa('24502c')+(255,);v=a[...,:3].astype(int);m=(X>=56)&(Y<44)&(v.max(-1)>70)&(v[...,1]<v[...,0]+16)&hair(a);a[m]=hexa('16361f')+(255,)
    if who=='parrot-light':        # the beak lighter, so that it can be seen
        m=(X>=5)&(X<=12)&(Y>=18)&(Y<=26)&(a[...,3]>0)&(a[...,:3].max(-1)>50)&(a[...,:3].max(-1).astype(int)-a[...,:3].min(-1)<40);v=a[m][:,:3].astype(int);a[m,:3]=np.clip(v*np.array((2.0,1.9,1.55))+20,0,255).astype(np.uint8)
    return a
# cut: name -> corners, joint; z: from the back to the front; under: shapes painted beneath the body; heal: parts under which the body is filled;
# eyes: box and the row of the closed lid; lid: colour. A part may keep only some colours (only)
navy=lambda a:(a[...,2].astype(int)>a[...,0].astype(int)+30)&(a[...,1]<75)&(np.mgrid[0:a.shape[0],0:a.shape[1]][0]<99)
G=dict(
 goby=dict(crotch=63,w=160,h=142,x=74,foot=114,mid=46,floor=72,colours=['orange','purple','blue','green'],hip=(48,56),
  cut=dict(tail=([(62,42),(70,36),(83,36),(83,63),(74,63),(62,54)],(62,50)),near=([(49,60),(61,61),(62,73),(48,73)],(55,58)),far=([(33,59),(41,59),(42,72),(28,72)],(38,57)),
   arm=([(0,25),(14,25),(17,36),(20,43),(27,45),(31,45),(31,51),(27,60),(20,60),(15,51),(0,46)],(30,48)),jaw=([(20,33),(37,33),(41,39),(39,43),(30,46),(21,44),(19,40)],(42,38))),
  z=['tail','far','near','body','jaw','arm'],heal=['jaw'],mawn=['jaw'],eyes=[(32,19,39,27,24),(21,19,22,24,22)],lid='c83c46',ext=['near','far']),
 fishman=dict(front=(21,58),crotch=66,file='fish-man',w=150,h=146,x=60,foot=118,coat=((43,31),(43,45),(41.5,52),(40.5,57),(40.5,62)),stem=((35,65.500),(43,66.800)),tone=('0f4a5c','17627a','238a92'),fat=(2.900,2.900),mid=28,floor=84,hip=(28,58),
  cut=dict(tail=([(40,62),(48,59),(56,47),(66,45),(72,65),(70,71),(56,72),(44,72),(40,71)],(41,67)),arm=([(0,35),(13,35),(18,46),(20,43),(23,43),(23,55),(18,62),(12,60),(10,49),(5,50),(0,50)],(22,49)),
   nearm=([(32,31),(38,32),(42,42),(42,61),(33,62),(34,50),(31,40)],(36,34)),near=([(27,58),(40,58),(40,73),(42,85),(32,85),(33,76),(27,70)],(34,59)),far=([(13,58),(27,58),(25,68),(26,82),(12,82),(14,70)],(28,59))),
  z=['tail','far','near','body','arm','nearm'],heal=['nearm'],flat=dict(nearm=('196070',58,'4a2c20')),eyes=[(17,19,21,23,21)],lid='23868f',ext=['near','far']),
 corsair=dict(crotch=99,coat=((72,46),(73,60),(64,71),(63.500,88),(64,96),(64,110)),stem=((60,93),(81,95)),w=196,h=190,x=88,foot=150,mid=50,floor=127,hip=(50,92),
  cut=dict(tail=([(73,87),(85,81),(95,72),(102,73),(102,107),(90,105),(73,96)],(74,91)),arm=([(0,68),(16,68),(22,85),(25,70),(28,63),(31,76),(38,77),(36,88),(31,99),(28,104),(20,109),(15,107),(14,90),(8,86),(0,86)],(34,79)),
   nearm=([(60,47),(71,49),(75,60),(75,68),(84,66),(80,80),(72,88),(74,97),(81,103),(75,109),(62,101),(64,88),(62,72),(59,60)],(66,52)),near=([(50,87),(66,88),(68,112),(69,132),(55,132),(52,110)],(58,92),lambda a:~navy(a)),far=([(35,88),(49,88),(50,112),(50,132),(18,132),(18,117),(36,112)],(42,92),lambda a:~navy(a)),
   head=([(20,0),(92,0),(92,50),(84,61),(74,60),(70,48),(62,41),(54,46),(49,55),(43,67),(40,57),(30,51),(20,48)],(52,47)),jaw=([(26,47),(45,47),(48,54),(42,57),(29,52)],(46,47))),
  z=['tail','far','near','body','arm','head','jaw','nearm'],heal=['nearm'],under=[([(48,45),(66,42),(70,50),(62,60),(44,66),(40,56)],'1c2660')],eyes=[(33,36,37,40,38)],lid='50c4bc',ext=['near','far'],mouth=(30,46,44,50)),
 hammerhead=dict(crotch=96,w=256,h=226,x=116,foot=176,mid=72,floor=104,hip=(76,86),
  cut=dict(tail=([(114,73),(122,72),(130,59),(142,59),(144,86),(126,92),(124,95),(114,91)],(115,80)),arm=([(0,36),(28,36),(36,53),(36,60),(46,60),(46,73),(46,84),(40,95),(30,105),(20,103),(0,93)],(46,66)),
   nearm=([(80,38),(90,35),(99,40),(104,54),(105,62),(101,78),(92,85),(86,80),(88,62),(80,52)],(91,43)),near=([(80,86),(104,85),(109,104),(87,105),(85,94)],(94,84)),far=([(44,86),(56,86),(62,96),(62,104),(36,104),(45,95)],(54,84)),
   jaw=([(38,41),(56,41),(61,38),(69,36),(71,43),(66,50),(54,54),(42,50)],(70,42))),
  z=['tail','far','near','body','jaw','arm','nearm'],heal=['nearm','jaw'],mawn=['jaw'],lips=(60,'1c3468'),flat=dict(nearm=('1c2c64',99,'')),eyes=[(49,16,55,19,18),(16,18,20,20,19)],lid='141c4c',ext=['near','far']),
 clumsy=dict(front=(35,79),crotch=87,join=6,file='hammerhead-clumsy',w=220,h=202,x=100,foot=152,mid=54,floor=102,hip=(54,78),
  cut=dict(tail=([(75,74),(82,74),(95,92),(92,95),(76,91)],(77,80)),hand=([(49.500,62),(53,62),(59,64),(60,67),(56,70),(55,73),(50,73)],(57,65)),arm=([(12,50),(30,50),(34,59),(49,63),(59,61),(60,72),(68,68),(70,76),(56,76),(48,73),(33,69),(26,72),(16,71)],(60,64)),
   near=([(54,80),(77,80),(80,103),(68,103),(62,91)],(68,80)),far=([(30,80),(50,80),(47,93),(37,102),(22,94),(31,90)],(42,80)),
   head=([(0,0),(108,0),(108,28),(90,43),(79,42),(77,34),(66,29),(40,27),(28,33),(0,34)],(54,30))),
  z=['tail','far','near','body','arm','hand','head'],nest=dict(hand='arm'),heal=['arm','hand'],under=[([(62,20),(78,24),(79,42),(62,42)],'2a4070'),([(30,24),(63,24),(63,38),(30,38)],'d6c6a0')],bare=33,fin=((37,57),(26,62),(20,73),('14204a','2a4070','4a62a0')),eyes=[(92,5,103,16,11),(3,14,9,23,19)],lid='2a406a',ext=['near','far']),
 lantern=dict(crotch=72,w=160,h=140,x=74,foot=108,mid=52,floor=76,hip=(52,62),colours=['spotted','purple','blue','rust'],
  cut=dict(lamp=([(9,10),(14,0),(34,0),(39,14),(36,18),(33,12),(28,6),(20,6),(22,29),(9,29)],(37,15)),arm=([(0,19),(8.6,19),(8.6,28),(14,37),(20,46),(25,44),(25,58),(20,60),(12,53),(0,44)],(25,51)),
   jaw=([(24,36),(36,35),(50,41),(58,44),(58,49),(44,47),(24,48)],(58,44)),near=([(61,71),(73,71),(73,77),(60,77)],(67,69)),far=([(31,71),(44,71),(44,75),(30,75)],(38,69))),
  z=['lamp','far','near','body','jaw','arm'],heal=['jaw'],mawn=['jaw'],eyes=[(47,20,52,25,23),(31,20,33,24,22)],lid='7c7440',ext=['near','far']),
 bomber=dict(crotch=73,w=164,h=142,x=76,foot=116,mid=46,floor=87,hip=(46,70),colours=['green','blue','purple'],
  cut=dict(bomb=([(0,38),(20,38),(24,46),(30,47),(36,53),(29,61),(29,68),(33,73),(20,73),(8,67),(9,54),(0,52)],(24,58)),nearm=([(28,60),(34,54),(40,58),(48,53),(54,58),(54,66),(44,68),(30,71)],(50,60)),
   tail=([(67,62),(74,56),(81,54),(80,78),(74,78),(67,70)],(68,66)),near=([(51,75),(62,75),(68,88),(48,88)],(56,73)),far=([(28,73),(42,73),(43,86),(19,86),(19,78),(28,77)],(35,72))),
  z=['tail','far','near','body','bomb','nearm'],heal=['nearm'],round=(22,58.5),flat=dict(nearm=('c4baa0',66,'2c2c30')),under=[([(28,44),(42,44),(46,72),(30,71),(26,58)],'b8b098'),([(29,62),(46,62),(46,74),(31,73)],'2c2c30')],rarm=((35,52),(22,59),(20,66)),eyes=[(38,23,42,29,26),(21,24,24,28,26)],lid='a07c40',ext=['near','far']),
 captain=dict(crotch=114,join=8,w=236,h=228,x=108,foot=180,mid=76,floor=137,hip=(76,100),
  cut=dict(arm=([(0,69),(34,69),(43,71),(46,76),(46,84),(43,90),(28,89),(0,84)],(46,79)),nearm=([(104,38),(123,38),(131,49),(137,66),(139,84),(130,99),(118,102),(110,96),(110,84),(113,72),(104,59)],(115,52)),
   hat=([(46,0),(112,0),(112,36),(92,37),(88,31),(82,30),(62,29),(62,37),(46,34)],(76,30)),near=([(80,105),(95,103),(103,112),(105.500,117),(107,138),(98,138),(88,121),(80,121)],(91,103)),far=([(40,115),(68,115),(68,137),(40,137)],(56,113))),
  z=['far','near','body','arm','hat','nearm'],heal=['nearm'],bald=(75,31,13,12),eyes=[],lid='c08868',ext=['near','far']),
 chest=dict(w=150,h=126,x=74,foot=116,mid=44,floor=69,hip=(44,69),
  cut=dict(lid=([(10,0),(82,0),(82,36),(74,39),(70,37),(63,29),(52,28),(40,26),(28,24),(10,22)],(74,37)),tongue=([(0,48),(12,42),(20,33),(33,33),(33,42),(24,48),(18,58),(0,58)],(30,40))),
  z=['body','tongue','lid'],heal=[],under=[([(10,39),(14,40),(14,61),(10,60)],'f0a020'),([(12,40),(32,44),(32,48),(12,44)],'f0a020'),([(13,44),(32,47),(32,64),(13,61)],'56201e'),([(14,40),(24,24),(62,22),(74,36),(70,42),(52,46)],'240410')],eyes=[],lid='000000'),
 cannon=dict(w=190,h=140,x=100,foot=130,mid=72,floor=60,hip=(72,60),
  cut=dict(smoke=([(0,0),(19,0),(19,22),(0,22)],(10,10)),front=([(20,0),(96,0),(96,28),(87,28),(87,33),(78,33),(78,27),(64,27),(64,32),(44,32),(20,30)],(82,24)),back=([(96,0),(120,0),(120,30),(112,37),(97,37)],(100,24))),
  z=['body','back','front'],heal=[],under=[],eyes=[],lid='000000'),
 mermaid=dict(file='mermaid-2',w=372,h=470,x=62,foot=252,mid=40,floor=78,hip=(70,72),
  cut=dict(fin=([(198,28),(270,28),(270,76),(210,76),(198,64)],(199,58)),tail=([(105,34),(199,34),(199,73),(105,73)],(110,56),lambda a:tailof(a)),jaw=([(12,38),(20,38),(25,40),(27,38),(29,46),(22,48),(12,47)],(28,40)),
   head=([(4,0),(48,0),(52,14),(74,22),(80,50),(74,50.5),(66,47.5),(58,42),(50,40),(42,46),(40,52),(36,46),(28,48),(4,48)],(44,46),hair),paw=([(0,62),(20,62),(28,66),(28,72),(18,80),(0,80)],(28,68))),
  z=['fin','tail','body','paw','head','jaw'],heal=[],under=[([(30,34),(60,36),(64,56),(36,60),(28,50)],'12301e')],eyes=[(20,20,26,26,24),(10,22,12,26,24)],lid='8cd4a8',nest=dict(fin='tail',jaw='head')),
 parrot=dict(w=120,h=140,x=60,foot=112,mid=20,floor=48,hip=(20,46),colours=['hat','light','light-hat'],
  cut=dict(wing=([(20,27),(32,27),(32,48),(26,46),(20,38)],(24,30))),z=['body'],heal=['wing'],under=[],eyes=[(14,18,18,21,20)],lid='f4c894'),
)
def parts(who,file,shut=False):
    g=G[who];bare='-bare' in file;look=file;file=file.replace('-bare','');a=mended(who+('-light' if 'light' in file else ''),load(D+file.replace('-light','')+'.png'));h,w=a.shape[:2];P={};rest=np.ones((h,w),bool)
    if shut:
        for x0,y0,x1,y1,row in g['eyes']:
            b=a[y0:y1+1,x0:x1+1];ok=b[...,3]>0;lid=lidcol(load(D+file.replace('-light','')+'.png'),g,(x0,y0,x1,y1));b[ok]=lid
            a[row,x0:x1+1]=np.where(a[row,x0:x1+1,3:]>0,np.array(K+(255,),np.uint8),0)
    for n,c in g['cut'].items():
        m=inside(c[0],w,h)&(a[...,3]>0)&rest
        if len(c)>2:m&=c[2](a)
        q=cut(a,m);rest&=~m
        if n in g.get('ext',()):        # a leg goes on a little under the body
            top=np.nonzero(m.any(1))[0][0]+1
            for y in range(max(0,top-7),top):q[y]=q[top]
        P[n]=q
    b=cut(a,rest);masks=np.zeros((h,w),bool)
    for n in g['heal']:masks|=P[n][...,3]>0
    if 'bare' in g:side=masks&(np.mgrid[0:h,0:w][1]<g['bare']);masks&=~side;b[side]=0
    if masks.any():b=heal(b,masks)
    Y=np.mgrid[0:h,0:w][0]
    for n in g.get('mawn',()):              # behind the jaw it is dark, and under it the belly
        m=P[n][...,3]>0;ys=np.nonzero(m.any(1))[0];b[m&(Y<ys[0]+(ys[-1]-ys[0])*.62)]=(38,8,16,255)
        if 'lips' in g:x,col=g['lips'];b[m&(np.mgrid[0:h,0:w][1]>x)&(Y<44)]=hexa(col)+(255,)
    for n,(up,row,low) in g.get('flat',{}).items():
        m=P[n][...,3]>0;b[m&(Y<row)]=hexa(up)+(255,)
        if low:b[m&(Y>=row)]=hexa(low)+(255,)
    for poly,col in g.get('under',()):
        c=Canvas(w,h,h);c.draw(lambda D,k:D.polygon([(x*S,y*S) for x,y in poly],fill=k(col)),line=True);m=(b[...,3]==0)&(c.a[...,3]>0);b[m]=c.a[m]
    if 'bald' in g:
        x,y,rx,ry=g['bald'];c=Canvas(w,h,h)
        def dome(D,k):D.chord([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],180,360,fill=k('a87058'));D.chord([(x-rx+1)*S,(y-ry)*S,(x+rx-3)*S,(y+ry)*S],180,360,fill=k('e0a884'));D.ellipse([(x-7)*S,(y-ry+3)*S,(x-1)*S,(y-ry+6)*S],fill=k('f8d0b0'))
        c.draw(dome);m=c.a[...,3]>0;m&=(b[...,3]==0)|(np.mgrid[0:h,0:w][0]<y);b[m]=c.a[m]
    if who=='mermaid':          # the strands in front are drawn in the pose; no line across the neck where the head is cut off
        X=np.mgrid[0:h,0:w][1];v=b[...,:3].astype(int);m=(b[...,3]>0)&(Y>=47)&(Y<=65)&(X<=36)&(v[...,2]<=v[...,1]+3)&(v[...,1]<75)&(X<np.interp(Y,[47,52,58,62,65],[31,33,36,36,34]));b[m]=0
        m=(b[...,3]>0)&(X>=30)&(X<=41)&(Y>=34)&(Y<=52)&(np.abs(b[...,:3].astype(int)-np.array(hexa('12301e')[:3])).sum(-1)<16);b[m]=hexa('1a6b7a')+(255,)          # her throat under the chin
        q=P['head'];v=q[...,:3].astype(int);m=(q[...,3]>0)&(Y>=45)&(X>=23)&(X<=35)&(v.max(-1)<60);q[m&(X<30)]=0;q[m&(X>=30)]=hexa('1a6b7a')+(255,)
    if who=='mermaid':          # the tail goes on under the skirt; the back under the hair
        q=backof(w,h);m=(P['head'][...,3]>0)&(q[...,3]>0)&(np.mgrid[0:h,0:w][1]>=56)&(np.mgrid[0:h,0:w][1]<=82);b[m]=q[m]
        q=P['tail'];X=np.mgrid[0:h,0:w][1];gap=(X>=112)&(X<=140)&(Y>=40)&(Y<=70)&(q[...,3]==0);P['tail']=heal(q,gap)
    if who=='bomber':           # between the fingers no black of the bomb
        q=P['nearm'];X=np.mgrid[0:h,0:w][1];v=q[...,:3].astype(int);skin=(q[...,3]>0)&(v.max(-1)>70)&(v.max(-1)-v.min(-1)>28);z=(X<37)&~skin;q[z]=0;add=(X<39)&grow(skin&(X<37))&(q[...,3]==0);q[add]=K+(255,)
        for gr in groups(q[...,3]>0,True):
            if len(gr[0])<12:q[gr]=0
        g.setdefault('hand',{})[file]=tuple(int(c) for c in np.median(v[skin&(X<37)],0))
    if who=='captain':          # hair between the hat and the collar
        c=Canvas(w,h,h);c.draw(lambda D,k:D.polygon([(x*S,y*S) for x,y in((82,27),(97,28),(98,38),(88,44),(82,40))],fill=k('16141c')));m=(b[...,3]==0)&(c.a[...,3]>0);b[m]=c.a[m]
    if who=='fishman':          # the seat of the trousers is one piece with the body: no skin on it, and no step at the waist
        P['far']=shift(P['far'],7,0)          # the far leg hangs from under the body, not from the front edge of the trousers; it is the darker of the two
        q=P['far'];v=q[...,:3].astype(int);m=(q[...,3]>0)&(v[...,0]>v[...,2])&(v.max(-1)>45);q[m,:3]=(v[m]*.74).astype(np.uint8)
        m=(q[...,3]>0)&(v[...,0]<=v[...,2])&(v.max(-1)>45);q[m,:3]=(v[m]*.86).astype(np.uint8)
        X=np.mgrid[0:h,0:w][1];q=P['near'];v=q[...,:3].astype(int);m=(q[...,3]>0)&(Y<=72)&(v[...,2]>=v[...,0])&(v.max(-1)>30);q[m]=hexa('4e3026')+(255,)
        c=Canvas(w,h,h);R=lambda *q:[(x*S,y*S) for x,y in q]
        c.draw(lambda D,k:(D.polygon(R((27,58),(39.5,58),(39.5,68),(37,71),(30,68)),fill=k('6e4a30')),D.polygon(R((34.5,58),(39.5,58),(39.5,68),(37,71),(34.500,69)),fill=k('4e3026')),D.polygon(R((27,58),(40,58),(40,59.3),(27,59.3)),fill=k('3a221c'))),line=False)
        m=(c.a[...,3]>0)&(X>=29);b[m]=c.a[m];b[(X==40)&(Y>=57)&(Y<=68)]=K+(255,);b[(Y==57)&(X>=33)&(X<=40)]=K+(255,);b[(X>40)&(Y>=57)]=0
        b[(X<18)&(Y>=45)]=0          # his front, which lay behind the arm: belly, waist and trousers with a line of their own
        for y in range(43,57):
            e=int(round(np.interp(y,[43,46,50,57],[19,20,21,21])));b[y,:e]=0;b[y,e]=K+(255,);b[y,e+1:24]=hexa('125066')+(255,);b[y,e+2:24]=hexa('94d0d0')+(255,)
        b[57,21:33]=K+(255,);b[58,22:30]=hexa('3a221c')+(255,);b[59:67,22:30]=hexa('6e4a30')+(255,);b[59:67,22]=hexa('4e3026')+(255,);b[58:64,21]=K+(255,);b[67:,:29]=0
        b[58:]=0          # the trousers are drawn in the pose, so that the cloth goes with the legs; of the legs only what is bare is cut out
        for n,y in(('far',73),('near',75)):
            q=P[n];q[:y]=0
            for i in range(y-5,y):q[i]=q[y]
        q=P['nearm'];v=q[...,:3].astype(int);teal=(q[...,3]>0)&(v[...,2]>v[...,0]+14);q[(Y>=50)&(q[...,3]>0)&~teal&~(grow(teal,True)&(v.max(-1)<45))]=0;e=grow(teal&(Y>=50))&(q[...,3]==0);q[e]=K+(255,)          # no cloth on the hand
        q=P['arm'];q[((Y>=43)&(X>=6))|(X>=13)]=0;c=Canvas(w,h,h)          # hook, handle and fist, each clear of the others; the arm itself is drawn in the pose
        c.draw(lambda D,k:(D.polygon(R((8.600,42),(11.600,41.500),(16.900,55.500),(14.200,56.300)),fill=k('8a5a34')),D.polygon(R((8.600,42),(9.900,41.800),(15.400,56),(14.200,56.300)),fill=k('5c3a24'))))
        m=(c.a[...,3]>0)&(Y>=42)&((q[...,3]==0)|(Y>=43));q[m]=c.a[m];c=Canvas(w,h,h)
        c.draw(lambda D,k:(D.polygon(R((12,51.500),(17,50.500),(18.500,52),(18.500,56),(17,57),(13,57)),fill=k('1a6b7e')),D.polygon(R((12,51.500),(17,50.500),(18.500,52),(12,53)),fill=k('2a94a0'))))
        for y in(53,55):
            for x in range(12,15):c.a[y,x]=hexa('0c3444')+(255,)
        m=c.a[...,3]>0;q[m]=c.a[m]
    if who=='clumsy':           # his tail goes on up inside the trousers, the white underside too, for when the leg swings away from it
        X=np.mgrid[0:h,0:w][1];q=P['tail'];c=Canvas(w,h,h);R=lambda *v:[(x*S,y*S) for x,y in v]
        c.draw(lambda D,k:(D.polygon(R((61,74),(78,74),(83,80),(83,90.500),(77,90.500),(70,87.500),(61,82)),fill=k('141f48')),D.polygon(R((61,78.500),(70,84),(77,87),(83,88.500),(83,90.500),(77,90.500),(70,87.500),(61,82)),fill=k('9c8f80'))))
        m=(c.a[...,3]>0)&((X<=76)|((X<=80)&((q[...,3]==0)|dark(q,60))&(Y>=76)&(Y<=90))|((X<=82)&(Y>=86)&(Y<=90)&(q[...,0]>100)));q[m]=c.a[m]
    if who=='clumsy':X=np.mgrid[0:h,0:w][1];b[(X>=31)&(X<=60)&(Y>=24)&(Y<=28)&dark(b,60)&(b[...,3]>0)]=hexa('d6c6a0')+(255,)
    if who=='corsair':
        X=np.mgrid[0:h,0:w][1];q=P['nearm'];v=q[...,:3].astype(int);teal=(q[...,3]>0)&(v[...,1]>v[...,0]+18)&(v[...,1]>v[...,2]-26);z=(Y>=86)&(q[...,3]>0)&~teal&~(dark(q,40)&grow(teal,True));q[z]=0;e=grow(teal&(Y>=84))&(q[...,3]==0)&(Y>=86);q[e]=K+(255,)
        v=b[...,:3].astype(int);z=(X>=55)&(X<=63)&(Y>=86)&(Y<=97)&(b[...,3]>0)&(v[...,0]>=v[...,2]-6);b[z&(Y<97-(X-55)*.2)]=hexa('141c4e')+(255,)
        c=Canvas(w,h,h);c.draw(lambda D,k:D.polygon([(x*S,y*S) for x,y in((57,82),(63,82),(63.500,91),(62.500,96.500),(59,96),(56,92))],fill=k('141c4e')));z=(c.a[...,3]>0)&(X>=57)&((b[...,3]==0)|(X>=61));b[z]=c.a[z];b[(X>=65)&(Y>=84)&(Y<=112)]=0;b[(X>=63)&(Y>=98)&(Y<=112)]=0
    if 'coat' in g:             # behind the arm only as much coat as there is, the rest is air
        X=np.mgrid[0:h,0:w][1];e=g['coat'];lim=np.interp(np.arange(h),[q[1] for q in e],[q[0] for q in e])[:,None];b[(P['nearm'][...,3]>0)&(X>lim)&(Y>=e[0][1])]=0
    if 'round' in g:            # the bomb is a ball
        x,y=g['round'];q=P['bomb'];fuse=q.copy();fuse[~((Y<47)|((np.mgrid[0:h,0:w][1]<10)&(Y<53)))]=0;c=Canvas(w,h,h);E=lambda D,k,x,y,r,t:D.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=k(t))
        c.draw(lambda D,k:(E(D,k,x,y,11,'141418'),E(D,k,x-.8,y-.8,9.8,'232428'),E(D,k,x+.6,y-2.6,7.2,'38393e'),E(D,k,x+1.6,y-4,4.6,'4a4b50'),E(D,k,x-1.500,y-4.500,2.100,'a4a4aa')));c.draw(lambda D,k:D.polygon([(x*S,y*S) for x,y in((16.500,46.500),(21.500,45.500),(22.500,49),(18,50))],fill=k('3a3a42')),under=False);c.over(fuse);P['bomb']=c.a
    if who=='goby' and bare:          # without his hook: a fist, and he kicks
        q=P['arm'];X=np.mgrid[0:h,0:w][1];tone=lambda v:'%02x%02x%02x'%tuple(int(i) for i in v);skin=q[(X>=23)&(X<=29)&(Y>=46)&(Y<=49)&(q[...,3]>0)];skin=skin[skin[:,:3].max(1)>90]
        mid=np.median(skin[:,:3],0);hi=np.clip(mid*1.28+14,0,255);lo=mid*.68;keep=(X>=22)&(Y>=44)&(Y<=52);q[~keep]=0;c=Canvas(w,h,h)
        c.draw(lambda D,k:(D.ellipse([15.2*S,43.6*S,24.4*S,52.4*S],fill=k(tone(mid))),D.chord([15.2*S,43.6*S,24.4*S,52.4*S],150,330,fill=k(tone(hi))),D.line([(16.4*S,48.4*S),(19.6*S,48.9*S)],fill=k(tone(lo)),width=S),D.line([(16.6*S,50.4*S),(19.8*S,50.7*S)],fill=k(tone(lo)),width=S)))
        m=c.a[...,3]>0;q[m]=c.a[m];P['arm']=q
    if who=='goby':g.setdefault('lipcol',{})[look]=tuple(int(v) for v in a[39,30,:3])
    P['body']=b;return {k:Part(v) for k,v in P.items()}
def lidcol(a,g,box):
    """the colour of the skin just above the eye"""
    x0,y0,x1,y1=box;r=a[max(0,y0-4):y0-1,x0:x1+1].reshape(-1,4);r=r[(r[:,3]>0)&(r[:,:3].max(1)>60)];return np.median(r,0).astype(np.uint8) if len(r) else np.array(hexa(g['lid'])+(255,),np.uint8)
NO=dict(b=0,x=0,y=0,air=0,roll=0,shut=0,fx=None,trail=0,behind=0,sq=0,hang=0,torn=0,free=0)
SWITCH|={'shut','gone','air','bald_','behind','torn','free'}
LIES=dict(captain=.86)
def torn(c,frame,how):
    """the barrel broken open at its thick end: how 1 with fire in it, 2 black"""
    a,pin,at=frame('front');F=lambda x,y:(lambda v:((at[0]+v[0])*S,(at[1]+v[1])*S))(spin(x-pin[0],y-pin[1],a))
    c.draw(lambda D,k:D.polygon([F(*q) for q in((88,11),(97,10),(99,20),(97,32),(90,30))],fill=k('0c0a0e')))
    if how==1:c.draw(lambda D,k:(D.polygon([F(*q) for q in((90,14),(98,13),(104,20),(98,28),(91,28))],fill=k('e8501c')),D.polygon([F(*q) for q in((91,17),(97,16),(101,20),(96,25),(92,25))],fill=k('fcd848'))),line=False)
    for q,l in((((88,10),(95,10),(103,2),(99,9),(94,15)),0),(((93,15),(98,14),(109,12),(99,19)),1),(((92,25),(97,22),(110,27),(98,29)),0),(((88,30),(95,27),(101,38),(94,34)),1)):          # the iron stands out in tongues
        c.draw(lambda D,k:D.polygon([F(*v) for v in q],fill=k('3c4248' if l else '23262c')))
def pose(who,PP,q):
    g=G[who];q={**NO,**q};P=PP[1 if q['shut'] else 0];c=Canvas(g['w'],g['h'],g['foot']);hx,hy=g['hip'];H=(g['x']+hx-g['mid']+q['x'],g['foot']-(g['floor']-hy)+q['y']);r=q['b'];gone=q.get('gone') or ();pts={}
    def frame(n):       # where a joint is, and how far its parent is turned
        pin=g['cut'][n][1];up=g.get('nest',{}).get(n);o=q.get(n+'_',(0,0))
        if n in('near','far'):
            v=spin(pin[0]-hx,pin[1]-hy,r);h=(H[0]+v[0],H[1]+v[1])
            if q['air'] or q['roll']:return q.get(n,0)+r*.5,pin,(h[0]+o[0],h[1]+o[1])
            at=(H[0]-q['x']+pin[0]-hx,H[1]-q['y']+pin[1]-hy)
            if q.get(n,0):return q[n],pin,((h[0]+at[0])/2,at[1])
            ln=g['floor']-pin[1];d=h[0]-at[0];a=math.degrees(math.atan2(d,ln)) if abs(d)>1 else 0          # the foot stays, the hip goes with the body
            return a,pin,(at[0]+d,at[1])
        elif up:
            pa,ppin,pat=frame(up);v=spin(pin[0]-ppin[0],pin[1]-ppin[1],pa);pr,at=pa,(pat[0]+v[0],pat[1]+v[1])
        else:v=spin(pin[0]-hx,pin[1]-hy,r);pr,at=r,(H[0]+v[0],H[1]+v[1])
        return pr+q.get(n,0),pin,(at[0]+o[0],at[1]+o[1])
    if who=='parrot':return parrot(c,P,q,H)
    if 'root' in g:         # where the tail comes out from under the trousers
        x,y,col=g['root'];v=spin(x-hx,y-hy,r);t=frame('tail')[2];c.draw(lambda D,k:(D.line([((H[0]+v[0])*S,(H[1]+v[1])*S),((t[0]+2)*S,t[1]*S)],fill=k(col),width=int(6*S)),D.ellipse([(t[0]-1)*S,(t[1]-3)*S,(t[0]+5)*S,(t[1]+3)*S],fill=k(col))))
    def stem():                 # his tail begins behind the coat, not at the arm
        (x,y),(u,v)=g['stem'];a,pin,at=frame('tail');e=spin(u-pin[0],v-pin[1],a);s=spin(x-hx,y-hy,r);c.limb([(H[0]+s[0],H[1]+s[1]),(at[0]+e[0],at[1]+e[1])],g.get('fat',(2.8,4.4)),g.get('tone',('0f4a56','176070','238a92')),line='tone' in g)
    body=None;z=list(g['z'])
    if q['behind']:z.remove('arm');z.insert(z.index('body'),'arm')          # behind the head
    B=lambda x,y:(lambda v:(H[0]+v[0],H[1]+v[1]))(spin(x-hx,y-hy,r))
    def follow(n,x,y):a,pin,at=frame(n);v=spin(x-pin[0],y-pin[1],a);return at[0]+v[0],at[1]+v[1]
    if 'fin' in g:              # his own arm: to the hilt, or free
        a,hd,rest,tone=g['fin'];sh=B(*a);on='arm' not in gone and not q['free'];e=follow('arm',*hd) if on else (lambda v:(sh[0]+v[0],sh[1]+v[1]))(spin(rest[0]-a[0],rest[1]-a[1],r+q['hang']))
        def finarm():
            c.limb([sh,((sh[0]+e[0])/2-1,(sh[1]+e[1])/2+1.5),e],[4.2,3.7,3],tone);d=math.atan2(e[1]-sh[1],e[0]-sh[0]);F=lambda l,w:((e[0]+math.cos(d)*l-math.sin(d)*w)*S,(e[1]+math.sin(d)*l+math.cos(d)*w)*S)
            if on:return        # his hand on the hilt belongs to the sword
            c.draw(lambda D,k:(D.polygon([F(-1.500,-3),F(3,-3.600),F(8,-4.600),F(9,-3),F(5,-1.200),F(10,-.6),F(10,1.200),F(5,1.400),F(8,3.400),F(7,4.800),F(3,3.600),F(-1.500,3)],fill=k('a89878')),D.polygon([F(-1,-2.600),F(3,-3.200),F(7.500,-4),F(4,-1),F(9,0),F(3,.8),F(-1,1)],fill=k('d6c6a0'))))
    if 'rarm' in g:             # the far arm: under the bomb, or free
        a,hd,rest=g['rarm'];sh=B(*a);skin=g['hand'].get(q['file']) or (200,150,60);on='bomb' not in gone;e=follow('bomb',*hd) if on else (lambda v:(sh[0]+v[0],sh[1]+v[1]))(spin(rest[0]-a[0],rest[1]-a[1],r+q['hang']))
        def rarm():
            u=.62;m=(lerp(sh[0],e[0],u),lerp(sh[1],e[1],u)+1.5);dk=tuple(int(v*.62) for v in skin);c.limb([m,e],[3,2.700],(dk,skin,tuple(min(255,int(v*1.18)) for v in skin)));c.limb([sh,m],[4.700,4.100],('8c8270','c4baa0','dcd4be'))
            d=math.atan2(e[1]-m[1],e[0]-m[0]);F=lambda l,w:((e[0]+math.cos(d)*l-math.sin(d)*w)*S,(e[1]+math.sin(d)*l+math.cos(d)*w)*S)
            if on:return        # the hand is behind the bomb
            c.draw(lambda D,k:(D.polygon([F(-2,-3),F(3,-4),F(8,-4.5),F(5,-1),F(9,.5),F(5,2),F(6.5,5),F(1,3.5),F(-2,3)],fill=k(skin))))
    def joined():               # no gap between the hips and the legs, whichever way they turn
        L=[n for n in('far','near') if n in g['cut']] or (['tail'] if who=='mermaid' else [])
        if not L:return
        o=Canvas(g['w'],g['h'],g['foot'])
        for n in L:a,pin,at=frame(n);o.turn(P[n],a,pin,at)
        m=(o.a[...,3]>0)|(c.turn(P['body'],r,g['hip'],H,give=True)[...,3]>0);new=closing(m,g.get('join',5))&~m;Y,X=np.mgrid[0:g['h'],0:g['w']];x,y=(H[0],H[1]+4) if who!='mermaid' else frame('tail')[2];new&=((X-x)/34)**2+((Y-y)/17)**2<1
        if 'crotch' in g:
            s,z=math.sin(math.radians(r*.5)),math.cos(math.radians(r*.5));new&=(-(X-H[0])*s+(Y-H[1])*z)<=g['crotch']-hy          # not the room between the legs
        new&=(c.a[...,3]==0)
        if new.any():f=heal(o.a,new);new&=f[...,3]>0;c.a[new]=f[new]
    def lock():                 # the mermaid's hair on the far side: from behind her face down in front of the neck
        f=lambda x,y:follow('head',x,y);tip=lambda x,y,k:(lambda p,q:(lerp(p[0],q[0],k),lerp(p[1],q[1],k)))(f(x,y),B(x,y))
        c.draw(lambda D,k:D.polygon([(x*S,y*S) for x,y in (f(29,37),f(38,38),tip(38,52,.7),tip(36,61,.8),tip(29,60,.8),tip(26.500,51,.6))],fill=k('0a1a12')))
        for (x,y),(x1,y1),(x2,y2),w,tn in(((33,38),(33,52),(34,63.500),2.200,0),((29,37),(25.500,50),(20,59),1.900,1),((32,38),(29.500,52),(29.500,64.500),2.100,1),((30,37),(27,51),(24.500,63),2,0)):
            m=lambda t,u:tip((1-t)**2*x+2*t*(1-t)*x1+t*t*x2,(1-t)**2*y+2*t*(1-t)*y1+t*t*y2,u);c.limb([f(x,y),m(.35,.3),m(.65,.6),m(.85,.75),m(1,.85)],[w*.8,w,w,w*.7,.4],(('08150e','10291a','1b4126'),('060f0a','0c2015','143020'))[1-tn])
    def trousers(n):            # one leg of them: from the whole width of the waist to the cuff, wherever the foot is
        near=n=='near';A,Z_=(B(23.500,57),B(40.500,57)) if near else (B(21,57),B(37,57));F=lambda x,y:follow(n,x,y);x0,x1,y=(32,40.500,73.500) if near else (21,28.500,72.500)
        cf,cb=F(x0,y),F(x1,y);ang=frame(n)[0]-r
        def side(p,e,out,h):   # a soft bow from the waist to the cuff
            k=lambda t:(lerp(p[0],e[0],t),lerp(p[1],e[1],t));m=k(h);dx,dy=e[0]-p[0],e[1]-p[1];l=math.hypot(dx,dy) or 1;m=(m[0]+out*dy/l,m[1]-out*dx/l)
            return [((1-t)**2*p[0]+2*t*(1-t)*m[0]+t*t*e[0],(1-t)**2*p[1]+2*t*(1-t)*m[1]+t*t*e[1]) for t in np.linspace(0,1,9)]
        ln=lambda a:max(-1,min(1,a/12));front,back=(side(A,cf,2.500-4*max(0,ln(ang)),.7),side(Z_,cb,1.500,.5)) if near else (side(A,cf,-2,.5),side(Z_,cb,-4+5.500*max(0,-ln(ang)),.7));mix=lambda t:[(lerp(p[0],e[0],t),lerp(p[1],e[1],t)) for p,e in zip(front,back)]
        main,dark_,lit,hem=('6e4a30','4e3026','80583a','4e3026') if near else ('4c3322','38231a','563a27','2e1c14');P_=lambda *v:[(x*S,y*S) for q in v for x,y in q];old=c.a.copy()
        c.draw(lambda D,k:(D.polygon(P_(front,back[::-1]),fill=k(main)),D.polygon(P_(mix(.62),back[::-1]),fill=k(dark_)),D.polygon(P_(mix(.16)[2:7],mix(.34)[2:7][::-1]),fill=k(lit)),D.polygon(P_([front[-1],back[-1]],[back[-2],front[-2]]),fill=k(hem))))
        v=old[...,:3].astype(int);cloth=(old[...,3]>0)&(v[...,0]>v[...,2]+8);m=cloth&(c.a[...,3]>0)&(c.a[...,:3].max(-1)<12);c.a[m]=hexa('26150f')+(255,)          # a fold where cloth lies on cloth, no black line
        if near:                # over the hips both legs are one piece; only under it do they part
            o=Canvas(g['w'],g['h'],g['foot']);W_=lambda *v:[tuple(e*S for e in B(*p)) for p in v]
            o.draw(lambda D,k:(D.polygon(W_((17,56),(34,56),(35,62),(32.500,66.500),(29,67),(25,64.500),(17,62.500)),fill=k('6e4a30')),D.polygon(W_((17,60.800),(25,62.800),(29,65.300),(32.500,64.800),(32.500,66.500),(29,67),(25,64.500),(17,62.500)),fill=k('5a3b27'))))
            v=c.a[...,:3].astype(int);ink=(c.a[...,3]>0)&(v.max(-1)<14);cloth=(c.a[...,3]>0)&~ink&(v[...,0]>v[...,2]+8);free=c.a[...,3]==0;Y,X=np.mgrid[0:g['h'],0:g['w']];u=spin(X+.5-H[0],Y+.5-H[1],-r)[0]+hx
            new=o.a[...,3]>0;fill=new&(o.a[...,:3].max(-1)>14);inner=ink&fill&(u>22)&~grow(free&(u<22));m=(fill&(cloth|inner))|(new&~cloth&~ink&(u>22));c.a[m]=o.a[m]
    def waist():                # what a leg has more than it needs at the top must not look out in front of the waist
        x0,y0=g['front'];Y,X=np.mgrid[0:g['h'],0:g['w']];u,v=spin(X+.5-H[0],Y+.5-H[1],-r);u=u+hx;v=v+hy;m=(u<x0+1)&(v<y0+np.maximum(0,x0-u)*.6)&(v>y0-24)&(c.a[...,3]>0)
        c.a[m]=0;c.a[grow(m)&(c.a[...,3]>0)&(u<x0+2)]=K+(255,)
    for n in z:
        if n=='body' and who=='mermaid':lock()
        if 'fin' in g and n=='body':finarm()
        if 'rarm' in g and n=='body':rarm()
        if n=='body':
            if who!='fishman':
                joined()
                if 'front' in g:waist()
            if who=='fishman' and 'arm' not in gone:c.limb([B(26,42),follow('arm',21,51),follow('arm',17,54)],[3.600,2.800,2.200],('0c3444','125066','1a6b7e'))
        if n=='jaw' and who=='mermaid' and (q.get('jaw_') or (0,0))[1]>0:          # inside the open mouth it is dark
            Q=[follow('head',14,37),follow('head',27,36),follow('jaw',27,42),follow('jaw',14,42)];c.draw(lambda D,k:D.polygon([(x*S,y*S) for x,y in Q],fill=k('3a0a16')),line=False)
        if n==z[0] and who=='captain':          # his trousers from hip to thigh, under the legs
            c.limb([B(80,100),B(89,100),follow('near',95,112)],[10,11.5,8.5],('15131c','2b2024','3d2a26'))
        if n in gone:continue
        if n=='body':
            body=c.turn(P['body'],r,g['hip'],H,give=True);c.over(body)
            if who=='clumsy':
                hi=[(x,y-w) for (x,y),w in zip(MOUTH,(.3,2.300,3,3.300,3,2.300,.3))];lo=[(x,y+w) for (x,y),w in zip(MOUTH,(.3,1.500,2,2.200,2,1.500,.3))];c.draw(lambda D,k:D.polygon([tuple(e*S for e in B(*p)) for p in hi+lo[::-1]],fill=k(SLIT)),line=False)
            continue
        if n=='near' and who=='clumsy':          # the wooden leg goes straight on from the thigh, as stiff as the captain's
            W_=lambda *v:[tuple(e*S for e in follow('near',68.700+l*.225+w*.975,90+l*.975-w*.225)) for w,l in v]
            c.draw(lambda D,k:(D.polygon(W_((-2.300,0),(2.300,0),(1.500,12),(-1.500,12)),fill=k('a8743c')),D.polygon(W_((.800,0),(2.300,0),(1.500,12),(.500,12)),fill=k('70482a')),D.polygon(W_((-2.300,0),(-1.100,0),(-.700,12),(-1.500,12)),fill=k('c89a5c'))))
            c.draw(lambda D,k:(D.polygon(W_((-4.200,0),(4.200,0),(3.300,5.500),(-3.300,5.500)),fill=k('4a3a3a')),D.polygon(W_((-3.200,3),(0,3),(0,4.500),(-2.800,4.500)),fill=k('7a6460'))))
        a,pin,at=frame(n)
        if n=='tail' and 'tone' in g:stem()
        c.turn(P[n],a,pin,at);pts[n]=at
        if who=='fishman' and n in('far','near'):trousers(n)
        if n=='tail' and 'stem' in g and 'tone' not in g:stem()
    if who=='goby' and (q.get('jaw') or (q.get('jaw_') or (0,0))[1]>0):          # the corner of the lips goes with the jaw
        J=lambda x,y:follow('jaw',x,y);col=g['lipcol'][q['file']];Q=[B(32.500,30.500),B(35.500,33),J(37,36.500),J(35.500,39)]
        c.draw(lambda D,k:(D.line([(x*S,y*S) for x,y in Q],fill=k(col),width=int(2.300*S),joint='curve'),[D.ellipse([(x-1.100)*S,(y-1.100)*S,(x+1.100)*S,(y+1.100)*S],fill=k(col)) for x,y in Q]),line=False)
    if q['torn']:torn(c,frame,q['torn'])
    if q.get('mouth') and 'mouth' in g:
        x0,y0,x1,y1=g['mouth'];a,pin,at=frame('head')
        m=lambda x,y:(lambda v:((at[0]+v[0])*S,(at[1]+v[1])*S))(spin(x-pin[0],y-pin[1],a));n=q['mouth'];c.draw(lambda D,k:D.polygon([m(x0,y0),m(x1,y0),m(x1-3,y0+n),m(x0+4,y0+n)],fill=k('4c1220')))
    if q['roll'] or q['sq']:
        cx,cy=H[0],H[1]-g['hip'][1]*.38;k=1-q['sq'];p=Part(c.a);b=Canvas(g['w'],g['h'],g['foot'])
        if q['sq']:b.turn(p,0,(cx,cy),(cx,cy),1,k);p=Part(b.a);b=Canvas(g['w'],g['h'],g['foot'])
        b.turn(p,q['roll'],(cx,cy),(cx,cy));c=b
        t=Canvas(g['w'],g['h'],g['foot']);t.turn(Part(body),q['roll'],(cx,cy),(cx,cy));body=t.a
    d=0
    if not q['air']:                        # what is lowest stands on the ground
        low=c.a
        ys=np.nonzero(low[...,3].any(1))[0]
        if len(ys):
            d=g['foot']-1-ys[-1];k=min(1,abs(q['roll'])/80)**2
            if k and body is not None:          # lying: the back rests on the deck, and what is wider, a tail or the end of a head, lies further to the front
                n=(body[...,3]>0).sum(1);full=np.nonzero(n>=n.max()*LIES.get(who,.5))[0][-1];d=lerp(d,min(g['foot']+3-full,g['h']-3-ys[-1]),k)
            c.a=shift(c.a,0,int(round(d)))
    gr=not q['air'] and not q['roll'];c.clean(ground=gr,loose=17);c.clean(ground=gr,loose=17)          # what the first round left loose goes in the second
    if who=='clumsy':
        def to(x,y):
            x,y=B(x,y);cx,cy=H[0],H[1]-g['hip'][1]*.38
            if q['roll'] or q['sq']:v=spin(x-cx,(y-cy)*(1-q['sq']),q['roll']);x,y=cx+v[0],cy+v[1]
            return x,y+int(round(d))
        teeth(c,to,spin(0,-1,r+q['roll']))
    if who=='fishman' and not q['roll']:          # no chink of light where the legs pass each other
        x0,x1,y0,y1=(int(round(v)) for v in(H[0]-10,H[0]+15,H[1]+5+d,H[1]+21+d))
        for gr in groups(c.a[...,3]==0,False):
            if len(gr[0])<9 and gr[1].min()>x0-4 and gr[1].max()<x1+4 and gr[0].min()>y0-4:c.a[gr]=hexa('24140f')+(255,)
    if who=='captain' and not q['roll'] and not q['air']:          # his eye always the same, however he leans
        x,y=(round(v) for v in B(62,36.500));y+=int(round(d))
        for j,row in enumerate(('kkkkk','kwwek','kwwek','sssss')):
            for i,t in enumerate(row):c.a[y-2+j,x-2+i]=hexa(dict(k='1a0c10',w='f3e4c4',e='181018',s='b88068')[t])+(255,)
    fx=q['fx']
    if fx=='flash':c.flash()
    if fx=='soot':c.soot()
    if fx and fx[0]=='stars':
        stars(c,(g['x']+fx[2],g['foot']+fx[3]),fx[1])
    return c.image(),{k:[round(v[0]-g['x']),round(v[1]-g['foot'])] for k,v in pts.items() if k in('arm','bomb','lamp','hat','jaw')}
def stars(c,at,f):
    for n in range(3):
        t=math.tau*(n/3+f/12);x,y=round(at[0]+18*math.cos(t)),round(at[1]+4*math.sin(t));b=1 if math.sin(t)<-.3 else 2
        for i,j,q in [(0,0,'fff0a0')]+[(i*k,j*k,'fad268') for k in range(1,b+1) for i,j in((1,0),(-1,0),(0,1),(0,-1))]:
            if 0<=y+j<c.h and 0<=x+i<c.w:c.a[y+j,x+i]=hexa(q)+(255,)
def parrot(c,P,q,H):
    """sitting, or in the air with wings drawn for every beat: w 1 up, -1 down"""
    r=q['b'];g=G['parrot'];w=q.get('w')
    if w is None:
        c.turn(P['body'],r,g['hip'],H);v=spin(4,-16,r);c.turn(P['wing'],r+q.get('wing',0),(24,30),(H[0]+v[0],H[1]+v[1]))
    else:
        o=(H[0],H[1]-24)
        def wing(far):
            """a bird's wing seen from the side: the arm in front as far as the wrist, long fingers at the tip, shorter feathers along the back edge.
            u: how far out along the wing, v: how far back; the outer half follows the beat a little later"""
            red=('7a1020','a01828','c42030') if far else ('b01020','e02018','ff4020');gold=('b07820','e8b040') if far else ('e8a030','ffd860');blue=('143068','1c4898') if far else ('1848b8','3070e8')
            sx,sy=o[0]+(3 if not far else -1),o[1]+(0 if not far else -2);z=(1 if not far else .86)*(1 if q['beat']<=0 else .9);A,B=(math.radians(74*x) for x in(w,q['late']));bk=math.radians(q['back']);WR=14
            def at(u,v):
                a,b=min(u,WR),max(0,u-WR);up=a*math.sin(A)+b*math.sin(B);out=a*math.cos(A)+b*math.cos(B);d=(.34 if not far else -.22)*out          # out of the picture: the near wing a little lower, the far one a little higher
                return ((sx+z*(v*math.cos(bk)+up*math.sin(bk)*.35))*S,(sy+z*(-up+d+v*math.sin(bk)))*S)
            back=[(1,14),(4.500,16),(8,17),(11.500,17.500),(15,18.500)];tip=[(20,20),(25,19.500),(29.500,17),(33,13),(35,8)]          # the ends of the feathers
            def feather(D,k,root,end,wd,col):
                (a,b),(e,g_)=root,end;l=math.dist(root,end) or 1;n=(-(g_-b)/l*wd,(e-a)/l*wd);t=lambda x:(lerp(a,e,x),lerp(b,g_,x));p,m=t(.5),t(.86)
                D.polygon([at(a+n[0]*.7,b+n[1]*.7),at(p[0]+n[0],p[1]+n[1]),at(m[0]+n[0]*.9,m[1]+n[1]*.9),at(e,g_),at(m[0]-n[0]*.9,m[1]-n[1]*.9),at(p[0]-n[0],p[1]-n[1]),at(a-n[0]*.7,b-n[1]*.7)],fill=k(col))
            def fn(D,k):
                E=back+tip;R=[(min(WR,u*.95),-2+4*min(1,u/WR)*0) for u,_ in back]+[(WR-1+i*.9,-3+i*.3) for i in range(len(tip))]
                for i,(a,b) in enumerate(zip(R,E)):feather(D,k,a,b,2.500,blue[i%2])
                for a,b in zip(R,E):feather(D,k,a,(lerp(a[0],b[0],.6),lerp(a[1],b[1],.62)),2.700,gold[0])
                for i,(a,b) in enumerate(zip(R,E)):
                    if i%2:feather(D,k,a,(lerp(a[0],b[0],.56),lerp(a[1],b[1],.58)),1.700,gold[1])
                D.polygon([at(*p) for p in((-1,-2),(6,-4.500),(WR,-6),(19,-4),(24,-.5),(21,3),(WR,4.500),(8,5),(2,5.500),(-1,5))],fill=k(red[1]));D.polygon([at(*p) for p in((0,2.500),(8,2.300),(WR,2),(21,1.500),(20,3.500),(WR,4.700),(8,5.200),(0,5.300))],fill=k(red[0]))
                D.polygon([at(*p) for p in((1,-2),(6,-4),(WR,-5.300),(19,-3.500),(WR,-3.300),(6,-2))],fill=k(red[2]))
            c.draw(fn)
        wing(True);c.turn(P['body'],r,(20,34),(o[0],o[1]+4));wing(False)
    if q.get('beak') and 'light' in q.get('file',''):           # the lower half, open
        px,py,X0,Y0=(g['hip'][0],g['hip'][1],H[0],H[1]) if w is None else (20,34,o[0],o[1]+4);F=lambda x,y:(lambda v:((X0+v[0])*S,(Y0+v[1])*S))(spin(x-px,y-py,r));n=q['beak']
        c.draw(lambda D,k:(D.polygon([F(12,24),F(7,25+n*.6),F(8,28+n),F(13,28)],fill=k('8c8a7c')),D.polygon([F(13,24.500),F(10,25+n*.4),F(13,27)],fill=k('b02038'))))
    c.clean(ground=False,loose=6)
    if q['fx']=='flash':c.flash()
    return c.image(),{}
SWING=lambda t:math.sin(math.tau*t)
def common(who,amp=22,hop=3,run=52,laugh=5,tail=8,heavy=1):
    """what all of them do: breathe, run, laugh, are struck, fall, jump over the rail"""
    M={};g=G[who];has=g['cut'];T=lambda **k:{a:b for a,b in k.items() if a.rstrip('_') in has or a in NO or a in('w','mouth','gone')}
    J=(dict(jaw_=(0,-3)) if who in('goby','lantern') else {});slow=heavy
    def loop(n,ms,fn):return [(fn(i/n),round(ms*slow)) for i in range(n)]
    M['idle']=dict(loop=True,f=loop(8,140,lambda t:T(y=1 if .25<=t<.75 else 0,arm=2.5*SWING(t),nearm=-2.5*SWING(t),tail=tail*SWING(t),lamp=5*SWING(t+.1),fin=6*SWING(t-.2),head=1.5*SWING(t+.1),jaw_=(0,-1) if .3<t<.7 else (0,0))))
    M['run']=dict(loop=True,step=(28 if who in('goby','lantern','bomber') else 44)/8,f=loop(8,run,lambda t:T(y=-hop*abs(SWING(t)),b=-7-2*SWING(2*t),near=amp*SWING(t),far=-amp*SWING(t),arm=9*SWING(t+.1),nearm=-16*SWING(t),tail=tail*1.4*SWING(2*t),lamp=-12+8*SWING(2*t),fin=0,head=4+2*SWING(2*t))))
    M['walk']=dict(loop=True,step=20/8,f=loop(8,run*2,lambda t:T(y=-1*abs(SWING(t)),near=amp*.6*SWING(t),far=-amp*.6*SWING(t),arm=5*SWING(t),nearm=-9*SWING(t),tail=tail*SWING(t),lamp=6*SWING(t),head=2*SWING(2*t))))
    M['laugh']=dict(loop=True,f=[(T(b=laugh,y=0,shut=1,arm=-6,nearm=8,head=6,tail=8,jaw_=(0,2),jaw=-8,lamp=6,mouth=6),95*slow),(T(b=laugh+3,y=2,shut=1,arm=-2,nearm=14,head=1,tail=-4,jaw_=(0,-2),jaw=0,lamp=-4,mouth=3),95*slow)])
    M['hit']=dict(f=[(T(b=13,x=4,shut=1,arm=16,nearm=-22,head=9,tail=-10,lamp=20,fx='flash'),70),(T(b=15,x=5,shut=1,arm=20,nearm=-28,head=12,tail=-14,lamp=26),100),(T(b=6,x=2,shut=1,arm=8,nearm=-10,head=4,lamp=-8),80),(T(),80)])
    M['fall']=dict(f=[(T(b=14,x=4,shut=1,arm=16,nearm=-26,lamp=16,fx='flash'),70),(T(roll=28,x=8,shut=1,arm=34,nearm=-50,near=16,far=-12,lamp=30,head=10,air=0),90),(T(roll=60,x=14,shut=1,arm=50,nearm=-60,near=24,far=-18,lamp=30,head=6,tail=34),90),(T(roll=90,x=18,shut=1,arm=26,nearm=-8,near=10,far=-8,lamp=10,head=0,tail=84),90),(T(roll=84,x=18,shut=1,arm=14,nearm=-14,near=16,far=4,lamp=16,tail=92),90),(T(roll=90,x=18,shut=1,arm=2,nearm=-4,lamp=6,tail=98),600)])
    if who in('hammerhead','captain'):M['fall']['f']=[({**q,'arm':q.get('arm',0)*.25,'nearm':q.get('nearm',0)*.5,'behind':who=='hammerhead'},ms) for q,ms in M['fall']['f']]
    if who in('fishman','goby'):M['fall']['f']=[({**q,'tail':q.get('tail',0)*(1.28 if q.get('roll',0)>80 else 1)},ms) for q,ms in M['fall']['f']]
    if who=='fishman':          # he stands with his legs apart; when he goes they swing under the body, not in front of it
        for n,k in(('run',1),('walk',.6)):
            M[n]['f']=[({**q,'far':q['far']-4*k,'near':q['near']+4*k},ms) for q,ms in M[n]['f']]
    if who=='clumsy':M['fall']['f']=[({**q,'arm':q.get('arm',0)*.4,'head':-10*min(1,q.get('roll',0)/80)},ms) for q,ms in M['fall']['f']]
    M['jump']=dict(air=(2,9),f=[(T(y=4,b=-6,arm=-8,nearm=12),80),(T(y=6,b=-9,arm=-12,nearm=18),70)]+[(T(air=1,y=-4,roll=-r,arm=30,nearm=-40,near=-20,far=24,tail=12,lamp=14,shut=0),70) for r in(8,24,48,78,110,142,172)])
    return M,T
def moves(who):
    H=dict(goby=dict(amp=26,hop=4,run=42),fishman=dict(amp=25,run=52),corsair=dict(amp=24,run=54,tail=6),hammerhead=dict(amp=16,hop=3,run=74,heavy=1.3,tail=8,laugh=3),clumsy=dict(amp=26,hop=4,run=56,heavy=1.1),lantern=dict(amp=20,hop=3,run=50),bomber=dict(amp=22,hop=3,run=50),captain=dict(amp=12,hop=2,run=70,heavy=1.2,laugh=3))
    keys=lambda k:[(q,ms) for q,ms in tween(NO|{n:0 for n in G[who]['cut']}|{n+'_':(0,0) for n in G[who]['cut']}|({'mouth':0} if 'mouth' in G[who] else {}),k)]
    if who in H:M,T=common(who,**H[who])
    else:M={}
    m=lambda n,k,loop=False,**a:M.__setitem__(n,dict(f=keys(k),loop=loop,**a))
    if who in('goby','fishman'):
        if who=='goby':m('hop',[(dict(y=2,arm=-6,jaw_=(0,-2)),90),(dict(air=1,y=-7,near=8,far=-6,arm=12,tail=14,jaw_=(0,1)),110,2,'out'),(dict(y=-9),60),(dict(y=0,air=0,near=0,far=0,arm=0,tail=-6,jaw_=(0,0)),60,2,'in'),(dict(y=3,arm=-8,tail=0),80),(dict(y=0,arm=0),160)],True)
        m('bite' if who=='goby' else 'swing',[(dict(y=4,b=8,arm=30,jaw_=(0,3),tail=12),130,2,'out'),(dict(air=1,y=-12,b=-14,x=-8,arm=-34,near=24,far=20,tail=-10),60),(dict(x=-14,b=-22,arm=-60,jaw_=(0,-4)),90),(dict(air=0,y=2,x=-12,b=-10,arm=-40,near=0,far=0,jaw_=(0,-3)),110),(dict(x=0,y=0,b=0,arm=0,tail=0,jaw_=(0,0)),90,2)] if who=='goby' else [(dict(b=9,x=3,arm=74,nearm=-14,tail=10),200,3,'out'),(dict(b=-10,x=-7,arm=-18,nearm=24,tail=-8),45),(dict(b=-15,x=-10,y=2,arm=-46,nearm=30),160),(dict(b=0,x=0,y=0,arm=0,nearm=0,tail=0),90,3)],hit=2)
        m('kick',[(dict(b=10,x=4,near=-34,arm=10),140,2,'out'),(dict(b=14,x=-2,near=52,arm=-10,y=-1),110),(dict(b=0,x=0,near=0,arm=0,y=0),100,2)],hit=2)
        m('cheeky',[(dict(b=6,arm=40,jaw_=(0,2)),110,2),(dict(arm=60),90),(dict(arm=36),90),(dict(arm=60),90),(dict(arm=0,b=0,jaw_=(0,0)),110,2)])
    if who=='hammerhead':M['laugh']['f']=[({**q,'jaw':-13 if i==0 else -2,'jaw_':(0,1) if i==0 else (0,0)},ms) for i,(q,ms) in enumerate(M['laugh']['f'])]
    if who=='corsair':
        m('lift',[(dict(b=8,x=3,y=1,arm=66,nearm=-16,head=4,tail=8),220,3,'out'),(dict(arm=72),200),(dict(arm=66),200)]);m('lifted',[(dict(b=8,x=3,y=1,arm=66,nearm=-16,head=4,tail=8),160),(dict(b=8,x=3,y=0,arm=70,nearm=-16,head=4,tail=6),160)],True)
        U=dict(b=8,x=3,y=1,arm=66,nearm=-16,head=4,tail=8)
        m('blow',[(U,40),(dict(b=-8,x=-6,arm=-8,nearm=22,near=10,far=-10),40),(dict(b=-15,x=-11,y=3,arm=-42,nearm=32,head=-4),190),(dict(b=0,x=0,y=0,arm=0,nearm=0,near=0,far=0,head=0,tail=0),90,3)],hit=2)
        m('parried',[(dict(b=-8,x=-6,arm=-8,nearm=22),40),(dict(b=16,x=6,arm=58,nearm=-34,head=10,shut=1,mouth=5),90,2,'out'),(dict(b=18,x=8,arm=66),140),(dict(b=8,shut=0,x=4,arm=26,nearm=-12,head=0,mouth=0),120,2)])
        m('block',[(dict(b=4,x=2,arm=24,nearm=30),80),(dict(b=8,x=5,arm=30),60),(dict(b=0,x=0,arm=0,nearm=0),90,2)])
    if who=='hammerhead':
        U=dict(b=11,x=6,y=2,arm=84,arm_=(16,-40),nearm=-18,tail=10,jaw=-6,jaw_=(0,0),behind=1)          # high behind the head
        m('lift',[(dict(b=-3,y=3,arm=-10,nearm=6),160,2),(dict(behind=1),40),(U,240,4,'out',60),(dict(arm=88),180)]);m('lifted',[(U,200),(dict(U,y=1,arm=80),200)],True)
        m('blow',[(U,50),(dict(b=-4,x=-8,arm=44,arm_=(0,-26)),40),(dict(b=-13,x=-16,y=4,arm=-6,arm_=(0,0),nearm=26,jaw=0,behind=0),40),(dict(b=-14,arm=-10,y=5),320),(dict(b=0,x=0,y=0,arm=0,nearm=0,tail=0),110,4)],hit=2)
        m('stuck',[(dict(b=-12,x=-15,y=5,arm=-9,nearm=26),110),(dict(b=-4,x=-13,arm=-13,shut=1),110),(dict(b=-12,x=-15,arm=-8,shut=0),110),(dict(b=-3,x=-13,arm=-14,shut=1),110)],True)
    if who=='clumsy':
        def stride(n,far,lift,down,step,ms):
            """the peg is set down in front and stays where it is while he goes over it; then the stiff leg comes forward, lifted from the hip, and the other foot stands"""
            for i,(q,_) in enumerate(M[n]['f']):
                u=i/4 if i<=4 else (8-i)/4;up=math.sin(math.pi*(i%4)/4);a,b=PEG[n];q.update(near=lerp(a,b,u),far=lerp(-far,far,u),far_=(0,-lift*up if 0<i<4 else -down[0] if i==0 else -down[1] if i==4 else 0),near_=(0,-lift*up if i>4 else 0),y=-1.500*up)
            M[n]['step']=step          # as far as the peg goes back in one picture, so that it does not slide over the deck
            if ms:M[n]['f']=[(q,ms) for q,_ in M[n]['f']]
        PEG=dict(walk=(19,-7),run=(28,-17),charge=(31,-25))
        m('charge',[(dict(b=-10+4*SWING(i/8),x=-3,y=-4*abs(SWING(i/8)),near=28*SWING(i/8),far=-28*SWING(i/8),head=10*SWING(i/8+.1),arm=16*SWING(i/8+.2),tail=14*SWING(i/4)),62) for i in range(8)],True,step=44/8)
        stride('walk',12,3,(0,0),2.250,0);stride('run',19,4,(1,3),3.900,50);stride('charge',24,5,(2,5),4.700,54)
        m('fumble',[(dict(b=9,x=3,arm=50,head=12),200,3,'out'),(dict(b=-8,x=-7,arm=26,head=-10,near=16,far=-14),60),(dict(gone=('arm',),b=-13,x=-10,arm=0,hand=20,head=-16,hang=100),110),(dict(b=2,x=-6,near=0,far=0,head=12,hang=112,hand=10),190),(dict(head=17,b=5,hang=96),260),(dict(head=6,b=0,x=-5,hang=40,hand=0),160,2)],loses=4)
        m('trip',[(dict(gone=('arm',),b=-14,x=-8,head=-14,near=-26,far=20,hang=60),80),(dict(roll=-28,x=-14,head=-8,near=-30),80),(dict(roll=-62,x=-20,head=10,shut=1),80),(dict(roll=-90,x=-24,head=6,near=-6,far=6,hang=20),110),(dict(roll=-82,x=-24),90),(dict(roll=-90),200)])
        m('down',[(dict(gone=('arm',),roll=-90,x=-24,shut=1,head=6,near=-6,far=6,hang=20,fx=('stars',i,-62,-84)),110) for i in range(8)],True)
        m('swordup',[(dict(arm=0),160),(dict(b=6,arm=26,head=-8),160,2),(dict(arm=34,head=10),200),(dict(b=0,arm=0,head=0),140,2)])
    if who=='lantern':
        m('light',[(dict(b=6,x=3,arm=30,lamp=14),150,2,'out'),(dict(b=-10,x=-6,arm=-34,lamp=-14),160,2),(dict(arm=-38,y=1),260),(dict(b=8,x=5,arm=10,nearm=0,lamp=18,jaw_=(0,3)),110,2),(dict(b=0,x=0,y=0,arm=0,lamp=0,jaw_=(0,0)),110,2)],hit=3)
        S0=dict(gone=('arm',),fx='soot',jaw_=(0,3))
        m('sooty',[(dict(S0,b=10,x=5,y=-2,lamp=34),90),(dict(S0,b=4,x=3,y=0,lamp=-10),260),(dict(S0,jaw_=(0,-3),shut=1,lamp=6,b=0),200),(dict(S0,shut=0,lamp=0),260)])
        m('collapse',[(dict(S0,shut=1,b=-6,y=2),200),(dict(S0,shut=1,roll=24,x=6,lamp=20),100),(dict(S0,shut=1,roll=58,x=11,lamp=30),90),(dict(S0,shut=1,roll=88,x=15,lamp=14),110),(dict(S0,shut=1,roll=82,x=15),90),(dict(S0,shut=1,roll=88,x=15),600)])
    if who=='bomber':
        U=dict(b=10,x=4,bomb_=(-3,-29),bomb=14,nearm=14,nearm_=(0,-1),y=1)
        m('fuse',[(dict(y=1,bomb=2),120),(dict(y=0,bomb=-2),120)],True)
        m('throw',[(dict(b=-5,y=3,bomb_=(2,4),nearm=-6),140,2),(U,190,3,'out'),(dict(b=-6,x=-6,bomb_=(-15,-20),nearm=8,bomb=-10),45),(dict(gone=('bomb',),b=-16,x=-10,nearm_=(0,0),nearm=-12,hang=40),170),(dict(b=0,x=0,y=0,nearm=0,hang=0,gone=('bomb',)),110,3)],release=5)
        m('panic',[(dict(b=6,x=(-1)**i*2,y=-2*(i%2),bomb_=(-3,(-1)**i*3),bomb=6*(-1)**i,nearm=12*(-1)**i),75) for i in range(4)],True)
        S0=dict(gone=('bomb',),fx='soot')
        m('blown',[(dict(S0,b=16,x=8,y=0,nearm=60,hang=90),90),(dict(S0,b=6,x=5,y=0,nearm=34,hang=50),120),(dict(S0,b=0,x=0,nearm=0,hang=0,shut=0),380),(dict(S0,shut=1),140),(dict(S0,shut=0),200)])
        m('collapse',[(dict(S0,shut=1,b=-6,y=2),200),(dict(S0,shut=1,roll=24,x=6),100),(dict(S0,shut=1,roll=58,x=11),90),(dict(S0,shut=1,roll=88,x=15),110),(dict(S0,shut=1,roll=82,x=15),90),(dict(S0,shut=1,roll=88,x=15),600)])
        M['empty']=dict(loop=True,f=[({**q,'gone':('bomb',),'hang':(14,-4)[i]},ms) for i,(q,ms) in enumerate(M['laugh']['f'])]);M['jump']['f']=[({**q,'gone':('bomb',)},ms) for q,ms in M['jump']['f']]
        M['runempty']=dict(loop=True,step=28/8,f=[({**q,'gone':('bomb',),'hang':20+26*SWING(i/8)},ms) for i,(q,ms) in enumerate(M['run']['f'])])
    if who=='captain':
        LOW=dict(arm=-58,arm_=(2,4))
        M['idle']=dict(loop=True,f=[({**q,**LOW,'arm':-58+2*SWING(i/8)},ms) for i,(q,ms) in enumerate(M['idle']['f'])])
        m('draw',[(dict(LOW),60),(dict(arm=-12,arm_=(0,0),b=3,x=2),50),(dict(arm=2,b=2),220)]);m('aim',[(dict(arm=2,b=2,x=2),260),(dict(arm=0,b=2,x=2,y=1),260)],True)
        m('shoot',[(dict(arm=2,b=2,x=2),40),(dict(arm=22,b=8,x=7,hat=4,nearm=-8),70),(dict(arm=14,b=5,x=5,hat=0),110),(dict(arm=2,b=2,x=2,nearm=0),260,3)],muzzle=(-78,-60))
        U=dict(gone=('hat',),**LOW)
        m('hatoff',[(dict(gone=('hat',),b=12,x=6,arm=-30,arm_=(1,2),nearm=-6,fx='flash'),70),(dict(U,b=9,x=5,nearm=-8,fx=None),110),(dict(U,b=2,x=1,nearm=2),180,3)]);m('handsup',[(dict(U,b=2,x=1,nearm=2),90),(dict(U,b=2,x=-1,nearm=0,y=1),90)],True)
        M['runbald']=dict(loop=True,step=44/8,f=[({**q,'gone':('hat',),'arm':-50+q.get('arm',0),'arm_':(2,4)},ms) for q,ms in M['run']['f']])
        BALL=dict(air=1,gone=('hat',),near_=(-12,-20),far_=(10,-18),near=30,far=-30,nearm=34,nearm_=(-10,8),arm=-74,arm_=(12,4),sq=.2)
        M['jump']=dict(air=(2,9),f=[(dict(U,y=5,b=-8,nearm=14),90),(dict(U,y=9,b=-12,nearm=22),90),(dict(U,air=1,y=-4,b=-4,nearm=-20,near=-10,far=16),70),(dict(BALL,sq=.1,roll=-14),60)]+[(dict(BALL,roll=-a),70) for a in(40,80,125,170,215,260)])
        for n in('run','walk','laugh'):M[n]['f']=[({**q,'arm':q.get('arm',0)-50},ms) for q,ms in M[n]['f']]
    if who=='chest':
        C=dict(lid=-19,lid_=(-2,4),gone=('tongue',))
        m('shut',[(C,400)],True)
        m('idle',[(C,900),(dict(lid=-13,lid_=(-1,3),gone=('tongue',)),90),(dict(lid=-9,lid_=(-1,2)),420),(dict(lid=-13,lid_=(-1,3)),90)],True)
        m('open',[(C,40),(dict(lid=-8,lid_=(-1,2)),50),(dict(lid=2,lid_=(0,0),gone=()),60),(dict(lid=0),220)]);m('gape',[(dict(lid=0,tongue=0),140),(dict(lid=4,tongue=5,tongue_=(0,-1)),140),(dict(lid=1,tongue=0,tongue_=(0,0)),140),(dict(lid=-3,tongue=-5),140)],True)
        m('snap',[(dict(lid=6),50),(dict(lid=-8,lid_=(-1,2),gone=('tongue',)),35),(dict(C,y=0),60),(dict(C,x=1),50),(dict(C,x=-1),50),(dict(C,x=0),80)],hit=2)
        B=dict(lid=-11,lid_=(-1,3),gone=('tongue',))
        m('chew',[(dict(B,b=-5,x=-3),60),(dict(B,b=5,x=3,lid=-8),60),(dict(B,b=-4,x=-2,lid=-12),60),(dict(B,b=5,x=2,lid=-9),60)],True)
        m('rattle',[(C,70),(dict(C,lid=-13,b=2,x=1),55),(dict(C,b=-2,x=-1),55),(dict(C,lid=-15,b=1,x=1),55),(dict(C,b=0),60)])
        m('laugh',[(dict(lid=2,tongue=-4),95),(dict(lid=-8,lid_=(0,2),tongue=4),95)],True)
        m('beaten',[(dict(C),200),(dict(C,lid=-17),120),(dict(C),500)])
    if who=='cannon':
        N=dict(gone=('smoke',))
        m('idle',[(dict(N),600)],True);m('shiver',[(dict(N,x=-1),40),(dict(N,x=1,y=0),40),(dict(N,x=-1,front=-1,back=-1),40),(dict(N,x=2,front=0,back=0),40)],True)
        m('fire',[(dict(N,x=-1),60),(dict(N,x=11,front=-3,back=-3),60,1),(dict(N,x=13),110),(dict(N,x=0,front=0,back=0),110,5)],hit=1)
        G1=('smoke','back')
        m('burst',[(dict(N,x=0,fx='flash'),50),(dict(back=24,back_=(10,-8),front=2,front_=(-2,-2),torn=1),60),(dict(back=70,back_=(26,-20),front=5,front_=(-3,-1),x=-3,fx=None),70),(dict(back=130,back_=(38,-6),front=3),70),(dict(gone=G1,front=-1,front_=(-2,0),torn=1),70),(dict(gone=G1,b=-3,front=-9,front_=(-4,2),torn=1),70),(dict(b=-7,front=-18,front_=(-6,3)),60),(dict(b=-10,front=-23,front_=(-8,5),torn=2),60),(dict(b=-7,front=-20),70),(dict(b=-10,front=-23),600)],hit=1);m('wreck',[(dict(gone=G1,x=-3,b=-10,front=-23,front_=(-8,5),torn=2),500)],True)
    if who=='mermaid':
        m('idle',[(dict(fin=14*SWING(i/8-.2),tail=3*SWING(i/8),head=2*SWING(i/8),jaw_=(0,-3)),130) for i in range(8)],True)
        m('sing',[(dict(fin=16*SWING(i/8-.2),tail=4*SWING(i/8),head=6*SWING(i/8)-2,jaw_=(0,-3 if i%4 in(2,3) else 1),paw=-14+14*SWING(i/8)),120) for i in range(8)],True)
        m('beckon',[(dict(head=5,paw=-40,jaw_=(0,-3)),160,2),(dict(paw=-62),130),(dict(paw=-38),130),(dict(paw=-62),130),(dict(paw=0,head=0),130,2)])
        m('bite',[(dict(head=16,x=9,b=5,paw=-26,jaw_=(0,5),jaw=-8,fin=-16),240,3,'out'),(dict(head=-12,x=-16,b=-3,paw=0,jaw_=(0,3),fin=10),50),(dict(head=-9,x=-18,jaw_=(0,-4),jaw=0),170),(dict(head=0,x=0,b=0,jaw_=(0,-3),fin=0),110,3)],hit=4)
        m('laugh',[(dict(head=10,b=2,shut=1,jaw_=(0,3),fin=12),95),(dict(head=5,b=1,shut=1,jaw_=(0,-3),fin=-4),95)],True)
        m('hush',[(dict(head=4,shut=1,jaw_=(0,-4)),200,2),(dict(head=-4),200,2),(dict(shut=0,head=0),200)])
        m('kicked',[(dict(head=18,b=6,x=8,shut=1,jaw_=(0,4),fin=-14,tail=-4,paw=-30,fx='flash'),70),(dict(head=22,b=10,x=12,air=1,y=-6,fx=None),50)]+[(dict(air=1,x=12,y=-8,roll=v,b=8-8*min(1,v/60),head=18-10*v/84,tail=t,fin=t*1.4,shut=1,jaw_=(0,4),paw=-30),46) for v,t in((8,6),(17,10),(27,13),(38,15),(49,15),(59,13),(68,10),(75,6),(80,2),(83,-3),(84,-7))]+[(dict(air=1,x=12,y=-8,roll=84,b=0,head=8,tail=-9+7*math.cos(i*1.2),fin=16*math.cos(i*1.2+1),shut=1,jaw_=(0,4),paw=-30+10*(i%2)),70) for i in range(6)],air=(1,18))
        m('dive',[(dict(b=-4,head=8,tail=8,fin=18,jaw_=(0,-3)),130,2),(dict(b=8,y=2,head=4,tail=12,fin=-20),90)]+[(dict(air=1,y=-6,b=5-5*min(1,i/5),roll=v,head=t2,tail=t,fin=t*1.5,jaw_=(0,-3),paw=p),58) for i,(v,t,t2,p) in enumerate(((14,10,6,-10),(20,8,4,-20),(18,2,0,-30),(8,-6,-4,-34),(-8,-12,-6,-34),(-26,-14,-6,-32),(-44,-13,-4,-30),(-60,-10,-2,-28),(-73,-6,0,-28),(-82,-3,0,-28),(-86,0,0,-28)))]+[(dict(air=1,y=-6,b=0,roll=-87,head=0,tail=4*(-1)**i,fin=10*(-1)**i,jaw_=(0,-3),paw=-28),80) for i in range(3)],air=(3,16))
        m('leap',[(dict(air=1,y=-14,roll=r,head=6,tail=8,fin=18*(-1)**i,jaw_=(0,3),paw=-20),90) for i,r in enumerate((34,20,6,-6))]+[(dict(air=0,y=0,roll=0,x=0,b=-3,head=-8,tail=-4,fin=-14,paw=0,jaw_=(0,-3)),100),(dict(b=0,head=6,tail=0,fin=10,jaw_=(0,3)),150),(dict(head=0,fin=0,jaw_=(0,-2)),120)],air=(0,3))
    if who=='parrot':
        m('sit',[(dict(b=0),420),(dict(b=2,y=1),300),(dict(b=0,y=0,shut=1),110),(dict(shut=0),300),(dict(b=-3),200)],True)
        m('squawk',[(dict(b=8,wing=-34,beak=4),95),(dict(b=2,wing=-8,y=1,beak=0),95),(dict(b=8,wing=-40,y=0,beak=4),95),(dict(b=2,wing=-8,y=1,beak=0),95)],True)
        W=[1,.6,-.1,-.75,-1,-.45,.3,.85];beat=lambda i,back:dict(air=1,w=W[i],late=lerp(W[i],W[i-1],.75),beat=W[i]-W[i-1],back=back)          # up, down, up again
        M['fly']=dict(loop=True,f=[(dict(beat(i,6),b=-42,y=-3*v),[58,50,44,48,62,54,50,54][i]) for i,v in enumerate(W)]);M['hover']=dict(loop=True,f=[(dict(beat(i,24),b=-14,y=-4*v),52) for i,v in enumerate(W)])
        M['flap']=dict(loop=True,f=[(dict(beat(i,24),b=-14+7*(i%4<2),y=-4*v,shut=1,beak=4*(i%4<2)),52) for i,v in enumerate(W)])
    if who=='mermaid':
        for v in M.values():v['f']=[(q,ms) for q,ms in v['f']]
    return M
_P={}
def job(a):
    who,file,q=a
    if (who,file) not in _P:_P[who,file]=(parts(who,file),parts(who,file,True))
    return pose(who,_P[who,file],{**q,'file':file})
def make(who,pool,out):
    g=G[who];M=moves(who);todo=[];idx={};meta={};file=g.get('file',who)
    for n,m in M.items():
        fr=[]
        for q,ms in m['f']:
            q={k:v for k,v in q.items() if k!='_from' and v not in(0,(0,0),None,False,())};k=repr(sorted((a,round(b,2) if isinstance(b,float) else b) for a,b in q.items()))
            if k not in idx:idx[k]=len(todo);todo.append(q)
            fr.append(idx[k])
        meta[n]={**{k:v for k,v in m.items() if k!='f'},'f':fr,'ms':[round(t) for _,t in m['f']]}
    cols=max(1,min(16,3000//g['w']))
    for c in ['']+g.get('colours',[])+(['bare']+['bare-'+c for c in g['colours']] if who=='goby' else []):
        r=pool.map(job,[(who,file+('-'+c if c else ''),q) for q in todo],chunksize=3);sheet([i for i,_ in r],cols).save(f"{out}/{who}{'-'+c if c else ''}.png",optimize=True)
        if not c:pts=[p for _,p in r]
    json.dump(dict(w=g['w'],h=g['h'],cols=cols,x=g['x'],foot=g['foot'],n=len(todo),colours=g.get('colours',[]),at=pts,moves=meta),open(f'{out}/{who}.json','w'));print(who,len(todo),'pictures',len(meta),'moves')
if __name__=='__main__':
    os.makedirs('pirates',exist_ok=True);out=os.environ.get('OUT') or 'pirates'
    with Pool() as p:
        for w in sys.argv[1:] or G:make(w,p,out)

import sys,os
from PIL import Image,ImageChops
a,b=sys.argv[1],sys.argv[2];bad=0;rows=[]
for f in sorted(os.listdir(a)):
    A=Image.open(os.path.join(a,f)).convert('RGB');pb=os.path.join(b,f)
    if not os.path.exists(pb):rows.append((f,'missing'));bad+=1;continue
    B=Image.open(pb).convert('RGB');d=ImageChops.difference(A,B);bb=d.getbbox()
    n=0 if not bb else sum(1 for px in d.crop(bb).getdata() if px!=(0,0,0))
    rows.append((f,n));bad+=n>0
for f,n in rows:print(f,n)
print('TOTAL',len(rows),'NONZERO',bad)

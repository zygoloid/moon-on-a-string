# python3 test/mapview.py out.png tide...  : the world from above at each tide
import sys,struct;from PIL import Image
im=Image.open('world.png').convert('RGB');N=im.size[0];p=im.load();S=384;out=Image.new('RGB',(S*len(sys.argv[2:]),S));o=out.load()
H=[[0]*(S+1) for _ in range(S+1)]
for j in range(S):
  for i in range(S):
    r,g,b=p[min(N-1,i*2),min(N-1,j*2)];H[j][i]=(r*256+g)/65535*120-60
for q,t in enumerate(map(float,sys.argv[2:])):
  for j in range(S):
    for i in range(S):
      h=H[j][i]-t;ab=H[j][i];sl=(H[j][min(S-1,i+1)]-ab)+(H[min(S-1,j+1)][i]-ab);sh=max(.45,min(1.5,1+sl*.12))
      if h<0:c=(max(8,60+h*4),max(30,170+h*5),max(70,190+h*3));sh=1+sl*.05
      elif ab<1.5:c=(225,205,150) if ab>-12 else (170,165,150)
      elif ab<26:c=(110,165,75)
      else:c=(235,240,245)
      o[q*S+i,j]=tuple(int(min(255,v*sh)) for v in c)
out.save(sys.argv[1])

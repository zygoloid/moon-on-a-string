import sys;from PIL import Image
out,mode,*fs=sys.argv[1:];ims=[Image.open(f).convert('RGB') for f in fs];w,h=ims[0].size
if mode=='v':c=Image.new('RGB',(w,h*len(ims)));[c.paste(i,(0,h*n)) for n,i in enumerate(ims)]
else:c=Image.new('RGB',(w*len(ims),h));[c.paste(i,(w*n,0)) for n,i in enumerate(ims)]
c.save(out)

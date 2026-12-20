import sys, numpy as np
from pathlib import Path
from PIL import Image
W,H=240,160
rom, eng = Path(sys.argv[1]), Path(sys.argv[2]); lo,hi=int(sys.argv[3]),int(sys.argv[4]); slot=int(sys.argv[5]); out=sys.argv[6]
def L(p, rgba): return np.frombuffer(p.read_bytes(),np.uint8).reshape(H,W,4 if rgba else 3)[:,:,:3]
x0=19+35*slot
rows=[]
for src,rgba in ((rom,False),(eng,True)):
    rows.append(np.concatenate([np.pad(L(src/f"{t:04d}.rgb",rgba)[48:80,x0-3:x0+29],((0,0),(0,2),(0,0)),constant_values=255) for t in range(lo,hi+1)],axis=1))
img=Image.fromarray(np.concatenate([rows[0],np.full((4,rows[0].shape[1],3),255,np.uint8),rows[1]],axis=0)); img=img.resize((img.width*3,img.height*3),Image.NEAREST); img.save(out)

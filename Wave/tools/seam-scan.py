import sys; from PIL import Image; import numpy as np
path=sys.argv[1]; im=np.asarray(Image.open(path).convert("L")).astype(float)
H,W=im.shape
def scan(a, axis_name, thresh=0.3, minrun=260):
    # a: 2D; look for rows where adjacent-row difference has consistent sign across a long run of columns
    d=np.diff(a, axis=0)                       # (H-1, W)
    # smooth along columns a bit to kill grain
    k=9; d=np.apply_along_axis(lambda r: np.convolve(r, np.ones(k)/k, mode='same'), 1, d)
    hits=[]
    for y in range(d.shape[0]):
        row=d[y]; pos=row>thresh; neg=row<-thresh
        for m,sign in ((pos,'+'),(neg,'-')):
            best=0; run=0; start=0; bs=0
            for x,v in enumerate(m):
                if v: run+=1; 
                else: run=0
                if run>best: best=run; bs=x-run+1
            if best>=minrun: hits.append((y+1, sign, bs, bs+best, round(float(np.abs(row[bs:bs+best]).mean()),2)))
    return hits
print("size", W, H)
print("HORIZONTAL seams (docY, sign, x0, x1, mean step):")
for hth in scan(im,'h'): print("  ", hth)
print("VERTICAL seams (docX, sign, y0, y1, mean step):")
for v in scan(im.T,'v'): print("  ", v)

# after vs baseline runs: a pixel passes if it equals the same pixel in at least one baseline run
import sys,os,numpy as np
from PIL import Image
after=sys.argv[1];bases=sys.argv[2:];out=[];bad=0
for f in sorted(os.listdir(bases[0])):
    B=[np.asarray(Image.open(os.path.join(b,f)).convert('RGB')) for b in bases]
    A=np.asarray(Image.open(os.path.join(after,f)).convert('RGB'))
    stable=np.all([ (b==B[0]).all(-1) for b in B],0)
    exact_any=np.any([(A==b).all(-1) for b in B],0)
    d_stable=int((~(A==B[0]).all(-1)&stable).sum()); d_any=int((~exact_any).sum()); unstable=int((~stable).sum())
    bad+=(d_stable>0)
    out.append(f"{f}\tdiff_on_stable_pixels={d_stable}\tpixels_matching_no_baseline={d_any}\tbaseline_jitter_pixels={unstable}")
print('\n'.join(out));print('FILES',len(out),'FAILING',bad)

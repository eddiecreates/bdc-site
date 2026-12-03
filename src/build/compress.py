from PIL import Image
import glob,sys
for f in sorted(glob.glob(sys.argv[1]+'/assets/*-foil-mask.png')+glob.glob(sys.argv[1]+'/assets/*-outline.png')):
    im=Image.open(f).convert('RGBA'); w,h=im.size
    if w<=760: continue
    nw=760; nh=round(h*nw/w)
    a=im.split()[3].resize((nw,nh),Image.LANCZOS).point(lambda v: min(255,(v//8)*8 + (7 if v>=248 else 0)))
    out=Image.merge('LA',(Image.new('L',(nw,nh),255),a)); out.save(f,optimize=True)

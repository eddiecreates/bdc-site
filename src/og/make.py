from PIL import Image, ImageDraw, ImageFont, ImageFilter
A='/home/claude/site/assets/'; F='/home/claude/og/fonts/'
RED=(200,16,46)
def font(n,s): return ImageFont.truetype(F+n,s)
def inter(s,w=700):
    f=ImageFont.truetype(F+'Inter.ttf',s)
    try: f.set_variation_by_axes([14 if s<20 else 24, w])
    except Exception: pass
    return f

def sticker(text, fnt, pad=(26,10,30,14), fold=22, keyline=False):
    l,t,r,b=fnt.getbbox(text); w=r-l+pad[0]+pad[2]; h=b-t+pad[1]+pad[3]
    im=Image.new('RGBA',(w,h),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.polygon([(0,0),(w,0),(w,h-fold),(w-fold,h),(0,h)],fill=RED)
    d.rectangle([0,h-6,w,h],fill=(0,0,0,0)); d.polygon([(0,0),(w,0),(w,h-fold),(w-fold,h),(0,h)],fill=RED)
    d.polygon([(0,h-5),(w-fold+5,h-5),(w-fold,h),(0,h)],fill=(160,10,34))
    if keyline: d.rectangle([7,7,w-8,h-8],outline=(255,255,255,90),width=2)
    d.text((pad[0]-l,pad[1]-t),text,font=fnt,fill='white')
    d.polygon([(w,h-fold),(w-fold,h),(w-fold,h-fold)],fill=(255,214,220)); d.line([(w,h-fold),(w-fold,h)],fill=(243,169,179),width=2)
    return im

def shadowed(im, off=(0,10), blur=14, alpha=150):
    pad=blur*3; base=Image.new('RGBA',(im.width+pad*2,im.height+pad*2),(0,0,0,0))
    sh=Image.new('RGBA',im.size,(0,0,0,alpha)); sh.putalpha(im.split()[3].point(lambda v: v*alpha//255))
    base.paste(sh,(pad+off[0],pad+off[1]),sh); base=base.filter(ImageFilter.GaussianBlur(blur)); base.alpha_composite(im,(pad,pad)); return base

# ---- BDC mark ----
def bdc_mark(scale=1):
    big=sticker('BDC', font('Kanit-BlackItalic.ttf',int(150*scale)), pad=(int(34*scale),int(6*scale),int(44*scale),int(26*scale)), fold=int(30*scale), keyline=True)
    sub=inter(int(19*scale),800); txt='BAD DARTS CLUB'
    l,t,r,b=sub.getbbox(txt); 
    W=max(big.width, r-l)+8; H=big.height+int(16*scale)+(b-t)
    im=Image.new('RGBA',(W,H),(0,0,0,0)); im.alpha_composite(big,((W-big.width)//2,0))
    d=ImageDraw.Draw(im)
    # letter-spaced caption under the badge
    x=(W-(r-l)-len(txt)*int(4*scale))//2
    for ch in txt:
        d.text((x,big.height+int(14*scale)-t),ch,font=sub,fill=(233,236,241)); x+=sub.getlength(ch)+int(4*scale)
    return im

mark=bdc_mark()
mark.save('/home/claude/og/bdc-mark.png')

# ---- OG image ----
W,H=1200,630
bg=Image.new('RGBA',(W,H),(14,16,20,255))
glow=Image.new('RGBA',(W,H),(0,0,0,0)); g=ImageDraw.Draw(glow)
g.ellipse([-260,-300,560,360],fill=(200,16,46,70)); g.ellipse([700,140,1500,900],fill=(47,191,133,40))
glow=glow.filter(ImageFilter.GaussianBlur(120)); bg.alpha_composite(glow)

def card(name, frame, w=270, rot=0):
    ph=Image.open(A+name+'-card.jpg').convert('RGBA'); h=int(w*1.4)
    ph=ph.resize((w-20,int((w-20)*ph.height/ph.width))).crop((0,0,w-20,h-20))
    c=Image.new('RGBA',(w,h),(0,0,0,0)); m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rounded_rectangle([0,0,w-1,h-1],22,fill=255)
    fr=Image.new('RGBA',(w,h)); fd=ImageDraw.Draw(fr)
    for y in range(h):
        k=y/h; col=tuple(int(frame[0][i]*(1-k)+frame[1][i]*k) for i in range(3)); fd.line([(0,y),(w,y)],fill=col+(255,))
    c.paste(fr,(0,0),m)
    pm=Image.new('L',ph.size,0); ImageDraw.Draw(pm).rounded_rectangle([0,0,ph.width-1,ph.height-1],14,fill=255)
    c.paste(ph,(10,10),pm)
    # name strip
    d=ImageDraw.Draw(c); grad=Image.new('RGBA',(w-20,120),(0,0,0,0)); gd=ImageDraw.Draw(grad)
    for y in range(120): gd.line([(0,y),(w-20,y)],fill=(10,12,16,int(220*y/120)))
    c.alpha_composite(grad,(10,h-130)); d.text((26,h-82),name.upper() if name!='will' else 'WILLY',font=font('Kanit-BlackItalic.ttf',46),fill='white')
    return shadowed(c.rotate(rot,expand=True,resample=Image.BICUBIC),off=(0,18),blur=18,alpha=170)
GOLD=((247,224,138),(166,126,40)); SILV=((245,246,248),(150,156,166)); BRON=((240,192,150),(150,90,50))
l=card('mike',SILV,250,10); r=card('will',BRON,250,-10); m=card('eddie',GOLD,290,0)
bg.alpha_composite(l,(585,125)); bg.alpha_composite(r,(940,140)); bg.alpha_composite(m,(760,40))

# title
bad=sticker('BAD', font('Kanit-BlackItalic.ttf',150), pad=(26,0,40,22), fold=30)
bad=shadowed(bad.rotate(7,expand=True,resample=Image.BICUBIC),off=(0,8),blur=10,alpha=160)
bg.alpha_composite(bad,(30,64))
d=ImageDraw.Draw(bg); big=font('Kanit-BlackItalic.ttf',138)
d.text((72,250),'DARTS',font=big,fill='white'); d.text((72,375),'CLUB',font=big,fill='white')
cap=inter(24,700); x=78
for ch in 'RESULTS  ·  CARDS  ·  RECORDS':
    d.text((x,548),ch,font=cap,fill=(154,160,173)); x+=cap.getlength(ch)+2
mk=bdc_mark(0.42); mk=shadowed(mk,off=(0,4),blur=6,alpha=140)
bg.alpha_composite(mk,(W-mk.width-14,4))
bg.convert('RGB').save('/home/claude/og/og.jpg',quality=88)

# icons from the mark (square, centred)
def icon(size):
    ic=Image.new('RGBA',(size,size),(14,16,20,255))
    gl=Image.new('RGBA',(size,size),(0,0,0,0)); ImageDraw.Draw(gl).ellipse([-size//3,-size//3,size,size],fill=(200,16,46,60)); ic.alpha_composite(gl.filter(ImageFilter.GaussianBlur(size//6)))
    s=sticker('BDC', font('Kanit-BlackItalic.ttf',int(size*.27)), pad=(int(size*.05),0,int(size*.07),int(size*.045)), fold=int(size*.055))
    s=s.rotate(7,expand=True,resample=Image.BICUBIC); ic.alpha_composite(s,((size-s.width)//2,(size-s.height)//2)); return ic
def fav(size):
    s=sticker('BDC', font('Kanit-BlackItalic.ttf',int(size*1.1)), pad=(int(size*.12),0,int(size*.2),int(size*.14)), fold=int(size*.18))
    s=s.resize((size*4,int(size*4*s.height/s.width)),Image.LANCZOS)
    ic=Image.new('RGBA',(size*4,size*4),(0,0,0,0)); ic.alpha_composite(s,(0,(size*4-s.height)//2)); return ic.resize((size,size),Image.LANCZOS)
fav(64).save('/home/claude/og/favicon.png')
for n,sz in [('icon-512',512),('icon-192',192),('apple-touch-icon',180)]:
    icon(sz).convert('RGB' if n!='favicon' else 'RGBA').save(f'/home/claude/og/{n}.png')
print('done')

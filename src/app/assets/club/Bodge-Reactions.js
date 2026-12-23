function makeBodge(){
const {PI,sin,cos,min,max,abs,sqrt,pow,exp,round,hypot,sign}=Math;
const ink='#413d39',heel='#ddae72',cream='#ffe9c3',white='#ffebc8',gold='#f5b324',sun='#ffcf58',burnt='#cb612d',red='#ce4426',mint='#89c2ac',green='#539985',dark='#18382f';
const clamp=x=>min(1,max(0,x)),lerp=(x,y,a)=>x+(y-x)*a,E=x=>x*x*(3-2*x);
let c,t;
const q=(a,b,x=t)=>clamp((x-a)/(b-a)),e=(a,b,x)=>E(q(a,b,x)),win=(a,b,d,f,x)=>e(a,b,x)*(1-e(d,f,x)),peak=(a,b,d,x)=>win(a,b,b,d,x);
function k(...pts){for(let i=2;i<pts.length;i+=2)if(t<=pts[i])return lerp(pts[i-1],pts[i+1],e(pts[i-2],pts[i]));return pts[pts.length-1]}
// Shape-preserving Hermite spacing eliminates artificial pauses between inbetweens.
function arc(...p){
 let i=0;
 while(i<p.length-2&&p[i+2]<t)i+=2;
 if(i===p.length-2)return p[i+1];
 const grad=j=>(p[j+3]-p[j+1])/(p[j+2]-p[j]);
 function slope(j){if(j===0||j>=p.length-2)return 0;let m=grad(j-2),n=grad(j);return m*n>0?2*m*n/(m+n):0}
 let a=q(p[i],p[i+2]),b=1-a;
 return lerp(p[i+1],p[i+3],E(a))+(p[i+2]-p[i])*a*b*(b*slope(i)-a*slope(i+2));
}
function tr(x=0,y=0,sx=1,sy=sx,a=0){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(sx,sy)}
function end(){c.restore()}
function opacity(a){c.save();c.globalAlpha*=clamp(a)}
function start(context){c=context;c.lineCap='round';c.lineJoin='round'}
function f(col=ink,st=null,w=6,p){
 if(col){c.fillStyle=col;p?c.fill(p):c.fill()}
 if(st){c.strokeStyle=st;c.lineWidth=w;p?c.stroke(p):c.stroke()}
}
const cache=new Map;
function D(d,col=ink,st=null,w=6){let p=cache.get(d);if(!p){p=new Path2D(d);if(cache.size<230&&!d.includes('.'))cache.set(d,p)}f(col,st,w,p);return p}
const S=(d,w=5,col=ink)=>D(d,null,col,w);
function oval(x,y,rx,ry,col=ink,st=null,w=5,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,PI*2);f(col,st,w)}
function box(x,y,w,h,r,col=ink,st=null,lw=6){c.beginPath();c.roundRect(x,y,w,h,r);f(col,st,lw)}
function line(w,col,x,y,...pts){c.beginPath();c.moveTo(x,y);for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);f(null,col,w)}
function bend(w,col,...p){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));f(null,col,w)}
function clip(x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip()}
const X=257,deck=475,rim=483;
function blink(a){return peak(a,a+.07,a+.155)}
function eye(x,y,a,n,look){
 tr(x,y,1,1,a);
 // The three eyes are always complete flights, even at a glance.
 if(n<.55){
 let h=1-.47*n;
 tr(0,0,1,h);
 D('M-4 -23 Q0 -26 4 -23 L17 -14 Q21 -11 21 -6 L21 5 Q21 10 17 13 L6 21 Q4 22 4 26 L4 32 Q4 35 1 35 L-1 35 Q-4 35 -4 32 L-4 26 Q-4 22 -6 21 L-17 13 Q-21 10 -21 5 L-21 -6 Q-21 -11 -17 -14 Z',cream);
 tr(look*3,-1);D('M0 -18 C-5 -9 -6 5 0 17 C6 6 5 -9 0 -18');end();end()
 }else{S('M-16 4 Q0 -10 16 4',7,cream)}
 end()
}
function ear(s){
 tr(96*s,3,s,1);
 D('M-22 -16 Q29 -90 39 -31 C47 12 19 60 -16 52 Z');
 D('M-4 3 C25 -64 36 -25 20 9 Q14 24 3 30 Q11 14 5 7 Q4 16 -3 22 L-7 8 Z',cream);
 D('M-3 12 Q20 -34 20 -9 Q19 -1 15 4 Q14 -6 10 4 L5 21Z');end()
}
function mouth(v,g,oh,smirk){
 // Forms are registered to the same two smile corners. No contour is drawn twice.
 let dip=lerp(46,49,g),b=lerp(66,94,v)+1*g,wide=63+5*g;
 const cheek=D('M-94 18 C-90 -2 -72 -5 -57 7 C-48 15 -44 21 -24 21 C-20 21 -20 19 -18 14 C-10 -4 10 -4 18 14 C20 19 20 21 24 21 C44 21 49 13 57 7 C74 -7 96 4 95 26 C92 64 55 102 0 103 C-52 103 -104 54 -94 18Z',cream);
 printTone('cheek',cheek);
 oval(-8,12,3.8,6.6,ink,null,0,.69);oval(8,12,3.8,6.6,ink,null,0,-.69);
 if(oh>.58){
   oval(2,56,18+4*oh,20+6*oh);oval(4,70,11,6,red);
   S('M-61 36 Q-49 29 -43 37 M43 37 Q51 30 61 36',5);return;
 }
 if(smirk>.6){
   D('M-57 34 C-18 58 27 54 66 24 C46 72 -27 84 -57 34Z');S('M55 24 Q66 15 73 30 M-62 39 Q-58 28 -46 35',5.5);return
 }
 tr(0,0,wide/64,1);
 c.beginPath();c.moveTo(-68,24);c.bezierCurveTo(-33,dip,30,dip,68,24);
 c.bezierCurveTo(52,b+18,-47,b+18,-68,24);c.closePath();f(ink);
 // Ink at both corners stays bold and rounded right through speech.
 S('M-76 30 Q-72 19 -61 22 M61 22 Q72 19 76 30',5.8);
 let top=35+(dip-49)*.7;
 for(let s of [-1,1]){
  tr(0,0,s,1);
  c.beginPath();c.moveTo(2,top+11);c.lineTo(25,top+9);c.lineTo(25,top+22-3*(1-v));c.quadraticCurveTo(24,top+26-3*(1-v),20,top+26-3*(1-v));c.lineTo(5,top+27-3*(1-v));c.quadraticCurveTo(2,top+27-3*(1-v),2,top+23-3*(1-v));c.closePath();f(white);
  c.beginPath();c.moveTo(29,top+8);c.quadraticCurveTo(42,top+5,51,top+1);c.lineTo(52,top+10);c.quadraticCurveTo(52,top+17,35,top+21-3*(1-v));c.quadraticCurveTo(29,top+23-3*(1-v),29,top+19-3*(1-v));c.closePath();f(white);
  end()
 }
 if(v>.36){
   let j=(v-.36)/.64;
   tr(0, .75*(b+18)+6-3, .68+.32*j,.38+.62*j);
   D('M-32 -10 C-25 -26 -7 -23 -3 -11 L0 -5 C3 -27 27 -24 32 -10 Q3 9 -32 -10Z',red);end()
 }
 end()
}
function head(p){
 let {x,y,tilt,sx,sy,flex,open,grin,oh,smirk,look,bl}=p;
 tr(x,y,sx,sy,tilt);
 for(let i of [-1,1]){
  let tx=i*(69+flex*.16)+flex*.3,ty=-140+flex*.44+i*flex*.14;
  bend(16,ink,i*38,-72,i*48,-102,tx-i*3+flex*.26,ty+20,tx,ty);
  oval(tx,ty,26,19,ink,null,0,i*.31+flex*.006)
 }
 ear(-1);ear(1);
 D('M0 -101 C64 -101 107 -54 107 2 C107 60 58 112 0 112 C-59 112 -107 60 -107 2 C-107 -57 -64 -101 0 -101Z');
 tr(look*4,0);
 eye(-53,-43,-.19,bl,look);eye(0,-56,0,bl,look);eye(53,-43,.19,bl,look);
 mouth(open,grin,oh,smirk);end();end()
}
function foot(x,y,s,toe){
 // Toe contact is preserved on the floor. The upper and sole share a single line.
 tr(x,y,s,1);
 const up=toe*16;
 c.beginPath();c.moveTo(-26,-38-up);c.bezierCurveTo(-30,-22-up,-40,-5-up,-22,-2-up);
 c.quadraticCurveTo(13,2-up*.24,58,-2);c.bezierCurveTo(77,-4,69,-38,40,-43);c.quadraticCurveTo(29,-46,12,-41-up);c.lineTo(4,-48-up);c.lineTo(-21,-47-up);c.closePath();f(cream);printTone('toe');f(null,ink,6.7);
 c.beginPath();c.moveTo(-29,-14-up);c.quadraticCurveTo(26,-8-up*.24,67,-15);f(null,ink,5.7);
 c.beginPath();c.moveTo(-5,-13-up*.68);c.quadraticCurveTo(-2,-30-up, -10,-41-up);c.lineTo(11,-44-up);c.quadraticCurveTo(24,-36-up,22,-12-up*.4);c.closePath();f(gold,ink,4.7);
 bend(4.6,ink,0,-39-up,6,-37-up,10,-18-up*.51,9,-13-up*.57);
 tr(-6,-45-up);D('M-21 -7 C-14 -18 9 -16 18 -8 C32 3 13 14 -3 11 C-18 11 -29 3 -21 -7Z',cream,ink,6);
 end();
 bend(4.5,ink,20,-37-up*.75,21,-42-up*.75,31,-40-up*.5,32,-35-up*.5);
 bend(4.5,ink,24,-28-up*.6,26,-31-up*.6,35,-33-up*.4,36,-27-up*.4);end()
}
function fist(){
 D('M-14 -8 C-26 -20 -14 -39 0 -37 C8 -48 24 -43 26 -36 C37 -36 42 -29 41 -21 C55 -11 48 9 29 15 C23 32 0 29 -7 17 Q-13 7 -14 -8Z',cream,ink,6.6)
 S('M-13 -12 C-3 -26 16 -18 11 -9 Q9 -3 2 -4 M12 -8 Q22 -23 34 -15 M16 2 Q24 -9 37 -5 M21 12 Q27 5 34 5',4.8)
}
function mitt(x,y,s,kind,z=1,unfurl=1){
 tr(x,y,s*z,z);
 if(kind==='grip'){
  D('M-29 5 C-40 -6 -35 -20 -27 -23 C-22 -39 -6 -35 0 -31 C11 -39 26 -36 27 -23 C41 -19 39 1 31 8 C29 21 13 22 8 18 C2 24 -12 22 -13 17 C-23 20 -30 15 -29 5Z',cream,ink,7);
  S('M-13 16 Q-18 3 -12 -10 M8 17 Q13 7 9 -11 M30 7 Q31 -2 27 -8',5);
 }else if(kind==='up'){
  D('M-18 -2 C-43 2 -41 21 -20 24 Q0 29 14 5 C19 -12 -3 -18 -18 -2Z',cream,ink,6);
  tr(0,0,.72+.28*unfurl,.58+.42*unfurl);
  D('M-18 -2 Q-28 -8 -33 -22 C-45 -43 -37 -54 -27 -45 L-15 -36 L-18 -63 C-19 -84 -1 -86 4 -65 L9 -41 L20 -63 C31 -81 47 -70 39 -50 L29 -29 L47 -38 C65 -46 73 -27 56 -17 C32 -2 32 11 7 12 C-5 13 -11 6 -18 -2Z',cream,ink,6.7);
  S('M-16 -35 Q-2 -29 -5 -14',4.7);end()
 }else if(kind==='one'){
  D('M-15 2 C-33 2 -31 21 -12 23 C1 27 22 16 17 5 C14 -3 -3 -5 -15 2Z',cream,ink,6.4);
  let ht=52+43*unfurl;
  D('M-20 -5 Q-45 -25 -22 -42 C-27 '+(-ht+13)+' -31 '+(-ht+2)+' -17 '+(-ht)+' C-2 '+(-ht-3)+' -5 '+(-ht+20)+' 1 -51 Q14 -60 24 -48 C36 -49 41 -42 39 -32 Q52 -24 39 -8 C27 7 -3 16 -20 -5Z',cream,ink,6.7);
  S('M-23 -42 Q-8 -49 4 -36 Q13 -19 -10 -25 M5 -34 Q16 -43 24 -35 M4 -20 Q20 -26 29 -20 M9 -9 Q20 -14 26 -13',5)
 }else if(kind==='offer'){
  D('M-22 -10 C-32 -4 -24 18 -8 22 C3 26 16 13 10 2 L1 -17 Q-8 -25 -22 -10Z',cream,ink,6.4);
  tr(0,0,.61+.39*unfurl,.84+.16*unfurl);D('M-8 -7 Q0 -17 4 -32 C9 -48 25 -42 23 -27 L22 -17 Q45 -23 61 -17 Q78 -16 75 -4 C84 0 79 15 66 16 Q63 26 40 28 C17 32 0 25 -8 15 Q-15 5 -8 -7Z',cream,ink,6.6);
  S('M22 -17 Q16 -12 18 -4 M75 -4 Q61 -11 42 -7 M66 16 Q63 9 43 9',5.5);end()
 }else{
   D('M-27 -9 Q-36 -4 -23 14 Q-12 24 4 14 Q17 5 2 -11 Q-13 -25 -27 -9Z',cream,ink,6.5);fist()
 }
 end()
}
const letterShapes={"A":[747,"M-61 322 323 -322H574L686 322H446L425 202H269L198 322ZM330 37H428L405 -86Z"],"B":[616,"M-61 322 75 -322H457Q534 -322 582.5 -282.0Q631 -242 631 -177Q631 -157 627 -140Q617 -92 593.5 -58.0Q570 -24 538 -4Q565 10 581.0 30.5Q597 51 597 86Q597 95 595.5 105.5Q594 116 592 127Q573 218 508.5 270.0Q444 322 325 322ZM250 -75H340Q388 -75 397 -118Q398 -122 398 -128Q398 -158 358 -158H268ZM200 158H290Q338 158 347 115Q348 112 348.0 109.0Q348 106 348 104Q348 75 308 75H218Z"],"C":[593,"M314 332Q215 332 142.5 304.0Q70 276 30.5 220.5Q-9 165 -9 83Q-9 45 0 0Q35 -164 155.0 -248.0Q275 -332 454 -332Q516 -332 561.5 -323.0Q607 -314 649 -297L604 -86Q521 -128 426 -128Q350 -128 306.5 -100.5Q263 -73 247 0Q244 12 243.0 23.0Q242 34 242 44Q242 91 274.5 109.5Q307 128 374 128Q469 128 570 86L525 297Q476 313 426.0 322.5Q376 332 314 332Z"],"D":[647,"M-61 322 75 -322H381Q461 -322 523.0 -293.0Q585 -264 620.5 -209.5Q656 -155 656 -77Q656 -58 653.5 -38.0Q651 -18 646 4Q621 115 573.0 185.5Q525 256 445.5 289.0Q366 322 245 322ZM220 138H256Q296 138 323.5 128.0Q351 118 369.5 89.0Q388 60 400 4Q405 -16 406.5 -31.5Q408 -47 408 -60Q408 -101 384.5 -112.5Q361 -124 311 -124H275Z"],"E":[529,"M-61 322 75 -322H590L553 -148H280L268 -90H503L465 90H230L217 148H490L454 322Z"],"F":[529,"M-61 322 75 -322H590L553 -148H280L268 -90H503L465 90H230L181 322Z"],"G":[635,"M304 332Q157 332 73.5 270.0Q-10 208 -10 87Q-10 67 -7.5 45.0Q-5 23 0 0Q35 -164 148.5 -248.0Q262 -332 463 -332Q525 -332 572.5 -323.5Q620 -315 662 -299L620 -97Q577 -115 531.0 -121.5Q485 -128 435 -128Q365 -128 314.0 -100.5Q263 -73 247 0Q240 29 240 55Q240 95 265.0 111.5Q290 128 346 128Q378 128 407 121L416 82H309L340 -64H647L576 269Q530 294 461.5 313.0Q393 332 304 332Z"],"H":[659,"M-61 322 75 -322H317L273 -112H434L478 -322H720L584 322H342L386 112H225L181 322Z"],"I":[256,"M-61 322 75 -322H317L181 322Z"],"J":[450,"M97 332Q54 332 15.5 327.0Q-23 322 -59 309L-17 108Q6 118 34.0 122.5Q62 127 91 127Q142 127 161.5 109.0Q181 91 191 47L269 -322H511L420 106Q405 179 367.5 229.5Q330 280 264.5 306.0Q199 332 97 332Z"],"K":[676,"M-61 322 75 -322H317L279 -142L458 -322H731L455 -55L615 322H359L274 98L216 154L181 322Z"],"L":[509,"M-61 322 75 -322H317L220 138H483L444 322Z"],"M":[735,"M-61 322 75 -322H299L374 -56L560 -322H796L660 322H418L466 96L384 212H261L229 96L181 322Z"],"N":[639,"M-61 322 75 -322H278L405 -70L458 -322H700L564 322H360L234 70L181 322Z"],"O":[690,"M274 332Q188 332 123.5 309.0Q59 286 23.5 235.5Q-12 185 -12 102Q-12 57 0 0Q26 -122 80.5 -194.5Q135 -267 219.0 -299.5Q303 -332 416 -332Q504 -332 568.0 -309.5Q632 -287 667.0 -237.0Q702 -187 702 -105Q702 -59 690 0Q664 121 610.0 194.0Q556 267 472.5 299.5Q389 332 274 332ZM318 127Q371 127 399.5 98.5Q428 70 443 0Q447 -19 449.5 -34.5Q452 -50 452 -63Q452 -98 434.0 -112.5Q416 -127 372 -127Q319 -127 290.5 -98.5Q262 -70 247 0Q243 19 241.0 34.5Q239 50 239 63Q239 97 257.0 112.0Q275 127 318 127Z"],"P":[615,"M-61 322 75 -322H437Q504 -322 547.5 -297.5Q591 -273 613.0 -230.5Q635 -188 635 -134Q635 -119 633.5 -103.5Q632 -88 628 -71Q613 -1 575.5 55.5Q538 112 476.5 145.0Q415 178 327 178H211L181 322ZM251 -11H310Q339 -11 357.5 -27.0Q376 -43 382 -71Q385 -83 385 -92Q385 -133 340 -133H277Z"],"Q":[690,"M325 494Q248 494 208.5 456.5Q169 419 169 358Q169 341 172 323Q87 306 37.5 253.0Q-12 200 -12 103Q-12 57 0 0Q26 -122 80.5 -194.5Q135 -267 219.0 -299.5Q303 -332 416 -332Q504 -332 568.0 -309.5Q632 -287 667.0 -237.0Q702 -187 702 -105Q702 -59 690 0Q656 159 574.5 235.5Q493 312 359 327Q359 344 373.0 350.0Q387 356 415 356Q453 356 490 344L461 478Q440 484 403.0 489.0Q366 494 325 494ZM318 127Q371 127 399.5 98.5Q428 70 443 0Q447 -19 449.5 -34.5Q452 -50 452 -63Q452 -98 434.0 -112.5Q416 -127 372 -127Q319 -127 290.5 -98.5Q262 -70 247 0Q243 19 241.0 34.5Q239 50 239 63Q239 97 257.0 112.0Q275 127 318 127Z"],"R":[614,"M-61 322 75 -322H437Q531 -322 583.5 -270.0Q636 -218 636 -137Q636 -110 630 -81Q617 -16 576.5 32.5Q536 81 475 114Q491 127 495 147L534 322H282L249 179Q245 158 225 158H215L181 322ZM256 -31H315Q374 -31 384 -81Q385 -86 385.5 -90.0Q386 -94 386 -98Q386 -133 340 -133H277Z"],"S":[528,"M173 332Q105 332 44.5 320.5Q-16 309 -54 287L-16 106Q27 129 82.5 144.0Q138 159 184 159Q216 159 235.0 150.5Q254 142 254 126Q254 110 225.0 101.0Q196 92 150 73Q86 46 54.0 12.5Q22 -21 22 -75Q22 -102 29 -131Q51 -233 126.0 -282.5Q201 -332 355 -332Q387 -332 425.0 -327.5Q463 -323 499.0 -316.0Q535 -309 560 -301L521 -119Q472 -142 431.5 -150.0Q391 -158 359 -158Q341 -158 322.0 -156.0Q303 -154 289.5 -148.0Q276 -142 276 -130Q276 -118 297.5 -111.5Q319 -105 363 -91Q447 -66 479.5 -28.0Q512 10 512 64Q512 79 510.0 95.0Q508 111 504 129Q491 190 453.5 236.0Q416 282 348.0 307.0Q280 332 173 332Z"],"T":[574,"M93 322 192 -148H28L65 -322H635L598 -148H434L335 322Z"],"U":[653,"M253 332Q129 332 55.5 275.5Q-18 219 -18 122Q-18 94 -12 64L70 -322H312L236 37Q230 62 230 80Q230 108 246.5 117.5Q263 127 297 127Q344 127 365.0 105.0Q386 83 396 37L472 -322H714L631 68Q604 197 509.5 264.5Q415 332 253 332Z"],"V":[747,"M173 322 61 -322H306L351 36L549 -322H808L424 322Z"],"W":[881,"M75 322 61 -322H297L294 -76L360 -213L383 -322H580L600 -75L707 -322H942L657 322H453L429 68L293 322Z"],"X":[781,"M-61 322 252 -7 87 -322H376L439 -203L553 -322H842L543 -7L718 322H425L356 191L232 322Z"],"Y":[708,"M158 322 207 88 61 -322H306L365 -117L510 -322H769L449 88L400 322Z"],"Z":[569,"M-61 322 -36 203 269 -124H47L89 -322H630L601 -185L300 138H539L500 322Z"],"0":[650,"M254 332Q119 332 53.5 274.0Q-12 216 -12 106Q-12 57 0 0Q23 -107 67.0 -181.0Q111 -255 190.5 -293.5Q270 -332 396 -332Q530 -332 596.0 -273.5Q662 -215 662 -103Q662 -56 650 0Q627 107 581.5 181.0Q536 255 457.0 293.5Q378 332 254 332ZM298 126Q341 126 365.5 95.0Q390 64 403 0Q407 -18 409.0 -33.0Q411 -48 411 -61Q411 -126 352 -126Q309 -126 285.0 -95.0Q261 -64 247 0Q243 18 241.0 33.0Q239 48 239 61Q239 126 298 126Z"],"1":[357,"M40 322 129 -97 16 -81 59 -282 421 -332 282 322Z"],"2":[510,"M-61 322 -39 215Q1 168 45.0 128.5Q89 89 144 49Q209 1 240.0 -25.0Q271 -51 277 -79Q278 -83 278 -90Q278 -126 218 -126Q173 -126 129.5 -116.0Q86 -106 45 -90L88 -291Q136 -310 198.5 -321.0Q261 -332 326 -332Q427 -332 482.5 -287.0Q538 -242 538 -168Q538 -157 536.5 -145.5Q535 -134 533 -122Q524 -81 509.0 -51.0Q494 -21 468.0 5.5Q442 32 400 63Q375 81 347.0 101.5Q319 122 305 138H483L444 322Z"],"3":[523,"M166 332Q138 332 96.0 327.0Q54 322 12.5 313.0Q-29 304 -55 293L-16 110Q24 132 75.0 141.0Q126 150 165 150Q206 150 229.0 142.0Q252 134 257 109Q260 94 248.5 84.5Q237 75 206 75H88L136 -78H233Q262 -78 275.5 -87.0Q289 -96 293 -115Q297 -131 280.0 -140.5Q263 -150 221 -150Q175 -150 125.0 -138.5Q75 -127 39 -110L78 -292Q124 -309 185.5 -320.5Q247 -332 308 -332Q433 -332 491.5 -289.5Q550 -247 550 -179Q550 -169 548.5 -159.5Q547 -150 545 -139Q536 -96 515.0 -61.0Q494 -26 465 -1Q483 12 494.0 33.0Q505 54 505 84Q505 94 503.5 104.5Q502 115 500 127Q477 235 390.0 283.5Q303 332 166 332Z"],"4":[574,"M211 322 233 214H-40L-7 61L382 -322H589L517 20H571L529 214H475L453 322ZM233 30H318L337 -63Z"],"5":[506,"M155 332Q127 332 88.5 328.0Q50 324 11.0 315.5Q-28 307 -56 294L-16 110Q5 121 37.5 130.0Q70 139 102.5 143.5Q135 148 154 148Q201 148 221.0 133.0Q241 118 241 90Q241 61 190 61H-9L11 -34L89 -322H540L486 -138H258L247 -97H296Q385 -97 438.0 -57.5Q491 -18 491 59Q491 82 485 111Q472 175 437.0 225.0Q402 275 334.5 303.5Q267 332 155 332Z"],"6":[573,"M219 332Q101 332 41.0 276.0Q-19 220 -19 129Q-19 113 -17.5 96.5Q-16 80 -12 63L11 -47Q28 -128 72.5 -192.5Q117 -257 196.5 -294.5Q276 -332 396 -332Q453 -332 495.0 -325.5Q537 -319 574 -302L537 -127Q503 -144 467.0 -151.0Q431 -158 386 -158Q325 -158 288.5 -138.5Q252 -119 247 -99L246 -93Q267 -104 302.0 -111.0Q337 -118 367 -118Q462 -118 511.5 -79.0Q561 -40 561 37Q561 67 554 98Q540 165 503.0 218.0Q466 271 397.0 301.5Q328 332 219 332ZM257 166Q324 166 337 107Q338 102 338.5 96.5Q339 91 339 87Q339 67 326.5 57.0Q314 47 284 47Q268 47 249.5 52.0Q231 57 212 65L205 97Q202 110 202 122Q202 146 216.0 156.0Q230 166 257 166Z"],"7":[498,"M-46 322 246 -138H26L65 -322H559L531 -189L206 322Z"],"8":[598,"M231 332Q-29 332 -29 175Q-29 151 -23 126Q-14 85 12.5 47.0Q39 9 71 -12Q43 -46 43 -96Q43 -111 46 -127Q60 -190 95.0 -236.0Q130 -282 197.0 -307.0Q264 -332 373 -332Q501 -332 560.0 -290.0Q619 -248 619 -175Q619 -164 618.0 -152.0Q617 -140 614 -127Q607 -96 587.5 -63.5Q568 -31 540 -9Q579 28 579 88Q579 97 578.0 106.5Q577 116 575 126Q561 194 524.5 240.0Q488 286 418.0 309.0Q348 332 231 332ZM340 -71Q377 -87 384 -122Q385 -126 385 -132Q385 -166 337 -166Q283 -166 274 -122Q273 -119 273.0 -115.5Q273 -112 273 -109Q273 -85 296 -80ZM267 166Q311 166 329.5 149.5Q348 133 348 109Q348 97 340.0 88.0Q332 79 312 75L257 63Q238 68 226.0 80.0Q214 92 209 113Q208 117 207.5 120.5Q207 124 207 127Q207 166 267 166Z"],"9":[573,"M177 332Q120 332 79.0 326.5Q38 321 0 305L37 130Q72 146 107.0 152.0Q142 158 187 158Q253 158 287.5 138.0Q322 118 326 99L327 93Q306 103 271.0 110.5Q236 118 206 118Q117 118 65.0 77.5Q13 37 13 -41Q13 -68 19 -98Q33 -165 70.0 -218.0Q107 -271 175.5 -301.5Q244 -332 354 -332Q480 -332 537.5 -285.5Q595 -239 595 -149Q595 -130 592.5 -108.0Q590 -86 585 -63L562 47Q534 178 441.0 255.0Q348 332 177 332ZM289 -47Q306 -47 324.0 -52.0Q342 -57 361 -65L368 -97Q371 -112 371 -123Q371 -146 358.0 -156.0Q345 -166 316 -166Q248 -166 236 -107Q233 -95 233 -86Q233 -67 246.0 -57.0Q259 -47 289 -47Z"],"!":[260,"M-8 123 41 -142 79 -322H321L283 -142L220 123ZM-61 322 -26 155H224L189 322Z"],".":[189,"M-61 322 -26 153H160L125 322Z"],"?":[482,"M67 123 70 108Q77 77 87.5 56.5Q98 36 117.5 18.0Q137 0 170 -24Q205 -50 230.0 -69.0Q255 -88 255 -119Q255 -159 179 -159Q136 -159 93.5 -146.5Q51 -134 23 -119L59 -286Q106 -309 166.5 -320.5Q227 -332 287 -332Q389 -332 450.0 -288.0Q511 -244 511 -171Q511 -106 478.0 -58.0Q445 -10 392 27Q357 52 325.5 70.5Q294 89 288 115L287 123ZM10 322 45 155H295L260 322Z"],",":[241,"M-84 442 5 193H204L86 442Z"],"'":[200,"M14 -73 67 -322H261L191 -73Z"],"&":[690,"M454 346 410 288Q372 310 318.0 321.0Q264 332 210 332Q97 332 33.5 290.5Q-30 249 -30 178Q-30 158 -26 141Q-12 77 27.5 32.0Q67 -13 130 -44Q116 -62 108.5 -81.0Q101 -100 101 -122Q101 -142 105 -159Q122 -239 189.0 -285.5Q256 -332 361 -332Q449 -332 500.5 -293.5Q552 -255 552 -193Q552 -175 548 -159Q538 -114 514.5 -81.0Q491 -48 450 -18L498 46Q508 36 511 18L514 4H690L685 27Q677 67 654.0 107.5Q631 148 604 174L631 211ZM315 -107Q332 -116 342.0 -125.5Q352 -135 354 -148Q355 -151 355 -156Q355 -177 331 -177Q315 -177 305.5 -168.5Q296 -160 293 -148Q291 -135 296.5 -125.5Q302 -116 315 -107ZM245 170Q271 170 291 160L245 100Q229 104 217.5 114.5Q206 125 206 142Q206 170 245 170Z"],"-":[408,"M-22 117 17 -67H421L382 117Z"],"+":[428,"M76 222 98 117H-22L17 -67H137L160 -172H344L321 -67H441L402 117H282L260 222Z"]};
const pairs={'AV':-94,'WA':-72,'VA':-94,'AT':-70,'LT':-61,'LA':6,'TW':-18,'TY':-18,'TO':-29,'TA':-81,'LY':-63,'LV':-62,'YA':-93,'YO':-36,'RA':-14,'RT':-17,'YO':-35,'OV':-20,'VO':-20,'VE':-6,'GI':-2,'FO':-20,'BR':7,'IV':5,'US':-8,'GO':-9,'GG':-6,'OW':-26,'OW':-20,'WO':-17,'O.':-21,'R.':-8,'W,':-82,'V,':-86,'T.':-75,'A.':10,'A,':7,'DD':3,'ED':6,'11':8,'20':-5,'18':5,'26':-6,'80':-4,'O!':10,'..':12};
const layouts=new Map();
function typeLine(text,x,y,maxWidth,height,colour=ink){
 const txt=text.toUpperCase().replaceAll('…','...').replaceAll('’',"'");
 let block=layouts.get(txt);
 if(!block){
  let cursor=0,last='',paths=[];
  for(let letter of txt){
   if(letter===' '){cursor+=330;last='';continue}
   const [w,d]=letterShapes[letter]||letterShapes['?'];
   if(last)cursor+=59+(pairs[last+letter]||0);
   paths.push([cursor,new Path2D(d)]);
   cursor+=w;last=letter;
  }
  block={paths,full:cursor};layouts.set(txt,block);
 }
 let sy=Math.min(height/644,maxWidth/(block.full*.76)),sx=Math.min(sy*.889,maxWidth/block.full);
 tr(x,y,sx,sy);c.fillStyle=colour;
 for(const [dx,path] of block.paths){tr(dx-block.full/2,0);c.fill(path);end()}
 end()
}
// Handle pinned inside the curled fingers, with a separate cuff at the forearm.
function mugGlove(v=1){
 const z=clamp(v);
 tr();
 D('M-26 -1 C-15 -12 6 3 8 13 C11 25 -4 38 -16 32 Q-36 25 -36 13 Q-36 3 -26 -1Z',cream,ink,6.4);
 if(z>.002){
   tr(13,-6,z);tr(-13,6);
   // Glazed handle. Its outside edge is behind the knuckles.
   const loop='M58 -35 C32 -47 11 -41 11 -18 C11 10 25 22 58 22';
   S(loop,20,ink);S(loop,8.5,mint);
   const body='M48 -57 C48 -46 142 -46 142 -57 L138 17 Q137 36 95 36 Q53 36 52 17Z';
   D(body,mint);
   D('M124 -50 L142 -57 L138 17 Q137 36 95 36 Q123 31 123 14Z',green);
   S('M58 -36 L59 -24',4.2,cream);
   S('M55 16 Q95 36 135 16',4,cream);
   for(let s of [-1,1]){
     tr(95,-7,s,1);
     for(let j=-1;j<=1;j++)line(3.5,ink,21,j*7,37-3*abs(j),j*7-1);
     end()
   }
   D(body,null,ink,6.5);
   oval(95,-57,47,13,cream,ink,6.5);
   oval(95,-55,36,6.4,'#ad5928',ink,3.5);
   S('M70 -56 Q77 -58 94 -58',2.6,'#ffd08c');
   oval(95,-7,29,29,gold,ink,4);
   oval(95,-7,23.6,23.6,cream,ink,2.4);
   typeLine('26',95,-7,35,20.5,ink);
   end();end()
 }
 // Three curved fingers clasp the handle, capped by the thumb.
 D('M-24 2 C-27 -17 -13 -34 1 -35 C12 -41 30 -42 29 -31 Q29 -26 24 -23 C33 -23 38 -14 29 -5 Q36 3 29 10 C28 23 11 26 0 20 Q-20 19 -24 2Z',cream,ink,6.4);
 S('M24 -23 Q9 -22 2 -9 Q-3 0 -12 -4 M29 -5 Q19 -6 12 -2 M29 10 Q21 8 15 11',4.8);
 end()
}

// Wrist origin. The index hooks behind the barrel and the thumb closes over it.
function dartGlove(v=1){
 const u=clamp(v),grip=E(u);
 tr(0,0,1,1,-.045);
 D('M-18 -5 Q-33 -3 -25 10 C-19 20 13 24 24 15 Q33 6 19 0 L-18 -5Z',cream,ink,6.2);
 tr(0,0,1,.76+.24*grip);
 D('M-17 -4 C-30 -19 -27 -35 -14 -44 L2 -66 Q13 -85 25 -75 Q35 -70 30 -55 C41 -58 48 -50 46 -40 C58 -36 56 -20 43 -14 C33 -5 22 4 9 5 Q-10 6 -17 -4Z',cream,ink,6.6);
 S('M30 -58 Q24 -48 17 -46 M46 -40 Q36 -44 26 -35 C18 -28 24 -21 34 -23 L40 -25 M26 -24 C17 -19 21 -13 28 -11 Q34 -9 43 -14',4.9);
 if(u>.001){
  tr(13,-52,u,u,-.34-.025*grip);
  // Nickel point, stepped brass rings and spun silver shaft.
  D('M51 -5 L121 0 L51 5Z','#d6dfda',ink,4.7);
  D('M-72 -4 L-13 -5 V5 L-72 4Z','#d1e1db',ink,5.3);
  D('M-21 -6 L-11 -10 H41 Q49 -10 61 -5 V5 Q49 10 41 10 H-11 L-21 6Z',gold,ink,5.5);
  S('M23 -5H42 M-13 -3H-5',3.6,'#ffebae');
  S('M31 -8V8 M39 -8V8 M47 -7V7',3.7);
  // Folded flight, viewed slightly off axis.
  tr(-17.5,0,.748,.905);
  D('M-91 0 L-81 -19 Q-79 -24 -73 -24 H-62 Q-58 -24 -55 -19 L-44 0 L-55 19 Q-58 24 -62 24 H-73 Q-79 24 -81 19Z','#f25739',ink,5.9);
  D('M-86 2 L-49 2 L-58 17 Q-59 21 -64 21 H-72 Q-76 21 -78 17Z','#ca3729');
  S('M-89 0 L-45 0',4.6);
  S('M-78 -11 L-75 -16 H-66',3.9,'#ffb385');
  end();end()
 }
 D('M-24 -27 C-24 -36 -17 -43 -5 -48 L11 -58 C25 -65 35 -48 23 -38 Q17 -32 6 -27 Q7 -18 -1 -13',cream,ink,5.9);
 end();end()
}

// All drawings share the same registration. Neutral, anticipation and the final hold.
const duration=[2.14,1.9,1.78,2.03,2.21,1.90];
const anchor=[-12,-59,0,-65,-31,-8];
function still(i){return poseAt(i,duration[i])}
function poseAt(i,seconds){
 t=seconds;
 let x=0,y=232,tilt=0,sx=1,sy=1,look=0,flex=0,grin=1,open=.25,oh=0,smirk=0,bl=0;
 const hand=(side)=>({side,x:side*145,y:319,a:side*.12,kind:'rest',size:1,show:0,curl:0,reach:0});
 const shoe=(s)=>({s,x:s*62,y:428,a:0,toe:0,bow:19});
 let L=hand(-1),R=hand(1),left=shoe(-1),right=shoe(1);
 const slide=(h,tx,ty,rot,amt,kind='rest',size=1)=>{
  h.x=lerp(h.x,tx,amt);h.y=lerp(h.y,ty,amt);h.a=lerp(h.a,rot,amt);h.kind=kind;h.show=clamp(amt);h.size=lerp(1,size,amt);
 };
 let a=arc(0,0,.118,-.037,.539,1.045,.705,.986,.897,1);
 let dip=peak(0,.15,.343),up=peak(.19,.42,.62),settle=peak(.43,.615,.81);
 let pre=24*dip-12*up+6*settle;
 const fl=arc(0,0,.148,-17,.32,21,.505,-13,.677,7,.837,-3,.979,0);
 const blinkAt=(...as)=>max(...as.map(v=>peak(v,v+.064,v+.144)));
 const hip=(h,side,amp,dx=0,dy=0)=>{
  slide(h,dx+side*126,dy+344,-side*.14,amp,'hip',.96);h.curl=amp;
 }
 if(i===0){
  // The wrist turns last. His weight shifts onto the foot opposite the greeting.
  const wave=arc(0,0,.168,0,.452,1.095,.593,.937,.75,1.04,.977,1,1.24,.976,1.537,1.036,1.817,.97,2.09,1);
  const wag=arc(0,0,.217,.39,.423,-.23,.634,.34,.86,-.235,1.10,.35,1.331,-.213,1.562,.25,1.802,-.052,2.11,.068);
  x=arc(0,0,.17,7,.461,-22,.721,-12,1.146,-19,1.486,-12,1.883,-16,2.09,-14);
  y+=pre-5*a+4*wag;
  tilt=arc(0,0,.14,.095,.482,-.158,.718,-.095,1.093,-.166,1.439,-.09,1.871,-.142,2.08,-.133);
  sx+=.063*dip-.03*up;sy-=.105*dip-.047*up;flex=fl+wag*8;
  open=.25+.715*clamp(a);bl=blinkAt(.09,1.435);look=.24*a;
  hip(L,-1,a,x,-3*a);
  slide(R,171+wag*15,166+12*wag,wag,wave,'wave',1.075);
  R.x+=peak(.16,.319,.479)*28;R.a=wag;R.show=e(.18,.42);
  right.toe=.88*a;right.x+=7*a;
 }else if(i===1||i===3){
  // Tuck the hand behind the hip. A small anticipation precedes the reveal.
  const dart=i===1;
  const reach=win(.031,.358,.531,.974);
  const lift=arc(.48,0,.741,.34,.952,1.063,1.092,.967,1.262,1);
  const salute=dart?peak(1.11,1.38,1.76):peak(1.098,1.462,1.876);
  x=arc(0,0,.198,-15,.421,-27,.619,-19,.975,7,1.21,-3,1.551,6,1.87,2);
  y+=arc(0,0,.189,21,.451,9,.608,25,.844,-18,1.045,6,1.218,-5,1.49,-8,1.87,-3);
  tilt=arc(0,0,.343,.157,.58,.101,.817,-.138,1.058,dart?.122:-.046,1.29,dart?.16:-.107,1.522,dart?.203:-.16,1.862,dart?.163:-.116);
  look=arc(0,0,.268,1,1.148,1,1.415,dart?.78:.08,1.925,dart?.52:0);
  flex=arc(0,0,.15,-11,.36,8,.594,-18,.798,32,.955,-13,1.103,8,1.236,-4,1.43,0,1.79,3,1.91,0);
  const squash=.64*peak(0,.185,.4)+peak(.43,.59,.705)-.75*peak(.649,.827,.969);
  sx+=.074*squash;sy-=.095*squash;
  bl=blinkAt(.529,1.165);smirk=dart?e(.624,.961):win(.18,.324,.606,.791);
  open=.25+(dart?.45:.64)*lift;oh=win(.612,.766,.818,.912);
  const goalX=dart?208:180;
  R.x=arc(0,145,.158,129,.357,56,.538,49,.652,110,.758,170,.865,goalX+4,1.044,goalX-6,1.222,goalX)+salute*(dart?13:11);
  R.y=arc(0,319,.19,339,.394,299,.543,316,.687,294,.81,228,.969,dart?148:207,1.081,dart?184:245,1.267,dart?169:233)-salute*(dart?8:29);
  R.a=arc(0,.11,.333,.64,.594,.94,.793,.355,.961,-.153,1.157,.069,1.318,dart?-.044:0) +salute*(dart?.12:-.111);
  R.show=e(.555,.769);R.kind=dart?'dart':'tea';R.curl=reach;R.reach=reach;
  R.size=1-.141*reach;
  if(dart){
    slide(L,-164,300,.19,clamp(a),'rest');L.y+=24*reach-11*salute;L.x+=19*reach;
    left.x-=23*lift;left.toe=.94*lift;right.x-=9*lift;right.bow-=11*lift
  }else{
    hip(L,-1,clamp(a),x,-3*a);L.x-=14*salute;
    right.toe=.885*lift;left.x+=4*lift;right.x-=21*lift;left.bow-=7*lift
  }
 }else if(i===2){
  const shrug=arc(0,0,.178,-.052,.50,1.139,.703,.947,.902,1.035,1.146,1);
  const listen=peak(.73,1.142,1.734);
  tilt=arc(0,0,.206,.12,.544,-.247,.903,-.138,1.285,-.242,1.704,-.197);
  x=-11*a+6*listen;
  y+=19*dip-20*up+8*settle+15*a-8*listen;
  sy+=.061*up-.062*a-.085*dip;sx+=.045*a+.063*dip-.054*up;
  flex=fl+9*listen;look=arc(0,0,.377,.88,.768,-.85,1.211,-.97,1.637,-.33);
  open=.236+.42*up;oh=win(.264,.374,.581,.697);smirk=e(.614,.779);bl=blinkAt(.116,1.004);
  for(let h of [L,R]){
   const s=h.side,amount=s===-1?shrug:arc(0,0,.189,-.06,.571,1.096,.766,.961,.978,1);
   slide(h,x+s*189,238-s*21+listen*s*14,-.095-s*(.124+.12*listen),amount,'offer',1.036);
   h.show=e(.165,.484);h.x+=s*9*up
  }
  left.bow+=12*a;right.bow+=18*a;left.toe=.21*a;right.toe=.74*listen;
 }else if(i===4){
  // A small, very formal "after you". Fingers come across the chest.
  const lean=arc(.19,0,.4,-.158,.819,1.072,1.038,.958,1.255,1,1.51,.977,1.836,.75,2.118,.82);
  x=arc(0,0,.361,-14,.819,39,1.028,23,1.29,28,1.794,13,2.1,18);
  y+=16*dip-7*up+33*lean;
  tilt=arc(0,0,.304,-.179,.772,.334,1.026,.228,1.283,.28,1.893,.121,2.131,.166);
  sx+=.045*lean+.032*dip;sy-=.13*lean+.07*dip;
  flex=fl+arc(.367,0,.734,36,.947,11,1.1,24,1.45,17,1.827,4,2.108,8);
  look=.79*lean;bl=max(blinkAt(.096),win(.591,.759,1.209,1.421));
  open=.3+.136*lean;smirk=win(.272,.39,1.467,1.636);
  const invite=arc(.048,0,.312,-.13,.762,1.109,.925,.965,1.128,1);
  slide(R,206,258,-.26,invite,'offer',1.067);
  R.y+=39*peak(.181,.482,.724)+13*lean;
  R.show=e(.35,.696);
  const palm=arc(.195,0,.445,.41,.73,1.086,.945,.966,1.237,1);
  slide(L,x-81,y+99,.079,palm,'heart',.81);
  L.y+=27*peak(.27,.399,.681);
  L.curl=palm;
  left.x-=23*lean;left.toe=1.07*lean;right.x+=12*lean;right.bow+=7*lean;
 }else{
  // Punch the air. Settle on the right shoe, holding the other heel clear.
  const kick=arc(.203,0,.371,.493,.57,1.185,.846,.6,1.105,1.06,1.26,.939,1.469,1);
  const burst=peak(.224,.527,.828);
  const pump=peak(.816,1.056,1.391);
  const crouch=peak(0,.182,.34)+peak(.677,.828,.983);
  x=arc(0,0,.18,-14,.458,13,.741,42,.875,46,1.037,26,1.33,37,1.733,34);
  y+=arc(0,0,.181,45,.369,-14,.539,-37,.681,-17,.826,29,.980,-12,1.135,1,1.311,-7,1.577,-4);
  tilt=arc(0,0,.174,.166,.51,-.19,.843,.024,1.049,-.185,1.321,-.112,1.679,-.143);
  sx+=.109*crouch-.045*burst;sy+=.069*burst-.166*crouch;
  flex=arc(0,0,.18,-16,.365,31,.548,-15,.79,-9,.857,28,.982,-10,1.133,8,1.354,-4,1.688,0);
  bl=max(blinkAt(.098,.78),win(.38,.474,.615,.732));
  open=.25+.748*e(.17,.414);look=-.326*a;
  const punch=arc(.01,0,.19,-.125,.458,1.079,.544,1.032,.82,.607,1.026,1.076,1.265,.956,1.532,1);
  L.x=lerp(-145,-139,punch)-24*burst-12*pump;
  L.y=lerp(319,109,punch);L.a=.17+.067*burst;L.kind='punch';L.show=e(.167,.363);L.size=1+.194*L.show;
  slide(R,x+168,y+43,-.32,a,'rest',1.074);R.x+=14*burst;R.y+=29*crouch-43*burst;
  left.x=lerp(-62,-91,kick);left.y=428-40*burst-32*kick;left.a=.62*kick;left.bow=19+24*kick;
  right.y=428-62*burst;right.x=62+11*burst;right.toe=.91*burst+.239*pump;right.bow=19+13*crouch-13*kick;
 }
 return {p:{x,y,tilt,sx,sy,flex,open,oh,grin,look,smirk,bl},L,R,left,right,dx:anchor[i]*e(0,.648),idx:i};
}

// Each feature has its own timing track. The dot is the bare ink of the head.
const arrive=1.775,depart=.545;
const whole={mouth:1,eyes:[1,1,1],ant:[1,1],ear:[1,1],arms:[1,1],legs:[1,1],shoes:[1,1],hands:[1,1],turn:0};
function budHead(p,g){
 const {x,y,tilt,sx,sy,flex,open,grin,oh,smirk,look,bl}=p;
 tr(x,y,sx,sy,tilt);
 for(let j=0;j<=1;j++){
   const i=j*2-1,a=g.ant[j],b=g.ear[j];
   if(a>.015){
    const tx=i*(46+(23+flex*.16)*a)+flex*.30*a,ty=-73+(-67+flex*.44+i*flex*.14)*a;
    const radius=min(1.1,a*1.16,1+.56*(a-1));
    bend(16*min(1,a*2.5),ink,i*38,-72,i*(38+10*a),-72-30*a,tx-i*3+flex*.26,ty+20*a,tx,ty);
    oval(tx,ty,26*radius,19*radius,ink,null,0,i*.31+flex*.006)
   }
   if(b>.02){
    tr(i*90,0,b,b,i*(1-b)*1.11);tr(-i*90,0);ear(i);end();end()
   }
 }
 D('M0 -101 C64 -101 107 -54 107 2 C107 60 58 112 0 112 C-59 112 -107 60 -107 2 C-107 -57 -64 -101 0 -101Z');
 // Three complete flights find their final positions as the muzzle opens.
 let m=g.mouth;
 tr(4*look+g.turn*(1-m)*8,0);
 for(let j=0;j<3;j++){
  const s=j-1,sz=g.eyes[j]*(1+.13*max(0,1-m));
  if(sz<=.02)continue;
  tr(s*(55-2*m),(s===0?-9:-1)-(s===0?47:42)*m,sz,sz);
  eye(0,0,s*.19,bl,look);end()
 }
 if(m>.01){tr(0,42*(1-m),m,m);mouth(open,grin,oh,smirk);end()}
 end();end()
}
function foldingArm(p,h,z){
 if(z<.025)return;
 if(z>=.99999){arm(p,h);return}
 const s=h.side,x=p.x+s*60*p.sx,y=p.y+39*p.sy;
 // Wrists trace an outward arc, knuckles following the elbow.
 const j=h.curl,up=clamp((p.y+20-h.y)/112);
 const cx=p.x+s*(131+84*j),cy=p.y+122-73*j-40*up;
 const dx=lerp(h.x+s*(7+5*up),p.x+s*232,j),dy=lerp(h.y+48+40*up,p.y+145,j);
 bend(24.8*min(1,z*1.68),ink,x,y,lerp(x,cx,z),lerp(y,cy,z),lerp(h.x,dx,z),lerp(h.y,dy,z),h.x-9*s*z,h.y+3*z)
}
function budding(body){
 const {p,L,R,left,right,dx,g}=body;
 tr(312+dx,0);
 for(const [j,shoe] of [left,right].entries()){
   const {x,y,s,a,toe,bow}=shoe;
   const z=g.legs[j],size=g.shoes[j];
   if(z<.02)continue;
   let u=-s*6*size,w=(-43-toe*16)*size,ex=x+u*cos(a)-w*sin(a),ey=y+u*sin(a)+w*cos(a);
   const x0=p.x+s*35*lerp(p.sx,1,z),y0=p.y+73*p.sy;
   bend(25*min(1,1.65*z),ink,x0,y0,x0+s*bow*z,y0+34*z,ex+s*bow*z,ey-34*z,ex,ey)
 }
 const arms=[L,R],mittAt=j=>{
   let h=arms[j],amount=g.hands[j];
   if(amount>.01)glove({...h,size:h.size*amount})
 };
 for(let j=0;j<2;j++){
   foldingArm(p,arms[j],g.arms[j]);
   const {x,y,s,a,toe}=[left,right][j],sz=g.shoes[j];
   if(sz>.01){tr(x,y,sz,sz,a);foot(0,0,s,toe);end()}
   if(arms[j].reach>.33||g.arms[j]<.65)mittAt(j)
 }
 budHead(p,g);
 for(let j=0;j<2;j++)if(arms[j].reach<=.33&&g.arms[j]>=.65)mittAt(j);
 end()
}
function dot(i,seconds,side=1){
 const body=poseAt(i,0),{p,L,R,left,right}=body;
 t=seconds-.185*E(q(.727,1.032,seconds));
 const pop=(a,b,over=1.15)=>arc(a,0,b,over,b+.074,.93,b+.15,1);
 const h1=q(.143,.452),h2=q(.484,.72);
 let x=arc(0,-248,.11,-256,.15,-250,.445,-64,.487,-42,.716,11,.875,6,1.122,-11,1.327,4,1.458,-2,1.581,0);
 const low=peak(.042,.13,.176),zip=peak(.137,.188,.289),impact=peak(.433,.468,.505),second=peak(.696,.747,.80);
 const stretch=peak(.314,.41,.458),skip=peak(.471,.51,.617);
 p.x=x*side;
 p.sx=arc(0,.158,.355,.158,.486,.195,.589,.324,.72,.351,.824,.336,.926,.511,1.002,.355,1.112,.737,1.223,1.074,1.289,.986,1.368,1.136,1.468,.946,1.58,1)+.063*low-.048*zip-.042*stretch+.103*impact-.04*skip+.089*second;
 p.sy=arc(0,.149,.35,.149,.49,.18,.626,.316,.719,.325,.825,.314,.925,.198,1.019,.737,1.108,.889,1.216,1.054,1.295,1.046,1.371,.865,1.467,1.048,1.586,1)-.057*low+.123*zip+.106*stretch-.084*impact+.096*skip-.10*second;
 p.tilt=side*(-.19*low+.592*zip-.534*stretch+.284*skip+arc(.515,0,.685,.179,.808,-.128,.933,.058,1.115,-.182,1.318,.061,1.469,-.022,1.582,0));
 p.y=429-p.sy*112-170*4*h1*(1-h1)-84*4*h2*(1-h2);
 if(t>.935){
  // Launch, a short hang, then the shoes make contact before the knees bend.
  p.y=arc(.935,406,1.01,285,1.092,202,1.154,188,1.233,201,1.324,256,1.372,271,1.473,222,1.59,232)
 }
 p.flex=side*arc(.68,0,.78,-10,.916,21,1.019,33,1.148,21,1.218,8,1.304,-13,1.384,27,1.469,-15,1.531,6,1.59,0);
 p.look=side*arc(.48,.88,.698,.98,.837,-.94,1.117,0,1.253,.54,1.45,0);
 p.bl=max(peak(.835,.912,.996),peak(1.278,1.352,1.446));
 p.oh=win(.932,1.035,1.138,1.23);
 p.open=arc(0,.25,.911,0,1.19,1,1.397,.5,1.582,p.open);
 const g=body.g={
  mouth:pop(.932,1.125,1.01),
  eyes:[pop(.528,.627),pop(.458,.552),pop(.583,.681)],turn:side*(1-1.54*e(.754,.83)),
  ant:[arc(.671,0,.796,.664,.929,.239,1.067,.393,1.242,1.169,1.356,.678,1.474,1.112,1.584,1),
       arc(.71,0,.824,.599,.945,.218,1.097,.375,1.277,1.165,1.383,.73,1.49,1.097,1.59,1)],
  ear:[pop(.946,1.096,1.27),pop(1.015,1.156,1.25)],
  arms:[],legs:[],shoes:[],hands:[]
 };
 for(let j=0;j<2;j++){
  const s=2*j-1,shoe=[left,right][j],hand=[L,R][j],d=(s*side===1?.048:0);
  const a=g.arms[j]=e(1.046+d,1.214+d),l=g.legs[j]=e(.958+d,1.133+d);
  const hz=g.hands[j]=pop(1.084+d,1.223+d,1.225);
  const fz=g.shoes[j]=pop(1.005+d,1.159+d,1.195);
  shoe.x=lerp(p.x+s*12,s*arc(1.059,17,1.196+d,92,1.309,62),l);
  shoe.y=lerp(p.y+28,arc(1,257,1.111,306,1.204,326,1.293,389,1.327,428),l);
  shoe.a=s*arc(1.012,.2,1.148,.628,1.28,-.223,1.321,0);
  shoe.toe=peak(1.199,1.294,1.36)*.41;
  shoe.bow=19+31*peak(1.302,1.36,1.47);
  hand.x=lerp(p.x+s*8,p.x+s*arc(1.057,30,1.234+d,213,1.397+d,138,1.519,151,1.589,145),a);
  hand.y=lerp(p.y+20,p.y+arc(1.076,66,1.241+d,-26,1.378+d,71,1.503,92,1.59,87),a);
  hand.a=s*arc(1.112,.682,1.261,-.29,1.46,.23,1.578,hand.a*s)
 }
 return body
}
// The exit keeps the current hand drawing until it has folded behind the head.
function fold(from,seconds,side){
 const o=from.g||whole,src=from.p;
 const body={...from,p:{...src},dx:0};let p=body.p;t=seconds;
 const tuck=e(.055,.328),snap=peak(0,.065,.147),zip=peak(.106,.19,.271),hit=peak(.287,.328,.353);
 const land=q(.342,.545),b=src.x+from.dx;
 p.x=lerp(b,0,tuck)-side*248*land;
 p.sx=lerp(src.sx,.158,tuck)*(1+.045*snap-.23*zip+.52*hit);
 p.sy=lerp(src.sy,.149,tuck)*(1-.058*snap+.44*zip-.39*hit);
 p.y=lerp(src.y,429-112*p.sy,tuck)-5*snap-26*zip-111*4*land*(1-land);
 p.tilt=src.tilt*(1-tuck)-.089*side*zip;
 p.bl=lerp(src.bl,1,e(.031,.126));
 p.flex=lerp(src.flex,21,tuck);
 let g=body.g={mouth:o.mouth*(1-e(.078,.244)),eyes:o.eyes.map(z=>z*(1-e(.151,.257))),turn:o.turn*(1-tuck),
  ear:o.ear.map(z=>z*(1-e(.064,.216))),ant:o.ant.map(z=>z*(1-e(.025,.172))),arms:[],hands:[],legs:[],shoes:[]};
 for(let j=0;j<2;j++){
  const armKey=j?'R':'L',legKey=j?'right':'left';
  const h=from[armKey],f=from[legKey],s=2*j-1;
  const a=e(.022,.225),l=e(.11,.286);
  g.hands[j]=o.hands[j]*(1-e(.014,.179));
  g.arms[j]=o.arms[j]*(1-a);
  g.legs[j]=o.legs[j]*(1-l);
  g.shoes[j]=o.shoes[j]*(1-e(.082,.259));
  body[armKey]={...h,x:lerp(h.x+from.dx,p.x,a),y:lerp(h.y,p.y,a),a:h.a+s*.32*zip};
  body[legKey]={...f,x:lerp(f.x+from.dx,p.x,l),y:lerp(f.y,p.y,l),a:f.a-s*.37*zip}
 }
 return body
}

// Fit whole words to the available width in the two- or three-line balloon.
function lineBreaks(copy){
 const words=copy.trim().split(/\s+/);
 const width=s=>{let w=0,last='';
  for(const l of s.toUpperCase().replaceAll('…','...').replaceAll('’',"'")){
   if(l===' '){w+=330;last='';continue}
   if(last)w+=59+(pairs[last+l]||0);
   w+=(letterShapes[l]||letterShapes['?'])[0];last=l
  }
  return Math.max(1,w)
 };
 let best,score=-1e5;
 function test(rows){
   const two=rows.length===2,heights=rows.map((s,i)=>Math.min(two?53:44,(two?383:i===1?417:357)*644/(width(s)*.86)));
   const small=Math.min(...heights),mean=heights.reduce((a,b)=>a+b,0)/rows.length;
   let quality=small*.73+mean*.27+(two?2:0);
   for(const s of rows.slice(0,-1)){
    if(/[.!?…]$/.test(s))quality+=4;
    if(/,$/.test(s))quality+=1.2;
    if(/\b(a|of|the|to|and|for|on|you|in|at|your|an|by)$/i.test(s))quality-=4;
   }
   const sizes=rows.map(width);
   quality-=4*(1-Math.min(...sizes)/Math.max(...sizes));
   if(quality>score){best=rows;score=quality}
 }
 for(let i=1;i<words.length;i++){
  test([words.slice(0,i).join(' '),words.slice(i).join(' ')]);
  for(let j=i+1;j<words.length;j++)test([words.slice(0,i).join(' '),words.slice(i,j).join(' '),words.slice(j).join(' ')]);
 }
 return (best||[copy]).join('|')
}

// In the same coordinates as the drawing. The pop pivots at the tip of the tail.
function balloonTip(side,dir){
 const [x,y]=side?[267,114]:[43,183],angle=.045;
 return {x:280+dir*(x*cos(angle)+y*sin(angle)-(side?20:0)),y:(side?161:136)+y*cos(angle)-x*sin(angle)}
}
function balloon(canvas,quote,orientation){
 const ctx=canvas.getContext('2d'),scale=canvas.width/560;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();
 start(ctx);ctx.scale(scale,scale);
 const isSide=Math.abs(orientation)===2,dir=sign(orientation);
 const x=280-(isSide?20:0)*dir, y=isSide?161:136;
 const lines=quote.split('|'),two=lines.length===2;
 tr(x,y,1,1,-dir*.045);
 tr(0,0,dir,1);
 // Keep the tail fixed between two- and three-line comments.
 const h=isSide?(two?111:126):(two?106:118),r=h/126;
 const top='M-242 0 C-242 '+(-87*r)+' -141 '+(-h)+' 0 '+(-h)+' C146 '+(-h)+' 242 '+(-86*r)+' 242 0 ';
 const lower=isSide?
   `Q242 ${45*r} 206 ${73*r} Q223 ${99*r} 267 114 Q205 ${121*r} 165 ${96*r} Q98 ${h} 0 ${h}`:
   `Q242 ${84*r} 125 ${115*r} Q102 ${119*r} 75 ${122*r} Q54 149 43 183 Q29 167 18 ${h}`;
 D(top+lower+` C-139 ${h} -242 ${86*r} -242 0 Z`,cream,ink,two?8.7:8);
 end();
 // Preserve the natural widths of letters. The centre line has the most room.
 lines.forEach((s,i)=>{
   const y=two?(i-.5)*65:(i-1)*55;
   typeLine(s,0,y,two?383:i===1?417:357,two?53:i===1?45:44,ink)
 });
 grain(ctx,.63);
 end();ctx.restore()
}
function speak(body,elapsed,words,faceSide){
 const p={...body.p},syllables=min(10,words+1),span=.31+words*.213;
 const u=elapsed/span;
 if(elapsed<0||u>1.25)return body;
 const weight=win(.04,.18,span-.13,span+.16,elapsed);
 const jaw=abs(sin(u*PI*syllables-.52)),punch=peak(.08,.194,.36,elapsed);
 const low=peak(.363,.492,.615,elapsed);
 p.bl=max(p.bl,peak(.036,.102,.185,elapsed),peak(span-.185,span-.112,span-.01,elapsed));
 p.look=lerp(p.look,-faceSide*.78,win(.04,.22,.35,.69,elapsed));
 p.tilt+=faceSide*(.069*punch-.044*low+.018*weight);
 p.flex+=-10*punch+8*low-4*weight*jaw;
 p.open=lerp(p.open,.06+.91*jaw,weight);
 if(weight>.45){
   p.oh=jaw>.83&&u<.32?1:0;
   p.smirk=jaw<.228?1:0
 }
 p.y+=5*weight*(.4-jaw)-3*punch;
 return {...body,p}
}

// The two amber screens print directly on their cream shapes, before
// the smile, shoe details, outlines and foreground gloves are inked.
function printTone(part,outline){
 if(!printTone.plates){
  const plate=([x0,y0,x1,y1],step,weight)=>{
   const dots=new Path2D();
   for(let y=y0,j=0;y<y1;y+=step/2,++j){
    for(let x=x0+(j%2)*step/2;x<x1;x+=step){
     const r=weight(x,y);
     if(r>.32){dots.moveTo(x+r,y);dots.arc(x,y,r,0,Math.PI*2)}
    }
   }
   return dots
  };
  const unit=n=>Math.max(0,Math.min(1,n));
  const cheek=plate([-48,20,95,104],8.5,(x,y)=>{
   const r=Math.hypot(x/96,(y-8)/95);
   if(r>.963||Math.hypot(x-67,y-28)<16)return 0;
   return 1.96*unit((r-.748)*5.8)*unit((x*.74+y*.86-65)*.031)
  });
  const toe=plate([26,-37,65,-17],7,(x,y)=>{
   const r=Math.hypot((x-36)/32,(y+10)/33);
   return r<.85?1.72*unit((x*.53+y+12)/20):0
  });
  printTone.plates={cheek,toe};
 }
 c.save();
 if(outline)c.clip(outline);else c.clip();
 c.fillStyle='#b95b28';c.globalAlpha*=.5;c.fill(printTone.plates[part]);
 c.restore()
}

// One seeded grain field follows the head. Unlike per-frame noise, its
// fibres stay in place when Bodge speaks. Source-atop keeps the silhouette.
function printFinish(ctx,{p,g,dx}){
 const strength=g?Math.min(1,g.mouth):1;
 if(strength<.01)return;
 ctx.save();
 ctx.translate(312+dx+p.x,p.y);ctx.rotate(p.tilt);ctx.scale(p.sx,p.sy);
 grain(ctx,strength);
 ctx.restore()
}
function grain(ctx,strength){
 if(!grain.paper){
  const w=816,h=704;
  const paper=typeof document==='undefined'?new ctx.canvas.constructor(w,h):document.createElement('canvas');
  paper.width=w;paper.height=h;
  const brush=paper.getContext('2d'),rgb=brush.createImageData(w,h),d=rgb.data;
  let seed=26;
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<d.length;i+=4){
   const pale=next()<.4;
   d[i]=pale?255:32;d[i+1]=pale?237:22;d[i+2]=pale?202:18;
   d[i+3]=(pale?41:33)*next()**2;
  }
  brush.putImageData(rgb,0,0);
  grain.paper=paper
 }
 ctx.save();
 ctx.globalCompositeOperation='source-atop';ctx.globalAlpha*=strength;
 ctx.drawImage(grain.paper,-408,-352);
 ctx.restore()
}

function wavePalm(v){
 tr(0,0,.86+.14*v,.62+.38*v);
 D('M-25 -7 C-45 -5 -38 17 -19 20 Q21 26 24 9 Q27 -5 13 -9Z',cream,ink,6.5);
 D('M-22 1 Q-31 -6 -37 -19 C-40 -30 -56 -43 -46 -51 Q-38 -58 -24 -42 L-16 -36 L-26 -71 C-31 -90 -12 -94 -6 -79 L4 -51 L7 -83 C9 -102 30 -98 28 -80 L25 -50 L42 -70 C56 -83 69 -67 58 -52 Q45 -34 42 -22 Q36 7 10 8 Q-9 8 -22 1Z',cream,ink,6.7);
 S('M-16 -36 Q1 -31 -5 -17 M-10 -9 Q-8 -14 -4 -14',4.7);
 end()
}
function heartPalm(){
 D('M-13 -13 Q-39 -10 -23 15 Q-13 31 0 23 L7 -10Z',cream,ink,6);
 D('M-7 -7 Q-8 -26 14 -40 C28 -54 42 -44 32 -28 L60 -31 Q79 -31 77 -19 Q99 -11 81 1 Q91 18 64 20 C25 27 -6 18 -7 -7Z',cream,ink,6.6);
 S('M32 -28 Q25 -22 25 -17 M75 -19 L51 -17 M80 1 L53 0',5)
}
function glove(h){
 const {side:s,kind:d,show:v,x,y,size:z,a}=h;
 tr(x,y,z,z,a);
 if(d==='dart' && v>0)dartGlove(v);
 else if(d==='tea' && v>0)mugGlove(v);
 else if(d==='wave'&&v>.17)wavePalm(v);
 else if(d==='offer'&&v>.24) mitt(0,0,s,'offer',1,v);
 else if(d==='heart'&&v>.32)heartPalm();
 else if(d==='punch'&&v>.25){
  tr(0,0,s,1,-.12);
  D('M-24 0 Q-40 20 -13 25 Q16 31 26 16 Q32 -3 14 -6Z',cream,ink,6);
  tr(-12,-17,1.15,1.13);fist();end();end()
 }else if(d==='hip'&&v>.55){tr(0,0,-s,1,s*.03);mitt(0,0,1,'fist',1);end()}
 else mitt(0,0,s,'fist',1);
 end()
}
function arm(p,h){
 const {side:s,kind:d,x,y}=h,j=h.curl,high=clamp((p.y+20-y)/112);
 let ax=p.x+s*72,ay=p.y+45;
 const r=(d==='offer'?10:d==='wave'?6:d==='rest'?9:0);
 const wrist=x-s*r,base=y+(d==='rest'?3:d==='heart'?0:11);
 const pull=d==='heart'?13:0;
 const cx=p.x+s*(131+84*j),cy=p.y+122-73*j-40*high+pull;
 const dx=lerp(wrist+s*(16+5*high),p.x+s*(d==='heart'?191:232),j),dy=lerp(base+45+40*high,p.y+(d==='heart'?108:145),j);
 bend(24.8,ink,ax,ay,cx,cy,dx,dy,wrist,base)
}
function drawActor(body){
 const {p,L,R,left,right,dx,idx}=body;
 tr(312+dx,0);
 for(const shoe of [left,right]){
  const {x,y,s,a,toe,bow}=shoe;
  let u=-s*6,w=-43-toe*16,ex=x+u*cos(a)-w*sin(a),ey=y+u*sin(a)+w*cos(a);
  const x0=p.x+s*35,y0=p.y+73*p.sy;
  bend(25,ink,x0,y0,x0+s*bow,y0+34,ex+s*bow,ey-34,ex,ey)
 }
 for(let h of [L,R])arm(p,h);
 for(let {x,y,s,a,toe} of [left,right]){tr(x,y,1,1,a);foot(0,0,s,toe);end()}
 const hidden=R.reach>.33;
 if(hidden)glove(R);
 head(p);
 glove(L);if(!hidden)glove(R);
 end()
}
function blend(A,B,n){
 const mix=(o,r)=>{
  let out={...o};
  for(const key in r){
   if(typeof r[key]==='number')out[key]=lerp(o[key],r[key],n);
   else if(typeof r[key]==='object')out[key]=mix(o[key],r[key]);
   else out[key]=n<.55?o[key]:r[key];
  }return out
 };
 return mix(A,B,n)
}
function paint(canvas,body,outline=true){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),ratio=w/624;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.save();
 ctx.scale(ratio,ratio);start(ctx);if(body.g)budding(body);else drawActor(body);printFinish(ctx,body);ctx.restore();
}
return {paint,poseAt,still,duration,lineBreaks,dot,arrive,fold,depart,balloon,balloonTip,speak};
}

// Two transparent canvases share one clock. Disposal also clears the previous
// player's line immediately, even if the animation was interrupted by logout.
function bodgeAnimation(host,poseIndex,text,onFinish,rare=false){
 const [hero,speech]=host.children;
 const art=bodgeAnimation.art||(bodgeAnimation.art=makeBodge());
 const {min,max}=Math,clamp=x=>max(0,min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const still=art.still(poseIndex),side=poseIndex%2?-1:1;
 const line=text?art.lineBreaks(text):'',words=text?text.trim().split(/\s+/).length:0;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const intro=art.arrive+(rare?.60:0),startTalk=intro+1.03,hold=min(4.6,2.06+.33*words);
 const leave=line?startTalk+hold+.36:intro+2.26;
 const origin=performance.now();
 let flow,frame,timer,observer,disposed=false,painted=0,lastRow;
 for(const c of [hero,speech]){
   c.setAttribute('aria-hidden','true');
   c.style.cssText='position:absolute;pointer-events:none;display:none;max-width:none;height:auto;left:50%;top:50%;padding:0;border:0;margin:0;transform-origin:center';
 }
// Fit both arrangements in stage space. Measure from his head, not the edge
// of the 624 x 474 animation canvas, which includes room for the whole gesture.
function composition(actor,w,h){
 const {p,dx,L,R}=actor,base=min(w,1.24*h,1010);
 const headX=p.x+dx,headY=p.y-237;
 function candidate(wide){
  // Leave the raised hand (or its prop) free. Above him, aim between the antennae.
  const raised=L.kind==='punch',presenting=L.kind==='heart';
  const gap=headX+121*p.sy*Math.sin(p.tilt)+(presenting?13:0);
  const dir=wide?(raised||presenting?-1:1):(raised||gap<-32?-1:1);
  const tip=art.balloonTip(wide,dir);
  const hand=dir>0?L:R;
  const ax=wide?headX-dir*(139*p.sx+max(0,dir*p.tilt)*52+(presenting?15:0)):gap;
  const ay=wide?min(headY-66,hand.y-237-98)
               :headY-132*p.sy-(raised?14:0);
  const ratio=wide?.81:.957;
  const x=ax-tip.x*ratio,y=ay-tip.y*ratio;
  // The tallest lettering and the full spring on entry both need to fit.
  const x0=min(-312,ax-1.06*tip.x*ratio-6),x1=max(312,ax+1.06*(560-tip.x)*ratio+6);
  const y0=min(-237,ay-1.06*tip.y*ratio-8),y1=max(237,y+330*ratio);
  const fit=min(w/(x1-x0),h/(y1-y0)),unit=min(base/624,fit);
  const left=-unit*(x0+x1)/2,down=-unit*(y0+y1)/2;
  return {wide,dir,fit,base,target:624*unit,left,down,tip,bw:560*ratio*unit,
    bx:x*unit,by:y*unit}
 }
 const above=candidate(false),beside=candidate(true);
 return beside.fit>above.fit*1.07?beside:above
}
 function measure(){
   if(disposed)return;
   const w=host.clientWidth,h=host.clientHeight;
   if(!w||!h)return;
   flow=composition(still,w,h);
   const {base,bw,tip,bx,by}=flow;
   const density=min(3,max(1.5,window.devicePixelRatio||1));
   // Exact aspect ratios avoid subpixel changes of height during a resize.
   const res=min(15,Math.ceil(base*density/104));
   if(hero.width!==res*104||hero.height!==res*79){
     hero.width=res*104;hero.height=res*79;lastRow=null
   }
   hero.style.width=base+'px';
   if(line){
     const n=min(25,Math.ceil(bw*density/56));
     if(speech.width!==n*56||speech.height!==n*33){
       speech.width=n*56;speech.height=n*33;painted=0
     }
     speech.style.width=bw+'px';
     speech.style.transformOrigin=100*tip.x/560+'% '+100*tip.y/330+'%';
     speech.style.left=(w/2+bx)+'px';
     speech.style.top=(h/2+by)+'px'
   }
   cancelAnimationFrame(frame);clearTimeout(timer);
   frame=requestAnimationFrame(draw)
 }
 function arrange(f,u,rest){
   const {wide,dir,base,target,left,down,tip,bw,bx,by}=flow;
   const sz=1+(target/base-1)*f;
   hero.style.transform='translate(-50%,-50%) translate('+left*f+'px,'+down*f+'px) scale('+sz+')';
   if(!line||u<0||(!rest&&u>hold+.20)){speech.style.display='none';return}
   const orientation=dir*(wide?2:1);
   if(painted!==orientation){art.balloon(speech,line,orientation);painted=orientation}
   const rise=ease((u-.149)/.192),pop=ease((u-.232)/.115)*(1-ease((u-.347)/.163));
   const fall=ease((u-hold)/.194),stretch=.147*Math.sin(Math.PI*rise)*(1-fall);
   const z=rest?1:(rise+.052*pop)*(1-fall);
   speech.style.display=z<.015?'none':'block';
   const resize=sz*base/target-1;
   const x=left*f+(bx+tip.x*bw/560)*resize;
   const lift=wide?0:68*(1-clamp(z))*sz*base/624;
   const y=down*f+(by+tip.y*bw/560)*resize-lift;
   speech.style.transform='translate('+x+'px,'+y+'px) scale('+(z*(1-stretch))+','+(z*(1+stretch))+') rotate('+dir*(1-z)*9+'deg)'
 }
 // In the rare take the tiny three-eyed head hops backwards in surprise,
 // blinks at the viewer and springs back to the same spot before growing.
 function entrance(t){
   if(!rare||t<.86)return art.dot(poseIndex,t,side);
   if(t>=1.46)return art.dot(poseIndex,t-.60,side);
   const row=art.dot(poseIndex,.86,side),p=row.p;
   const a=clamp((t-.86)/.29),b=clamp((t-1.21)/.25);
   const drift=a-b,up=4*a*(1-a)+3*b*(1-b),blink=Math.max(0,1-Math.abs(t-1.18)/.065);
   p.x-=side*103*drift;
   p.sx*=1+.33*blink-.13*up;p.sy*=1-.29*blink+.16*up;
   p.y=429-112*p.sy-116*up;
   p.tilt+=side*(.72*drift-.39*up);
   p.bl=blink;p.look+=side*1.2*drift;p.flex+=24*up;
   return row
 }
 function draw(now){
   if(disposed)return;
   const elapsed=max(0,(now-origin)/1000),rest=motion.matches;
   const end=rest?(line?hold+1.5:4.5):leave+art.depart+.10;
   if(elapsed>=end){dispose();onFinish();return}
   let row=still,f=0,u=-1;
   if(rest){
     if(line){f=1;u=1}
   }else if(elapsed<intro)row=entrance(elapsed);
   else if(elapsed>=leave)row=art.fold(still,min(art.depart,elapsed-leave),-side);
   else{
     if(elapsed<intro+art.duration[poseIndex])row=art.poseAt(poseIndex,elapsed-intro);
     if(line&&elapsed>=startTalk){
       u=elapsed-startTalk;
       f=ease(u/.299)*(1-ease((u-hold-.068)/.26));
       row=art.speak(row,u,words,flow.dir)
     }
   }
   if(row!==lastRow){art.paint(hero,row);lastRow=row}
   hero.style.display='block';
   hero.style.opacity=rest?'1':String(1-ease((elapsed-leave-art.depart)/.1));
   arrange(f,u,rest);
   // A held pose needs neither a full repaint nor a running frame loop.
   const sleepTo=rest?end:line?startTalk+hold:leave;
   if(row===still&&sleepTo>elapsed+.05&&(rest||!line||u>.51)){
     timer=setTimeout(()=>{if(!disposed)frame=requestAnimationFrame(draw)},(sleepTo-elapsed)*1000)
   }else frame=requestAnimationFrame(draw)
 }
 function dispose(){
   if(disposed)return;
   disposed=true;cancelAnimationFrame(frame);clearTimeout(timer);
   if(observer)observer.disconnect();
   window.removeEventListener('resize',measure);
   motion.removeEventListener('change',measure);
   for(const c of [hero,speech]){c.style.display='none';c.width=c.height=0}
 }
 if(typeof ResizeObserver==='function'){observer=new ResizeObserver(measure);observer.observe(host)}
 window.addEventListener('resize',measure);
 motion.addEventListener('change',measure);
 measure();
 return dispose
}

export {bodgeAnimation};

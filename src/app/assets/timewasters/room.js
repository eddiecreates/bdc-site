// The Trophy Room loads this module on demand. Once won, only the watch is
// embedded here; the site's real player slab and final table stay in charge.
import './cup.js';
import './watch.js';

const styles=`<style>
*{box-sizing:border-box}
:host{display:block;text-align:left;color-scheme:dark;--gold:#f2c44d;--cream:#f6edda;--coal:#181819;--line:#f2e8d52c;--heavy:italic 900 1em/.97 Kanit,sans-serif}
:host{font:400 16px/1.44 "DM Sans",Arial,sans-serif;color:var(--cream);-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}a,button{font:inherit;color:inherit;cursor:pointer;text-decoration:none;background:none;border:none;padding:0;-webkit-tap-highlight-color:transparent}
button:focus-visible,a:focus-visible,dart-watch:focus-visible{outline:3px solid #fbcb5b;outline-offset:4px}
button svg,a svg,.tip svg{display:block;stroke:currentColor;stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round;width:20px;height:20px}
.svgdefs{position:absolute}
.action,.year,.modal-header,.inspect,.details,.tip,.modes,.local{display:flex;align-items:center}
.modal-header{justify-content:space-between}
:host([winner]) .watch-shell{inset:0}
:host([winner]) .watch-shell dart-watch{pointer-events:none}
:host(.cup-watch) .poster{mask-image:var(--paper-edge,none);-webkit-mask-image:var(--paper-edge,none)}
:host(.cup-watch) .watch-shell dart-watch,:host(.cup-watch) .poster{
 filter:drop-shadow(.13cqw .21cqw .18cqw #04030080) drop-shadow(1.2cqw 1.5cqw .94cqw #0606049c)
}
:host([winner]) dialog{pointer-events:auto}
h1,h2,p{margin:0}h1,h2{font:var(--heavy);text-transform:uppercase;letter-spacing:-.017em}
.showcase{isolation:isolate;position:relative;display:grid;grid-template-columns:36.6% 63.4%;align-items:stretch;overflow:hidden;border-radius:15px;border:1px solid #d6c68e43;border-left:4px solid var(--gold);background:radial-gradient(ellipse 70% 105% at 70% 42%,#20534177,transparent 76%),linear-gradient(117deg,#0d271e,#0b1916 35%,#111e18 72%,#0a1310)}
.showcase:after,.showcase:before,.sun,.dots,.horizon,.racing{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none}
.sun{background:repeating-conic-gradient(from 4deg at 61% 64%,#ebd5830d 0 4.5deg,transparent 4.58deg 10.25deg);mask-image:radial-gradient(ellipse 46% 87% at 60% 50%,#000 0%,#000b 62%,transparent);opacity:.84}
.showcase:before{background:radial-gradient(ellipse at 6% 22%,#15593477,transparent 40%),radial-gradient(ellipse at 95% 85%,#58381455,transparent 42%)}
.showcase:after{background:url(assets/club/paper.jpg) center/420px;opacity:.18;mix-blend-mode:soft-light}
.horizon{top:67%;background:radial-gradient(ellipse 50% 40% at 67% 38%,#edc67936,#a0a97416 55%,transparent),linear-gradient(to bottom,transparent,#09110e 85%);mask-image:linear-gradient(to right,transparent 1%,black 43%)}
.dots{background:radial-gradient(#90a56770 1px,transparent 1.4px) center/5.8px 5.8px;mask-image:radial-gradient(ellipse 32% 85% at 5% 12%,#0007,transparent 80%),radial-gradient(ellipse 24% 50% at 98% 20%,#0009,transparent 100%),radial-gradient(ellipse 25% 61% at 40% 36%,#0006,transparent)}
.racing{left:29%;top:50%;width:55%;bottom:auto;transform:translateY(-50%);color:#d3b06c;opacity:.25;mask-image:linear-gradient(180deg,#000 0%,#000a 48%,transparent 82%)}
.racing svg{width:100%;display:block}
.season{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px 0 36px 6%;position:relative}
.year,.serial{justify-content:center;gap:12px;font:700 clamp(16px,1.5vw,20px)/1.1 "Barlow Condensed",sans-serif;color:var(--gold);letter-spacing:.125em;text-transform:uppercase}
.year:before,.year:after,.serial:before,.serial:after{content:"";height:1px;width:clamp(26px,3.6vw,48px);background:linear-gradient(to right,transparent,#e4bf6cab)}
.year:after,.serial:after{transform:scaleX(-1)}
.year i{width:5px;height:5px;background:var(--gold);transform:rotate(45deg);margin-left:-2px}
.seal{width:64%;margin:clamp(18px,1.8vw,26px) 0 clamp(18px,2vw,28px);position:relative;display:block;border-radius:50%;cursor:zoom-in;transition:transform .35s;box-shadow:0 4px 1px #0b100c,0 12px 26px #01060455}
timewasters-cup{width:100%;display:block;pointer-events:none;aspect-ratio:1}
.loupe{position:absolute;bottom:3%;right:7%;width:36px;height:36px;background:#12271f;border:1px solid var(--gold);border-radius:50%;display:grid;place-items:center;opacity:0;transition:opacity .2s;color:var(--gold)}
.seal:hover .loupe,.seal:focus-visible .loupe{opacity:1}
.seal:hover{transform:scale(1.028)}
.intro h2{font-size:clamp(20px,2.4vw,31px);letter-spacing:-.012em}
.intro h2 span{color:var(--gold)}
.intro p{color:#dfdacb;font-size:clamp(14px,1.36vw,17px);margin-top:10px}
.pair{isolation:isolate;position:relative;align-self:center;width:100%}
.pair:before{content:"";display:block;padding-top:72.6%}
.glass-watch,.glass-card{position:absolute;inset:0 auto 0 0}
/* A single pool of light, with the bracelet sitting just in front of the card. */
.pair{container-type:inline-size;--origin:22%;--canvas:67.5%;--card-width:40%;--card-x:38.75%;--card-top:6.25%;--watch-top:.7%;--watch-end:12.3%}
.season{left:7%}
.racing{left:31%;opacity:.225}
.horizon{top:61%;background:radial-gradient(ellipse 41% 25% at 64% 48%,#e9bc6a26,#958f4913 62%,transparent 98%),radial-gradient(ellipse 40% 18% at 65% 54%,#b3904d4d,transparent),linear-gradient(transparent 0%,#060e0c 53%,#0e1d18 64%,#050d0b 95%)}
.pair:after{content:"";position:absolute;pointer-events:none;z-index:-4;inset:59% 2% 0 -19%;background:radial-gradient(ellipse 42% 20% at 51% 57%,#ffd37945,#dea65616 70%,transparent),radial-gradient(ellipse 33% 9% at 56% 65%,#d297501a,transparent)}
.glass-watch{left:calc(var(--origin) - var(--canvas)/2);width:var(--canvas);pointer-events:none;z-index:2}
.glass-card{width:var(--card-width);left:var(--card-x);z-index:1;pointer-events:none}
.action,.slab3d{pointer-events:auto}
.glass-watch:after,.glass-card:before{position:absolute;pointer-events:none;content:"";z-index:-2;height:17%;bottom:8%;left:1%;right:-7%;background:radial-gradient(ellipse closest-side,#000a,#0006 43%,transparent 98%);transform:rotate(-3deg)}
.glass-card:before{width:154%;left:-24%;bottom:9.5%;height:15%;transform:rotate(3deg)}
.watch-shell{position:absolute;left:0;right:0;top:var(--watch-top);bottom:var(--watch-end);user-select:none;--ground:95.65%;--heel:44.5%}
.watch-shell:after,.watch-shell:before{content:"";position:absolute;pointer-events:none;left:var(--heel);top:var(--ground);transform:translate(-49%,-51%) rotate(-2deg);width:65%;height:8%;background:radial-gradient(ellipse closest-side,#040502f5 9%,#070700ad 47%,transparent 99%);filter:blur(.26cqw)}
.watch-shell:before{height:16%;width:90%;transform:translate(-45%,-48%);background:radial-gradient(ellipse closest-side,#000b 21%,#0a08045e 45%,#f5b45522 67%,transparent)}
.watch-shell:after{width:38%;height:4.1%;transform:translate(-47%,-51%) rotate(1deg);background:radial-gradient(ellipse closest-side,#000 17%,#020200cb 42%,transparent 97%)}
.watch-reflection{position:absolute;pointer-events:none;left:0;top:calc(var(--ground) - .45%);height:11.6%;width:100%;transform-origin:50% 0;transform:skewX(-5deg);filter:blur(.32cqw) saturate(1.12) brightness(1.35);opacity:.54;-webkit-mask-image:linear-gradient(#000,#0008 49%,transparent 98%);mask-image:linear-gradient(#000,#0008 49%,transparent 98%)}
dart-watch,.poster{position:absolute;inset:0;width:100%;height:100%}
.watch-shell dart-watch,.poster{z-index:2;filter:drop-shadow(.16cqw .29cqw .27cqw #05060094) drop-shadow(1.35cqw 1.34cqw 1.04cqw #060604cd)}
.poster{object-fit:contain;pointer-events:none;transition:opacity .22s}
.watch-shell.ready .poster{opacity:0;visibility:hidden}
.action{position:absolute;bottom:3.9%;left:50%;transform:translateX(-50%);justify-content:center;min-height:42px;color:#f9efdb;font-size:15px;gap:9px;white-space:nowrap;padding:0 12px;border-radius:6px;transition:background .15s,color .15s}
.action svg{color:var(--gold);width:18px;height:18px;stroke-width:2}
.action:hover,.inspect:hover{color:#ffe89c;background:#ffffff0c}
@property --ca{syntax: "<angle>"; inherits: false; initial-value: 0deg;}
.is-champ .pc-face{background:conic-gradient(from var(--ca),#b8892c,#fff4c9,#ff9ad5,#f7e08a,#9dffc8,#8ad8ff,#fff4c9,#b8892c)!important;animation:champspin 6s linear infinite}
.is-champ .pc-front .pc-in{box-shadow:0 0 0 .14em #fff4c9,0 0 1.2em #ffe6968c}
.pc-ros{position:absolute;right:.1em;top:.1em;width:5.4em;height:6.75em;z-index:30;filter:drop-shadow(0 .25em .4em rgba(0,0,0,.55));pointer-events:none;transform:rotate(8deg);transform-origin:50% 30%;animation:rossw 4s ease-in-out infinite}
.pc-ros svg{width:100%;height:100%;overflow:visible}
.pc-ros img{position:absolute;left:24%;top:16.5%;width:52%;height:41.5%;object-fit:contain}
.pc-ros b{position:absolute;left:0;right:0;top:27%;text-align:center;font-family:Kanit,sans-serif;font-weight:900;font-style:italic;font-size:1.6em;color:#3a2600}
.slab{position:relative;padding:9px 9px 11px;border-radius:16px;background:linear-gradient(160deg,#fff3,#c8dcff0d 40%,#ffffff1a);border:1.5px solid rgba(235,243,255,.7);box-shadow:inset 0 0 0 4px #ffffff12,inset 0 2px 1px #ffffffa6,inset 0 -4px 8px #0006,0 18px 34px #0009,0 3px #ffffff14;transition:transform .25s ease-out}
.slab.on{transition:transform .08s linear}
.slab .pc-idle{animation:none}
.slab-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:40;background:linear-gradient(115deg,transparent calc(var(--gx) - 14%),rgba(255,255,255,.5) calc(var(--gx) - 6%),rgba(255,255,255,.07) calc(var(--gx) + 2%),transparent calc(var(--gx) + 8%),transparent calc(var(--gx) + 30%),rgba(255,255,255,.22) calc(var(--gx) + 34%),transparent calc(var(--gx) + 38%))}
.slab-lab{display:flex;align-items:center;gap:8px;margin-bottom:8px;padding:0 10px 0 8px;border-radius:5px;background:#0b0b0d;border:1px solid #c9a23f;color:#f3d67a;font-family:Kanit,sans-serif;font-style:italic;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase;line-height:1.1;height:auto;min-height:30px;padding-block:4px}
.slab-lab i{flex:none;width:17px;height:17px;border-radius:50%;box-shadow:0 0 0 2px #0b0b0d,0 0 0 3px #c9a23f}
.slab-lab span{flex:1;min-width:0}
.slab3d{width:min-content}
.slab-lab b{font-weight:900;font-size:16px}
@property --gx{syntax: "<percentage>"; inherits: true; initial-value: 30%;}
.slab3d{position:relative;cursor:pointer;transition:transform .25s ease-out;--gx: 30%;animation:slabsweep 6s ease-in-out infinite alternate}
.slab3d.on{animation:none}
.slab3d.on{transition:transform .08s linear}
.slab-in{position:relative;will-change:transform}
.slab3d .slab{transition:none}
.slab-b{position:absolute;inset:0;opacity:0;pointer-events:none;display:flex;flex-direction:column}
.slab3d.flipped .slab-b{opacity:1;pointer-events:auto}
.slab3d.flipped .slab-f{opacity:0}
.slab3d .pcard{pointer-events:none}
.sb-card{flex:1;min-height:0;overflow:visible;border-radius:10px;background:radial-gradient(120% 80% at 30% 0%,#22262e,#101216 70%);border:2px solid #c9a23f;padding:12px 12px 10px;display:flex;flex-direction:column;gap:2px}
.sb-n{font-family:Kanit,sans-serif;font-weight:900;font-style:italic;text-transform:uppercase;font-size:24px;line-height:1;-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.08em}
.sb-s{font-size:10px;color:var(--muted);margin:2px 0 6px;letter-spacing:.02em;line-height:1.3}
.sb-r{display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-top:1px solid #1e222b;color:var(--soft)}
.sb-r b{color:var(--ink)}
.pc-front{overflow:visible!important}
.pc-front>.pc-gloss,.pc-front>.pc-paper,.pc-front>.pc-shine,.pc-front>.pc-sheen{border-radius:inherit}
.pcard{display:block;padding:0;border:0;background:transparent;cursor:pointer;color:var(--ink);text-align:left;font-family:Inter,sans-serif;perspective:1000px}
.pc-idle{width:100%;height:100%;animation:sway 7s ease-in-out infinite}
.pcard.on .pc-idle{animation-play-state:paused}
.pc-card{position:relative;width:100%;height:100%;will-change:transform;transition:transform .5s ease-out}
.pcard.on .pc-card{transition:transform .12s ease-out}
.pc-face{position:absolute;inset:0;overflow:hidden}
.pc-in{position:absolute;inset:.75em;border-radius:.5em;background:#14161c;overflow:hidden;display:flex;flex-direction:column}
.pc-photo{flex:1;position:relative;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;background:#232833}
.has-img .pc-photo{background:transparent}
.pc-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.pc-name{position:relative;padding:.65em .8em .75em}
.has-img .pc-name{background:linear-gradient(to top,#0c0e12eb,#0c0e12b8 65%,#0c0e1200);padding-top:1.4em;margin-top:-.75em}
.pc-n1{font-family:Kanit,sans-serif;font-size:2.8em;letter-spacing:-.01em;font-weight:900;font-style:italic;text-transform:uppercase;line-height:.95;overflow-wrap:anywhere;padding-right:.1em}
.pc-n2{font-family:"Cup Kanit",sans-serif;font-size:.72em;font-weight:300;font-style:italic;text-transform:uppercase;letter-spacing:.08em;color:#c9ced8;margin-top:.15em;line-height:1.15}
.pc-n3{font-family:"Cup Kanit",sans-serif;font-size:.78em;color:var(--muted);margin-top:.2em}
.pc-sheen,.pc-shine{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay}
.pc-sheen{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,var(--sh, .45)) 50%,transparent 65%);background-size:260% 100%;animation:sheen 7s ease-in-out infinite}
.tg .pc-face{animation:tglow 3.2s ease-in-out infinite}
.pc-gloss{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;background:linear-gradient(135deg,#ffffff80,#ffffff1f 16%,#fff0 30% 72%,#ffffff2e 88%,#ffffff59)}
.spk{position:absolute;width:1.15em;height:1.15em;background:#fff;clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);filter:drop-shadow(0 0 .2em #fff);opacity:0;animation:twinkle 2.8s ease-in-out infinite;pointer-events:none;z-index:30}
.tg .pc-n1,.tg .pc-bh{background:var(--nf);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.65)) drop-shadow(0 0 .35em var(--gc));animation:namefoil 4.5s ease-in-out infinite}
.tg .pc-bh span{-webkit-text-fill-color:#9aa0ad}
.pcard{position:relative}
.tg .pc-name{background-color:var(--tint)}
.tg.has-img .pc-name{background:linear-gradient(to top,var(--tint2) 0%,rgba(12,14,18,.7) 65%,rgba(12,14,18,0) 100%)}
.pc-medal{position:absolute;right:.75em;bottom:.85em;width:2.5em;height:2.5em;filter:drop-shadow(0 .15em .3em rgba(0,0,0,.55))}
.pc-medal svg{width:100%;height:100%;display:block;overflow:visible;animation:rosette 9s ease-in-out infinite}
.pc-frame{position:absolute;inset:0;border-radius:.5em;padding:.13em;background:var(--nf);background-size:250% 100%;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);pointer-events:none;z-index:25;animation:namefoil 4.5s ease-in-out infinite}
.pc-depth{position:absolute;inset:0;transform:scale(var(--pz, 1.1));transform-origin:50% 26%;animation:depth 7s ease-in-out infinite;will-change:transform}
.pcard.on .pc-depth{animation:none;transition:transform .12s ease-out}
.slab-lab i{background:#fff8e1 var(--lg, none) center/86% no-repeat!important}
.pcard.fx-live .pc-front .pc-in:after{animation:none;opacity:calc(.45 + var(--tilt) * .7);background:radial-gradient(circle at calc(var(--lx) * 1%) calc(var(--ly) * 1%),rgba(255,255,255,.55),rgba(255,255,255,.12) 22%,transparent 42%),linear-gradient(118deg,transparent 35%,rgba(255,255,255,.5) 47%,rgba(255,255,255,.12) 53%,transparent 62%);background-size:100% 100%,280% 280%;background-position:0 0,calc(100% - var(--lx) * 1%) calc(100% - var(--ly) * 1%)}
.pcard.fx-live .pc-front .pc-in{box-shadow:inset calc(var(--tx) * -2px) calc(var(--ty) * -2px) 0 rgba(255,255,255,calc(.15 + var(--tilt) * .4)),inset calc(var(--tx) * 3px) calc(var(--ty) * 3px) 4px rgba(0,0,0,calc(.2 + var(--tilt) * .35))}
.pcard.fx-live .pc-n1{text-shadow:calc(var(--tx) * .05em) calc(var(--ty) * .05em) 0 rgba(255,255,255,.9),calc(var(--tx) * -.07em) calc(var(--ty) * -.07em) 0 rgba(0,0,0,.8),calc(var(--tx) * -.1em) calc(var(--ty) * -.1em) 0 rgba(0,0,0,.45),calc(var(--tx) * -.2em) calc(var(--ty) * -.2em + .06em) .22em rgba(0,0,0,.55)!important}
.pcard.fx-live .pc-medal svg{filter:drop-shadow(calc(var(--tx) * .06em) calc(var(--ty) * .06em) 0 rgba(255,255,255,.9)) drop-shadow(calc(var(--tx) * -.12em) calc(var(--ty) * -.12em) .05em rgba(0,0,0,.7)) drop-shadow(calc(var(--tx) * -.26em) calc(var(--ty) * -.26em + .06em) .3em rgba(0,0,0,.4))}
.pc-n1{text-shadow:0 -.05em 0 rgba(255,255,255,.85),0 .06em 0 rgba(0,0,0,.8),0 .09em 0 rgba(0,0,0,.45),0 .16em .22em rgba(0,0,0,.55)!important}
.pc-n2,.pc-n3{text-shadow:0 -.06em 0 rgba(255,255,255,.4),0 .07em .04em rgba(0,0,0,.8)}
.pc-medal svg{filter:drop-shadow(0 -.06em 0 rgba(255,255,255,.85)) drop-shadow(0 .1em .05em rgba(0,0,0,.7)) drop-shadow(0 .22em .3em rgba(0,0,0,.4))}
.pc-front .pc-in:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:6;mix-blend-mode:soft-light;background:linear-gradient(118deg,transparent 35%,rgba(255,255,255,.5) 47%,rgba(255,255,255,.12) 53%,transparent 62%);background-size:280% 280%;animation:fxSheen 7.5s ease-in-out infinite}
.award-lean{transform-origin:50% 98%}
.award-case :is(.award-lean,.slab3d,.slab-in,.slab-f,.pcard){width:100%!important;height:100%!important;min-width:0;min-height:0}
.award-case .pcard{font-size:clamp(7px,1.56vw,21px)!important;font-size:6.95652174cqw!important;filter:saturate(1.11) contrast(1.065)}
.award-case .slab-f{border:0!important;background:none!important;box-shadow:none!important;padding:0!important;overflow:visible}
.award-case .slab-f :is(.slab-lab,.slab-glare){display:none!important}
.award-case .slab-f .pc-face{border-radius:.98em!important;box-shadow:0 10px 18px #000c,0 2.7px 3px #0009!important}
.award-case .slab-b{border:.75cqw solid #f6d67b!important;background:#221e17!important;border-radius:6.4cqw;padding:3.6cqw}
.award-case .slab-b .slab-lab{min-height:12cqw;margin-bottom:3cqw;gap:3.2cqw;padding:1.6cqw 3.2cqw;font-size:4.8cqw;border-radius:2cqw}
.award-case .slab-lab i{width:6.8cqw;height:6.8cqw;box-shadow:0 0 0 .8cqw #0b0b0d,0 0 0 1.2cqw #c9a23f}
.award-case .slab-lab b{font-size:6.4cqw}
.award-case .sb-card{padding:3.2cqw;border-width:.72cqw;border-radius:4cqw;justify-content:center;background:#181614;min-height:0}
.award-case .sb-n{font-size:9.6cqw}
.award-case .sb-s{font-size:4.35cqw;margin:.8cqw 0 2.4cqw}
.award-case .sb-r{font-size:4.92cqw;padding:2.8cqw 2cqw 2.8cqw 3.6cqw;line-height:1.55}
@keyframes champspin{to{--ca: 360deg}}
@keyframes slabsweep{0%{--gx: -10%}to{--gx: 110%}}
@keyframes depth{0%,to{transform:scale(var(--pz, 1.1)) translate(.55%)}50%{transform:scale(var(--pz, 1.1)) translate(-.55%)}}
@keyframes sway{0%,to{transform:rotateY(-7deg) rotateX(2deg)}50%{transform:rotateY(7deg) rotateX(-2deg)}}
@keyframes sheen{0%,to{background-position:100% 0}50%{background-position:0% 0}}
@keyframes rossw{0%,to{rotate:0deg}50%{rotate:-4deg}}
@keyframes namefoil{0%,to{background-position:100% 0}50%{background-position:0% 0}}
@keyframes rosette{0%,to{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes twinkle{0%,to{opacity:0;transform:scale(.2) rotate(0)}45%{opacity:1;transform:scale(1) rotate(45deg)}60%{opacity:.9;transform:scale(.8) rotate(60deg)}}
@keyframes tglow{0%,to{box-shadow:0 1.2em 2.4em #00000073,0 0 .6em var(--gc)}50%{box-shadow:0 1.2em 2.4em #00000073,0 0 1.7em var(--gc),0 0 .3em var(--gc)}}
@keyframes fxSheen{0%,to{background-position:0% 40%}50%{background-position:100% 60%}}

.award-case{--ink:#f9f6ee;--soft:#d3d5dc;--muted:#c8c8ce;--acc:#e9bf56;--gc:rgba(247,206,90,.7);--tint:rgba(217,182,78,.14);--tint2:rgba(60,46,12,.92);--nf:linear-gradient(110deg,#f7e08a,#fff6c8 25%,#b8892c 45%,#f7e08a 62%,#fff6c8 80%,#f7e08a);position:absolute;isolation:isolate;top:var(--card-top);left:0;container-type:inline-size;width:100%;aspect-ratio:5/7;transform:rotate(6deg) skew(-1deg);transition:transform .24s ease-out}
.slab3d{outline-offset:6px;border-radius:6.4%;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.card-pivot{position:absolute;inset:0;will-change:transform;pointer-events:none}
.card-pivot .slab-b,.slab3d.flipped .card-pivot .slab-b{pointer-events:none}
.card-reflection{will-change:transform}
.slab3d:focus-visible{outline:3px solid var(--gold)}
.pc-ros svg,.pc-medal svg{fill:initial;stroke:none}
.sb-n{color:var(--acc);-webkit-text-fill-color:var(--acc)}
.sb-s{color:#d3d5dc}
.pc-name{line-height:1.18}
.award-case:before,.award-case:after{content:"";position:absolute;pointer-events:none;z-index:-2}
.award-case:before{inset:94% -11% -15% -10%;background:radial-gradient(ellipse 46% 13% at 48% 27%,#000 56%,transparent 98%),radial-gradient(ellipse 44% 26% at 48% 26%,#000b 44%,transparent 100%),radial-gradient(ellipse 40% 34% at 52% 41%,#fbc87063 5%,#dfab5b32 45%,transparent 98%);filter:blur(.62cqw)}
.award-case:after{inset:96% -5% -12%;background:radial-gradient(ellipse 13% 39% at 83% 40%,#f7bc6769 5%,transparent 85%),radial-gradient(ellipse 17% 43% at 19% 41%,#ffce7d61 5%,transparent 80%);filter:blur(1.2cqw)}
.card-reflection{position:absolute;inset:0;pointer-events:none;z-index:-1;transform:skewX(12deg) scaleY(-.54);transform-origin:center 99.9%;opacity:.37;filter:blur(1.03cqw) saturate(.94) brightness(1.09);mask-image:linear-gradient(0deg,#000 0%,#0008 10%,transparent 23%);-webkit-mask-image:linear-gradient(0deg,#000 0%,#0008 10%,transparent 23%);transition:opacity .14s}
.card-reflection *{animation:none!important}
.card-reflection .pc-face{box-shadow:none!important}
.reversed .card-reflection .pc-in{background:#19181a}
.reversed .card-reflection .pc-in>*{opacity:0}
.reversed .card-reflection .pc-frame{opacity:1}
.reversed .card-reflection .pc-front{background:#a18449!important}
.turning .card-reflection{opacity:.03}
.reversed .award-case{transform:translateX(11.8%) rotate(6deg) skew(-1deg)}
@media(hover:none){.pc-depth,.tg .pc-face{animation:none!important}}
.pc-img{width:97%;height:auto;left:1.5%;top:-2.5%}
.pc-ros{font-size:.75em}
@media(min-width:761px){
 .pair:before{padding-top:75%}
 .action{bottom:2.3%}
 .glass-watch:after{bottom:9%}
 .glass-card:before{bottom:11%}
}
@media(min-width:761px) and (max-width:950px){.action{bottom:.1%}}
:host([inspecting]) .glass-card *{animation-play-state:paused!important}
@media(max-width:760px){.glass-card .action{left:51%}}
.modal-header h2{font-size:clamp(22px,2.35vw,30px);line-height:1.1}
.inspect{padding:9px 8px 9px 12px;gap:6px;border-radius:6px;color:var(--gold);font-size:14px;font-weight:700}
dialog{margin:auto;padding:0;background:#111815;color:var(--cream);border-radius:16px;border:1px solid #b2985794;overflow:hidden;max-width:none;max-height:none;width:min(850px,95vw);position:fixed;inset:0;box-shadow:0 20px 80px #0009}
dialog:not([open]){display:none}
dialog::backdrop{background:#070908df;backdrop-filter:blur(7px)}
.modal{display:flex;flex-direction:column;height:min(880px,92vh);height:min(880px,92dvh);padding:16px 22px 19px;position:relative;isolation:isolate;background:radial-gradient(ellipse at 50% 47%,#234639,#101412 72%)}
.modal-header{padding:0 0 12px 4px;border-bottom:1px solid #f3e5a827}
.modal-header h2{font-size:clamp(18px,2vw,25px);padding-right:8px}
.dismiss{border-radius:50%;width:42px;height:42px;display:grid;place-items:center;background:#f6efd510;flex:none}
.dismiss:hover{background:#f6efd523}
.dismiss svg{width:24px;height:24px}
.modal-content,.big-watch,.zoom-badge{position:relative;min-height:0;flex:1;display:flex;align-items:center;justify-content:center}
.big-watch{height:100%}
.big-watch dart-watch{height:100%;aspect-ratio:auto}
.zoom-badge{width:var(--square);height:var(--square);overflow:hidden;border-radius:50%;flex:none}
.zoom-badge timewasters-cup{transition:transform .45s cubic-bezier(.15,.7,.3,1)}
.zoom-badge.closeup timewasters-cup{transform:scale(3.08) translate(-12.52%,-10.36%)}
.inspect{position:absolute;bottom:14px;left:17px;min-height:44px}
.modes{justify-content:center;gap:4px;margin:10px 0 20px}
.modes button{font:700 15px "DM Sans",sans-serif;line-height:1.1;border:1px solid var(--line);background:#222724;border-radius:7px;padding:12px 16px;min-height:44px}
.modes button.active{background:var(--gold);color:#0f1814}
.details{justify-content:space-between;gap:10px;padding:0 6px;min-height:34px;color:#d9d4c6;font-size:14px}
.tip,.local{gap:9px}
.tip svg{color:var(--gold)}
.local{margin-left:auto}
time{font:700 20px/1 "Barlow Condensed",sans-serif;letter-spacing:.08em;color:var(--gold);font-variant-numeric:tabular-nums}
[data-show=watch] :is(.zoom-badge,.inspect),[data-show=badge] :is(.big-watch,.modes,.tip){display:none}
@media(max-width:1040px){
 .season{padding-top:22px;padding-bottom:25px}
 .intro p{font-size:14px;margin-top:7px}
 .intro h2{font-size:2.42vw}
 .action{bottom:1.8%;font-size:14px}
}
@media(max-width:820px){
 .intro p{font-size:13px}
}
@media(max-width:760px){
 .showcase{display:block;border-left:1px solid #d6c68e43;border-top:3px solid var(--gold);border-radius:12px}
 .season{display:grid;grid-template-columns:34% 1fr;grid-template-rows:auto auto;column-gap:5%;padding:5.5% 4.5% 3%;text-align:left}
 .seal{width:100%;grid-column:1;grid-row:1/3;margin:0}
 .loupe{display:none}
 .year{font-size:clamp(14px,3.7vw,19px);justify-content:flex-start;grid-column:2;grid-row:1;align-self:end;margin-bottom:6px;gap:10px;letter-spacing:.11em}
 .year:before,.year:after{display:none}
 .intro{grid-column:2;grid-row:2;align-self:start}
 .intro h2{font-size:clamp(22px,6.45vw,45px);line-height:.94}
 .intro p{font-size:clamp(13px,3vw,16px);line-height:1.2;margin-top:8px;max-width:24ch}
 .pair{margin:0 auto;width:100%;max-width:520px}
 .season{left:auto}
 .pair{--origin:31.7%;--canvas:74%;--card-width:42%;--card-x:49%;--card-top:6%;--watch-top:.2%;--watch-end:17.2%}
 .pair:before{padding-top:87%}
 .glass-watch:after,.glass-card:before{bottom:15%}
 .reversed .award-case{transform:translateX(9.5%) rotate(4deg) skew(-1deg)}
 .pair:after{inset:50% -6% 4% -6%}
 .horizon{background:radial-gradient(ellipse 70% 29% at 51% 46%,#c6a85850,transparent),linear-gradient(transparent,#050a09 54%,#13211b 65%,#070f0d 94%)}
 .action{min-height:44px;bottom:2.2%;font-size:14px;gap:7px}
 .action svg{width:17px;height:17px}

 .racing{width:105%;left:-24%;top:65%;opacity:.18}
 .sun{background:repeating-conic-gradient(from 4deg at 35% 70%,#ffe18611 0 4.5deg,transparent 4.6deg 10.25deg);mask-image:radial-gradient(ellipse at 32% 69%,#000,transparent 74%)}
 .horizon{mask-image:none;top:69%}
 .modal{padding:10px 12px}
 .modal-header{padding:0 0 8px}
 .modes{gap:4px;margin:10px 0}
 .modes button{flex:1;min-width:0;padding:12px 0;font:700 15px "Barlow Condensed",sans-serif}
 .modes button[data-view=caseback]{flex:1.4}
 .details{padding:0 3px;min-height:44px;font-size:13px}
 .tip,.local{gap:5px}
 .inspect{font-size:13px;left:8px;bottom:10px;padding:5px 7px}
}
@media(max-width:366px){
 .intro h2{font-size:6.2vw}
 .intro p{font-size:12px}
 .action{bottom:0;font-size:13px}
 .modal-header h2{font-size:16px}
 .tip svg{display:none}
 .modal .local{font-size:12px}
}
@media(max-height:505px) and (orientation:landscape){
 .modal{padding:6px 10px;height:96vh}
 .modal-header{border:0;position:absolute;inset:5px 4px auto auto;z-index:5}
 .modal-header h2,.details{display:none}
 .modes{margin:3px 0}
 .modes button{min-height:36px;padding:6px 13px}
}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}
@media(max-width:760px){.intro p{text-wrap:balance;line-height:1.28}.intro h2{text-wrap:balance}.intro h2 span{white-space:nowrap}.year{white-space:nowrap}.season{grid-template-columns:34% minmax(0,1fr)}.pair{max-width:530px}}
@media(max-width:380px){.intro h2{font-size:6.1vw}}
</style>`;
const icons=`<svg width="0" height="0" class="svgdefs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
<symbol id="fill" viewBox="0 0 24 24"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/></symbol>
<symbol id="flip" viewBox="0 0 24 24"><path d="M7 7V4c0-.6.5-1 1-1h8c.6 0 1 .5 1 1v3m0 7v6c0 .5-.4 1-1 1H8a1 1 0 0 1-1-1v-6M4 10c-5 3 1 6 8 6 6 0 10-1.4 10-3.6 0-1-1-1.9-2-2.4M4 14v-4l-3 1"/></symbol>
<symbol id="close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="zoom" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.4"/><path d="m15.5 15.5 5.4 5.4M10 7v6M7 10h6"/></symbol>
<symbol id="rotate" viewBox="0 0 24 24"><path d="M4 9a9 9 0 0 1 16-1.5L21 10m-4 0h4V6M20 15a9 9 0 0 1-16 1.5L3 14m4 0H3v4"/></symbol>
</defs></svg>
`;
const viewerMarkup=`<dialog id="viewer" aria-labelledby="dialogName">
 <div class="modal">
  <div class="modal-header"><h2 id="dialogName">The Timewasters Cup</h2><button class="dismiss" type="button" aria-label="Close"><svg><use href="#close"/></svg></button></div>
  <div class="modal-content">
   <div class="zoom-badge"><timewasters-cup round></timewasters-cup></div>
   <div class="big-watch"></div>
  </div>
  <div class="view-options">
   <div class="modes" role="group" aria-label="Watch angles"><button type="button" data-view="watch">Watch</button><button type="button" data-view="dial">Dial</button><button type="button" data-view="side">Profile</button><button type="button" data-view="caseback">Caseback</button><button type="button" data-view="back">Clasp</button></div>
   <div class="details"><span class="tip"><svg><use href="#rotate"/></svg>Drag to rotate</span><span class="local">Local time <time></time></span></div>
  </div>
  <button class="inspect" id="dialZoom"><svg><use href="#zoom"/></svg><span>Inspect dial</span></button>
 </div>
</dialog>
`;
const watch=`<div class="watch-shell"><canvas class="watch-reflection" aria-hidden="true"></canvas>
     <img class="poster" aria-hidden="true" alt="" src="assets/timewasters/poster.webp">
     <dart-watch id="prize" view="watch" exhibit></dart-watch>
    </div>`;
let ticks='<svg viewBox="-310 -310 620 620" fill="none" stroke="currentColor"><circle r="305" stroke-width=".8"/><circle r="270" stroke-width="1" opacity=".6"/><circle r="265" stroke-width=".7" stroke-dasharray="2 6"/>';
for(let j=0;j<120;j++)ticks+='<path transform="rotate('+j*3+')" stroke-width="'+(j%10===0?3.7:j%2===0?1.6:.75)+'" d="M0 -297 V-'+(j%10===0?276:j%2===0?286:292)+'"/>';
ticks+='</svg>';
const stage=`<section class="showcase" aria-label="Season 2 trophy and champion">
  <div class="sun" aria-hidden="true"></div><div class="horizon" aria-hidden="true"></div>
  <div class="dots" aria-hidden="true"></div>
  <div class="racing" aria-hidden="true">${ticks}</div>
  <div class="season">
   <div class="year"><span>Season 2</span><i></i>2027</div>
   <button type="button" class="seal" aria-haspopup="dialog" aria-label="Inspect the live Timewasters Cup logo" data-open="badge">
    <timewasters-cup round></timewasters-cup>
    <span class="loupe"><svg><use href="#zoom"/></svg></span>
   </button>
   <div class="intro"><h2>The Timewasters <span>Cup</span></h2>
   <p>Finally, a reason to turn up on time.</p></div>
  </div>
  <div class="pair">
   <div class="glass-watch">
    ${watch}
    <button class="action" data-open="watch" type="button" aria-haspopup="dialog"><svg><use href="#fill"/></svg>View in 3D</button>
   </div>
   <div class="glass-card">
    <div class="award-case">
   <div class="card-reflection" inert aria-hidden="true"></div>
   <div class="award-lean">
   <div class="slab3d" role="button" tabindex="0" aria-pressed="false" aria-label="Flip the mystery champion card">
    <div class="card-pivot"><div class="slab-in">
      <div class="slab slab-f">
       <div class="pcard is-champ tg has-img" data-t="1">
        <div class="pc-idle"><div class="pc-card"><div class="pc-face pc-front">
         <div class="pc-ros" aria-hidden="true"><svg viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="rg-timewasters" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".35" stop-color="#f7e08a"/><stop offset=".55" stop-color="#fff4c9"/><stop offset=".8" stop-color="#b8892c"/><stop offset="1" stop-color="#f3d67a"/></linearGradient></defs><path d="M44 70 L26 146 L40 136 L50 148 L62 76Z" fill="#0c5a3f" stroke="rgba(0,0,0,.35)" stroke-width="1"/><path d="M76 70 L94 146 L80 136 L70 148 L58 76Z" fill="#0c5a3f" stroke="rgba(0,0,0,.35)" stroke-width="1"/><path d="M44 70 L26 146 L40 136 L50 148 L62 76Z" fill="rgba(255,255,255,.18)"/><polygon points="60.0,6.0 66.0,14.4 74.0,7.8 77.6,17.5 87.0,13.2 88.0,23.5 98.2,21.8 96.5,32.0 106.8,33.0 102.5,42.4 112.2,46.0 105.6,54.0 114.0,60.0 105.6,66.0 112.2,74.0 102.5,77.6 106.8,87.0 96.5,88.0 98.2,98.2 88.0,96.5 87.0,106.8 77.6,102.5 74.0,112.2 66.0,105.6 60.0,114.0 54.0,105.6 46.0,112.2 42.4,102.5 33.0,106.8 32.0,96.5 21.8,98.2 23.5,88.0 13.2,87.0 17.5,77.6 7.8,74.0 14.4,66.0 6.0,60.0 14.4,54.0 7.8,46.0 17.5,42.4 13.2,33.0 23.5,32.0 21.8,21.8 32.0,23.5 33.0,13.2 42.4,17.5 46.0,7.8 54.0,14.4" fill="url(#rg-timewasters)" stroke="#7a5a18" stroke-width="1"/><circle cx="60" cy="60" r="42" fill="#fff8e1" stroke="#b8892c" stroke-width="2"/><defs><clipPath id="cupCrop"><circle cx="60" cy="60" r="41.5"/></clipPath></defs><image class="cup-art" x="17" y="17" width="86" height="86" clip-path="url(#cupCrop)"/><rect x="18" y="90" width="84" height="17" rx="2" fill="#1a1406"/><text x="60" y="102.5" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="900" font-style="italic" font-size="12" letter-spacing="1.5" fill="#f7e08a">CHAMPION</text></svg></div>
         <div class="pc-in">
          <div class="pc-depth" style="animation-delay:-1.4s"><img class="pc-img" src="assets/timewasters/player.webp" alt="Anonymous player with a gold question mark"></div>
          <div class="pc-photo"></div>
          <div class="pc-name">
           <div class="pc-n1">TBC</div><div class="pc-n2">Your face here</div>
           <div class="pc-n3">1st · ? pts</div><div class="pc-medal" aria-hidden="true"><svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="first" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e08a"/><stop offset=".45" stop-color="#fff6c8"/><stop offset=".7" stop-color="#b8892c"/><stop offset="1" stop-color="#f7e08a"/></linearGradient></defs><path d="M39.40 20.00L35.95 22.81L38.23 26.64L34.03 28.10L34.86 32.47L30.41 32.41L29.70 36.80L25.54 35.22L23.37 39.11L20.00 36.20L16.63 39.11L14.46 35.22L10.30 36.80L9.59 32.41L5.14 32.47L5.97 28.10L1.77 26.64L4.05 22.81L0.60 20.00L4.05 17.19L1.77 13.36L5.97 11.90L5.14 7.53L9.59 7.59L10.30 3.20L14.46 4.78L16.63 0.89L20.00 3.80L23.37 0.89L25.54 4.78L29.70 3.20L30.41 7.59L34.86 7.53L34.03 11.90L38.23 13.36L35.95 17.19Z" fill="url(#first)" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><circle cx="20" cy="20" r="11.5" fill="url(#first)" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/><circle cx="20" cy="20" r="9.6" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><text x="18.5" y="20" text-anchor="middle" dominant-baseline="central" font-family="Kanit, sans-serif" font-weight="900" font-style="italic" font-size="35" fill="#2b1f05" stroke="url(#first)" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">1</text></svg></div>
          </div>
          <div class="pc-frame"></div>
         </div>
         <div class="pc-gloss"></div><span class="spk" style="left:calc(3% - .575em);top:calc(14% - .575em);animation-delay:0.40s;animation-duration:2.4s"></span><span class="spk" style="left:calc(96% - .575em);top:calc(30% - .575em);animation-delay:0.77s;animation-duration:2.9s"></span><span class="spk" style="left:calc(2% - .575em);top:calc(63% - .575em);animation-delay:1.14s;animation-duration:3.4s"></span><span class="spk" style="left:calc(97% - .575em);top:calc(78% - .575em);animation-delay:1.51s;animation-duration:2.4s"></span><span class="spk" style="left:calc(45% - .575em);top:calc(1.5% - .575em);animation-delay:1.88s;animation-duration:2.9s"></span><span class="spk" style="left:calc(70% - .575em);top:calc(98.2% - .575em);animation-delay:2.25s;animation-duration:3.4s"></span><span class="spk" style="left:calc(18% - .575em);top:calc(98.5% - .575em);animation-delay:2.62s;animation-duration:2.4s"></span><span class="spk" style="left:calc(88% - .575em);top:calc(2% - .575em);animation-delay:2.99s;animation-duration:2.9s"></span>
         <div class="pc-sheen" style="--sh:.2;animation-delay:-1.4s"></div><div class="pc-shine"></div>
        </div></div></div>
       </div>
      </div>
      <div class="slab slab-b" aria-hidden="true">
       <div class="slab-lab"><i></i><span>Season 2 Champion</span><b>★</b></div>
       <div class="sb-card"><div class="sb-n">TBC</div>
        <div class="sb-s">The Timewasters Cup champion · Season 2 · 2027</div>
        <div class="sb-r"><span>Points</span><b>?</b></div>
        <div class="sb-r"><span>Weeks won</span><b>?</b></div>
        <div class="sb-r"><span>Weeks played</span><b>?</b></div>
        <div class="sb-r"><span>Best week</span><b>?</b></div>
        <div class="sb-r"><span>Points per week</span><b>?</b></div>
       </div><span class="slab-glare"></span>
      </div>
    </div></div>
   </div>
   </div>
  </div>
    <button class="action" id="flipCard" type="button"><svg><use href="#flip"/></svg><span>Flip card</span></button>
   </div>
  </div>
 </section>`;

// Absolute angles in radians. Each object follows a slightly different rhythm.
// The near-centre turn faces the watch towards the viewer and tilts the foil
// into the light. Neither angle changes sign abruptly at the central point.
function trophyPose(kind,time,x,y,hover){
 const t=time,r2=Math.min(1,x*x+y*y);
 const weight=hover*(1-r2)**1.6;
 if(kind==='watch'){
    const sway=.044*Math.sin(.84*t)+.007*Math.sin(1.42*t+.9);
    const turn=-.249+.014*Math.cos(1.12*t)+.18*x*x*x;
    const yaw=.33+sway+weight*turn;
    const tilt=.005*Math.sin(1.02*t+.75)+weight*(.008+.098*y-.026*x);
    return {yaw,pitch:.18+.245*(yaw-.33)+tilt};
 }
 const sway=.053*Math.sin(.74*t+1.06)+.008*Math.sin(1.21*t+.4);
 const yaw=sway+weight*(.218+.018*Math.cos(1.05*t+.64)+.20*x*x*x);
 const pitch=.023*Math.sin(.94*t-.6)+weight*(-.045-.216*y+.052*x);
 return {yaw,pitch};
}


function mount(host,root) {
const events=new AbortController(),{signal}=events;
const $=s=>root.querySelector(s);
const small=$('#prize'),shell=$('.watch-shell');
small.addEventListener('watchready',()=>shell.classList.add('ready'));
// The champion slab uses the same pointer ranges, foil lighting, image
// parallax and 200/240 ms two-stage flip as the club's award display.
const caseBtn=$('.slab3d'),flip=$('#flipCard'),card=$('.pcard'),turner=$('.slab-in');

const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const reflection=$('.card-reflection');
const lightCard=caseBtn ? initCard() : null;
function initCard(){
  const badgeArt=$('.seal timewasters-cup').shadowRoot.querySelector('img').src;
  $('.cup-art').setAttribute('href',badgeArt);
  $('.slab-lab i').style.setProperty('--lg','url("'+badgeArt+'")');
  
  const copy=card.cloneNode(true);
  copy.removeAttribute('data-t');
  copy.querySelectorAll('.pc-ros,.spk,.pc-medal,.pc-shine,.pc-sheen,.pc-gloss').forEach(el=>el.remove());
  reflection.append(copy);
  const setSide=back=>{
   caseBtn.classList.toggle('flipped',back);
   caseBtn.setAttribute('aria-pressed',String(back));
   caseBtn.querySelector('.slab-f').setAttribute('aria-hidden',String(back));
   caseBtn.querySelector('.slab-b').setAttribute('aria-hidden',String(!back));
   caseBtn.setAttribute('aria-label',back?'Show front of champion card. Season 2 results to be confirmed.':'Flip the mystery champion card');
   flip.querySelector('span').textContent=back?'Show front':'Flip card';
   $('.glass-card').classList.toggle('reversed',back);
  };
  let turning=false;
  async function flipCard(){
   if(turning)return;
   const back=!caseBtn.classList.contains('flipped');
   if(reduce.matches||!turner.animate){setSide(back);return}
   turning=true;
   const scene=$('.glass-card');
   scene.classList.add('turning');
   const pose=deg=>({transform:'perspective(900px) rotateY('+deg+'deg)'});
   let edge,finish;
   try{
      edge=turner.animate([pose(0),pose(90)],{duration:200,easing:'ease-in',fill:'forwards'});
      await edge.finished;
      setSide(back);
      finish=turner.animate([pose(-90),pose(0)],{duration:240,easing:'ease-out',fill:'both'});
      edge.cancel();
      await finish.finished;
   }finally{
      edge?.cancel();finish?.cancel();
      scene.classList.remove('turning');
      turning=false;
   }
  }
  caseBtn.onclick=flipCard;
  flip.onclick=flipCard;
  caseBtn.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)flipCard()}
  };
  return (x,y,active)=>{
   const t=x*100,s=y*100,tx=(t-50)/50,ty=(s-50)/50;
   caseBtn.classList.toggle('on',active);
   caseBtn.style.setProperty('--gx',active?t.toFixed(0)+'%':'30%');
   card.classList.toggle('on',active);
   card.classList.toggle('fx-live',active);
   card.querySelector('.pc-shine').style.background='radial-gradient(circle at '+t+'% '+s+'%,rgba(255,255,255,'+(active?.55:.16)+'), transparent 55%)';
   card.querySelector('.pc-depth').style.transform=active?'scale(1.1) translate('+(-(t-50)*.019).toFixed(2)+'%,'+(-(s-50)*.0125).toFixed(2)+'%)':'';
   for(const [k,v] of Object.entries({lx:t,ly:s,tx,ty,lit:active?Math.max(0,1-Math.hypot(t-28,s-22)/85):.5,tilt:active?Math.min(1,Math.hypot(tx,ty)):0}))card.style.setProperty('--'+k,v.toFixed(3));
  };
}

// Interaction uses stationary hit areas, so animated corners don't trigger
// enter/leave feedback and the flip always has its own transform.
const pair=$('.pair')||shell,lean=$('.award-lean'),pivot=$('.card-pivot');
let focus=null,px=0,py=0,visible=false,raf=0,stamp=0,elapsed=0;
const liveCard={yaw:0,pitch:0};
const motionAllowed=()=>!reduce.matches&&!document.hidden&&!host.hasAttribute('inspecting')&&host.isConnected;
const clearHover=()=>{
 if(focus==='card')lightCard(.5,.5,false);
 focus=null;px=py=0;
};
function hoverTarget(e){
 if(e.pointerType==='touch'||!motionAllowed())return;
 const overWatch=e.composedPath().includes(small);
 const overCard=caseBtn?.contains(e.target);
 if(!overWatch&&!overCard){clearHover();return}
 const which=overWatch?'watch':'card';
 if(which!==focus)clearHover();
 focus=which;
 const b=(overWatch?shell:lean).getBoundingClientRect();
 const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
 const clamp=v=>Math.min(1,Math.max(-1,v));
 if(overWatch){
    // Map to the visible dial and bracelet, excluding the transparent margin.
    px=clamp((dx-.0397*b.height)/(.306*b.height));
    py=clamp((dy-.0449*b.height)/(.46*b.height));
 }else{
    const a=(caseBtn.classList.contains('flipped')&&innerWidth<=760?4:6)*Math.PI/180;
    const cx=dx*Math.cos(a)+dy*Math.sin(a), cy=dy*Math.cos(a)-dx*Math.sin(a);
    px=clamp((cx+cy*.01746)*2/lean.offsetWidth);
    py=clamp(cy*2/lean.offsetHeight);
    lightCard(.5+.5*px,.5+.5*py,true);
 }
}
pair.addEventListener('pointermove',hoverTarget,{passive:true});
pair.addEventListener('pointerover',hoverTarget,{passive:true});
pair.addEventListener('pointerleave',clearHover);
pair.addEventListener('pointercancel',clearHover);
pair.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')clearHover()},{passive:true});
window.addEventListener('blur',clearHover,{signal});
window.addEventListener('resize',clearHover,{signal});
function swing(now){
 raf=0;
 if(!visible||!motionAllowed())return;
 const dt=stamp?Math.min(64,Math.max(0,now-stamp)):16.67;
 stamp=now;elapsed+=dt*.001;
 const gain=1-Math.exp(-dt/(focus?108:226));
 // A small linked response keeps the two pieces reading as a pair.
 if(pivot){
 const c=trophyPose('card',elapsed,px,py,focus==='card'?1:(focus ? .17 : 0));
 liveCard.yaw+=(c.yaw-liveCard.yaw)*gain;
 liveCard.pitch+=(c.pitch-liveCard.pitch)*gain;
 const transform='perspective(950px) rotateY('+liveCard.yaw.toFixed(6)+'rad) rotateX('+liveCard.pitch.toFixed(6)+'rad)';
 pivot.style.transform=transform;
 reflection.style.transform='skewX(12deg) scaleY(-.54) translateY(-50%) '+transform+' translateY(50%)';
 }
 const w=trophyPose('watch',elapsed,px,py,focus==='watch'?1:(focus ? .19 : 0));
 small.poseOnStage?.(w,now,!!focus);
 raf=requestAnimationFrame(swing);
}
function syncMotion(){
 if(visible&&motionAllowed()){
    if(!raf){stamp=0;raf=requestAnimationFrame(swing)}
    return;
 }
 cancelAnimationFrame(raf);raf=0;stamp=0;
 clearHover();
 small.pauseStage?.(reduce.matches);
 if(reduce.matches&&pivot){
    pivot.style.removeProperty('transform');
    reflection.style.removeProperty('transform');
    liveCard.yaw=liveCard.pitch=0;
 }
}
const stageObserver=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncMotion()});
stageObserver.observe(pair);
document.addEventListener('visibilitychange',syncMotion,{signal});
window.addEventListener('pageshow',syncMotion,{signal});
if(reduce.addEventListener)reduce.addEventListener('change',syncMotion);
else reduce.addListener(syncMotion);

const viewer=$('#viewer'),modes=[...root.querySelectorAll('[data-view]')];
let child,backTo,timer;
const clock=()=>{
 clearTimeout(timer);
 if(!viewer.open)return;
 const now=new Date();
 const s=now.toTimeString().slice(0,8);
 $('time').textContent=s;$('time').dateTime=s;
 timer=setTimeout(clock,1005-now.getMilliseconds());
};
const mode=name=>modes.forEach(b=>{
 const on=b.dataset.view===name;
 b.classList.toggle('active',on);
 b.setAttribute('aria-pressed',String(on));
});
function fit(){
 if(!host.isConnected||!viewer.open)return;
 const parent=$('.modal-content');
 const size=Math.min(parent.clientWidth,parent.clientHeight)-20;
 viewer.style.setProperty('--square',Math.max(10,size)+'px');
 if(child)child.resize();
}
const badgeZoom=()=>{
 const near=$('.zoom-badge').classList.toggle('closeup');
 $('#dialZoom span').textContent=near?'Full badge':'Inspect dial';
};
$('#dialZoom').onclick=badgeZoom;
$('.zoom-badge').style.cursor='zoom-in';
$('.zoom-badge').onclick=badgeZoom;
const open=(type,b)=>{
 if(viewer.open||!host.isConnected)return;
 backTo=b;
 viewer.dataset.show=type;
 $('.zoom-badge').classList.remove('closeup');
 $('#dialZoom span').textContent='Inspect dial';
 $('#dialogName').textContent=type==='watch'?'The Timewasters Cup':'Season 2 badge';
 viewer.showModal();
 host.setAttribute('inspecting','');document.body.classList.add('cup-modal');syncMotion();
 if(type==='watch'){
  if(!child){
   child=document.createElement('dart-watch');
   child.setAttribute('orbit','');
   child.setAttribute('view','watch');
   child.addEventListener('viewchange',e=>mode(e.detail));
   child.addEventListener('watcherror',()=>{$('.tip').textContent='3D view unavailable in this browser.'});
   $('.big-watch').append(child);
   mode('watch');
  }else child.setView('watch');
  child.focus({preventScroll:true});
 }
 fit(); requestAnimationFrame(fit);clock();
};
root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open,b));
host.inspect=b=>open('watch',b);
small.addEventListener('inspectwatch',()=>host.inspect(small));
window.addEventListener('resize',()=>{if(viewer.open)fit()},{signal});
modes.forEach(b=>b.onclick=()=>child.setView(b.dataset.view));
$('.dismiss').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
viewer.addEventListener('close',()=>{
 if(!host.isConnected)return;
 clearTimeout(timer);
 host.removeAttribute('inspecting');document.body.classList.remove('cup-modal');syncMotion();
 if(backTo?.isConnected)backTo.focus({preventScroll:true});
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&viewer.open)clock()},{signal});
return ()=>{
  events.abort();
  stageObserver.disconnect();
  if(reduce.removeEventListener)reduce.removeEventListener('change',syncMotion);
  else reduce.removeListener(syncMotion);
  cancelAnimationFrame(raf);clearTimeout(timer);
  if(host.hasAttribute('inspecting')){
    host.removeAttribute('inspecting');
    document.body.classList.remove('cup-modal');
    viewer.close();
  }
};
}

class TimewastersRoom extends HTMLElement {
  connectedCallback(){
    if(this.dispose)return;
    const root=this.shadowRoot||this.attachShadow({mode:'open'});
    root.innerHTML=styles+icons+(this.hasAttribute('winner')?watch:stage)+viewerMarkup;
    this.dispose=mount(this,root);
  }
  disconnectedCallback(){
    this.dispose?.();
    this.dispose=this.inspect=null;
  }
}
customElements.define('timewasters-room',TimewastersRoom);

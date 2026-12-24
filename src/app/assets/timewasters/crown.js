/* Bad Darts Club · Trophy Room crown. Local glTF, WebGL 2, no third-party dependencies. */
(()=>{
'use strict';
if(customElements.get('bdc-crown'))return;
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 n;
layout(location=2) in vec3 cut;
uniform mat3 pose;
uniform vec2 lens;
out vec3 world,normal,local,facet;
void main(){
  world=pose*pos;
  normal=pose*n;
  local=pos;
  facet=cut;
  gl_Position=vec4(world.xy*lens*8.,-3.*world.z,8.-world.z);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 world,normal,local,facet;
uniform int material;
uniform mat3 pose;
out vec4 outColor;
float sat(float t){return clamp(t,0.,1.);}
float strip(float q,float width,float softness){return 1.-smoothstep(width-softness,width+softness,abs(q));}
float spot(vec3 r,vec3 a,float p){return pow(sat(dot(r,normalize(a))),p);}
vec3 finish(vec3 rgb){
  vec3 c=max(rgb,vec3(0.));
  return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));
}
// A wrap of tall silk reflectors and dark flags. The second, thinner light
// beside each softbox keeps the polished profile visible right to its edge.
float studio(vec3 r,float blur){
  float x=r.x+.21*r.y,y=r.y-.12*r.x;
  float k=smoothstep(-.35,.3,r.z);
  float light=.053+.23*pow(sat(y*.54+.5),2.)+.093*abs(x);
  light+=k*(strip(x+.42,.23,.07+blur)*(.9+1.72*sat(y+.32))
          +strip(x+.718,.017,.01+blur*.42)*3.6
          +strip(x-.49,.135,.036+blur)*(.29+1.28*sat(.53-y))
          +strip(x-.69,.024,.009+blur*.55)*2.8
          +strip(x-.87,.07,.045+blur)*.8);
  light+=(1.-k)*(.19+.42*sat(y+.4)+strip(y-.27,.13,.07+blur)*.85
          +strip(y+.49,.069,.03+blur)*1.55);
  light+=strip(r.z+.15-.41*r.y,.14,.047+blur)*(1.31+.68*r.x);
  light+=strip(r.z+.77+.14*r.x,.022,.012+blur*.6)*2.6;
  light+=strip(y-.815,.123,.038+blur)*1.48;
  light+=strip(y+.72,.062,.035+blur)*.93;
  light*=1.-.82*strip(y-.36-.2*x,.065,.027+blur);
  light*=1.-.93*strip(y+.38+.13*x,.093,.039+blur);
  light*=1.-.81*strip(x+.116,.054,.036+blur);
  light+=5.6*spot(r,vec3(-.56,.62,.57),47.)+3.4*spot(r,vec3(.66,-.27,.66),105.);
  return light;
}
void main(){
  vec3 v=normalize(vec3(0.,0.,8.)-world);
  vec3 n=normalize(normal);
  if(dot(n,v)<0.)n=-n;
  vec3 R=reflect(-v,n);
  float F=pow(1.-sat(dot(n,v)),4.);
  vec3 c;
  if(material<3){
    // Box projection gives the cylindrical band a moving floor and horizon.
    vec3 r=normalize(R+world*vec3(.17,.315,.14));
    float L=studio(r,material==1?.021:.008);
    float d=dot(normalize(local.xz+vec2(.0001)),(transpose(pose)*n).xz);
    float rim=smoothstep(-.85,.4,d);
    float cavity=mix(.25+.36*sat(local.y+.34),1.,rim);
    float key=sat(.4+.56*dot(n,vec3(-.45,.78,.425)));
    vec3 tint=material==2?vec3(1.,.554,.131):vec3(1.,.449,.074);
    tint=mix(tint,vec3(1.,.95,.78),F*.58);
    float energy=(.033+L*.95+.078*key)*cavity;
    if(material==1)energy*=.31;
    c=tint*energy;
    c+=vec3(1.,.92,.68)*(.095*pow(max(L-1.64,0.),2.)*cavity);
    c+=vec3(.15,.356,.205)*.22*strip(r.x-.59,.18,.08)*strip(r.y+.69,.18,.06);
    c+=vec3(1.,.91,.71)*4.5*spot(r,vec3(-.56,.6,.584),530.);
  }else{
    bool white=material==3;
    // Secondary cut facets refract the softboxes in opposing directions.
    vec3 inner=refract(-v,n,white?.414:.636);
    vec2 xy=facet.xy;
    float a=atan(xy.y,xy.x+.00001);
    const float step8=.785398163;
    float side=floor((a+.5*step8)/step8)*step8;
    float dir=dot(xy,vec2(-sin(side),cos(side)));
    float turn=side+sign(dir)*(.122+step(.64,length(xy))*.17);
    vec3 pavilion=pose*normalize(vec3(cos(turn),sin(turn),-.98));
    vec3 b=reflect(inner,pavilion);
    float j=studio(b,.002);
    float shine=studio(R,.004);
    float sparkle=spot(b,vec3(.6,-.51,.46),80.)*6.+spot(R,vec3(-.26,.42,.88),158.)*7.;
    if(white){
      float light=.009+.056*shine+.85*pow(j,1.65)+sparkle;
      vec3 fire=vec3(1.)+.24*cos(vec3(0.,2.094,4.189)+dot(b,vec3(19.,28.,12.)));
      c=light*mix(vec3(.57,.72,1.),fire,.72)+F*.45;
    }else{
      float lum=.09+.68*j+.058*shine;
      vec3 green=mix(vec3(.002,.143,.022),vec3(.008,.77,.27),sat(.28+.78*b.y));
      c=green*lum+vec3(.001,.045,.01);
      if(material==5)c*=.093;
      c+=vec3(.84,.995,.94)*((.008+.15*F)*shine+.13*pow(max(shine-1.7,0.),2.)+.41*sparkle);
    }
  }
  outColor=vec4(finish(c),1.);
}`;
const starsVS=`#version 300 es
precision highp float;
layout(location=0) in vec4 gem;
uniform mat3 pose;
uniform vec2 lens;
uniform float px;
out float glow;
void main(){
  vec3 p=pose*gem.xyz;
  float h=dot(normalize(gem.xz+vec2(.00001)),vec2(pose[0][2],pose[2][2]));
  float s=sin(17.*p.x+7.1*p.y+3.*p.z)*.5+.5;
  glow=smoothstep(.06,.71,h)*pow(s,13.);
  p+=gem.w*vec3(.43,.37,.85);
  gl_Position=vec4(p.xy*lens*8.,-3.*p.z,8.-p.z);
  gl_PointSize=clamp(gem.w*px*lens.y*2.12,1.,180.);
}`;
const starsFS=`#version 300 es
precision highp float;
in float glow;
out vec4 outColor;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  vec2 d=abs(mat2(.96,-.28,.28,.96)*q);
  float L=length(q);
  float a=glow*(exp(-L*5.6)*.7+exp(-min(d.x,d.y)*73.)*pow(max(0.,1.-L),2.)*1.72);
  outColor=vec4(vec3(1.,.938,.756)*a,min(a,.99));
}`;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const codes=['gold','golddark','goldrim','diamond','emerald','emeralddark'];
const matrix=(node={})=>{
  if(node.matrix)return node.matrix;
  const [x,y,z,w]=node.rotation||[0,0,0,1],s=node.scale||[1,1,1];
  return [(1-2*(y*y+z*z))*s[0],2*(x*y+w*z)*s[0],2*(x*z-w*y)*s[0],0,
    2*(x*y-w*z)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+w*x)*s[1],0,
    2*(x*z+w*y)*s[2],2*(y*z-w*x)*s[2],(1-2*(x*x+y*y))*s[2],0,...(node.translation||[0,0,0]),1];
};
function mul(a,b){
  return b.map((_,i)=>{let k=i%4,j=i-k;return a[k]*b[j]+a[k+4]*b[j+1]+a[k+8]*b[j+2]+a[k+12]*b[j+3]});
}
function geometry(bytes){
  const dv=new DataView(bytes),len=dv.getUint32(12,true);
  if(dv.getUint32(0,true)!==0x46546c67 || dv.getUint32(4,true)!==2)throw Error('Expected glTF binary');
  const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)));
  const decode=i=>{
    const ac=gltf.accessors[i],bv=gltf.bufferViews[ac.bufferView];
    const T=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[ac.componentType];
    const components=ac.type==='VEC3'?3:1,offset=len+28+(ac.byteOffset||0)+(bv.byteOffset||0);
    const pitch=(bv.byteStride||components*T.BYTES_PER_ELEMENT)/T.BYTES_PER_ELEMENT;
    const src=new T(bytes,offset,pitch*(ac.count-1)+components);
    return pitch===components?src:new T(ac.count*components).map((_,j)=>src[Math.floor(j/components)*pitch+(j%components)]);
  };
  const parts=[],glints=[],lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
  function visit(id,parent){
    const nd=gltf.nodes[id],t=mul(parent,matrix(nd));
    if(nd.mesh!=null)for(const p of gltf.meshes[nd.mesh].primitives){
      const pos=decode(p.attributes.POSITION),nor=decode(p.attributes.NORMAL);
      const ind=p.indices==null?Uint32Array.from({length:pos.length/3},(_,i)=>i):decode(p.indices);
      const name=(gltf.materials?.[p.material]?.name||'Gold').toLowerCase().replace(/[^a-z]/g,'');
      const kind=[5,4,3,2,1].find(i=>name.includes(codes[i]))||0;
      const buf=new Float32Array(pos.length*3);
      const scale=[0,4,8].map(i=>1/(t[i]**2+t[i+1]**2+t[i+2]**2));
      for(let i=0;i<pos.length;i+=3){
        for(let k=0;k<3;k++){
          const value=t[k]*pos[i]+t[k+4]*pos[i+1]+t[k+8]*pos[i+2]+t[k+12];
          lo[k]=Math.min(lo[k],value);hi[k]=Math.max(hi[k],value);
          buf[3*i+k]=value;
          buf[3*i+3+k]=t[k]*nor[i]*scale[0]+t[k+4]*nor[i+1]*scale[1]+t[k+8]*nor[i+2]*scale[2];
        }
      }
      parts.push({buf,ind,kind});
    }
    for(const child of nd.children||[])visit(child,t);
  }
  for(const root of gltf.scenes[gltf.scene||0].nodes)visit(root,matrix());
  const c=hi.map((v,i)=>(v+lo[i])/2),radius=Math.max(hi[0]-lo[0],hi[2]-lo[2])/2;
  if(!parts.length||!(radius>0))throw Error('Empty crown');
  for(const part of parts){
    const {buf,ind,kind}=part;
    for(let i=0;i<buf.length;i+=9)for(let k=0;k<3;k++)buf[i+k]=(buf[i+k]-c[k])/radius;
    if(kind<3)continue;
    // Facets have split normals. Reconnect coincident vertices solely to
    // recover the centre of each stone after Blender's material batching.
    const parent=Int32Array.from({length:buf.length/9},(_,i)=>i),weld=new Map();
    const find=i=>{while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i]}return i};
    for(let i=0;i<parent.length;i++){
      const key=[0,1,2].map(k=>Math.round(buf[i*9+k]*100000)).join(',');
      if(weld.has(key))parent[i]=weld.get(key);
      else weld.set(key,i);
    }
    for(let i=0;i<ind.length;i+=3){
      const a=find(ind[i]);
      parent[find(ind[i+1])]=a; parent[find(ind[i+2])]=a;
    }
    const stones=new Map();
    for(let i=0;i<parent.length;i++){
      const r=find(i);
      if(!stones.has(r))stones.set(r,{lo:[99,99,99],hi:[-99,-99,-99]});
      const s=stones.get(r);
      for(let k=0;k<3;k++){const v=buf[9*i+k];s.lo[k]=Math.min(s.lo[k],v);s.hi[k]=Math.max(s.hi[k],v)}
    }
    for(const s of stones.values()){
      s.c=s.hi.map((v,k)=>(v+s.lo[k])/2);
      s.r=Math.max(.0001,...s.hi.map((v,k)=>(v-s.lo[k])/2));
      if(kind===3&&s.r>.036&&s.r<.25)glints.push(...s.c,s.r);
    }
    for(let i=0;i<parent.length;i++){
      const s=stones.get(find(i));
      for(let k=0;k<3;k++)buf[9*i+6+k]=(buf[9*i+k]-s.c[k])/s.r;
    }
  }
  return {parts,stars:new Float32Array(glints),halfHeight:(hi[1]-lo[1])/(2*radius)};
}
function makeRenderer(gl,model){
  const resources=[];
  function program(v,f){
    const p=gl.createProgram();
    resources.push(()=>gl.deleteProgram(p));
    for(const [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return {p,...Object.fromEntries(['pose','lens','px','material'].map(key=>[key,gl.getUniformLocation(p,key)]))};
  }
  function vao(vertices,indices){
    const va=gl.createVertexArray();gl.bindVertexArray(va);resources.push(()=>gl.deleteVertexArray(va));
    function buffer(target,src){
      const gpu=gl.createBuffer();gl.bindBuffer(target,gpu);gl.bufferData(target,src,gl.STATIC_DRAW);
      resources.push(()=>gl.deleteBuffer(gpu));
    }
    buffer(gl.ARRAY_BUFFER,vertices);
    if(indices)buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    for(let i=0;i<(indices?3:1);i++){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,indices?3:4,gl.FLOAT,false,indices?36:16,i*12);
    }
    return va;
  }
  const main=program(vertex,fragment),spark=program(starsVS,starsFS);
  const models=model.parts.map(({buf,ind,kind})=>({
    vao:vao(buf,ind),kind,count:ind.length,type:({1:gl.UNSIGNED_BYTE,2:gl.UNSIGNED_SHORT,4:gl.UNSIGNED_INT})[ind.BYTES_PER_ELEMENT]
  }));
  const gems=vao(model.stars);
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  return {
   draw(yaw,pitch,zoom){
    const {sin,cos}=Math,a=sin(yaw),b=cos(yaw),c=sin(pitch),d=cos(pitch);
    const pose=[b,c*a,-d*a, 0,d,c, a,-c*b,d*b];
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,aspect=w/h;
    const half=Math.max(1/aspect,model.halfHeight*d+.86*Math.abs(c));
    const k=zoom/(1.175*half);
    const bind=s=>{gl.useProgram(s.p);gl.uniformMatrix3fv(s.pose,false,pose);gl.uniform2f(s.lens,k/aspect,k)};
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    bind(main);
    for(const item of models){
      gl.bindVertexArray(item.vao);gl.uniform1i(main.material,item.kind);
      gl.drawElements(gl.TRIANGLES,item.count,item.type,0);
    }
    if(model.stars.length){
      bind(spark);gl.uniform1f(spark.px,h);gl.bindVertexArray(gems);
      gl.enable(gl.BLEND);gl.depthMask(false);
      gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.POINTS,0,model.stars.length/4);
      gl.depthMask(true);gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
   },
   destroy(){for(const del of resources)del()}
  };
}
const cache=new Map();
function load(src){
  if(!cache.has(src))cache.set(src,fetch(src).then(async r=>{
    if(!r.ok)throw Error('Crown response '+r.status);
    return geometry(await r.arrayBuffer());
  }).catch(e=>{cache.delete(src);throw e}));
  return cache.get(src);
}
// Pre-rendered azimuths from the same geometry and studio shaders for devices
// without WebGL. Keep a sliding window of decoded frames, never the full spin.
function turntable(cv,folder,invalidate,failed){
  const layer=document.createElement('div');
  layer.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';
  cv.before(layer);
  cv.style.opacity='0';
  let current=null,want=0,lastSize=0,disposed=false;
  const frames=new Map(),wrap=i=>(i%96+96)%96;
  const get=i=>{
    i=wrap(i);
    if(frames.has(i))return frames.get(i);
    const img=new Image();
    img.alt='';img.draggable=false;
    img.style.cssText='object-fit:contain;transform:none;filter:none';
    img.onload=()=>{if(!disposed&&(!current||i===want))invalidate()};
    img.onerror=()=>{if(!disposed&&!current&&i===0)failed()};
    img.src=folder+String(i).padStart(2,'0')+'.webp';
    frames.set(i,img);
    return img;
  };
  get(0);
  return {
    turntable:true,
    draw(yaw,pitch,zoom){
      want=wrap(Math.round(yaw*48/Math.PI));
      const target=get(want);
      const next=target.complete&&target.naturalWidth?target:current||get(0);
      if(!next.complete||!next.naturalWidth)return false;
      if(next!==current){layer.replaceChildren(next);current=next}
      const size=zoom*.9035;
      if(lastSize!==size){layer.style.setProperty('--scale',size);lastSize=size}
      current.style.transform='scale(var(--scale))';
      if(next===target){get(want+1);get(want-1)}
      for(const [i,img] of frames){
        if(img!==current&&Math.abs(wrap(i-want+48)-48)>6)frames.delete(i);
      }
      return true;
    },
    destroy(){
      disposed=true;
      layer.remove();frames.clear();cv.style.opacity='';
    }
  };
}
// The lettering and the close-up viewer share the same glTF model and studio lighting.
const mounts=new Set(),sheets=new Map();
const TAU=2*Math.PI,PERIOD=40000,LENS=.744;
const spinStart=performance.now();
let shared,context,studio,loading=false,software=false,frameId=0;
const tick=()=>{
  if(!frameId&&mounts.size&&!document.hidden)frameId=requestAnimationFrame(paintMounts);
};
document.addEventListener('visibilitychange',tick);
function openStudio(){
  if(loading||software||studio)return;
  if(!shared){
    shared=document.createElement('canvas');
    shared.width=shared.height=448;
    context=shared.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'low-power'});
    if(!context){software=true;return}
    shared.addEventListener('webglcontextlost',e=>{
      e.preventDefault();studio=null;software=true;tick();
    });
    shared.addEventListener('webglcontextrestored',()=>{
      software=false;openStudio();tick();
    });
  }
  loading=true;
  load('assets/timewasters/BDC-Winners-Crown.glb').then(m=>{
    if(!context.isContextLost())studio={renderer:makeRenderer(context,m),h:m.halfHeight};
  }).catch(()=>{software=true}).finally(()=>{loading=false;tick()});
}
// The fallback is a turntable rendered from the same GLB with the same lights.
// Decode only the surrounding sheets. Linear premultiplied-alpha interpolation
// keeps the metal opaque and the diamonds moving between samples.
function grabSheet(n){
  n=(n+16)%16;
  if(sheets.has(n)){
    const img=sheets.get(n);sheets.delete(n);sheets.set(n,img);return img;
  }
  const img=new Image();img.decoding='async';
  img.src='assets/timewasters/crown-spin/'+String(n).padStart(2,'0')+'.webp';
  sheets.set(n,img);
  if(sheets.size>6)sheets.delete(sheets.keys().next().value);
  return img;
}
function paintTurntable(ctx,size,angle){
  const f=((angle/TAU)%1+1)%1*256,i=Math.floor(f),a=f-i;
  const tile=i=>grabSheet((i>>4)&15);
  const A=tile(i),B=tile(i+1),ok=img=>img.complete&&img.naturalWidth;
  if((i&15)>=8)grabSheet((i>>4)+1);
  if((i&15)<=2)grabSheet((i>>4)-1);
  if(!ok(A))return false;
  const w=size*LENS/.942,l=(size-w)*.5;
  const blit=(im,n,weight)=>{
    ctx.globalAlpha=weight;
    ctx.drawImage(im,(n%4)*320,((n>>2)%4)*320,320,320,l,l,w,w);
  };
  ctx.clearRect(0,0,size,size);
  ctx.save();
  blit(A,i,ok(B)?1-a:1);
  if(ok(B)){ctx.globalCompositeOperation='lighter';blit(B,i+1,a)}
  ctx.restore();
  return true;
}
function paintMounts(now){
  frameId=0;
  if(!mounts.size||document.hidden)return;
  const phase=(((now-spinStart)%PERIOD)+PERIOD)%PERIOD*TAU/PERIOD;
  openStudio();
  for(const el of mounts){
    const yaw=phase,pitch=.105;
    const ctx=el.ink,size=ctx.canvas.width;
    let ready=false;
    if(studio){
      const half=Math.max(1,studio.h*Math.cos(pitch)+.86*Math.abs(Math.sin(pitch)));
      studio.renderer.draw(yaw,pitch,LENS*1.175*half);
      ctx.clearRect(0,0,size,size);
      ctx.drawImage(shared,0,0,size,size);
      ready=true;
    }else if(software)ready=paintTurntable(ctx,size,yaw);
    if(ready&&!el.hasAttribute('painted'))el.setAttribute('painted','');
    // Tight caustic along the lower rim and a soft wash reflected on the foil.
    const energy=.65+.22*Math.sin(8*yaw+1.2)+.13*Math.sin(12*yaw);
    el.style.setProperty('--bounce',energy.toFixed(3));
  }
  tick();
}
class CrownMount extends HTMLElement{
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:block;position:relative;pointer-events:none;isolation:isolate;aspect-ratio:1}
      canvas,img{position:absolute;display:block;user-select:none;-webkit-user-select:none;pointer-events:none}
      canvas{inset:0;width:100%;height:100%;opacity:0}
      img{left:15.7%;bottom:16.4%;width:68.6%}
      :host([painted]) canvas{opacity:1}
      :host([painted]) img{display:none}
      .jewel{position:absolute;inset:0;filter:drop-shadow(0 .018em .012em #170b03c2) drop-shadow(-.019em .045em .033em #05090393) drop-shadow(0 0 .024em #ffbf4a34)}
      .pool,.seat{position:absolute;inset:0}
      .pool{
        background:radial-gradient(ellipse 49% 47% at 48% 52%,#fbd36b44,rgba(250,180,38,.15) 52%,transparent),
                   radial-gradient(ellipse 39% 12% at 50% 83%,#ffcf633f,transparent);
        opacity:var(--bounce,.72)
      }
      .seat{background:radial-gradient(ellipse 31% 4.3% at 50% 83.8%,#150800ed 7%,#220e03a6 59%,transparent 100%),
                       radial-gradient(ellipse 36% 10% at 47% 86%,#1b0e049a,transparent)}
    </style><span class="pool"></span><span class="seat"></span><span class="jewel"><img alt="" draggable="false" src="assets/timewasters/crown-render.webp"><canvas width="384" height="384"></canvas></span>`;
    this.ink=root.querySelector('canvas').getContext('2d',{alpha:true});
  }
  connectedCallback(){
    this.visibility=new IntersectionObserver(entries=>{
      if(entries[entries.length-1].isIntersecting){mounts.add(this);tick()}
      else mounts.delete(this);
    });
    this.visibility.observe(this);
  }
  disconnectedCallback(){this.visibility?.disconnect();mounts.delete(this)}
}
customElements.define('crown-mount',CrownMount);
class BDCCrown extends HTMLElement{
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{display:block;position:relative;isolation:isolate;outline-offset:-4px}
      :host(:focus-visible){outline:2px solid #ffcf19}
      canvas,img{position:absolute;inset:0;width:100%;height:100%;display:block;user-select:none;-webkit-user-select:none}
      img{pointer-events:none;object-fit:contain;transform:scale(.84);filter:drop-shadow(0 15px 16px #0005)}
      canvas{touch-action:none;cursor:grab}
      canvas:active{cursor:grabbing}
      :host([ready])>img,:host([fallback]) canvas{display:none}
    </style><img alt="" draggable="false"><canvas aria-hidden="true"></canvas>`;
    this.cv=root.querySelector('canvas');
    this.img=root.querySelector('img');
  }
  connectedCallback(){
    this.removeAttribute('ready');this.removeAttribute('fallback');this.removeAttribute('turntable');
    this.img.src=this.getAttribute('poster')||'assets/timewasters/crown-render.webp';
    this.tabIndex=0;
    if(!this.hasAttribute('role'))this.setAttribute('role','img');
    if(!this.hasAttribute('aria-label'))this.setAttribute('aria-label','Winner’s crown. Drag or use arrow keys to rotate. Pinch or use plus and minus to zoom. Home resets.');
    const cv=this.cv,aborter=this.session=new AbortController(),{signal}=aborter;
    const on=(n,event,fn,options)=>n.addEventListener(event,fn,{...options,signal});
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const touches=new Map();
    let raf=0,elapsed=0,last=0,visible=false,dirty=true,idle=true,velocity=0;
    let yaw=0,pitch=.105,zoom=1,goalY=0,goalP=.105,goalZ=1;
    const queue=()=>{
      if(!raf&&visible&&!document.hidden&&this.view&&!signal.aborted)raf=requestAnimationFrame(animate);
    };
    const invalidate=()=>{dirty=true;queue()};
    const setSize=()=>{
      const w=cv.clientWidth,h=cv.clientHeight;
      if(!w||!h)return;
      const dpr=Math.min(devicePixelRatio||1,2.5,2500/Math.max(w,h),Math.sqrt(2600000/(w*h)));
      const width=Math.round(w*dpr),height=Math.round(h*dpr);
      if(cv.width!==width||cv.height!==height){cv.width=width;cv.height=height;invalidate()}
    };
    const stop=()=>{cancelAnimationFrame(raf);raf=last=0};
    const animate=now=>{
      raf=0;
      if(!visible||document.hidden||!this.view||signal.aborted)return;
      const step=last?Math.min(now-last,48):16;
      if(idle&&!dirty&&step<32){queue();return}
      last=now;
      const still=reduce.matches;
      if(idle){
        elapsed+=step*.001;
        goalY=still?0:.201*Math.sin(elapsed*.71)+.08*Math.sin(elapsed*.38);
        goalP=still?.105:.105+.026*Math.sin(elapsed*.86);
      }else if(!touches.size&&!still&&Math.abs(velocity)>.00004){
        goalY+=velocity*step;velocity*=Math.exp(-step/155);
      }else if(!touches.size||still)velocity=0;
      const gain=still?1:1-Math.exp(-step/(touches.size?21:77));
      yaw+=(goalY-yaw)*gain;pitch+=(goalP-pitch)*gain;zoom+=(goalZ-zoom)*gain;
      if(this.view.draw(yaw,pitch,zoom)===false)return;
      dirty=false;
      if(!this.hasAttribute('ready')){
        this.setAttribute('ready','');
        this.dispatchEvent(new CustomEvent('ready',{bubbles:true,composed:true,detail:{webgl:!this.view.turntable,turntable:!!this.view.turntable}}));
      }
      if(!still&&(idle||Math.abs(goalY-yaw)+Math.abs(goalP-pitch)+Math.abs(goalZ-zoom)>.00012||(!touches.size&&Math.abs(velocity)>.00004)))queue();
    };
    const manual=()=>{idle=false;velocity=0};
    this.doReset=()=>{idle=true;velocity=elapsed=0;goalY=0;goalP=.105;goalZ=1;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));invalidate()};
    this.doZoom=f=>{manual();goalZ=clamp(goalZ*f,.72,2.65);invalidate()};
    const distance=()=>{let [a,b]=touches.values();return Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))};
    on(cv,'pointerdown',e=>{
      if(e.button!==0||touches.size>=2)return;
      cv.setPointerCapture(e.pointerId);manual();
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});
    });
    on(cv,'pointermove',e=>{
      let a=touches.get(e.pointerId);
      if(!a)return;
      const pinch=touches.size===2,span=pinch?distance():1;
      const d=3.9/Math.max(1,Math.min(cv.clientHeight,cv.clientWidth)*Math.sqrt(zoom));
      const dx=(e.clientX-a.x)*d,dy=(e.clientY-a.y)*d;
      const dt=Math.max(5,e.timeStamp-a.t);
      a.x=e.clientX;a.y=e.clientY;a.t=e.timeStamp;
      if(pinch){this.doZoom(distance()/span);return}
      velocity=velocity*.6+clamp(dx/dt,-.007,.007)*.4;
      goalY+=dx;goalP=clamp(goalP+dy,-1.49,1.49);invalidate();
    });
    function end(e){
      const a=touches.get(e.pointerId);
      if(!a)return;
      touches.delete(e.pointerId);
      if(touches.size||e.type!=='pointerup'||e.timeStamp-a.t>65)velocity=0;
      queue();
    }
    for(const name of ['pointerup','lostpointercapture','pointercancel'])on(cv,name,end);
    on(cv,'wheel',e=>{e.preventDefault();this.doZoom(Math.exp(clamp(-e.deltaY*(e.deltaMode===0?.0015:.04),-.32,.32)))},{passive:false});
    on(cv,'dblclick',()=>this.reset());
    on(this,'keydown',e=>{
      const k=e.key;
      if(k==='Home'||k==='0')this.reset();
      else if(k==='+'||k==='='||k==='-')this.doZoom(k==='-'?.83:1.2);
      else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){
        manual();const d=e.shiftKey?.45:.142;
        goalY+=(k==='ArrowRight'?d:k==='ArrowLeft'?-d:this.view?.turntable?(k==='ArrowDown'?d:-d):0);
        goalP=clamp(goalP+(k==='ArrowDown'?d:k==='ArrowUp'?-d:0),-1.49,1.49);invalidate();
      }else return;
      e.preventDefault();
    });
    on(document,'visibilitychange',()=>{if(document.hidden)stop();else invalidate()});
    on(reduce,'change',invalidate);
    on(window,'resize',setSize);
    this.resizeObserver=new ResizeObserver(setSize);this.resizeObserver.observe(cv);
    this.intersection=new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      if(visible){setSize();invalidate()}else{stop();touches.clear();velocity=0}
    });
    this.intersection.observe(this);
    const poster=()=>{
      if(signal.aborted)return;
      this.view?.destroy();this.view=null;this.removeAttribute('turntable');
      stop();this.removeAttribute('ready');this.setAttribute('fallback','');
      this.dispatchEvent(new CustomEvent('fallback',{bubbles:true,composed:true}));
    };
    const src=this.getAttribute('src')||'assets/timewasters/BDC-Winners-Crown.glb';
    const fallback=()=>{
      if(signal.aborted||this.view?.turntable)return;
      this.removeAttribute('ready');this.removeAttribute('fallback');
      this.setAttribute('turntable','');
      const folder=this.getAttribute('frames')||src.slice(0,src.lastIndexOf('/')+1)+'jewel-frames/';
      this.view=turntable(cv,folder,invalidate,poster);
      setSize();invalidate();
    };
    on(signal,'abort',stop);
    const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'low-power',depth:true});
    if(!gl){fallback();return}
    const install=()=>{
      if(signal.aborted||gl.isContextLost()||!this.model)return;
      try{
        const renderer=makeRenderer(gl,this.model);
        this.view?.destroy();this.view=renderer;this.removeAttribute('turntable');
        this.removeAttribute('fallback');setSize();invalidate()
      }
      catch(e){console.warn('Crown renderer',e);fallback()}
    };
    on(cv,'webglcontextlost',e=>{e.preventDefault();this.view=null;fallback()});
    on(cv,'webglcontextrestored',install);
    load(src).then(model=>{
      if(signal.aborted)return;
      this.model=model;install();
    }).catch(e=>{console.warn('Crown model',e);fallback()});
  }
  reset(){this.doReset?.()}
  zoomBy(factor){if(Number.isFinite(factor)&&factor>0)this.doZoom?.(factor)}
  disconnectedCallback(){
    this.session?.abort();this.intersection?.disconnect();this.resizeObserver?.disconnect();
    this.view?.destroy();this.view=this.model=this.doZoom=this.doReset=null;
  }
}
customElements.define('bdc-crown',BDCCrown);
})();

/* Dartboard Gold — a local-time WebGL 2 component for the included GLB.
   Hosted example: <dart-watch view="watch"></dart-watch>
   All angles in radians. World units inside the shader are millimetres. */
(() => {
'use strict';
const pi = Math.PI, tau=2*pi, {cos,sin,max,min,abs}=Math;
const file = new URL('./Dartboard-Gold.glb',import.meta.url);
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec4 col;
layout(location=3) in vec2 uv;
uniform mat3 rot;
uniform mat3 spin;
uniform vec3 hinge;
uniform vec3 pan;
uniform vec2 scale;
uniform float dist;
out vec3 normal, world, loc, localN;
out vec2 tex;
out float ao;
void main(){
    loc = spin*(p*1000.-hinge)+hinge;
    localN = spin*n;
    normal=rot*localN;
    tex=uv;ao=col.r;
    world=rot*(loc+vec3(0.,0.,28.))+pan;
    float w=dist-world.z;
    float f=400., a=20.;
    gl_Position=vec4(scale*world.xy*dist, (w*(f+a)-2.*f*a)/(f-a), w);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal,world,loc,localN;
in vec2 tex;
in float ao;
uniform int mat;
uniform sampler2D albedo;
uniform float dist;
uniform vec3 hands;
uniform float paper;
uniform float exhibit;
// Screen ellipse of the paper disc. The plane passes through the bracelet centre.
uniform vec4 coaster;
out vec4 color;
float sq(float x){return x*x;}
float sat(float f){return clamp(f,0.,1.);}
float box(float x,float r,float feather){return 1.-smoothstep(r-feather,r+feather,abs(x));}
float rand(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
// Reflected light cards. Wide silk key, black flags and narrow edge strips.
float studio(vec3 r,float rough){
  float w=rough*rough;
  float u=r.x+.31*r.y, v=r.y-.16*r.x;
  float a=.053+.111*sq(r.y+.36)+.055*r.x;
  float l=smoothstep(-.52,.18,r.z);
  float band=box(u+.49,.245,.026+w*2.);
  a+=l*(band*(1.34+.59*v)*(.28+.72*smoothstep(-.55,.6,v))
        +box(u+.817,.024,.009+w*.93)*2.1
        +box(u-.625,.123,.016+w*1.25)*(.91-.74*v)
        +box(u-.841,.029,.012+w*.9)*1.38);
  a+=smoothstep(.27,.94,v)*.53 + 2.42*box(v-.833,.086,.022+w)*smoothstep(-.9,-.2,r.z);
  a*=1.-.82*box(v+.30,.22,.055+1.18*w)*(1.-.75*l);
  a+=box(v+.72,.105,.042+w)*(.95+.88*r.x);
  a+=box(r.z+.24-.48*r.y,.154,.024+w*1.3)*(1.06+.89*v);
  a+=box(r.z+.695+.16*r.x,.027,.013+w)*2.7;
  a+=(1.-smoothstep(-.95,.05,r.z))*(.23+.16*r.x);
  a+=box(v-.061,.026,.016+w)*smoothstep(.12,.55,-r.z)*1.1;
  a+=5.0*pow(max(0.,dot(r,vec3(-.749,.443,.493))),65.);
  a+=3.9*pow(max(0.,dot(r,vec3(.209,-.839,-.502))),112.);
  a*=1.-.82*box(v+.385+.21*r.x,.081,.045+w*1.23);
  a*=1.-.77*box(v-.385-.27*r.x,.090,.03+w*1.20);
  a*=1.-.79*box(u+.165,.065,.041+w*.97);
  return a+paper*.073;
}
vec3 film(vec3 x){
    x=max(x,vec3(0.));
    return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(.45455));
}
float capsule(vec2 p, float a, float b, float w){
    return length(p-vec2(0.,clamp(p.y,a,b)))-w;
}
vec2 basis(vec2 p, float angle){
    float c=cos(angle),s=sin(angle);
    return mat2(c,s,-s,c)*p;
}
void main(){
    if(coaster.z>0. && world.z<0.) {
        vec2 delta=(gl_FragCoord.xy-coaster.xy)*coaster.zw;
        if(dot(delta,delta)<1.)discard;
    }
    vec3 N=normalize(normal),V=normalize(vec3(0.,0.,dist)-world);
    vec3 R=reflect(-V,N);
    float ndv=sat(dot(N,V)),fres=pow(1.-ndv,4.);
    float key=sat(dot(N,vec3(-.45,.61,.654)));
    float grain=rand(gl_FragCoord.xy)-.5;
    vec3 c=vec3(0.);
    float a=1.;
    if(mat==9){
        vec3 face=texture(albedo,tex).rgb;
        float rad=length(loc.xy);
        vec2 h=basis(loc.xy-vec2(.10,-.18),hands.x);
        vec2 m=basis(loc.xy-vec2(.16,-.30),hands.y);
        vec2 s=basis(loc.xy-vec2(.24,-.45),hands.z);
        float H=min(capsule(h,.0,7.68,.64),length(h-vec2(0.,5.88))-1.45);
        float M=capsule(m,0.,10.85,.56);
        float S=min(capsule(s,-3.44,13.,.13),length(s-vec2(0.,8.91))-.61);
        float shadow=(.56+.44*smoothstep(-.15,.38,H))*(.52+.48*smoothstep(-.18,.56,M))*(.7+.3*smoothstep(-.24,.51,S));
        c=face*(.934+.079*key-.061*loc.x/14.)*shadow;
        c*=1.-.53*smoothstep(12.6,14.54,rad);
        c+=.008*grain;
    }else if(mat==15){
        float gleam=box(R.x+.43*R.y+.50,.24,.28)*smoothstep(-.34,.86,R.y);
        float edge=smoothstep(13.4,15.,length(loc.xy));
        a=min(.79,.018+.91*fres+.096*gleam+.070*edge+.11*edge*studio(R,.19));
        c=mix(vec3(.62,.72,.84),vec3(1.),gleam+.28);
    }else if(mat==7){
        float k=studio(R,.20);
        c=vec3(.031,.038,.053)+vec3(.078,.082,.092)*k+fres*.25;
    }else if(mat==11){
        c=vec3(1.,.982,.918)*(.9+.088*key);
    }else if(mat==10 || mat==12) {
        float l=.355+.153*key+.235*studio(R,.26);
        c=film(vec3(1.,.559,.188)*l*(mat==12?1.65:1.22));
    }else{
        bool satin=mat==1 || mat==5;
        float brushed=0.;
        if(satin){
           float xx=loc.x*38.+loc.y*.34;
           if(abs(localN.x)>.67)xx=loc.z*31.+loc.y*.20;
           if(mat==5)xx=length(loc.xy)*26.;
           brushed=(rand(vec2(floor(xx),.0))-.5)*(mat==5?.084:.14)+grain*.053;
           R=normalize(R+vec3(brushed*.48,brushed*.11,brushed*.43));
        }
        float rough=satin?.36:mat==2?.32:.145;
        float l=studio(R,rough);
        float light=.175+.58*key+.17*N.y;
        float contact=pow(clamp(ao,.01,1.),1.32);
        vec3 gold=vec3(1.,.506,.146);
        if(mat==1)gold=vec3(1.,.562,.199);
        if(mat==2)gold=vec3(.54,.228,.056);
        if(mat==3)gold=vec3(.041,.024,.015);
        if(mat==4 || mat==5)gold=vec3(.89,.86,.81);
        if(mat==6)gold=vec3(.029,.056,.092);
        if(mat==8)gold=vec3(.49,.301,.134);
        if(mat==13)gold=vec3(.36,.166,.041);
        if(mat==14)gold=vec3(.061,.026,.014);
        
        vec3 tint=mix(gold,vec3(1.),min(.9,.63*fres));
        vec3 spec=tint*l;
        vec3 bounce=gold*light;
        vec3 result=spec*(satin?.34:.51)+bounce*(satin?.30:.021);
        if(satin)result*=1.+brushed;
        if(mat==5){
            float radial=length(loc.xy);
            float brushedLight=1.15+.23*cos(.268*loc.y-.18*loc.x-.72);
            float a=atan(loc.y+.00001,loc.x+.00001);
            float oxide=smoothstep(.27,.8,ao);
            float band=.11*cos(2.*a+.64+localN.x*.3)+.046*sin(4.*a+.7);
            result*=pow(texture(albedo,tex).rgb,vec3(1.18))*vec3(.986,1.,1.027);
            float fine=1.-smoothstep(2.,4.,fwidth(radial)*112.);
            result*=(brushedLight+band*oxide)*(1.+.065*fine*cos(radial*112.));
            if(ao<.3){
                float etched=.24+.070*sin(.3*loc.y-.16*loc.x-1.2)+.032*cos(2.*a+.4);
                result=(.47*result+.68*vec3(.965,1.,1.03)*etched)*(1.+brushed);
            }else if(ao<.94){
                // Glints on the recessed bevel opposite the key light.
                float lip=smoothstep(-.45,.72,dot(N,normalize(vec3(-.76,.82,.14))));
                result=.18*result+vec3(.925,.97,1.)*(.008+.964*lip*lip);
            }
        }
        if(exhibit>0.5){
            // Fading softbox along the polished bevel. The floor darkens the links
            // at the point of contact. A green-and-gold reflection comes from right.
            float nearFloor=1.-smoothstep(-38.7,-27.,world.y);
            float side= smoothstep(5.,22.,world.x)*smoothstep(.18,.94,R.x);
            float fill=box(R.y+.42,.48,.15)*side;
            result*=1.-.29*fill;
            result+=gold*vec3(.11,.27,.13)*fill+vec3(.28,.18,.048)*side*box(R.y-.26,.065,.038);
            result+=gold*vec3(.21,.174,.12)*box(R.y+.87,.053,.042)*smoothstep(-.9,.65,R.x);
            result*=1.-.55*nearFloor;
            contact=pow(contact,1.19);
        }
        c=film(result*contact);
    }
    color=vec4(c+grain*.0047,a);
}`;
const multiply=(a,b)=>Array.from({length:9},(_,i)=>{
    let x=i%3,j=i-x;return a[x]*b[j]+a[x+3]*b[j+1]+a[x+6]*b[j+2];
});
const rz=a=>[cos(a),sin(a),0,-sin(a),cos(a),0,0,0,1];
const rx=a=>[1,0,0,0,cos(a),sin(a),0,-sin(a),cos(a)];
const ry=a=>[cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)];
const neutral=rz(0);
const angleGap=(from,to)=>Math.atan2(sin(to-from),cos(to-from));
function angles(date,sweep=false){
    const s=date.getSeconds()+(sweep?date.getMilliseconds()/1000:0);
    const m=date.getMinutes()+s/60;
    return [(date.getHours()%12+m/60)*pi/6,m*pi/30,s*pi/30];
}
async function decode(bytes){
    let j=new DataView(bytes),len=j.getUint32(12,true);
    if(j.getUint32(0,true)!==0x46546c67 || j.getUint32(4,true)!==2) throw Error('Expected a glTF 2.0 binary');
    let data=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)));
    function view(id){const b=data.bufferViews[id];return new Uint8Array(bytes,28+len+(b.byteOffset||0),b.byteLength)}
    let images=await Promise.all(data.images.map(async i=>{
        const im=new Image(),url=URL.createObjectURL(new Blob([view(i.bufferView)],{type:i.mimeType}));
        try{im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}
    }));
    const accessor=i=>view(data.accessors[i].bufferView);
    return {data,images,accessor};
}
function setup(gl,model){
    let pr=gl.createProgram();
    function part(type,source){
        let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(pr,s);gl.deleteShader(s);
    }
    part(gl.VERTEX_SHADER,vertex);part(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    let loc={};for(let k of ['rot','spin','hinge','pan','scale','dist','mat','hands','paper','exhibit','coaster'])loc[k]=gl.getUniformLocation(pr,k);
    const {images,data,accessor}=model;
    const textures=images.map(im=>{
        let t=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,t);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        let ext=gl.getExtension('EXT_texture_filter_anisotropic');
        if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        return t;
    });
    const batches=[], buffers=[];
    const types=['Gold','Satin','Shade','Seam','Steel','Etched','Onyx','Ceramic','Rehaut','Dial','Foil','Lume','Bright','Edge','Ink','Crystal'];
    function buffer(type,b){
        let obj=gl.createBuffer();buffers.push(obj);gl.bindBuffer(type,obj);
        gl.bufferData(type,b,gl.STATIC_DRAW);
    }
    for(let node of data.nodes.filter(n=>n.mesh!=null)){
        for(let p of data.meshes[node.mesh].primitives){
            let m=data.materials[p.material],k=types.indexOf(m.name);
            let vao=gl.createVertexArray();gl.bindVertexArray(vao);
            const keys=['POSITION','NORMAL','COLOR_0','TEXCOORD_0'];
            for(let [key,i] of Object.entries(p.attributes)){
                const at=data.accessors[i],j=keys.indexOf(key),b=accessor(i);
                buffer(gl.ARRAY_BUFFER,b);
                gl.enableVertexAttribArray(j);
                gl.vertexAttribPointer(j,+at.type[3],at.componentType,!!at.normalized,0,0);
            }
            buffer(gl.ELEMENT_ARRAY_BUFFER,accessor(p.indices));
            batches.push({vao,k,arm:node.extras?.arm||0,count:data.accessors[p.indices].count,spin:['Hour','Minute','Second'].indexOf(node.name),texture:textures[m.pbrMetallicRoughness.baseColorTexture?.index]});
        }
    }
    batches.sort((a,b)=>a.k-b.k);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);
    function render(state,hands){
        const {width:w,height:h}=gl.canvas;
        const f=frameFor(state,w/h);
        gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(loc.dist,dist);gl.uniform1f(loc.paper,state.light?1:0);
        const mat=state.coaster;
        if(mat)gl.uniform4f(loc.coaster,mat[0]*w,(1-mat[1])*h,1/(mat[2]*w),1/(mat[3]*h));
        else gl.uniform4f(loc.coaster,0,0,0,0);
        gl.uniform1f(loc.exhibit,state.exhibit?1:0);gl.uniform3fv(loc.hands,hands);
        gl.uniformMatrix3fv(loc.rot,false,f.r);
        gl.uniform3f(loc.pan,f.px,f.py,0);
        gl.uniform2f(loc.scale,2*h/(f.h*w),2/f.h);
        const turns=hands.map(a=>rz(-a));
        const open=opening(state);
        const bands=[rx(-open),neutral,rx(open)];
        gl.disable(gl.BLEND);
        for(const b of batches){
            if(b.k===15){gl.enable(gl.BLEND);gl.depthMask(false)}
            gl.bindVertexArray(b.vao);
            gl.uniform3f(loc.hinge,0,b.arm*22.7,b.arm?-5.2:0);
            gl.uniformMatrix3fv(loc.spin,false,turns[b.spin]||bands[b.arm+1]);
            gl.uniform1i(loc.mat,b.k);
            if(b.texture)gl.bindTexture(gl.TEXTURE_2D,b.texture);
            gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0);
        }
        gl.depthMask(true);gl.bindVertexArray(null);
    }
    function destroy(){
        for(let b of buffers)gl.deleteBuffer(b);
        for(let b of batches)gl.deleteVertexArray(b.vao);
        for(let t of textures)gl.deleteTexture(t);
        gl.deleteProgram(pr);
    }
    return {render,destroy};
}
const dist=179;
// Turn the bracelet around the two spring bars for a clear view of the steel.
const opening=state=>1.095*Math.min(1,(state.inspect||0)*1.47);
// Project onto a fixed camera. The inline dial is the visual anchor. In the
// full viewer the centre of the closed bracelet is the orbit pivot. Nothing
// is fitted to the changing silhouette, even through a full revolution.
function frameFor(state,aspect){
    const r=multiply(rz(state.roll),multiply(rx(state.pitch),ry(state.yaw)));
    if(state.exhibit){
        const h=max(84.4,82/aspect), depth=1-28*r[8]/dist;
        return {r,h,px:3.35*depth-28*r[6],py:-3.79*depth-28*r[7]};
    }
    const q=state.focus,a=state.inspect||0,z=28*q+20.38*a;
    const h=(85.5*(1-q-a)+56.9*q+41.7*a)*max(1,1/aspect)/state.zoom;
    return {r,h,px:-z*r[6]-q*(aspect<1.14?1.25:0)+a*(aspect<1.12?1.75:0),py:-z*r[7]};
}

// CPU triangle rasterizer. Older browsers keep orbit, zoom, recess shading,
// metallic reflections and live hands even if a GPU context cannot be created.
function software(canvas,model){
    const ctx=canvas.getContext('2d'),surface=document.createElement('canvas'),ctx2=surface.getContext('2d');
    const names=['Gold','Satin','Shade','Seam','Steel','Etched','Onyx','Ceramic','Rehaut','Dial','Foil','Lume','Bright','Edge','Ink','Crystal'];
    const {images,data,accessor}=model;
    const bits=images.map(image=>{
        const cv=document.createElement('canvas');
        cv.width=image.width;cv.height=image.height;
        let c=cv.getContext('2d');c.drawImage(image,0,0);
        return {pixels:c.getImageData(0,0,cv.width,cv.height).data,size:cv.width};
    });
    const groups=[];
    for(let node of data.nodes.filter(n=>n.mesh!=null)){
        for(let p of data.meshes[node.mesh].primitives){
            const mat=data.materials[p.material],k=names.indexOf(mat.name);
            if(k===15)continue;
            function array(id,T=Float32Array){const b=accessor(id);return new T(b.buffer,b.byteOffset,b.byteLength/T.BYTES_PER_ELEMENT)}
            const pos=array(p.attributes.POSITION);
            const hand=['Hour','Minute','Second'].indexOf(node.name);
            const srcAO=array(p.attributes.COLOR_0,Uint8Array);
            const shade=new Float32Array(pos.length/3);
            for(let i=0;i<shade.length;i++)shade[i]=Math.pow(srcAO[4*i]/255,.68);
            groups.push({pos,k,hand,arm:node.extras?.arm||0,dynamic:hand>=0||node.name==='Pinion',
                n:array(p.attributes.NORMAL),ao:shade,tris:array(p.indices,Uint16Array),
                uv:p.attributes.TEXCOORD_0!=null?array(p.attributes.TEXCOORD_0):null,im:bits[mat.pbrMetallicRoughness.baseColorTexture?.index],out:new Float32Array(pos.length*2)});
        }
    }
    groups.sort((a,b)=>+a.dynamic-+b.dynamic);
    const caps=[];
    const clamp=x=>x<0?0:x>1?1:x;
    const film=x=>255*Math.pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14)),.4545);
    function smooth(l,r,x){const u=clamp((x-l)/(r-l));return u*u*(3-2*u)}
    function box(x,r,e){return 1-smooth(r-e,r+e,abs(x))}
    const dyes=[[1,.506,.146],[1,.562,.199],[.54,.228,.056],[.04,.025,.015],[.89,.86,.81],[.89,.86,.81],[.029,.056,.092],[.04,.04,.04],[.49,.301,.134],[1,1,1],[1,.559,.188],[1,.98,.81],[1,.62,.21],[.36,.166,.041],[.061,.026,.014]];
    function materials(light){
        const L=256;
        for(let k=0;k<15;k++)caps[k]=new Uint8ClampedArray(L*L*3);
        // Capture studio lighting for two surface roughnesses. Normal-space lookup
        // makes the per-pixel path cheap enough for a phone without WebGL.
        for(let i=0;i<L*L;i++){
            let x=((i&255)-127.5)/127.5,y=((i>>8)-127.5)/127.5,z=Math.sqrt(max(0,1-x*x-y*y)),
                X=2*z*x,Y=2*z*y,Z=2*z*z-1,u=X+.31*Y,v=Y-.16*X,
                fres=(1-z)**4,key=clamp(-.45*x+.61*y+.654*z),l=smooth(-.52,.18,Z);
            let spec=0;
            for(let br=0;br<2;br++){
                let w=br?.132:.024;
                let r=.053+.111*(Y+.36)**2+.055*X;
                r+=l*(box(u+.49,.245,.026+w*2)*(1.34+.59*v)*(.28+.72*smooth(-.55,.6,v))+box(u+.817,.024,.009+w*.93)*2.1+box(u-.625,.123,.016+w*1.25)*(.91-.74*v)+box(u-.841,.029,.012+w*.9)*1.38);
                r+=smooth(.27,.94,v)*.53+2.42*box(v-.833,.086,.022+w)*smooth(-.9,-.2,Z);
                r*=1-.82*box(v+.30,.22,.055+1.18*w)*(1-.75*l);
                r+=box(v+.72,.105,.042+w)*(.95+.88*X)+box(Z+.24-.48*Y,.154,.024+w*1.3)*(1.06+.89*v)+box(Z+.695+.16*X,.027,.013+w)*2.7;
                r+=(1-smooth(-.95,.05,Z))*(.23+.16*X)+box(v-.061,.026,.016+w)*smooth(.12,.55,-Z)*1.1;
                r+=5*max(0,-.749*X+.443*Y+.493*Z)**65+3.9*max(0,.209*X-.839*Y-.502*Z)**112;
                r*=1-.82*box(v+.385+.21*X,.081,.045+w*1.23);
                r*=1-.77*box(v-.385-.27*X,.09,.03+w*1.20);
                r*=1-.79*box(u+.165,.065,.041+w*.97);
                if(!br){spec=r;continue}
                for(let k=0;k<15;k++){
                    const satin=k===1||k===5;
                    for(let j=0;j<3;j++){
                        const gold=dyes[k][j],p=(satin?r:spec)+(light?.073:0);
                        let c;
                        if(k===7)c=255*([.032,.038,.055][j]+[.078,.082,.092][j]*p+fres*.25);
                        else if(k===11)c=255*gold*(.91+.075*key);
                        else if(k===10||k===12)c=film(gold*(.355+.153*key+.235*p)*(k===12?1.65:1.22));
                        else c=film((gold+(1-gold)*.63*fres)*p*(satin?.34:.51)+gold*(.175+.58*key+.17*y)*(satin?.30:.021));
                        caps[k][i*3+j]=c;
                    }
                }
            }
        }
    }
    let currentLight,prior='',buffer,depth,still,stillZ;
    function render(state,hands){
        if(currentLight!==state.light){materials(state.light);currentLight=state.light}
        const pixels=canvas.width*canvas.height;
        const ratio=state.exhibit?min(2,Math.sqrt(748000/pixels)):
             state.moving?min(1,Math.sqrt(405000/pixels)):min(2,Math.sqrt(2200000/pixels));
        const w=Math.round(canvas.width*ratio),h=Math.round(canvas.height*ratio);
        const key=[w,h,state.yaw,state.pitch,state.roll,state.zoom,state.focus,state.inspect,state.light,state.coaster].join('/');
        const changed=key!==prior;prior=key;
        if(w!==surface.width||h!==surface.height||!buffer){
            surface.width=w;surface.height=h;
            buffer=ctx2.createImageData(w,h);depth=new Float32Array(w*h);still=new Uint8ClampedArray(w*h*4);stillZ=new Float32Array(w*h);
        }
        const rgba=buffer.data;
        if(changed){depth.fill(0);rgba.fill(0)}else{depth.set(stillZ);rgba.set(still)}
        const f=frameFor(state,w/h),proj=h/f.h,rot=f.r;
        // In software the perspective factor is dist / (dist - z). A value
        // below one is behind the disc. Compute its bounds once per frame.
        const mat=state.coaster;
        const matX=mat?mat[0]*w-.5:0,matY=mat?mat[1]*h-.5:0;
        const invX=mat?1/(mat[2]*w):0,invY=mat?1/(mat[3]*h):0;
        let captured=!changed;
        for(let g of groups){
            if(!changed&&!g.dynamic)continue;
            if(!captured&&g.dynamic){if(!state.moving){still.set(rgba);stillZ.set(depth)}captured=true}
            const m=g.arm?multiply(rot,rx(g.arm*opening(state))):g.hand<0?rot:multiply(rot,rz(-hands[g.hand]));
            const hy=g.arm*22.7,hz=g.arm?-5.2:0;
            const tx=(rot[3]-m[3])*hy+(rot[6]-m[6])*hz,
                  ty=(rot[4]-m[4])*hy+(rot[7]-m[7])*hz,
                  tz=(rot[5]-m[5])*hy+(rot[8]-m[8])*hz;
            let {pos,n,ao,out:t,tris,im,uv,k}=g;
            const map=caps[k],shiny=k===1||k===5;
            for(let j=0,q=0;j<pos.length;j+=3,q+=6){
                let x=pos[j]*1000,y=pos[j+1]*1000,z=pos[j+2]*1000;
                const X=x*m[0]+y*m[3]+z*m[6]+28*rot[6]+tx+f.px,Y=x*m[1]+y*m[4]+z*m[7]+28*rot[7]+ty+f.py;
                let a=dist/(dist-(x*m[2]+y*m[5]+z*m[8]+28*rot[8]+tz));
                t[q]=w*.5+X*proj*a-.5;t[q+1]=h*.5-Y*proj*a-.5;t[q+2]=a;
                if(im){
                    t[q+3]=uv[j/3*2]*im.size*a;t[q+4]=uv[j/3*2+1]*im.size*a;
                }else{
                    let x=n[j],y=n[j+1],z=n[j+2];
                    t[q+3]=127.5+126.5*(x*m[0]+y*m[3]+z*m[6]+.5*X*a/dist);
                    t[q+4]=127.5+126.5*(x*m[1]+y*m[4]+z*m[7]+.5*Y*a/dist);
                }
                t[q+5]=ao[j/3];
            }
            for(let j=0;j<tris.length;j+=3){
                let A=tris[j]*6,B=tris[j+1]*6,C=tris[j+2]*6;
                const ax=t[A],ay=t[A+1],bx=t[B],by=t[B+1],cx=t[C],cy=t[C+1];
                const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay;
                const det=ux*vy-uy*vx;if(det>=-1e-7)continue;
                const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(w-1,Math.floor(max(ax,bx,cx))),
                      y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(h-1,Math.floor(max(ay,by,cy)));
                const db=vy/det,dc=-uy/det,eb=-vx/det,ec=ux/det;
                for(let y=y0;y<=y1;y++){
                    let b=(x0-ax)*db+(y-ay)*eb,c=(x0-ax)*dc+(y-ay)*ec;
                    for(let x=x0,P=y*w+x;x<=x1;x++,P++,b+=db,c+=dc){
                        let a=1-b-c;
                        if(a<-.00001||b<-.00001||c<-.00001)continue;
                        const d=a*t[A+2]+b*t[B+2]+c*t[C+2];if(d<=depth[P])continue;
                        if(mat&&d<1){
                            const dx=(x-matX)*invX,dy=(y-matY)*invY;
                            if(dx*dx+dy*dy<1)continue;
                        }
                        depth[P]=d;
                        const p=P*4,U=a*t[A+3]+b*t[B+3]+c*t[C+3],V=a*t[A+4]+b*t[B+4]+c*t[C+4];
                        let q=a*t[A+5]+b*t[B+5]+c*t[C+5],source=map,index;
                        if(im){
                            const u=U/d,v=V/d;
                            index=4*((u|0)+(v|0)*im.size);source=im.pixels;
                            const uu=u/im.size-.5,vv=v/im.size-.5;
                            if(k===9)q*=1-.43*smooth(.181,.237,uu*uu+vv*vv);
                            else {
                                const phase=13*vv-4*uu;
                                if(q>.95)q*=.706+.105*Math.sin(phase)+.009*Math.sin(1424*Math.sqrt(uu*uu+vv*vv));
                                else if(q<.6)q*=.58+.095*Math.sin(phase+.81);
                                else q*=.77+.24*Math.sin(8*vv+1.08);
                            }
                        }else{
                            index=3*(max(0,min(255,U|0))+(max(0,min(255,V|0))<<8));
                            if(shiny)q*=1+.035*Math.sin(x*17.63+y*.13);
                        }
                        if(state.exhibit && y>h*.83)q*=1-.36*smooth(.83,.97,y/h);
                        rgba[p]=source[index]*q;rgba[p+1]=source[index+1]*q;rgba[p+2]=source[index+2]*q;rgba[p+3]=255;
                    }
                }
            }
        }
        if(state.moving)prior='';
        ctx2.putImageData(buffer,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(surface,0,0,canvas.width,canvas.height);
    }
    return {render,destroy(){surface.width=surface.height=0}};
}

// The full GLB stays interactive on browsers without WebGL. Render those
// frames off-thread if possible, retaining just the newest pending pose.
function workerPreview(c,model,painted){
    if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||
       !OffscreenCanvas.prototype.transferToImageBitmap||typeof createImageBitmap!=='function')return null;
    const ctx=c.getContext('2d');
    if(!ctx)return null;
    const code=[
        "'use strict'; const {sin,cos,max,min,abs}=Math,dist=179;",
        "const document={createElement:()=>new OffscreenCanvas(1,1)};",
        'const multiply='+multiply.toString()+';',
        'const rz='+rz.toString()+',ry='+ry.toString()+',rx='+rx.toString()+';',
        'const neutral=rz(0),opening='+opening.toString()+';',
        frameFor.toString(),software.toString(),
        `let renderer,surface;
        onmessage=({data:m})=>{
            if(m.init){
                const {data,images,arrays}=m;
                surface=new OffscreenCanvas(1,1);
                renderer=software(surface,{data,images,accessor:i=>arrays[i]});
                for(const image of images)image.close();
                return;
            }
            if(surface.width!==m.w||surface.height!==m.h){surface.width=m.w;surface.height=m.h}
            renderer.render(m.state,m.hands);
            const bmp=surface.transferToImageBitmap();
            postMessage({bmp,state:m.state},[bmp]);
        };`
    ].join('\n');
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    let worker;
    try{worker=new Worker(url)}catch(err){return null}finally{URL.revokeObjectURL(url)}
    let alive=true,ready=false,busy=false,latest=null,synchronous=null,lastPacket=null;
    const flush=()=>{
        if(!alive||busy||!latest)return;
        if(synchronous){
            const packet=latest;latest=null;
            synchronous.render(packet.state,packet.hands);painted(packet.state);
        }else if(ready){
            busy=true;worker.postMessage(latest);latest=null;
        }
    };
    const fallback=()=>{
        if(!alive||synchronous)return;
        worker.terminate();busy=false;
        synchronous=software(c,model);
        latest=lastPacket;flush();
    };
    worker.onerror=e=>{e.preventDefault();fallback()};
    worker.onmessageerror=fallback;
    worker.onmessage=({data:{bmp,state}})=>{
        busy=false;
        if(alive&&bmp.width===c.width&&bmp.height===c.height){
            ctx.globalCompositeOperation='copy';ctx.drawImage(bmp,0,0);painted(state);
        }
        bmp.close();flush();
    };
    Promise.all(model.images.map(im=>createImageBitmap(im))).then(images=>{
        if(!alive||synchronous){images.forEach(im=>im.close());return}
        const arrays=model.data.accessors.map((_,i)=>model.accessor(i));
        worker.postMessage({init:true,data:model.data,arrays,images},images);
        ready=true;flush();
    }).catch(fallback);
    return {
        asyncPaint:true,
        render(state,hands){
            latest=lastPacket={state:{...state},hands,w:c.width,h:c.height};flush();
        },
        destroy(){alive=false;worker.terminate();synchronous?.destroy();latest=lastPacket=null}
    };
}

// Share the model between the stage and the inspection dialog. Retry on a later visit if offline.
let asset;
async function loadModel() {
    const response=await fetch(file);
    if(!response.ok)throw Error('Unable to load watch model ('+response.status+')');
    return decode(await response.arrayBuffer());
}
const PRESETS={
    watch:{yaw:.33,pitch:.18,roll:.20,focus:0,zoom:1},
    dial:{yaw:0,pitch:0,roll:0,focus:1,zoom:1},
    side:{yaw:-1.25,pitch:.11,roll:-.08,focus:0,zoom:1},
    back:{yaw:-pi+.245,pitch:-.079,roll:.053,focus:0,zoom:1},
    caseback:{yaw:-pi+.058,pitch:-.073,roll:0,focus:0,zoom:1,inspect:1}
};
for(const preset of Object.values(PRESETS))if(preset.inspect==null)preset.inspect=0;
const bound=(v,a,b)=>max(a,min(b,v));
class DartWatch extends HTMLElement{
    constructor(){
        super();
        this.attachShadow({mode:'open'}).innerHTML=`<style>
        :host{position:relative;display:block;min-height:1px;aspect-ratio:4/5;line-height:0;user-select:none;-webkit-user-select:none;outline-offset:-4px}
        canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab;opacity:0;transition:opacity .3s}
        :host([ready]) canvas{opacity:1}
        :host([orbit]) canvas{touch-action:none}
        canvas:active{cursor:grabbing}
        :host([exhibit]),:host([exhibit]) canvas{pointer-events:none;transition:none}
        .grip{position:absolute;inset:0;touch-action:pan-y;cursor:grab;pointer-events:auto;
          clip-path:polygon(20% 12%,55% 3%,67% 9%,68% 25%,80% 37%,83% 54%,74% 70%,67% 88%,47% 96%,30% 93%,26% 76%,18% 63%,19% 37%)}
        .grip:active{cursor:grabbing}
        @media(prefers-reduced-motion:reduce){canvas{transition:none}}
        </style><canvas aria-hidden="true"></canvas>`;
        this.canvas=this.shadowRoot.querySelector('canvas');
    }
    connectedCallback(){
        this.dragging=false;this.tween=null;this.lastTime='';this.cpu=false;
        if(!this.hasAttribute('tabindex'))this.tabIndex=0;
        this.setAttribute('role','img');
        this.exhibit=this.hasAttribute('exhibit');
        this.state={...PRESETS[this.getAttribute('view')]||PRESETS.watch,exhibit:this.exhibit};
        this.aim=null;this.lastStep=0;this.holdUntil=0;this.onStage=false;this.lastStageFrame=0;this.pressed=false;
        this.visible=true;
        this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
        this.events=new AbortController();
        const {signal}=this.events;
        const on=(e,k,fn)=>e.addEventListener(k,fn,{signal});
        this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(this);
        const host=this.getRootNode().host;
        this.mat=this.exhibit&&host?.matches('.cup-watch')?host.parentElement?.querySelector('.cup-mat'):null;
        if(this.mat)this.ro.observe(this.mat);
        this.io=new IntersectionObserver(([e])=>{this.visible=e.isIntersecting;this.repaint()});
        this.io.observe(this);
        on(document,'visibilitychange',()=>this.repaint());
        on(window,'pageshow',()=>this.repaint());
        on(window,'resize',()=>this.resize());
        // Re-rasterise once after a pinch. Never change the display rectangle.
        if(this.mat&&window.visualViewport){
            let pending;
            on(window.visualViewport,'resize',()=>{
                clearTimeout(pending);
                pending=setTimeout(()=>{if(this.isConnected&&!signal.aborted)this.resize()},160);
            });
            on(signal,'abort',()=>clearTimeout(pending));
        }
        on(this.canvas,'webglcontextlost',e=>{e.preventDefault();this.renderer=null;clearTimeout(this.timer)});
        on(this.canvas,'webglcontextrestored',()=>{if(this.model)this.install()});
        let area=this.canvas;
        if(this.exhibit){
            area=this.shadowRoot.querySelector('.grip')||document.createElement('div');
            area.className='grip';area.setAttribute('aria-hidden','true');
            this.shadowRoot.appendChild(area);
        }
        const fingers=new Map();
        let down,interval;
        const reach=()=>{const [p,q]=[...fingers.values()];return Math.hypot(q.x-p.x,q.y-p.y)};
        const origin=(x,y,t)=>({x,y,t,startX:x,startY:y,moved:false,vx:0,vy:0,
            yaw:this.state.yaw,lift:this.state.pitch-.18-.245*(this.state.yaw-.33),
            width:max(1,min(this.clientWidth,this.clientHeight))});
        on(area,'pointerdown',e=>{
            if(e.button!==0||fingers.size>=(this.exhibit?1:2))return;
            area.setPointerCapture(e.pointerId);
            this.pressed=true;this.onStage=false;this.holdUntil=0;
            fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
            this.aim=null;this.tween=null;
            if(fingers.size===2){interval=reach();this.dragging=true;return}
            down=origin(e.clientX,e.clientY,e.timeStamp);
        });
        on(area,'pointermove',e=>{
            if(!fingers.has(e.pointerId))return;
            fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
            if(fingers.size===2){
                const l=reach();if(interval>0)this.zoomBy(l/interval);
                interval=l;return;
            }
            if(!down)return;
            const dx=e.clientX-down.x,dy=e.clientY-down.y;
            if(!down.moved&&Math.hypot(dx,dy)<2)return;
            down.moved=true;this.dragging=true;
            if(this.exhibit){
                const d=e.clientX-down.startX,limit=d<0?.395:.24;
                const yaw=bound(down.yaw+limit*Math.tanh(d*1.63/(limit*down.width)),-.065,.57);
                const tilt=bound(down.lift+.065*Math.tanh((e.clientY-down.startY)*6/down.width),-.065,.065);
                this.follow(yaw,.18+.245*(yaw-.33)+tilt,34);
            }else{
                const rate=3.38/(down.width*Math.max(1,Math.sqrt(this.state.zoom)));
                const dt=max(1,e.timeStamp-down.t),w=1-Math.exp(-dt/35);
                down.vx+=(bound(dx*rate/dt,-.006,.006)-down.vx)*w;
                down.vy+=(bound(dy*rate*.66/dt,-.004,.004)-down.vy)*w;
                this.turn(dx*rate,dy*rate*.66);
            }
            down.x=e.clientX;down.y=e.clientY;down.t=e.timeStamp;
        });
        const release=e=>{
            if(!fingers.delete(e.pointerId))return;
            if(fingers.size){
                const p=[...fingers.values()][0];
                down=origin(p.x,p.y,e.timeStamp);
                return;
            }
            this.dragging=false;this.pressed=false;
            if(this.exhibit){
                if(this.reduced.matches)this.follow(.33,.18,105);
                else{
                    this.aim=null;
                    this.lastStageFrame=0;
                }
            }else if(down?.moved&&e.type==='pointerup'&&!this.reduced.matches){
                const coast=72*Math.exp(-max(0,e.timeStamp-down.t)/44);
                this.turn(down.vx*coast,down.vy*coast);
                if(this.aim)this.aim.tau=68;
            }
            down=null;this.requestFrame();
        };
        for(const event of ['lostpointercapture','pointerup','pointercancel'])on(area,event,release);
        const expand=()=>this.dispatchEvent(new CustomEvent('inspectwatch'));
        on(area,'dblclick',()=>this.exhibit?expand():this.setView(this.state.focus+this.state.inspect>.5?'watch':'dial'));
        on(this,'keydown',e=>{
            if(e.altKey||e.metaKey||e.ctrlKey)return;
            const act={ArrowLeft:()=>this.turn(-.17,0),ArrowRight:()=>this.turn(.17,0),ArrowDown:()=>this.turn(0,.12),ArrowUp:()=>this.turn(0,-.12),Home:()=>this.setView('watch'),'+':()=>this.zoomBy(1.13),'=':()=>this.zoomBy(1.13),'-':()=>this.zoomBy(.882)}[e.key];
            if(this.exhibit&&(e.key==='Enter'||e.key===' ')){e.preventDefault();expand();return}
            if(act){e.preventDefault();this.onStage=false;this.holdUntil=performance.now()+1500;act()}
        });
        this.load(signal).catch(err=>{
            if(signal.aborted)return;
            console.error(err);
            this.dispatchEvent(new CustomEvent('watcherror',{detail:err}));
        });
    }
    async load(signal){
        if(!asset)asset=loadModel().catch(err=>{asset=null;throw err});
        const model=await asset;
        if(signal.aborted)return;
        this.model=model;this.install();
    }
    install(){
        const gl=this.canvas.getContext('webgl2',{antialias:true,alpha:true,depth:true,powerPreference:'low-power',premultipliedAlpha:true});
        if(gl){try{this.renderer=setup(gl,this.model)}catch(err){console.warn(err)}}
        if(!this.renderer){
            this.cpu=true;
            if(gl){let c=document.createElement('canvas');this.shadowRoot.append(c);this.canvas.style.opacity=0;c.style.pointerEvents='none';c.width=this.canvas.width;c.height=this.canvas.height;this.cpuCanvas=c}
            const surface=this.cpuCanvas||this.canvas;
            if(this.exhibit)this.renderer=workerPreview(surface,this.model,pose=>{
                this.updateFootprint(pose);this.markReady();
            });
            if(!this.renderer)this.renderer=software(surface,this.model);
        }
        this.resize();
        if(!this.renderer.asyncPaint)this.markReady();
    }
    markReady(){
        if(this.hasAttribute('ready'))return;
        this.setAttribute('ready','');
        this.dispatchEvent(new CustomEvent('watchready',{detail:{webgl:!this.cpu}}));
    }
    resize(){
        let w=this.clientWidth,h=this.clientHeight;if(!w||!h)return;
        // This is a stationary paper object. Only the watch turns. Measure
        // after layout so the shared edge tracks every responsive breakpoint.
        if(this.mat){
            const rect=this.getBoundingClientRect(),mat=this.mat.getBoundingClientRect();
            if(mat.width && mat.height && rect.width && rect.height){
                const cx=mat.left+mat.width/2-rect.left,cy=mat.top+mat.height/2-rect.top;
                const rx=mat.width/2,ry=mat.height/2;
                this.state.coaster=[cx/rect.width,cy/rect.height,rx/rect.width,ry/rect.height];
                this.parentElement.style.setProperty('--paper-edge',
                    'radial-gradient(ellipse '+rx+'px '+ry+'px at '+cx+'px '+cy+'px,transparent 99.65%,#000 100.25%)');
            }
        }
        const ratio=window.devicePixelRatio||1;
        let d=min(ratio,this.exhibit?2:2.65,Math.sqrt(2600000/(w*h)),3000/max(w,h));
        // Keep CPU rendering inexpensive. A small WebGL canvas can afford
        // native Retina detail, plus a little extra resolution on pinch zoom.
        if(this.mat&&!this.cpu){
            const zoom=max(1,window.visualViewport?.scale||1);
            d=max(d,min(ratio*zoom,4,Math.sqrt(820000/(w*h)),3000/max(w,h)));
        }
        w=Math.round(w*d);h=Math.round(h*d);
        if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;if(this.cpuCanvas){this.cpuCanvas.width=w;this.cpuCanvas.height=h}}
        this.repaint();
    }
    setView(name){
        if(!PRESETS[name])return;
        this.aim=null;this.manual=false;
        if(this.exhibit){this.follow(.33,.18,86);return}
        const s=this.state,d={...PRESETS[name]};
        d.yaw=s.yaw+angleGap(s.yaw,d.yaw);
        this.tween={begin:performance.now(),from:{...s},to:d};
        this.dispatchEvent(new CustomEvent('viewchange',{detail:name}));this.requestFrame();
    }
    follow(yaw,pitch,tau){
        if(!this.aim)this.lastStep=performance.now()-12;
        this.tween=null;
        this.aim={yaw,pitch,tau};
        this.requestFrame();
    }
    turn(dx,dy){
        const s=this.aim||this.state;
        if(this.exhibit){
            const yaw=bound(s.yaw+dx,-.065,.57);
            this.follow(yaw,.18+.245*(yaw-.33)+bound(s.pitch-.18-.245*(s.yaw-.33)+dy*.35,-.065,.065),60);
            return;
        }
        this.follow(s.yaw+dx,bound(s.pitch+dy,-1.25,1.25),this.dragging?30:55);
        if(!this.manual){
            this.manual=true;
            this.dispatchEvent(new CustomEvent('viewchange',{detail:'custom'}));
        }
    }
    advance(now){
        const a=this.aim;
        if(!a)return;
        const s=this.state;
        // Exponential response in milliseconds, independent of pointer event rate.
        const f=this.reduced.matches?1:1-Math.exp(-max(0,now-this.lastStep)/a.tau);
        this.lastStep=now;
        s.yaw+=(a.yaw-s.yaw)*f;
        s.pitch+=(a.pitch-s.pitch)*f;
        if(abs(a.yaw-s.yaw)+abs(a.pitch-s.pitch)<.0004){
            s.yaw=a.yaw;s.pitch=a.pitch;this.aim=null;
        }
        if(this.exhibit)return;
        const ease=t=>(t=bound(t,0,1),t*t*(3-2*t));
        if(s.inspect>0)s.inspect=min(s.inspect,1-ease((abs(angleGap(s.yaw,pi))+abs(s.pitch)-.55)*1.22));
        if(s.focus>0)s.focus=min(s.focus,1-ease((abs(angleGap(s.yaw,0))+abs(s.pitch)-.16)*1.31));
    }
    zoomBy(factor){
        if(this.exhibit)return;
        this.tween=null;this.state.zoom=bound(this.state.zoom*factor,.74,2.35);
        this.requestFrame();
    }
    // Let explicit input own the camera until release. Keep the current
    // pose as the first frame when returning to the slow exhibit movement.
    poseOnStage(pose,now,hover){
        if(!this.exhibit||!this.renderer||!this.visible||this.reduced.matches||
           this.pressed||this.dragging||this.aim||this.tween||now<this.holdUntil)return;
        const since=now-this.lastStageFrame;
        const cadence=this.cpu?(hover?33:49):(hover?0:1000/30-.9);
        if(since<cadence)return;
        const dt=this.lastStageFrame?min(72,since):16.67;
        this.lastStageFrame=now;
        this.onStage=true;
        const f=1-Math.exp(-dt/(hover?99:205));
        this.state.yaw+=(pose.yaw-this.state.yaw)*f;
        this.state.pitch+=(pose.pitch-this.state.pitch)*f;
        this.repaint();
    }
    pauseStage(reset){
        if(!this.exhibit)return;
        this.onStage=false;this.lastStageFrame=0;
        if(reset&&!this.pressed&&!this.dragging){
            this.holdUntil=0;this.aim=null;
            this.state.yaw=.33;this.state.pitch=.18;
        }
        this.requestFrame();
    }
    requestFrame(){if(!this.raf&&this.isConnected)this.raf=requestAnimationFrame(()=>{this.raf=0;this.repaint()})}
    repaint(){
        clearTimeout(this.timer);
        if(!this.renderer||document.hidden||!this.visible||!this.isConnected||!this.canvas.width)return;
        const now=performance.now();
        this.advance(now);
        const t=this.tween;
        if(t){
            const u=this.reduced.matches?1:bound((now-t.begin)/740,0,1);
            const v=u*u*u*(10+u*(-15+6*u));
            for(const k in t.to)this.state[k]=t.from[k]+v*(t.to[k]-t.from[k]);
            if(u>=1)this.tween=null;
        }
        const d=new Date(),sweep=this.hasAttribute('sweep')&&!this.reduced.matches;
        this.state.light=this.hasAttribute('light');
        this.state.moving=!!(this.onStage||this.tween||this.aim||this.dragging);
        if(this.exhibit&&this.wasMoving!==this.state.moving)this.toggleAttribute('moving',this.state.moving);
        this.renderer.render(this.state,angles(d,sweep));
        if(this.exhibit&&!this.renderer.asyncPaint)this.updateFootprint(this.state);
        const tm=d.toTimeString().slice(0,8);
        if(this.lastTime!==tm){
            this.lastTime=tm;
            this.setAttribute('aria-label','Gold dartboard watch, local time '+tm+(this.exhibit?'. Drag to tilt. Press Enter for the full view.':'. Arrow keys rotate, Home resets.'));
            this.dispatchEvent(new CustomEvent('timechange',{detail:tm}));
        }
        if(this.tween||this.aim)this.requestFrame();
        else if(!this.onStage)this.timer=setTimeout(()=>this.requestFrame(),sweep?31:max(1,1001+Math.floor(d.getTime()/1000)*1000-Date.now()));
    }
    updateFootprint(state){
        const c=this.cpuCanvas||this.canvas,mirror=this.parentNode.querySelector('.watch-reflection');
        if(!mirror||!c.width||!c.height)return;
        if(!this.sole){
            const {data,accessor}=this.model;
            const sole=[];
            for(const node of data.nodes)if(node.name==='Bracelet lower'){
                for(const prim of data.meshes[node.mesh].primitives){
                    const buf=accessor(prim.attributes.POSITION);
                    const pos=new Float32Array(buf.buffer,buf.byteOffset,buf.byteLength/4);
                    for(let i=0;i<pos.length;i+=9)if(pos[i+1]<-.03)
                        sole.push(pos[i]*1000,pos[i+1]*1000,pos[i+2]*1000+28);
                }
            }
            this.sole=new Float32Array(sole);
        }
        const a=c.width/c.height,{r,px,py,h}=frameFor(state,a);
        // Use just the lower bracelet for contact. This never feeds back into the camera.
        let heel=0;
        const sole=this.sole;
        for(let i=0;i<sole.length;i+=3){
            const x=sole[i],y=sole[i+1],z=sole[i+2];
            const f=dist/(dist-r[2]*x-r[5]*y-r[8]*z);
            heel=min(heel,(r[1]*x+r[4]*y+r[7]*z+py)*f);
        }
        const bottom=.5-heel/h;
        const middle=.5+(-4.77-20.4*(state.yaw-.33))/(a*h);
        const shell=this.parentNode;
        const pose=[c.width,c.height,state.yaw,state.pitch].join('/');
        if(pose===this.lastPose&&this.wasMoving===state.moving)return;
        this.wasMoving=state.moving;
        this.lastPose=pose;
        shell.style.setProperty('--heel',middle*100+'%');
        shell.style.setProperty('--ground',bottom*100+'%');
        // Only resample when at rest. Avoid a GPU readback on animation frames.
        if(this.refCentre==null||!state.moving||mirror.width!==Math.round(c.width*.44)){
            const H=Math.ceil(c.height*.19);
            mirror.width=Math.round(c.width*.44);
            mirror.height=Math.round(H*.44);
            const g=mirror.getContext('2d');
            g.setTransform(1,0,0,-1,0,mirror.height);
            g.drawImage(c,0,Math.round(c.height*bottom)-H,c.width,H,0,0,mirror.width,mirror.height);
            this.refCentre=middle;
        }
        mirror.style.left=(middle-this.refCentre)*100+'%';
    }
    disconnectedCallback(){
        clearTimeout(this.timer);cancelAnimationFrame(this.raf);this.raf=0;
        this.events.abort();this.io.disconnect();this.ro.disconnect();
        this.renderer?.destroy();this.model=null;this.renderer=null;
        if(this.cpuCanvas){this.cpuCanvas.remove();this.cpuCanvas=null;this.canvas.style.removeProperty('opacity')}
    }
}
if(!customElements.get('dart-watch'))customElements.define('dart-watch',DartWatch);
})();

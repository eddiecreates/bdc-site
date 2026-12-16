import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const startTrophy=async function(bytes){
const r=new T.WebGLRenderer({alpha:true,antialias:true});r.setSize(640,960,false);
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.73;
const scene=new T.Scene(),studio=new T.Scene(),ortho=new T.OrthographicCamera(-14.48/3,14.48/3,7.24,-7.24,.1,100);

let camera;
ortho.position.set(0,1.85,40);ortho.lookAt(0,-1.28,0);
const axis=new T.Vector3(0,1,0);
function project(x,y,z){const p=new T.Vector3(x,y,z).applyAxisAngle(axis,pivot.rotation.y).project(camera);return [(p.x+1)*50,(1-p.y)*50]}
function lens(mm){
 if(!mm){camera=ortho;camera.updateMatrixWorld();return}
 camera=new T.PerspectiveCamera(2*Math.atan(18/mm)*180/Math.PI,2/3,.1,180);
 if(mm===200){
 const angle=5.4*Math.PI/180,d=82.7;
 camera.position.set(0,-1.32+d*Math.sin(angle),d*Math.cos(angle));camera.lookAt(0,-1.32,0);camera.updateMatrixWorld();return}
 const f=mm/36;
 let lo=8,hi=100;
 for(let i=0;i<32;i++){
 const d=(lo+hi)/2;
 const h=f*(6.77/(d-2.68)+6.75/(d-.45));
 if(h>.88)lo=d;else hi=d
 }
 camera.position.set(0,-1.2,hi);
 camera.updateMatrixWorld();
 // Offset the sensor to keep the front lip on the same floor line.
 camera.setViewOffset(640,960,0,(.5+f*6.77/(hi-2.68)-.932)*960,640,960);
}
lens(200);

studio.background=new T.Color().setScalar(.016);
function panel(x,y,z,w,h,power){
const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({side:T.DoubleSide,color:new T.Color().setScalar(power)}));mesh.position.set(x,y,z);mesh.lookAt(0,0,0);studio.add(mesh)}
panel(-7,2,6,3,18,4);panel(7,3,3,1.9,18,4);panel(-5,4,-5,3,16,4);panel(4,1,-6,4,16,3);panel(0,10,1,13,5,4);panel(0,5,10,13,.85,5);panel(0,-4,9,9,.6,2);panel(0,-9,0,12,7,.45);panel(2,0,10,1.6,16,.12);
const pm=new T.PMREMGenerator(r);const target=pm.fromScene(studio,.015);scene.environment=target.texture;pm.dispose();
const model=(await new GLTFLoader().parseAsync(bytes,'')).scene;
model.traverse(o=>{if(o.isMesh&&o.material.name==='Obsidian'){o.material.flatShading=false;o.material.roughness=.61;o.material.metalness=.15}});const pivot=new T.Group();scene.add(pivot);pivot.add(model);
const c=document.createElement('canvas');c.width=1024;c.height=512;
const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=1;
const text=new T.Mesh(new T.PlaneGeometry(3.76,1.43),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,depthWrite:false,depthTest:true}));
text.position.set(0,-6.56,2.361);text.rotation.x=-.225;pivot.add(text);
const ctx=c.getContext('2d');
function label(name,week){ctx.setTransform(1,0,0,512/390,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#211305';ctx.textAlign='center';ctx.font='800 190px Kanit, sans-serif';let n=(name.trim()||'Winner').toUpperCase();ctx.font='800 '+Math.min(190,190*934/ctx.measureText(n).width)+'px Kanit,sans-serif';ctx.fillText(n,512,213,938);ctx.font='700 99px Kanit,sans-serif';if(week)ctx.fillText('WEEK '+week,512,333,900);tex.needsUpdate=true}
function draw(degrees){pivot.rotation.y=(18+degrees)*Math.PI/180;r.render(scene,camera)}
function dispose(){for(const root of [studio,scene])root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});tex.dispose();target.dispose();r.dispose()}
return {draw,label,lens,project,canvas:r.domElement,dispose}
}

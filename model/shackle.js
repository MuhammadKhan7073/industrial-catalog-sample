// Bow shackle, bolt type. Every shape here is our own geometry, built from the 1 in row of the sample table:
// A inside width 1.7, B pin 1.1, C inside length 3.7 (example numbers, no maker's part).
import {Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,BufferGeometry,Float32BufferAttribute,LatheGeometry,CylinderGeometry,TubeGeometry,BoxGeometry,PlaneGeometry,CatmullRomCurve3,Vector2,Vector3,MeshStandardMaterial,MeshPhysicalMaterial,MeshBasicMaterial,DirectionalLight,PMREMGenerator,CanvasTexture,BackSide,NeutralToneMapping,PCFShadowMap} from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const A=1.7,B=1.1,C=3.7,D=1,rod=D/2,pin=B/2,leg=A/2+rod,ear=1.15,out=A/2+D;
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

function grid(rows,cols,at,closed=true){
  const p=[],ix=[],n=closed?cols:cols+1;
  for(let i=0;i<=rows;i++)for(let j=0;j<n;j++)p.push(...at(i,j));
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c)}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;
}

function body(){
  const R=1.35+rod,cy=pin+C+rod-R,a=-20*Math.PI/180,q=[R*Math.cos(a),cy+R*Math.sin(a)],t=[-Math.sin(a),Math.cos(a)];
  const half=[];
  for(let i=0;i<12;i++)half.push([leg,.95*i/12]);
  const c=[[leg,.95],[leg,1.5],[q[0]-.55*t[0],q[1]-.55*t[1]],q];
  for(let i=0;i<26;i++){const u=i/26,v=1-u,w=[v*v*v,3*v*v*u,3*v*u*u,u*u*u];half.push([0,1].map(k=>w.reduce((s,x,m)=>s+x*c[m][k],0)))}
  for(let i=0;i<40;i++){const z=a+(Math.PI/2-a)*i/40;half.push([R*Math.cos(z),cy+R*Math.sin(z)])}
  const line=[...half,[0,cy+R],...half.slice().reverse().map(([x,y])=>[-x,y])],N=line.length-1;
  return grid(N,36,(i,j)=>{
    const [x,y]=line[i],p=line[Math.max(0,i-1)],n=line[Math.min(N,i+1)],l=Math.hypot(n[0]-p[0],n[1]-p[1]),tx=(n[0]-p[0])/l,ty=(n[1]-p[1])/l;
    const w=-2*Math.PI*j/36,rx=rod+.05*smooth(2.6,cy+R,y),rz=rx+(.98-rx)*(1-smooth(.45,1.75,y));
    return [x+ty*rx*Math.cos(w),y-tx*rx*Math.cos(w),rz*Math.sin(w)];
  });
}
const sideways=g=>g.rotateZ(-Math.PI/2);
function eye(x){
  const h=D/2,p=[[pin+.05,-h+.07],[pin+.12,-h]];
  for(let i=0;i<=8;i++){const w=i/8*Math.PI/2;p.push([ear-.2+.2*Math.sin(w),-h+.2-.2*Math.cos(w)])}
  for(let i=0;i<=8;i++){const w=i/8*Math.PI/2;p.push([ear-.2+.2*Math.cos(w),h-.2+.2*Math.sin(w)])}
  p.push([pin+.12,h],[pin+.05,h-.07],[pin+.05,-h+.07]);
  return toCreasedNormals(sideways(new LatheGeometry(p.map(q=>new Vector2(...q)),56)),.6).translate(x,0,0);
}
function hex(af,len,x0,two){
  const f=af/2,top=f*1.1547,cap=f*.95,dx=(top-cap)*.577,s=[[0,0],[0,cap]];
  for(let i=1;i<=6;i++)s.push([dx*i/6,cap+(top-cap)*i/6]);
  if(two)for(let i=6;i>=1;i--)s.push([len-dx*i/6,cap+(top-cap)*i/6]);else s.push([len,top]);
  s.push([len,two?cap:top],[len,0]);
  const g=grid(s.length-1,72,(i,j)=>{const w=2*Math.PI*j/72,k=((w%(Math.PI/3))+Math.PI/3)%(Math.PI/3)-Math.PI/6,r=Math.min(s[i][1],f/Math.cos(k));return[s[i][0],r*Math.cos(w),r*Math.sin(w)]});
  return toCreasedNormals(g,.5).translate(x0,0,0);
}
function thread(x0,len){
  const P=.125,n=Math.round(len/P*10),t=44;
  const g=grid(n+2,t,(i,j)=>{
    const x=Math.min(i,n)/n*len,w=2*Math.PI*j/t,u=((x/P-w/(2*Math.PI))%1+1)%1;
    let r=pin-.075*Math.min(1,1.25*Math.abs(2*u-1));r=Math.min(r,pin-.13+(len-x)*1.1);
    if(i===n+1)r*=.98;if(i===n+2)r=0;return[x,r*Math.cos(w),r*Math.sin(w)]});
  return toCreasedNormals(g,.7).translate(x0,0,0);
}
function split(x){
  const p=[[-.27,-.8],[-.1,-.64],[-.035,-.5],[-.035,.52],[-.1,.61],[-.16,.74],[-.115,.87],[0,.93],[.115,.87],[.16,.74],[.1,.61],[.035,.52],[.035,-.5],[.1,-.64],[.3,-.8]].map(([a,z])=>new Vector3(a,0,z));
  return new TubeGeometry(new CatmullRomCurve3(p,false,'centripetal'),120,.05,10).translate(x,0,0).rotateX(.5);
}

// Hot dip zinc: dull and mottled, never one flat grey. The pattern sits in the part itself, so no picture has to load.
const zinc=(o)=>{const m=new MeshStandardMaterial({color:0xb4bcbd,metalness:.86,roughness:.42,...o});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;
float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float zn(vec3 p){return .5*nn(p*2.3+7.)+.3*nn(p*6.1+3.)+.2*nn(p*17.);}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat zz=zn(vP+20.);roughnessFactor=clamp(roughnessFactor+(zz-.5)*.42,.2,.9);diffuseColor.rgb*=.86+.3*zz;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float hgt=.02*nn((vP+20.)*7.)+.0015*nn((vP+20.)*26.);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(hgt)*r1+dFdy(hgt)*r2);normal=normalize(abs(dt)*normal-gr);}`);
  };return m};

function studio(r){
  const s=new Scene(),add=(w,h,d,x,y,z,v)=>{const m=new Mesh(new BoxGeometry(w,h,d),new MeshBasicMaterial());m.material.color.setScalar(v);m.position.set(x,y,z);s.add(m);return m};
  const room=add(24,16,24,0,2,0,.32);room.material.side=BackSide;
  add(24,.1,24,0,-5.5,0,.1);add(9,.1,5,-1,9.5,2,9);add(.1,8,3.2,-11,3,3,8);add(.1,9,1.2,11,3,-1,7);add(3,7,.1,5,3,11,2.6);add(7,4,.1,-3,5,-11,3);
  add(.2,14,2.4,10.5,1,5,.015);add(3,14,.2,-4.5,1,10.5,.015);add(4,14,.2,4,1,-10.5,.015);
  const p=new PMREMGenerator(r),t=p.fromScene(s,.02).texture;p.dispose();return t;
}

window.shackle3d=(box,{auto=true}={})=>{
  const cv=document.createElement('canvas'),r=new WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  r.toneMapping=NeutralToneMapping;r.toneMappingExposure=1;r.shadowMap.enabled=true;r.shadowMap.type=PCFShadowMap;
  const s=new Scene(),cam=new PerspectiveCamera(27,1,.5,60),g=new Group();s.environment=studio(r);s.add(g);
  const galv=zinc(),paint=new MeshPhysicalMaterial({color:0xf0b400,roughness:.42,clearcoat:.55,clearcoatRoughness:.28}),bright=new MeshStandardMaterial({color:0xaab0b1,metalness:1,roughness:.34});
  const put=(geo,m)=>{const x=new Mesh(geo,m);x.castShadow=x.receiveShadow=true;g.add(x)};
  put(body(),galv);put(eye(leg),galv);put(eye(-leg),galv);
  const gap=.03,nut=.95,end=out+gap+nut;
  put(sideways(new CylinderGeometry(pin,pin,2*out+gap*2,48,1,true)),paint);put(hex(1.68,.7,-out-gap-.7,false),paint);
  put(hex(1.68,nut,out+gap,true),galv);put(thread(end-.1,.82),bright);put(split(end+.36),bright);
  const key=new DirectionalLight(0xffffff,1.5);key.position.set(-5,9,7);key.target.position.set(0,2,0);key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:2,far:22});key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=4;s.add(key,key.target);
  const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d'),f=x.createRadialGradient(64,64,4,64,64,64);f.addColorStop(0,'rgba(20,38,43,.5)');f.addColorStop(.45,'rgba(20,38,43,.2)');f.addColorStop(1,'rgba(20,38,43,0)');x.fillStyle=f;x.fillRect(0,0,128,128);
  const floor=new Mesh(new PlaneGeometry(8,3.8),new MeshBasicMaterial({map:new CanvasTexture(k),transparent:true,depthWrite:false,toneMapped:false}));floor.rotation.x=-Math.PI/2;floor.position.set(.3,-ear-.02,0);g.add(floor);
  let yaw=-.6,pitch=.2,v=0,on=auto,held=null,seen=true,raf=0,last=0;
  const draw=()=>{g.rotation.y=yaw;const d=16.2+5*Math.max(0,pitch-.2);cam.position.set(0,2.05+d*Math.sin(pitch),d*Math.cos(pitch));cam.lookAt(0,2.05,0);r.render(s,cam)};
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()};
  const step=t=>{raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(on)yaw+=dt*.32;else if(held===null){yaw+=v*dt;v*=Math.exp(-dt*4);if(Math.abs(v)<.01)v=0}draw();if(on||v)go()};
  const go=()=>{if(!raf&&seen&&!document.hidden)raf=requestAnimationFrame(step)};
  const stop=()=>{if(on){on=false;box.dispatchEvent(new Event('turnstop'))}};
  const tilt=p=>Math.max(-.12,Math.min(.95,p));
  let px=0,py=0,pt=0;
  cv.addEventListener('pointerdown',e=>{if(e.button)return;stop();held=e.pointerId;v=0;px=e.clientX;py=e.clientY;pt=e.timeStamp;cv.setPointerCapture(held)});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==held)return;const dx=(e.clientX-px)*.009,dt=Math.max(1,e.timeStamp-pt)/1000;yaw+=dx;v=v*.6+.4*dx/dt;if(e.pointerType==='mouse')pitch=tilt(pitch+(e.clientY-py)*.006);px=e.clientX;py=e.clientY;pt=e.timeStamp;go()});
  const drop=e=>{if(e.pointerId!==held)return;held=null;if(e.type==='pointercancel'||e.timeStamp-pt>80||!auto)v=0;v=Math.max(-4,Math.min(4,v));last=performance.now();go()};
  cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
  cv.addEventListener('keydown',e=>{const q={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(!q)return;e.preventDefault();stop();v=0;yaw+=q[0];pitch=tilt(pitch+q[1]);go()});
  cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','3D model of a bow shackle with bolt, nut and split pin. Turn it with the arrow keys.');
  cv.addEventListener('webglcontextlost',()=>{stop();cancelAnimationFrame(raf);ro.disconnect();cv.remove();box.dispatchEvent(new Event('modellost'))});
  const ro=new ResizeObserver(size);box.append(cv);size();ro.observe(box);
  new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;last=performance.now();go()}).observe(box);
  document.addEventListener('visibilitychange',()=>{last=performance.now();go()});
  last=performance.now();go();
  return {turn:t=>{on=t;v=0;last=performance.now();go()},pose:(a,b,w,h)=>{on=false;v=0;yaw=a;pitch=b;r.setPixelRatio(1);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw();return cv.toDataURL('image/webp',.84)},info:()=>r.info.render.triangles};
};

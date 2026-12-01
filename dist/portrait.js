import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { DRACOLoader } from './vendor/DRACOLoader.js';
import {portraitEnvironment} from './portrait-environment.js?v=12';
import {createPortraitScan} from './portrait-scan.js?v=25';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;

export function createPortrait(renderer, scene, canvas) {
 const group=new THREE.Group(),bust=new THREE.Group(),lights=new THREE.Group();group.add(bust,lights);scene.add(group);
 const hdr=portraitEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),environment=pmrem.fromEquirectangular(hdr).texture;pmrem.dispose();
 const key=new THREE.DirectionalLight(0xffe8d4,1.0);key.position.set(-3.5,4,5);lights.add(key,key.target);
 const fill=new THREE.DirectionalLight(0xccdfed,.8);fill.position.set(4,1,3);lights.add(fill);
 const rim=new THREE.DirectionalLight(0xe2eade,1.4);rim.position.set(2,3,-3);lights.add(rim);
 const follow=new THREE.SpotLight(0xffedda,12,24,1.05,1,2);follow.position.set(-1.2,2.8,5.8);follow.target.position.set(0,.7,0);lights.add(follow,follow.target);
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=256;const cx=glowCanvas.getContext('2d'),g=cx.createRadialGradient(128,128,4,128,128,128);g.addColorStop(0,'rgba(123,155,148,.36)');g.addColorStop(.5,'rgba(62,95,92,.12)');g.addColorStop(1,'rgba(20,32,30,0)');cx.fillStyle=g;cx.fillRect(0,0,256,256);
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glowCanvas),transparent:true,depthWrite:false,toneMapped:false}));glow.scale.set(14,12,1);glow.position.set(0,.5,-3);group.add(glow);
 const compact=matchMedia('(max-width: 760px), (pointer: coarse)').matches||navigator.connection?.saveData;
 canvas.dataset.portraitAsset=compact?'mobile':'desktop';
 let loaded=false,arrival=0,px=0,py=0,lx=0,ly=0;const materials=[];
 let model=null,tracer=null,scan=null,scanning=false,preparing=false,failed=false,active=false,section=0,drag=null,dragYaw=0,smoothedYaw=0,idle=0,previousS=-1;
 const quality=document.querySelector('#portrait-quality'),status=document.querySelector('#portrait-status'),controls=document.querySelector('#portrait-controls');
 quality.value=compact?'smooth':'high';
 function report(text,state){if(status.textContent!==text)status.textContent=text;canvas.dataset.renderMode=state;}
 function interact(){idle=0;canvas.dataset.pathSamples='0';tracer?.reset();}
 quality.addEventListener('change',()=>{interact();if(quality.value==='high')prepare();});
 canvas.addEventListener('pointerdown',e=>{if(!active||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,start:dragYaw};canvas.setPointerCapture(e.pointerId);interact();});
 canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){dragYaw=drag.start+(e.clientX-drag.x)/Math.max(320,innerWidth)*Math.PI*2;interact();}});
 function release(e){if(drag?.id===e.pointerId){drag=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);interact();}}
 canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',()=>{drag=null;});
 document.querySelector('#portrait-left').onclick=()=>{dragYaw-=Math.PI/4;interact();};
 document.querySelector('#portrait-right').onclick=()=>{dragYaw+=Math.PI/4;interact();};
 document.querySelector('#portrait-reset').onclick=()=>{dragYaw=0;interact();};
 async function prepare(){
  if(!model||compact||innerWidth<760||tracer||preparing||failed||quality.value!=='high')return;
  if(!renderer.extensions.has('EXT_color_buffer_float')){failed=true;quality.value='smooth';report('当前设备使用流畅画质 / Smooth','fallback');return;}
  preparing=true;report('正在准备高清光照 / Preparing','preparing');
  try{const {createPortraitTracer}=await import('./portrait-tracer.js?v=12');tracer=await createPortraitTracer(renderer,model,hdr,[key,fill,rim,follow]);}
  catch(error){failed=true;quality.value='smooth';console.warn('Path tracing unavailable; smooth portrait retained.',error);}
  finally{preparing=false;interact();}
 }
 function renderQuality(camera){
  if(!active||section>=.63||innerWidth<760||quality.value!=='high'){tracer?.reset();report('实时柔光 / Smooth','smooth');return;}
  if(!tracer){report(failed?'当前设备使用流畅画质 / Smooth':'正在准备高清光照 / Preparing',failed?'fallback':'preparing');return;}
  if(idle<1.25||drag||scanning){tracer.reset();report('停稳后细化光照 / Settle to refine','interactive');return;}
  try{
   if(!tracer.valid)tracer.capture(camera,bust);
   const result=tracer.render();canvas.dataset.pathSamples=String(result.samples);
   if(result.report)report(result.samples>=1024?'高清光照已完成 / Refined':result.compiling?'正在准备高清光照 / Preparing':'光线追踪细化中 / Refining','path-tracing');
  }catch(error){failed=true;quality.value='smooth';tracer.reset();report('当前设备使用流畅画质 / Smooth','fallback');console.warn('Path tracing stopped; smooth portrait retained.',error);}
 }

 const draco=new DRACOLoader().setDecoderPath('./vendor/draco/').setWorkerLimit(1);
 const promise=new GLTFLoader().setDRACOLoader(draco).loadAsync(compact?'./assets/hansen-portrait-mobile.glb?v=10':'./assets/hansen-portrait.glb?v=12').then(gltf=>{
  model=gltf.scene;model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const scale=5.2/size.y;model.scale.multiplyScalar(scale);model.position.sub(center.multiplyScalar(scale));
  model.traverse(o=>{if(!o.isMesh)return;for(const mat of(Array.isArray(o.material)?o.material:[o.material])){materials.push(mat);mat.transparent=true;mat.envMap=environment;mat.envMapIntensity=.65;mat.metalness=0;mat.roughness=Math.max(.55,mat.roughness);if(mat.normalScale)mat.normalScale.setScalar(.25);if(mat.map)mat.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());mat.needsUpdate=true;}});
  try{if(!compact)scan=createPortraitScan(model,bust,renderer,canvas,compact);}catch(error){console.warn('Scan layer unavailable; clear portrait retained.',error);}
  bust.add(model);loaded=true;canvas.dataset.portrait='ready';document.body.classList.add('portrait-ready');prepare();
 }).catch(error=>{console.warn('Portrait unavailable; model still retained.',error);canvas.dataset.portrait='fallback';document.body.classList.add('portrait-unavailable');}).finally(()=>draco.dispose());
 function update(s,dt,pointer,reduced,mobile,camera,time){
  section=s;active=s<.63;controls.hidden=!active;group.visible=s<.98;
  if(!group.visible){scan?.update(dt,false,camera);tracer?.reset();return;}
  // Frame-rate-independent follow, with a slower softbox response.
  // Touch keeps explicit drag/scroll control; hovering is a desktop interaction.
  const damping=1-Math.exp(-dt*5),lightDamping=1-Math.exp(-dt*2.8);
  const tx=reduced||mobile||pointer.touch?0:clamp(pointer.x,-1,1),ty=reduced||mobile||pointer.touch?0:clamp(pointer.y,-1,1);
  const moving=Math.abs(tx-px)>.002||Math.abs(ty-py)>.002||Math.abs(tx-lx)>.003||Math.abs(ty-ly)>.003||Math.abs(s-previousS)>.0001||Math.abs(dragYaw-smoothedYaw)>.002||arrival<1;
  if(moving)interact();else idle+=dt;previousS=s;
  smoothedYaw=mix(smoothedYaw,dragYaw,damping);
  if(idle>1.25){px=tx;py=ty;lx=tx;ly=ty;smoothedYaw=dragYaw;}
  px=mix(px,tx,damping);py=mix(py,ty,damping);lx=mix(lx,tx,lightDamping);ly=mix(ly,ty,lightDamping);arrival=loaded?Math.min(1,arrival+dt*1.6):0;
  // Close-up holds from .40 to .63 before the unchanged gallery transition.
  const orbit=ease(.02,.30,s),close=ease(.30,.42,s),exit=ease(.63,.98,s);
  const hoverWeight=(1-ease(.63,.85,s))*mix(1,.65,close);
  bust.rotation.y=reduced?-.08+dragYaw:-.08+Math.PI*2*orbit+px*.24*hoverWeight+smoothedYaw;
  bust.rotation.x=reduced?0:py*.07*hoverWeight;
  bust.position.set(0,mobile?-.25:0,-exit*5);bust.scale.setScalar(.96+arrival*.04);
  // Keep the face in frame; portrait-only close-ups are reduced on narrow screens.
  const wide=mobile?11.3:8.7,near=mobile?8.2:5.6,zoom=reduced?0:close;
  const transition=ease(.63,.85,s),camX=(mobile?0:.65)*(1-close)*(1-transition),camY=mix(mix(mobile?.2:.15,1.12,zoom),mobile?-.2:-.1,transition);
  // Counter-moving camera reveals actual depth. A small offset in its target
  // leaves the portrait drifting with the cursor while the HTML stays anchored.
  camera.position.set(camX-px*.95*hoverWeight,camY+(mobile?.45:.6)*(1-close)*(1-transition)+py*.42*hoverWeight,mix(mix(wide,near,zoom),mobile?22.5:9,transition));
  camera.lookAt(-px*.28*hoverWeight,camY+py*.13*hoverWeight,-.1*(1-transition));
  for(const mat of materials)mat.opacity=1-ease(.65,.97,s);
  // Stable energy and a wide penumbra avoid spotlight pumping across the face.
  key.position.set(-3.5+lx*.7,4-ly*.35,5);
  rim.position.set(2,3,-3);
  follow.position.set(lx*2.2-1.2,2.8-ly*.8,5.8);
  follow.intensity=12;
  glow.material.opacity=(1-exit)*.8;
  scanning=scan?.update(dt,active&&!reduced&&!mobile&&!compact&&!pointer.touch,camera)??false;
  if(scanning)interact();
 }
 return {group,promise,update,renderQuality};
}

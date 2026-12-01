import * as THREE from './vendor/three.module.js';

const TRAIL_COUNT=24;
export function scanResponse(speed){
 const t=Math.max(0,Math.min(1,(speed-60)/1140)),v=t*t*(3-2*t);
 return {strength:.06+.94*v,impulse:.010+.044*v,radius:.16+.26*v,fast:v};
}
const fieldGLSL=`
uniform vec4 uScanTrail[24];
uniform float uScanDrift[24];
uniform vec2 uScanViewport;
uniform float uScanActive;
vec3 scanFlow(vec2 p) {
 if(uScanActive < .001) return vec3(0.0);
 vec3 flow=vec3(0.0);
 for(int i=0;i<24;i++) {
  vec2 d=(p-uScanTrail[i].xy)*vec2(uScanViewport.x/uScanViewport.y,1.0);
  float value=exp(-dot(d,d)/.042)*uScanTrail[i].z;
  if(value>flow.z)flow=vec3(vec2(cos(uScanTrail[i].w),sin(uScanTrail[i].w))*uScanDrift[i],value);
 }
 return flow;
}
float scanField(vec2 p){return scanFlow(p).z;}`;

// Surface samples retain the model's UVs. No new texture or per-frame mesh
// raycast is needed, and the original mesh is never geometrically modified.
export function createPortraitScan(model,bust,renderer,canvas,compact) {
 const root=new THREE.Group();root.name='Transient portrait scan';bust.add(root);
 const trail=Array.from({length:TRAIL_COUNT},()=>new THREE.Vector4(4,4,0,0));
 const drift=new Float32Array(TRAIL_COUNT).fill(1);
 const uniforms={uScanDrift:{value:drift},uScanTrail:{value:trail},uScanViewport:{value:new THREE.Vector2()},uScanActive:{value:0},uScanPixelRatio:{value:1}};
 const simulations=[];
 const meshes=[];model.updateMatrixWorld(true);model.traverse(o=>{if(o.isMesh&&o.geometry.attributes.position)meshes.push(o)});
 const total=meshes.reduce((n,m)=>n+m.geometry.attributes.position.count,0);
 let seed=9127;
 const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),ab=new THREE.Vector3(),ac=new THREE.Vector3(),p=new THREE.Vector3(),n=new THREE.Vector3(),uv=new THREE.Vector2();
 for(const mesh of meshes){
  const geo=mesh.geometry,pos=geo.attributes.position,normal=geo.attributes.normal,tex=geo.attributes.uv,index=geo.index;
  const triangles=Math.floor((index?index.count:pos.count)/3),areas=new Float64Array(triangles);
  const vertex=i=>index?index.getX(i):i;
  let area=0;
  for(let t=0;t<triangles;t++){
   a.fromBufferAttribute(pos,vertex(t*3));b.fromBufferAttribute(pos,vertex(t*3+1));c.fromBufferAttribute(pos,vertex(t*3+2));
   area+=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length();areas[t]=area;
  }
  if(!area)continue;
  const count=Math.max(64,Math.round((compact?6000:16000)*pos.count/total));
  const positions=new Float32Array(count*3),normals=new Float32Array(count*3),uvs=new Float32Array(count*2),seeds=new Float32Array(count);
  const normalMatrix=new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for(let i=0;i<count;i++){
   const target=random()*area;let low=0,high=triangles-1;
   while(low<high){const mid=(low+high)>>>1;if(areas[mid]<target)low=mid+1;else high=mid;}
   const ids=[vertex(low*3),vertex(low*3+1),vertex(low*3+2)],r=Math.sqrt(random()),v=random(),weights=[1-r,r*(1-v),r*v];
   p.set(0,0,0);n.set(0,0,0);uv.set(0,0);
   for(let k=0;k<3;k++){
    p.addScaledVector(a.fromBufferAttribute(pos,ids[k]),weights[k]);
    if(normal)n.addScaledVector(a.fromBufferAttribute(normal,ids[k]),weights[k]);
    if(tex){uv.x+=tex.getX(ids[k])*weights[k];uv.y+=tex.getY(ids[k])*weights[k];}
   }
   p.applyMatrix4(mesh.matrixWorld).toArray(positions,i*3);n.applyMatrix3(normalMatrix).normalize().toArray(normals,i*3);uv.toArray(uvs,i*2);seeds[i]=random();
  }
  const pointsGeo=new THREE.BufferGeometry();
  pointsGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));pointsGeo.setAttribute('normal',new THREE.BufferAttribute(normals,3));pointsGeo.setAttribute('uv',new THREE.BufferAttribute(uvs,2));pointsGeo.setAttribute('aSeed',new THREE.BufferAttribute(seeds,1));
  const offsets=new Float32Array(count*3),velocities=new Float32Array(count*3),activity=new Float32Array(count),momentum=new Float32Array(count),coast=new Float32Array(count);
  pointsGeo.setAttribute('aOffset',new THREE.BufferAttribute(offsets,3).setUsage(THREE.DynamicDrawUsage));
  pointsGeo.setAttribute('aVelocity',new THREE.BufferAttribute(velocities,3).setUsage(THREE.DynamicDrawUsage));
  pointsGeo.setAttribute('aActivity',new THREE.BufferAttribute(activity,1).setUsage(THREE.DynamicDrawUsage));
  simulations.push({positions,normals,offsets,velocities,activity,momentum,coast,seeds,geometry:pointsGeo});
  const source=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
  const material=new THREE.ShaderMaterial({
   uniforms:{...uniforms,uMap:{value:source.map},uHasMap:{value:!!source.map},uColor:{value:source.color||new THREE.Color(1,1,1)}},
   transparent:true,depthWrite:false,depthTest:true,toneMapped:true,
   vertexShader:`${fieldGLSL}
    uniform float uScanPixelRatio;
    attribute vec3 aOffset; attribute vec3 aVelocity; attribute float aActivity;
    varying vec2 vDirection; varying float vStretch;
    attribute float aSeed; varying vec2 vUv; varying float vStrength;
    void main(){
     vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.0);
     vec3 norm=normalize(normalMatrix*normal);
     vec4 clip=projectionMatrix*mv;
     float field=aActivity;
     // Keep the face quiet; brighten grains once they separate from the surface.
     float separation=smoothstep(.035,.28,length(aOffset));
     vStrength=field*smoothstep(.0,.35,dot(norm,normalize(-mv.xyz)))*mix(.62,1.18,separation);
     mv=modelViewMatrix*vec4(position+aOffset,1.0);
     mv.xyz+=norm*.012;
     gl_Position=projectionMatrix*mv;
     vec2 motion=(modelViewMatrix*vec4(aVelocity,0.0)).xy;
     float speed=length(motion);
     vDirection=speed>.001?motion/speed:vec2(1.0,0.0);
     vStretch=1.0+min(speed*.95,3.4);
     gl_PointSize=(1.7+aSeed*1.1)*uScanPixelRatio*vStretch;
    }`,
   fragmentShader:`uniform sampler2D uMap;uniform bool uHasMap;uniform vec3 uColor;
    varying vec2 vUv;varying float vStrength;
    varying vec2 vDirection; varying float vStretch;
    void main(){
     // Soft round grains; short velocity-aligned streaks join the moving tail.
     vec2 q=(gl_PointCoord-.5)*2.0;q.y=-q.y;
     vec2 grain=vec2(dot(q,vDirection),dot(q,vec2(-vDirection.y,vDirection.x))*vStretch);
     float radius=dot(grain,grain);
     float edge=exp(-radius*1.0)*(1.0-smoothstep(.78,1.0,radius));
     float alpha=min(.94,edge*vStrength);if(alpha<.004)discard;
     vec3 color=uColor;if(uHasMap)color*=texture2D(uMap,vUv).rgb;
     color=mix(color,vec3(.72,.81,.77),.42);
     gl_FragColor=vec4(color,alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  const points=new THREE.Points(pointsGeo,material);points.renderOrder=2;root.add(points);
 }
 const patched=new Set();
 for(const mesh of meshes)for(const material of(Array.isArray(mesh.material)?mesh.material:[mesh.material])){
  if(patched.has(material))continue;patched.add(material);
  material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms);
   shader.fragmentShader=fieldGLSL+'\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float scan=scanField(gl_FragCoord.xy/uScanViewport*2.0-1.0);
    float rows=.5+.5*sin(gl_FragCoord.y*1.5);
    float luminance=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(luminance)*vec3(.9,1.02,.98),scan*.28);
    diffuseColor.rgb*=1.0-scan*rows*.16;
    diffuseColor.a*=1.0-scan*.30;`);
  };
  material.customProgramCacheKey=()=> 'hansen-soft-surface-scan-v4';material.needsUpdate=true;
 }
 let enabled=false,previous=null,inputAge=10,accumulator=0,live=false,slot=0;
 const target=new THREE.Vector2(),velocity=new THREE.Vector2();
 const raycaster=new THREE.Raycaster(),inverse=new THREE.Matrix4(),ray=new THREE.Ray();
 const force=new THREE.Vector3(),right=new THREE.Vector3(),up=new THREE.Vector3(),eye=new THREE.Vector3();
 const STEP=1/120;
 canvas.addEventListener('pointermove',e=>{
  if(!enabled||e.pointerType==='touch'){previous=null;return;}
  target.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
  if(previous){
   const elapsed=(e.timeStamp-previous.time)/1000;
   if(elapsed>0&&elapsed<.2){
    const vx=(e.clientX-previous.x)/elapsed,vy=-(e.clientY-previous.y)/elapsed;
    const weight=1-Math.exp(-elapsed*35);
    velocity.lerp(new THREE.Vector2(vx,vy).clampLength(0,2200),weight);
    inputAge=0;
   }else velocity.set(0,0);
  }
  previous={x:e.clientX,y:e.clientY,time:e.timeStamp};
 },{passive:true});
 const leave=()=>{previous=null;inputAge=10};
 canvas.addEventListener('pointerleave',leave);addEventListener('blur',leave);
 function update(dt,allow,camera){
  enabled=allow;inputAge+=dt;
  if(!allow){leave();velocity.set(0,0);}
  if(inputAge>.025)velocity.multiplyScalar(Math.exp(-dt*15));
  const speed=velocity.length(),pushing=allow&&speed>5,response=scanResponse(speed);
  for(const t of trail){t.z*=Math.exp(-dt*3);if(t.z<.003)t.z=0;}
  if(pushing){
   trail[slot].set(target.x,target.y,response.strength,0);slot=(slot+1)%TRAIL_COUNT;
  }
  if(!allow||(!pushing&&!live)){
   if(live)for(const sim of simulations){sim.offsets.fill(0);sim.velocities.fill(0);sim.activity.fill(0);sim.momentum.fill(0);sim.coast.fill(0);sim.geometry.attributes.aVelocity.needsUpdate=true;sim.geometry.attributes.aOffset.needsUpdate=true;sim.geometry.attributes.aActivity.needsUpdate=true;}
   if(!allow)trail.forEach(t=>t.z=0);
   live=false;accumulator=0;
  }else{
   bust.updateWorldMatrix(true,false);camera.updateWorldMatrix(true,false);
   inverse.copy(bust.matrixWorld).invert();raycaster.setFromCamera(target,camera);ray.copy(raycaster.ray).applyMatrix4(inverse);
   eye.copy(camera.position).applyMatrix4(inverse);
   right.setFromMatrixColumn(camera.matrixWorld,0).transformDirection(inverse);
   up.setFromMatrixColumn(camera.matrixWorld,1).transformDirection(inverse);
   // A smooth speed curve controls force and brush reach together.
   const impulse=response.impulse;
   force.copy(right).multiplyScalar(velocity.x*impulse).addScaledVector(up,velocity.y*impulse);
   const forceLength=force.length();
   accumulator=Math.min(accumulator+dt,STEP*8);let maxActivity=0;
   while(accumulator>=STEP){
    accumulator-=STEP;
    for(const sim of simulations){
     const {positions:r,normals:n,offsets:o,velocities:v,activity,momentum,coast,seeds}=sim;
     for(let i=0,j=0;i<activity.length;i++,j+=3){
      const x=r[j]+o[j],y=r[j+1]+o[j+1],z=r[j+2]+o[j+2];
      const dx=x-ray.origin.x,dy=y-ray.origin.y,dz=z-ray.origin.z;
      const along=dx*ray.direction.x+dy*ray.direction.y+dz*ray.direction.z;
      const distance=Math.max(0,dx*dx+dy*dy+dz*dz-along*along);
      const facing=n[j]*(eye.x-x)+n[j+1]*(eye.y-y)+n[j+2]*(eye.z-z)>0;
      const weight=pushing&&facing?Math.exp(-distance/response.radius):0;
      // Near-critical damping gives a slower, non-bouncy return; the outer
      // spring tightens progressively so repeated swipes cannot erase the face.
      // Remember each particle's fast-stroke impulse as the pointer slows.
      // This leaves a local tail, rather than changing all particles at once.
      momentum[i]=Math.max(momentum[i]*Math.exp(-STEP*.65),response.fast*weight);
      const carry=momentum[i],grain=seeds[i],variation=.78+.44*grain;
      const length=Math.hypot(o[j],o[j+1],o[j+2]);
      // More freedom while displaced, then near-critical damping close to
      // home: a visible inertial tail followed by a soft, non-bouncy settle.
      const returnDamping=4.4-(.5+carry*1.3)*THREE.MathUtils.smoothstep(length,.15,.8);
      // A new stroke can turn fresh grains immediately, while moving grains
      // retain their previous direction instead of snapping to the pointer.
      const particleSpeed=Math.hypot(v[j],v[j+1],v[j+2]);
      const alignment=forceLength*particleSpeed>.0001?(v[j]*force.x+v[j+1]*force.y+v[j+2]*force.z)/(forceLength*particleSpeed):1;
      const turning=1-THREE.MathUtils.smoothstep(alignment,-.2,.85);
      // Detached grains coast on their own velocity through a turn. Fresh
      // grains stay attached to the new stroke; no global direction switch.
      coast[i]=Math.max(0,coast[i]-STEP);
      if(coast[i]===0&&weight>.08&&turning*carry>.12&&particleSpeed>.35&&length>.1){
       coast[i]=.65+.45*carry;
      }
      const freedom=THREE.MathUtils.smoothstep(coast[i],0,.35);
      const steering=(1-.65*turning*carry*THREE.MathUtils.smoothstep(particleSpeed,.1,.7))*(1-.95*freedom);
      // Blend back into the existing soft return, retaining the outer bound.
      const spring=(4.2-carry)*(1-.72*freedom)+Math.max(0,length-(.75+.4*carry))*55;
      const damping=returnDamping*(1-freedom)+1.35*freedom;
      for(let k=0;k<3;k++){
       const base=k===0?force.x:k===1?force.y:force.z;
       // Stable grain variation and a small sideways curl: no per-frame noise.
       const side=(k===0?up.x:k===1?up.y:up.z)*velocity.x-(k===0?right.x:k===1?right.y:right.z)*velocity.y;
       const f=(base*variation*(1+.12*response.fast)+side*(grain-.5)*.004*response.fast)*steering;
       v[j+k]+=(f*weight-spring*o[j+k]-damping*v[j+k])*STEP;
       o[j+k]+=v[j+k]*STEP;
      }
      let energy=Math.hypot(o[j],o[j+1],o[j+2])+Math.hypot(v[j],v[j+1],v[j+2])*.10;
      if(energy<.001&&!weight){o[j]=o[j+1]=o[j+2]=v[j]=v[j+1]=v[j+2]=0;energy=0;momentum[i]=0;coast[i]=0;}
      activity[i]=Math.min(1,energy*2.5);maxActivity=Math.max(maxActivity,activity[i]);
     }
    }
   }
   live=maxActivity>0||pushing;
   for(const sim of simulations){sim.geometry.attributes.aVelocity.needsUpdate=true;sim.geometry.attributes.aOffset.needsUpdate=true;sim.geometry.attributes.aActivity.needsUpdate=true;}
  }
  const mask=Math.max(...trail.map(t=>t.z));uniforms.uScanActive.value=mask;root.visible=live;
  renderer.getDrawingBufferSize(uniforms.uScanViewport.value);uniforms.uScanPixelRatio.value=renderer.getPixelRatio();
  const active=live||mask>0;canvas.dataset.scan=active?'active':'clear';
  return active;
 }
 root.visible=false;
 return {update};
}

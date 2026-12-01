import * as THREE from './vendor/three.module.js';
// Linear HDR softboxes shared by raster and path tracing, with no network asset.
export function portraitEnvironment(){
 const w=512,h=256,data=new Float32Array(w*h*4),v=new THREE.Vector3();
 const boxes=[[-3,4,5,.24,3.4,0xffeadb],[4,2,3,.3,1.9,0xd9e9f5],[2,3,-4,.18,3,0xe9f1e8]]
  .map(([x,y,z,width,power,color])=>({direction:new THREE.Vector3(x,y,z).normalize(),width,power,color:new THREE.Color(color)}));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const phi=(x+.5)/w*Math.PI*2,theta=(y+.5)/h*Math.PI;
  v.set(-Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi));
  const i=(y*w+x)*4;data[i]=.12;data[i+1]=.13;data[i+2]=.14;data[i+3]=1;
  for(const b of boxes){const a=Math.exp(-(1-v.dot(b.direction))/b.width**2)*b.power;data[i]+=b.color.r*a;data[i+1]+=b.color.g*a;data[i+2]+=b.color.b*a;}
 }
 const texture=new THREE.DataTexture(data,w,h,THREE.RGBAFormat,THREE.FloatType);texture.mapping=THREE.EquirectangularReflectionMapping;texture.colorSpace=THREE.LinearSRGBColorSpace;texture.minFilter=texture.magFilter=THREE.LinearFilter;texture.needsUpdate=true;return texture;
}

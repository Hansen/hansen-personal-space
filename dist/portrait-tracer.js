import * as THREE from './vendor/three.module.js';
import { WebGLPathTracer, DenoiseMaterial, FullScreenQuad, GenerateMeshBVHWorker } from './vendor/pathtracer.js';

// BVH is built once in a worker. Move the camera and lighting into the fixed
// model's coordinates instead of rebuilding 800k triangles on every turn.
export async function createPortraitTracer(renderer, model, environment, sources) {
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
 scene.environment=environment;scene.environmentIntensity=.65;scene.background=null;
 const copy=model.clone(true);copy.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=false;o.material.opacity=1;o.material.envMap=null;}});scene.add(copy);
 const lights=sources.map(source=>{const light=source.clone();scene.add(light);if(light.target){light.target=new THREE.Object3D();scene.add(light.target);}return light;});
 const tracer=new WebGLPathTracer(renderer),worker=new GenerateMeshBVHWorker();
 tracer.setBVHWorker(worker);tracer.bounces=10;tracer.transmissiveBounces=4;tracer.filterGlossyFactor=.3;
 tracer.textureSize.set(4096,4096);tracer.tiles.set(3,3);tracer.renderDelay=0;tracer.dynamicLowRes=false;
 tracer.renderToCanvas=false;tracer.rasterizeScene=false;tracer.renderScale=1;
 const denoise=new DenoiseMaterial({transparent:true,blending:THREE.NormalBlending,depthWrite:false,depthTest:false,sigma:3,kSigma:1,threshold:.25});
 const quad=new FullScreenQuad(denoise),inverse=new THREE.Matrix4(),q=new THREE.Quaternion(),scale=new THREE.Vector3();
 try {await tracer.setSceneAsync(scene,camera);} catch(e){tracer.dispose();quad.dispose();denoise.dispose();throw e;} finally {worker.dispose();}
 let valid=false,frames=0;
 function capture(sourceCamera,bust){
  bust.updateWorldMatrix(true,false);sourceCamera.updateWorldMatrix(true,false);inverse.copy(bust.matrixWorld).invert();
  camera.copy(sourceCamera,false);camera.matrixWorld.multiplyMatrices(inverse,sourceCamera.matrixWorld);camera.matrixWorld.decompose(camera.position,camera.quaternion,scale);camera.scale.set(1,1,1);camera.updateMatrixWorld(true);
  inverse.decompose(new THREE.Vector3(),q,scale);scene.environmentRotation.setFromQuaternion(q);
  sources.forEach((source,i)=>{source.updateWorldMatrix(true,false);source.getWorldPosition(lights[i].position).applyMatrix4(inverse);lights[i].intensity=source.intensity;if(source.target){source.target.updateWorldMatrix(true,false);source.target.getWorldPosition(lights[i].target.position).applyMatrix4(inverse);}});
  scene.updateMatrixWorld(true);tracer.updateCamera();tracer.updateLights();tracer.updateEnvironment();valid=true;
 }
 function reset(){if(valid){tracer.reset();valid=false;}}
 function render(){
  tracer.pausePathTracing=tracer.samples>=1024;
  tracer.renderSample();
  if(tracer.samples>=16){
   denoise.map=tracer.target.texture;denoise.opacity=Math.min(1,(tracer.samples-16)/80);
   // Reduce filtering as the image converges, preserving source facial detail.
   const convergence=Math.min(1,Math.max(0,(tracer.samples-64)/448));
   const smoothing=convergence*convergence*(3-2*convergence);
   denoise.sigma=3-2.2*smoothing;denoise.threshold=.25-.195*smoothing;
   const clear=renderer.autoClear;renderer.autoClear=false;quad.render(renderer);renderer.autoClear=clear;
  }
  frames++;
  return {samples:Math.floor(tracer.samples),report:frames%30===0,compiling:tracer.isCompiling};
 }
 return {capture,reset,render,get valid(){return valid;}};
}

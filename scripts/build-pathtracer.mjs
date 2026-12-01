import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';
// Keep a single Three.js instance and host every runtime dependency locally.
const three = { name:'local-three', setup(b){b.onResolve({filter:/^three$/},()=>({path:'./three.module.js',external:true}));} };
await build({stdin:{contents:`export { WebGLPathTracer, DenoiseMaterial } from 'three-gpu-pathtracer'; export { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'; export { GenerateMeshBVHWorker } from 'three-mesh-bvh/src/workers/GenerateMeshBVHWorker.js';`,resolveDir:process.cwd()},bundle:true,format:'esm',minify:true,legalComments:'linked',outfile:'dist/vendor/pathtracer.js',plugins:[three]});
await build({entryPoints:['node_modules/three-mesh-bvh/src/workers/generateMeshBVH.worker.js'],bundle:true,format:'esm',minify:true,legalComments:'linked',outfile:'dist/vendor/generateMeshBVH.worker.js',plugins:[three]});
for(const name of ['three-gpu-pathtracer','three-mesh-bvh']) await copyFile(`node_modules/${name}/LICENSE`,`dist/vendor/LICENSE-${name}.txt`);

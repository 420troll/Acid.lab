const assert=require('node:assert/strict');
const {LiquidEngine}=require('./liquid-engine.js');
const sum=a=>a.reduce((s,n)=>s+n,0);
for(const n of [96,128,192,256]){
 const e=new LiquidEngine(n,123);e.seedDish();const start=sum(e.phi);
 const original=e.phi.slice(),t=performance.now();
 for(let i=0;i<90;i++){
  e.step(1/45,[{x:.44,y:.55,mode:'press',radius:.12,press:.7,vx:.03,vy:-.03,swirl:0},{x:.64,y:.36,mode:'stir',radius:.10,press:.45,vx:-.12,vy:.22,swirl:.2}]);
 }
 const mass=sum(e.phi),drift=Math.abs(mass-start)/start;
 assert.ok(drift<.04,'oil-area drift '+drift);
 for(const f of [e.u,e.v,e.phi,e.r,e.g,e.b,e.gap])assert.ok(f.every(Number.isFinite),'non-finite field');
 assert.ok(e.phi.every(v=>v>=0&&v<=1));
 assert.ok(e.phi.some((v,i)=>Math.abs(v-original[i])>.3),'no visible phase displacement');
 assert.ok(e.gap.some(v=>v>.4),'squeeze-depth response missing');
 const oil=new Uint8Array(n*n*4),depth=new Uint8Array(n*n*4);e.pack(oil,depth);assert.ok(oil.some((v,i)=>i%4===3&&v>150));
 assert.equal(depth[3],0,'dish-corner mask should be clear');
 console.log(n+'²: '+((performance.now()-t)/90).toFixed(2)+' ms/step; '+(drift*100).toFixed(3)+'% phase-area drift');
 e.clear();assert.equal(sum(e.phi),0);
}
console.log('PASS: dual-touch motion, finite bounded fields, approximate phase-area preservation, squeeze depth, packing, drain.');

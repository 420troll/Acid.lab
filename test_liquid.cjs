const assert=require('node:assert/strict');
const {LiquidEngine}=require('./liquid-engine.js');
const sum=a=>a.reduce((s,n)=>s+n,0);
for(const n of [96,128,192,256]){
 const e=new LiquidEngine(n,123);e.seedDish();const start=sum(e.phi);
 const initial=e.beads.map(b=>b.x);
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
 assert.ok(e.beads.some((b,i)=>Math.abs(b.x-initial[i])>.05),'air should move with flow');
 for(const plane of [1,2])assert.ok(depth.some((v,i)=>i%4===plane&&v>128),'empty bubble plane');
 assert.equal(depth[3],0,'dish-corner mask should be clear');
 console.log(n+'²: '+((performance.now()-t)/90).toFixed(2)+' ms/step; '+(drift*100).toFixed(3)+'% phase-area drift');
 e.clear();assert.equal(sum(e.phi),0);e.pack(oil,depth);assert.ok(!depth.some((v,i)=>i%4!==3&&v));
}
console.log('PASS: dual-touch motion, finite bounded fields, approximate phase-area preservation, squeeze depth, packing, drain.');

{
 const dish=new LiquidEngine(96);dish.seedDish();
 Object.assign(dish,{strength:1.3,flow:.019,viscosity:.93,tension:.65});
 for(let i=0;i<540;i++){
  const a=i*.09;
  dish.step(1/45,[{mode:'stir',x:.5+.22*Math.cos(a),y:.5+.22*Math.sin(a),vx:-.9*Math.sin(a),vy:.9*Math.cos(a),radius:.11,swirl:1,press:.7},{mode:'press',x:.48,y:.51,radius:.12,press:.85,vx:0,vy:0,swirl:0}]);
 }
 let chroma=0,area=0;
 for(const j of dish.active){
  const rgb=[dish.r[j],dish.g[j],dish.b[j]];
  assert.ok(Math.max(...rgb)<=dish.phi[j]+1e-6);
  chroma+=Math.max(...rgb)-Math.min(...rgb);
  area+=dish.phi[j]>.38;
 }
 assert.ok(chroma>550 && area>1000);
 console.log('PASS 12s stir and squeeze',area,'oil cells',Math.round(chroma),'summed chroma');
}

{
 const tray=new LiquidEngine(160);
 tray.seedDish();tray.flow=.0192;
 tray.impulse(.45,.47,.15,.2,-.12,.12,.25);
 for(let i=0;i<60;i++)tray.step();
 const fields=[tray.phi,tray.r,tray.g,tray.b];
 const settled=fields.map(f=>f.slice());
 const points=tray.beads.map(b=>[b.x,b.y]);
 for(let i=0;i<45*60;i++)tray.step();
 fields.forEach((f,i)=>assert.deepEqual(f,settled[i]));
 for(const plane of [1,2])assert.ok(tray.beads.some((b,i)=>b.plane===plane&&Math.abs(b.x-points[i][0])>1));
 tray.flow=0;
 const still=tray.beads.map(b=>[b.x,b.y]);
 for(let i=0;i<45;i++)tray.step();
 tray.beads.forEach((b,i)=>assert.ok(Math.hypot(b.x-still[i][0],b.y-still[i][1])<1e-6));
 tray.step(1/45,[{mode:'press',x:.48,y:.51,radius:.12,press:.85,vx:0,vy:0,swirl:0}]);
 assert.notDeepEqual(tray.phi,settled[0]);
 console.log('PASS 60s stable oil, two drifting bubble layers, drift off and touch wake');
}
{
 const tray=new LiquidEngine(128);
 tray.seedDish();tray.strength=.54;
 const touch={id:7,x:.51,y:.5,mode:'press',radius:.11,press:.5,vx:0,vy:0,swirl:0};
 for(let i=0;i<130;i++)tray.step(1/45,[touch]);
 const held=tray.phi.slice();
 for(let i=0;i<120;i++)tray.step(1/45,[touch]);
 assert.deepEqual(tray.phi,held,'stationary pressure must stop pumping');
 assert.ok(tray.gap.some(x=>x>.1));
 for(let i=0;i<180;i++)tray.step();
 assert.ok(tray.gap.every(x=>x<.001));
 assert.ok(tray.phi.every(Number.isFinite));
 assert.equal(tray.squeeze.size,0);
 console.log('PASS static press, release and plate recovery');
}
{
 const e=new LiquidEngine(160);e.flow=.0192;
 const bead=(x,plane,vx,ink)=>({x,y:80,plane,vx,vy:0,ink,r:3,phase:0});
 const a=bead(78,1,2,1),b=bead(82,1,-2,2);
 e.beads=[a,b];e.moveBeads(1/45);
 assert.ok(b.x-a.x>4 && b.vx>a.vx,'impact should separate beads');
 const c=bead(80,2,0,3),d=bead(80,1,0,2);
 e.beads=[c,d];e.moveBeads(1/45);
 assert.ok(Math.abs(c.x-d.x)<.1,'different planes should pass through');
 const oil=new Uint8Array(160*160*4),dep=new Uint8Array(oil.length);
 e.pack(oil,dep);
 assert.equal(dep[4*(80*160+80)+3]&15,14,'independent inks at crossing');
 e.beads=[bead(76,1,0,1),bead(84,1,0,0)];
 for(let i=0;i<50;i++)e.moveBeads(1/45);
 assert.ok(e.beads[1].x-e.beads[0].x<7.7,'nearby pair should gather');
 e.seedDish();
 for(let i=0;i<450;i++){e.time+=1/45;e.moveBeads(1/45)}
 for(const b of e.beads)assert.ok(Math.hypot(b.x-e.center,b.y-e.center)+b.r<=e.radius+1e-6);
 assert.ok(e.beads.some(b=>b.vx>0)&&e.beads.some(b=>b.vx<0));
 console.log('PASS bubble bounce, adhesion, crossing, ink channels, dish bounds and mixed drift');
}

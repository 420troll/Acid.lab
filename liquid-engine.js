/* Original 2-D liquid-light model: advected phase and pigment, approximate
   pressure projection, viscosity drag, surface tension and squeeze flow. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
class LiquidEngine {
 constructor(n=128,seed=419){
  this.n=n;this.count=n*n;this.radius=n*.475;this.center=(n-1)/2;
  this.mask=new Uint8Array(this.count);this.active=[];this.seed=seed>>>0;
  for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){let i=y*n+x;if(Math.hypot(x-this.center,y-this.center)<=this.radius){this.mask[i]=1;this.active.push(i);}}
  const field=()=>new Float32Array(this.count);
  this.u=field();this.v=field();this.tmpU=field();this.tmpV=field();this.p=field();this.q=field();this.div=field();this.phi=field();this.r=field();this.g=field();this.b=field();this.gap=field();
  this.scratch=[field(),field(),field(),field()];this.lap=field();
  this.viscosity=.48;this.tension=.55;this.strength=.8;this.flow=.10;this.mass=0;this.steps=0;this.time=0;
  this.quality=9;this.clear();
 }
 random(){this.seed=(1664525*this.seed+1013904223)>>>0;return this.seed/4294967296;}
 clear(){this.squeeze=new Map();this.rest=0;this.beads=[];for(const f of [this.u,this.v,this.phi,this.r,this.g,this.b,this.gap])f.fill(0);this.mass=0;this.steps=0;this.time=0;}
 seedDish(){
  this.clear();
  const colors=[[.08,.83,.97],[.95,.20,.04],[.85,.035,.25],[.24,.88,.08],[.18,.13,.96],[.92,.65,.04]];
  for(let j=0;j<24;j++){let a=j*2.39996,d=.09+.31*Math.sqrt(j/23),x=.5+Math.cos(a)*d,y=.5+Math.sin(a)*d;let radius=j<4?.07+.025*this.random():.015+.037*this.random();this.drop(x,y,radius,colors[j%colors.length]);}
  for(let j=0;j<4;j++)this.impulse(.25+.5*this.random(),.25+.5*this.random(),.18,(this.random()-.5)*.4,(this.random()-.5)*.4,0,0);
 }
 sample(f,x,y){
  const n=this.n,c=this.center,dx=x-c,dy=y-c,dist=Math.hypot(dx,dy);
  if(dist>this.radius-1.42){let k=(this.radius-1.42)/dist;x=c+dx*k;y=c+dy*k;}
  x=clamp(x,1,n-2.001);y=clamp(y,1,n-2.001);const ix=x|0,iy=y|0,a=x-ix,b=y-iy,i=iy*n+ix;
  return (f[i]*(1-a)+f[i+1]*a)*(1-b)+(f[i+n]*(1-a)+f[i+n+1]*a)*b;
 }
 drop(x,y,radius,color){
  // Cluster entrained air around dye drops. Keep the solver's RNG independent.
  const n=this.n,cx=x*(n-1),cy=y*(n-1),r=Math.max(2,radius*n),r2=r*r;
  let seed=(cx*132947+cy*86207+this.steps)>>>0;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let k=0;k<29;k++){
   const angle=6.283*rand(),dist=r*(.45+1.75*rand()),size=n*(.005+.018*rand()**3);
   const bx=cx+Math.cos(angle)*dist,by=cy+Math.sin(angle)*dist;
   if(Math.hypot(bx-this.center,by-this.center)+size<this.radius)
    this.beads.push({x:bx,y:by,r:size,plane:rand()<.65?1:2,phase:rand()*6.283,ink:k%4,vx:0,vy:0});
  }
  if(this.beads.length>720)this.beads.splice(0,this.beads.length-720);
  for(let yy=Math.max(1,Math.floor(cy-r-2));yy<=Math.min(n-2,Math.ceil(cy+r+2));yy++) for(let xx=Math.max(1,Math.floor(cx-r-2));xx<=Math.min(n-2,Math.ceil(cx+r+2));xx++){
   const i=yy*n+xx;if(!this.mask[i])continue;const d=Math.hypot(xx-cx,yy-cy);
   const a=clamp((r-d)/1.5+.5,0,1);if(!a)continue;const old=this.phi[i],mix=(1-old)*a,paint=a;this.phi[i]=old+mix;
   this.r[i]=this.r[i]*(1-paint)+color[0]*paint;this.g[i]=this.g[i]*(1-paint)+color[1]*paint;this.b[i]=this.b[i]*(1-paint)+color[2]*paint;
   this.mass+=mix;
  }
 }
 impulse(x,y,radius,vx,vy,press=0,swirl=0,gapStrength=press){
  this.rest=0;
  const n=this.n,cx=x*(n-1),cy=y*(n-1),r=Math.max(2,radius*n),r2=r*r,range=r*2;
  for(let yy=Math.max(1,Math.floor(cy-range));yy<=Math.min(n-2,Math.ceil(cy+range));yy++)for(let xx=Math.max(1,Math.floor(cx-range));xx<=Math.min(n-2,Math.ceil(cx+range));xx++){
   const i=yy*n+xx;if(!this.mask[i])continue;let dx=xx-cx,dy=yy-cy,d2=dx*dx+dy*dy;if(d2>range*range)continue;
   const w=Math.exp(-d2/(r2)),dist=Math.sqrt(d2)+.5,radial=press*.75*w*Math.min(1,dist/r);
   this.u[i]+=n*this.strength*(vx*w+radial*dx/dist-swirl*w*dy/r);
   this.v[i]+=n*this.strength*(vy*w+radial*dy/dist+swirl*w*dx/r);
   this.gap[i]=Math.max(this.gap[i],Math.min(.92,gapStrength*1.65*w));
  }
 }
 boundary(){
  const n=this.n,c=this.center;for(const i of this.active){let x=i%n,y=(i/n)|0,dx=x-c,dy=y-c,d=Math.hypot(dx,dy);if(d>this.radius-2){let dot=(this.u[i]*dx+this.v[i]*dy)/(d*d);if(dot>0){this.u[i]-=dot*dx;this.v[i]-=dot*dy;}}}
 }
 project(){
  const n=this.n,m=this.mask,u=this.u,v=this.v,p=this.p,q=this.q;this.p.fill(0);this.q.fill(0);
  for(const i of this.active)this.div[i]=-.5*((m[i+1]?u[i+1]:0)-(m[i-1]?u[i-1]:0)+(m[i+n]?v[i+n]:0)-(m[i-n]?v[i-n]:0));
  for(let j=0;j<this.quality;j++){
   for(const i of this.active){let k=m[i-1]+m[i+1]+m[i-n]+m[i+n];q[i]=(this.div[i]+p[i-1]+p[i+1]+p[i-n]+p[i+n])/Math.max(k,1);}
   p.set(q);
  }
  for(const i of this.active){u[i]-=.5*((m[i+1]?p[i+1]:p[i])-(m[i-1]?p[i-1]:p[i]));v[i]-=.5*((m[i+n]?p[i+n]:p[i])-(m[i-n]?p[i-n]:p[i]));}
  this.boundary();
 }
 step(dt=1/45,touches=[]){
  dt=clamp(dt,.001,.035);let n=this.n,c=this.center,m=this.mask,phi=this.phi,u=this.u,v=this.v,gap=this.gap;
  this.steps++;this.time+=dt;
  // Local compliant gap. Only a change of depth displaces liquid.
  for(const q of this.squeeze.values())q.target=0;
  let active=false;
  touches.forEach((t,index)=>{
   if(t.mode!=='press'){active=true;return}
   const id=t.id??index;
   const q=this.squeeze.get(id)||{depth:0};
   q.target=clamp(t.press*this.strength,0,.9);
   q.touch=t;this.squeeze.set(id,q);
   if(Math.abs(t.vx)+Math.abs(t.vy)>.001)active=true;
  });
  for(const [id,q] of this.squeeze){
   const target=q.target;
   q.change=(target-q.depth)*(1-Math.exp(-dt*(target>q.depth?12:6)));
   q.depth+=q.change;
   if(Math.abs(q.change)>.0001)active=true;
   if(!target&&q.depth<.0001)this.squeeze.delete(id);
  }
  this.rest=active?0:this.rest+dt;
  // A level tray has no continuous drive. Stop resampling a settled interface.
  if(this.rest>=1.2){
   if(this.rest-dt<1.2){u.fill(0);v.fill(0);if(!this.squeeze.size)gap.fill(0);}
   this.moveBeads(dt);return;
  }
  const settle=Math.min(1,this.rest/1.2);
  // Ink-dependent drag and a curvature-inspired interfacial force oppose excessive stretching.
  for(const i of this.active){let center=phi[i];this.lap[i]=(m[i-1]?phi[i-1]:center)+(m[i+1]?phi[i+1]:center)+(m[i-n]?phi[i-n]:center)+(m[i+n]?phi[i+n]:center)-4*center;}
  for(const i of this.active){
   const drag=Math.exp(-dt*(.65+this.viscosity*(1+3*phi[i])+12*settle));
   const cap=this.tension*this.lap[i]*17*(1-settle);
   u[i]=u[i]*drag+dt*cap*.5*(phi[i+1]-phi[i-1]);
   v[i]=v[i]*drag+dt*cap*.5*(phi[i+n]-phi[i-n]);
   gap[i]*=Math.exp(-dt*2.5);
  }
  const resting=this.rest;
  for(const touch of touches){
   const press=0,blow=touch.mode==='blow'?touch.press*dt*3:0;
   this.impulse(touch.x,touch.y,touch.radius,touch.vx*dt*3,touch.vy*dt*3,press+blow,touch.mode==='stir'?touch.swirl*dt:0);
  }
  this.rest=resting;
  this.project();
  // Semi-Lagrangian flow transport: velocities and pigment retain momentum.
  for(const i of this.active){let x=i%n,y=(i/n)|0,px=x-clamp(u[i],-n*2,n*2)*dt,py=y-clamp(v[i],-n*2,n*2)*dt;
   this.tmpU[i]=this.sample(u,px,py);this.tmpV[i]=this.sample(v,px,py);
  }
  u.set(this.tmpU);v.set(this.tmpV);this.project();
  // Thin-plate squeeze flow is deliberately applied after the divergence-free
  // projection: a moving vertical gap introduces planar displacement.
  const elapsed=this.rest;
  for(const q of this.squeeze.values()){
   const t=q.touch;
   this.impulse(t.x,t.y,t.radius,0,0,q.change*(q.change>0?.78:.23)/Math.max(.1,this.strength),0,q.depth*.56);
  }
  this.rest=elapsed;
  for(const t of touches)if(t.mode==='blow')this.impulse(t.x,t.y,t.radius,0,0,t.press*dt*2.4,0,0);
  const fs=[phi,this.r,this.g,this.b],dest=this.scratch;
  let total=0;
  for(const i of this.active){
   const x=i%n,y=(i/n)|0,px=x-clamp(u[i],-n*2,n*2)*dt,py=y-clamp(v[i],-n*2,n*2)*dt;
   const f=clamp(this.sample(phi,px,py),0,1);
   // Phase separation rather than smoke-like dye diffusion. Restore some sharpness.
   const sharp=clamp(f+dt*(1-settle)*(5+this.tension*6)*f*(1-f)*(2*f-1),0,1);
   dest[0][i]=sharp;this.lap[i]=f;total+=sharp;
   for(let j=1;j<4;j++)dest[j][i]=clamp(this.sample(fs[j],px,py),0,1);
  }
  // Correct approximate mass drift gently, concentrating correction at interfaces.
  const error=this.mass-total;let weight=0;for(const i of this.active){const f=dest[0][i];weight+=f*(1-f);}
  const correction=clamp(error/Math.max(weight,1),-.72,.72);
  // Keep RGB premultiplied by oil fraction through sharpening and mass correction.
  for(const i of this.active){
   const f=dest[0][i],a=dest[0][i]=clamp(f+correction*f*(1-f),0,1);
   const scale=a/Math.max(this.lap[i],1e-12);
   for(let j=1;j<=3;j++)dest[j][i]=Math.min(a,dest[j][i]*scale);
  }
  for(let j=0;j<4;j++)fs[j].set(dest[j]);
  this.moveBeads(dt);
 }
 moveBeads(dt){
  const {u,v,center:c,n,beads}=this;
  if(!this.flow&&this.rest>=1.2)return;
  // A local current plus a small individual wander. Velocity relaxes through drag.
  const drag=1-Math.exp(-dt*5),flow=this.flow*n,clock=this.time;
  const bins=this.bins??=new Int16Array(2*16*16);
  bins.fill(-1);
  for(let i=0;i<beads.length;i++){
   const b=beads[i],x=(b.x-c)/n,y=(b.y-c)/n;
   const t=clock*.36+b.plane*2.1,dir=b.plane===1?1:-.76;
   const dx=flow*(.49*Math.sin(16*y+t)+.31*Math.cos(b.phase+clock*.67)-dir*y*.48);
   const dy=flow*(.45*Math.cos(15*x-t)+.32*Math.sin(b.phase+clock*.51)+dir*x*.48);
   b.vx+=(dx-b.vx)*drag;b.vy+=(dy-b.vy)*drag;
   const speed=b.plane===1?.94:.58;
   b.x+=dt*(b.vx+speed*this.sample(u,b.x,b.y));
   b.y+=dt*(b.vy+speed*this.sample(v,b.x,b.y));
   // Find neighbours on this glass only. Bin width exceeds the interaction range.
   const gx=1+clamp(Math.floor(b.x*13/n),0,12),gy=1+clamp(Math.floor(b.y*13/n),0,12);
   const cell=gx+gy*16+(b.plane-1)*256;
   for(let row=cell-16;row<=cell+16;row+=16)for(let bin=row-1;bin<=row+1;bin++){
    for(let j=bins[bin];j>=0;j=beads[j].next){
     const a=beads[j],R=a.r+b.r;
     let X=b.x-a.x,Y=b.y-a.y;
     const rr=X*X+Y*Y;
     if(rr>2.56*R*R)continue;
     const dist=Math.sqrt(rr);
     if(dist<1e-7){X=1;Y=0}else{X/=dist;Y/=dist}
     const wa=b.r*b.r/(a.r*a.r+b.r*b.r),wb=1-wa;
     const rel=(b.vx-a.vx)*X+(b.vy-a.vy)*Y;
     let impulse;
     if(dist<R){
      // Compliant contacts separate gently. Smaller beads move farther.
      const shift=(R-dist)*Math.min(.62,dt*20);
      a.x-=shift*wa*X;a.y-=shift*wa*Y;b.x+=shift*wb*X;b.y+=shift*wb*Y;
      impulse=-1.23*Math.min(0,rel)+Math.min(.014*n,(R-dist)*2);
     }else{
      const falloff=(1.6-dist/R)/.6;
      impulse=-dt*Math.min(1,Math.abs(this.flow)*60)*n*.052*falloff;
     }
     a.vx-=wa*impulse*X;a.vy-=wa*impulse*Y;
     b.vx+=wb*impulse*X;b.vy+=wb*impulse*Y;
    }
   }
   b.next=bins[cell];bins[cell]=i;
  }
  for(const b of beads){
   const x=b.x-c,y=b.y-c,d=Math.hypot(x,y);
   if(d>this.radius-b.r){
    const k=(this.radius-b.r)/d,out=Math.max(0,b.vx*x+b.vy*y)/(d*d);
    b.x=c+k*x;b.y=c+k*y;b.vx-=1.3*out*x;b.vy-=1.3*out*y;
   }
  }
 }
 pack(oil,depth){
  for(let i=0;i<this.count;i++){let p=i*4;oil[p]=Math.round(clamp(this.r[i],0,1)*255);oil[p+1]=Math.round(clamp(this.g[i],0,1)*255);oil[p+2]=Math.round(clamp(this.b[i],0,1)*255);oil[p+3]=Math.round(clamp(this.phi[i],0,1)*255);depth[p]=Math.round(clamp(this.gap[i],0,1)*255);depth[p+1]=depth[p+2]=0;depth[p+3]=this.mask[i]?128:0;}
  // Two signed distance fields in spare channels of the depth texture.
  const n=this.n;
  for(const b of this.beads){
   const r=b.r+1.6;
   for(let y=Math.max(0,Math.ceil(b.y-r));y<=Math.min(n-1,b.y+r);y++)
    for(let x=Math.max(0,Math.ceil(b.x-r));x<=Math.min(n-1,b.x+r);x++){
     const i=4*(x+n*y)+b.plane;
     const d=b.r-Math.sqrt((x-b.x)**2+(y-b.y)**2);
     const value=Math.min(255,128+80*d);
     if(value>depth[i]){
      depth[i]=value;
      // Two 2-bit dye slots and the tray mask share the alpha byte.
      const p=i-b.plane+3,shift=(b.plane-1)*2;
      depth[p]=(depth[p]&~(3<<shift))|(b.ink<<shift);
     }
    }
  }
 }
}
if(typeof module!=='undefined')module.exports={LiquidEngine};else root.LiquidEngine=LiquidEngine;
})(typeof globalThis!=='undefined'?globalThis:this);


// Shared GL renderer for the performance surface and both projector sizes.
if(typeof window!=='undefined')window.makeRenderer=(()=>{
const vertex=`attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const fragment=`precision highp float;
uniform sampler2D oilMap;
uniform sampler2D depthMap;
uniform vec2 resolution;
uniform float texel;
uniform float glassGap;
uniform float black;
uniform float exposure;
uniform float projector;
uniform float bubbles;
uniform float focus;
uniform vec3 frontSet[4],rearSet[4];
uniform float optics,bend,hq;
// Cubic B-spline reconstruction in four hardware-filtered samples.
vec4 cubic(sampler2D src,vec2 p){
 vec2 st=p/texel-.5,t=fract(st),u=1.-t;
 vec2 a=u*u*u/6.,b=(4.-6.*t*t+3.*t*t*t)/6.;
 vec2 c=(4.-6.*u*u+3.*u*u*u)/6.,d=t*t*t/6.;
 vec2 lo=(floor(st)-.5+b/(a+b))*texel;
 vec2 hi=(floor(st)+1.5+d/(c+d))*texel;
 return mix(mix(texture2D(src,lo),texture2D(src,vec2(hi.x,lo.y)),c.x+d.x),
            mix(texture2D(src,vec2(lo.x,hi.y)),texture2D(src,hi),c.x+d.x),c.y+d.y);
}
// Decode palette slots before interpolation, weighted by droplet coverage.
vec4 pigmentTap(vec2 p,bool front){
 vec4 data=texture2D(depthMap,p);
 float slot=floor(data.a*255.+.5);
 float i=mod(front?slot:floor(slot*.25),4.);
 vec3 tint;
 if(front)tint=i<.5?frontSet[0]:i<1.5?frontSet[1]:i<2.5?frontSet[2]:frontSet[3];
 else tint=i<.5?rearSet[0]:i<1.5?rearSet[1]:i<2.5?rearSet[2]:rearSet[3];
 float w=front?data.g:data.b;
 return vec4(tint*w,w);
}
vec3 pigmentAt(vec2 p,bool front){
 vec2 grid=p/texel-.5,t=fract(grid),base=(floor(grid)+.5)*texel;
 vec2 x=vec2(texel,0.);
 vec4 value=mix(mix(pigmentTap(base,front),pigmentTap(base+x,front),t.x),
                mix(pigmentTap(base+x.yx,front),pigmentTap(base+x+x.yx,front),t.x),t.y);
 return value.rgb/max(.0001,value.a);
}
vec3 frontColor(vec2 p){return pigmentAt(p,true);}
vec3 rearColor(vec2 p){return pigmentAt(p,false);}
// RGB transmission approximation. Optical densities add along one ray.
vec3 throughInks(vec3 base,vec3 front,vec3 rear,float a,float b){
 vec3 density=-log(max(front,vec3(.005)))*a-log(max(rear,vec3(.005)))*b;
 float coverage=a+b-a*b;
 vec3 incident=mix(base,vec3(.78)+.22*base,coverage);
 return incident*exp(-density);
}
vec4 field(vec2 p){return cubic(oilMap,p);}
 // Trace a camera ray through the front meniscus, oil and rear dye.
 vec3 traceLayer(vec2 uv){
  vec2 p=uv-.5;
  bool warm=optics<1.5,space=optics>2.5;
  float power=bend*(space?1.55:(warm?.83:1.));
  vec2 h=vec2(texel*.78,0.);
  vec3 air=cubic(depthMap,uv).rgb;
  vec2 g=vec2(cubic(depthMap,uv+h).g-cubic(depthMap,uv-h).g,
              cubic(depthMap,uv+h.yx).g-cubic(depthMap,uv-h.yx).g)*bubbles;
  vec3 view=normalize(vec3(p*.14,-1.));
  vec3 N=normalize(vec3(-g*2.45,1.));
  vec3 ray=refract(view,N,1./1.46);
  float gap=.009+.024*glassGap;
  // Bound steep rays to the neighbourhood of the sampled lens.
  vec2 offset=power*gap*(ray.xy/(-ray.z)-view.xy/(-view.z));
  offset*=inversesqrt(1.+dot(offset,offset)*22500.);
  vec2 atOil=uv+offset;
  vec4 f=field(atOil);
  vec2 d=vec2(field(atOil+h).a-field(atOil-h).a,field(atOil+h.yx).a-field(atOil-h.yx).a);
  vec3 M=normalize(vec3(-2.8*d,1.));
  vec3 path=refract(ray,M,1.33/1.49);
  vec2 travel=gap*power*path.xy/max(.36,-path.z);
  travel*=inversesqrt(1.+dot(travel,travel)*12000.);
  vec2 rear=atOil+travel;
  vec3 nearDye=frontColor(uv),farDye=rearColor(rear);
  float back=cubic(depthMap,rear).b;
  float far=focus*smoothstep(.36,warm?.60:.56,back);
  float near=bubbles*smoothstep(.38,.57,air.g);
  float oilMask=smoothstep(.095,.44,f.a);
  vec3 ink=clamp(f.rgb/max(.012,f.a),.012,1.);
  float thickness=(.72+.49*glassGap-.25*air.r)*(.72+.48*f.a)/max(.56,-path.z);
  vec3 trans=pow(ink,vec3(thickness));
  vec3 lamp=warm?vec3(1.,.72,.38):(space?vec3(.5,.65,1.):vec3(.94,.99,1.));
  vec3 base=warm?vec3(.39,.105,.025):(space?vec3(.022,.012,.095):vec3(.048,.067,.085));
  vec3 color=mix(base,trans,oilMask);
  // A pigmented lens displaces part of the oil. The remaining path filters its light.
  color=throughInks(color,nearDye,farDye,near,far);
  // Sample the rear meniscus where the twice-refracted ray actually landed.
  vec2 slopeB=focus*vec2(texture2D(depthMap,rear+h).b-texture2D(depthMap,rear-h).b,
                         texture2D(depthMap,rear+h.yx).b-texture2D(depthMap,rear-h.yx).b);
  vec3 B=normalize(vec3(-1.65*slopeB,1.));
  vec3 transmitted=refract(path,B,1./1.33);
  vec3 R=reflect(view,N),S=reflect(ray,M),T=reflect(path,B);
  vec3 key=normalize(vec3(-.47,-.53,1.));
  vec3 fill=normalize(vec3(.55,.29,1.));
  float spec=pow(max(dot(R,key),0.),warm?40.:56.)+.67*pow(max(dot(S,key),0.),44.);
  spec+=.17*pow(max(dot(T,key),0.),24.)*focus*(1.-.72*near);
  float bounce=pow(max(dot(R,fill),0.),28.)*bubbles;
  float lip=length(d)*exp(-86.*(f.a-.34)*(f.a-.34));
  float rim=length(d)*exp(-124.*(f.a-.15)*(f.a-.15));
  vec2 screen=rear+gap*power*transmitted.xy/max(.45,-transmitted.z);
  // Fine contact lines follow the actual dye boundaries.
  float lineF=bubbles*exp(-400.*(air.g-.46)*(air.g-.46));
  float lineB=focus*exp(-310.*(back-.46)*(back-.46));
  float edgeLight=max(0.,dot(normalize(vec2(.47,.53)),N.xy));
  color*=1.-.35*lineF-.24*lineB*(1.-.55*near);
  color+=vec3(1.,.96,.84)*(.13*edgeLight*lineF+.07*bounce*lineF);
  float light=.68+.52*exp(-6.*dot(screen-.46,screen-.46));
  vec3 fringe=vec3(field(atOil+travel*.21).a,f.a,field(atOil-travel*.21).a);
  color*=1.-.56*clamp(lip,0.,1.);
  color+=rim*(space?1.35:.65)*(.21+mix(ink,nearDye,air.g));
  float fresnel=.043+.957*pow(clamp(1.+dot(view,N),0.,1.),5.);
  color+=vec3(1.,.94,.79)*(.38*spec+fresnel*(.08+.48*near));
  color+=abs(fringe-f.a)*(space?1.6:.34);
  color*=light*lamp;
  // Roll highlights off continuously before display clipping.
  vec3 hot=max(color-.76,vec3(0.));
  color=min(color,vec3(.76))+.24*hot/(hot+.24);
  if(space)color+=.26*color.brg*rim;
  if(warm)color+=.018*fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
  return color;
 }
void main(){
 if(black>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec2 p=gl_FragCoord.xy-.5*resolution;p.y=-p.y;
 // Output corners are always 0.4475 from centre, inside the 0.475 dish.
 p*=projector>.5?.895/length(resolution):1./min(resolution.x,resolution.y);
 float radius=length(p);
 if(radius>.491){gl_FragColor=vec4(.018,.016,.027,1.);return;}
 vec2 uv=p+.5;
 if(optics>.5){
  vec3 col;
  if(hq>.5){
   vec2 j=vec2(.375,.125)*(projector>.5?.895/length(resolution):1./min(resolution.x,resolution.y));
   vec2 k=vec2(-j.y,j.x);
   col=.25*(traceLayer(uv+j)+traceLayer(uv-j)+traceLayer(uv+k)+traceLayer(uv-k));
  }else col=traceLayer(uv);
  if(projector<.5)col=mix(col,vec3(.018),smoothstep(.47,.49,radius));
  gl_FragColor=vec4(clamp(col,0.,1.),1.);return;
 }
 vec2 dx=vec2(texel*1.08,0.);
 vec4 east=field(uv+dx),west=field(uv-dx),north=field(uv-dx.yx),south=field(uv+dx.yx);
 vec4 f=.48*field(uv)+.13*(east+west+north+south);
 float a=f.a;
 vec2 slope=vec2(east.a-west.a,south.a-north.a);
 vec3 air=cubic(depthMap,uv).rgb;
 float depression=air.r;
 float edge=smoothstep(.035,.54,length(slope));
 float cover=smoothstep(.115,.38,a);
 vec3 normal=normalize(vec3(-slope*1.85,1.));
 vec3 key=normalize(vec3(-.43,-.62,1.));
 vec3 bounce=normalize(vec3(.55,.16,1.));
 float glint=pow(max(dot(normal,key),0.),62.)+.43*pow(max(dot(normal,bounce),0.),90.);
 // Wider optical path near the centre of a droplet, with soft transmitted shadows.
 vec2 k=vec2(.019,.012);
 float front=texture2D(oilMap,uv-k).a;
 float back=texture2D(oilMap,uv+k).a;
 float body=.25*(front+back+texture2D(oilMap,uv+vec2(k.y,-k.x)).a+texture2D(oilMap,uv+vec2(-k.y,k.x)).a);
 float thickness=(.79+.65*glassGap-.31*depression)*(.63+.23*a+.61*body);
 vec3 dye=clamp(f.rgb/max(a,.003),.018,1.);
 float grey=dot(dye,vec3(.299,.587,.114));
 dye=clamp(vec3(grey)+1.04*(dye-grey),.018,1.);
 vec3 oil=pow(dye,vec3(thickness))*(.94+.25*(back-front)+.12*(1.-body));
 oil+=.09*(1.-body)*dye.brg;
 float caustic=exp(-155.*(a-.128)*(a-.128))*edge;
 float lip=exp(-94.*(a-.34)*(a-.34))*edge;
 vec3 glass=vec3(.095,.069,.135)+vec3(.21,.17,.12)*exp(-8.*dot(p+.08,p+.08));
 glass*=1.-.55*front;
 vec3 col=mix(glass,oil,cover)*(1.-.71*lip);
 col+=caustic*(vec3(.32,.23,.12)+dye*.54);
 col+=vec3(1.,.96,.82)*glint*edge*.95;
 col+=vec3(.12,.18,.22)*edge*pow(1.-normal.z,2.);
 // Dye in separate depth channels, no second image of the oil.
 vec2 bd=vec2(.68*texel,0.);
 vec2 tilt=vec2(texture2D(depthMap,uv+bd).g-texture2D(depthMap,uv-bd).g,
                texture2D(depthMap,uv+bd.yx).g-texture2D(depthMap,uv-bd.yx).g);
 float farMask=smoothstep(.28,.62,air.b);
 float farLip=1.-smoothstep(.0,.16,abs(air.b-.47));
 float lens=smoothstep(.36,.55,air.g);
 float rim=1.-smoothstep(.01,.075,abs(air.g-.48));
 float shine=max(0.,dot(tilt,vec2(.67,.74)));
 vec3 nearDye=frontColor(uv),farDye=rearColor(uv);
 col=throughInks(col,nearDye,farDye,lens*bubbles,farMask*focus);
 col*=1.-.17*focus*farLip;
 col+=focus*.25*farDye*exp(-110.*(air.b-.28)*(air.b-.28));
 col*=1.-bubbles*.22*rim;
 col+=bubbles*(vec3(1.,.92,.74)*shine*shine*1.55+.35*exp(-190.*(air.g-.34)*(air.g-.34))*nearDye);
 float lamp=exp(-2.2*dot(p+vec2(.18,.14),p+vec2(.18,.14)));
 float grain=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5;
 col*=vec3(1.,.985,.94)*(.78+.41*lamp-.38*radius*radius);
 col+=.008*grain+.028*lamp;
 if(projector<.5)col=mix(col,vec3(.018),smoothstep(.47,.49,radius));
 gl_FragColor=vec4(clamp(col*exposure,0.,1.),1.);
}`;
function makeRenderer(canvas,profile,fail){const isOut=!!profile;
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL not available. Check Chromium graphics acceleration.');
 const shader=(type,code)=>{let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);let a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 const U={};for(const n of ['oilMap','depthMap','resolution','texel','glassGap','black','exposure','projector','focus','bubbles','frontSet[0]','rearSet[0]','optics','bend','hq'])U[n]=gl.getUniformLocation(p,n);
 const textures=[gl.createTexture(),gl.createTexture()];let size=0;
 for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);}
 gl.uniform1i(U.oilMap,0);gl.uniform1i(U.depthMap,1);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('Graphics context lost. Reload Liquid Light.');});
 return data=>{
  if(!data)return;const rect=canvas.getBoundingClientRect();let w,h;if(isOut){[w,h]=profile==='crt'?[704,432]:[1280,720];}else{const scale=Math.min(1,(data.optics?1024:1440)/Math.max(rect.width,rect.height));w=Math.max(1,Math.round(rect.width*scale));h=Math.max(1,Math.round(rect.height*scale));}
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  gl.viewport(0,0,w,h);for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);const src=i?data.depth:data.oil;if(size!==data.n)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,data.n,data.n,0,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,data.n,data.n,gl.RGBA,gl.UNSIGNED_BYTE,src);}
  gl.uniform1f(U.hq,data.hq?1:0);gl.uniform1f(U.optics,data.optics||0);gl.uniform1f(U.bend,data.bend??1);
  gl.uniform3fv(U['frontSet[0]'],data.frontSet||Array(4).fill(data.nearDye||[.03,.91,.86]).flat());
  gl.uniform3fv(U['rearSet[0]'],data.rearSet||Array(4).fill(data.farDye||[.9,.06,.48]).flat());
  size=data.n;gl.uniform2f(U.resolution,w,h);gl.uniform1f(U.texel,1/size);gl.uniform1f(U.glassGap,data.gap);gl.uniform1f(U.focus,data.focus??0);gl.uniform1f(U.bubbles,data.bubbles??0);gl.uniform1f(U.black,data.black?1:0);gl.uniform1f(U.exposure,1.0);gl.uniform1f(U.projector,isOut?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return gl;
 };
}
return makeRenderer;
})();

// Deterministic clock and minimal controls. Run with node test_motion.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8').split('<script>')[1].split('try{init();}')[0];
let now=0;
const performance={now:()=>now},location={search:''},BroadcastChannel=class{};
const elements={};
const document={addEventListener(){},getElementById:id=>elements[id]??={
 classList:{toggle(){}},setAttribute(){},querySelectorAll:()=>[],
 addEventListener(type,fn){this[type]=fn},setPointerCapture(){},
 getBoundingClientRect:()=>({width:1600,height:1000,left:0,top:0})
}};
function run(){
 const surface=$('table');surface.querySelectorAll=()=>[];
 schedule=refresh=()=>{};
 const event=(pointerId,x,y=500,type='pointerup')=>({pointerId,clientX:x,clientY:y,type,preventDefault(){}});
 const near=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b]);
 setupMotion();motionUI();
 const a=add(14),b=add(16);
 $('record').onclick();
 now=10;start(event(1,800),a);
 now=110;start(event(2,300),b);
 now=210;move(event(1,1000,300));move(event(2,400));
 now=410;move(event(1,800));end(event(1));
 assert.equal(motionStatus(a),'↻');assert.equal(motionStatus(b),'REC');
 now=810;move(event(2,600));end(event(2));
 const x=motionFor(a).tracks.get('x'),bx=motionFor(b).tracks.get('x');
 assert.notEqual(x.period,bx.period);
 near(readLoop('x',x,210+x.period),.13);
 near(readLoop('x',x,210+12*x.period),.13);
 near(readLoop('x',bx,210+bx.period),.1);
 assert(!JSON.stringify(state).includes('pts'));
 state.selected=a.id;
 bindSlider('density','density',Number);
 const d=$('density');
 now=950;d.onpointerdown(event(3));now=1080;d.value=86;d.oninput({target:d});
 now=1250;d.pointerup(event(3));
 const density=motionFor(a).tracks.get('density');
 near(readLoop('density',density,1080+density.period),86);
 assert.equal(motionFor(a).tracks.get('x'),x);
 a.locked=true;playLayer(a,210+x.period*4);near(a.x,.13);
 $('clearLoop').onclick();assert(motionFor(a).tracks.size);
 a.locked=false;
 now=1410;start(event(4,800),a);now=1500;end(event(4));
 assert.equal(motionFor(a).tracks.get('x'),x);
 now=1520;start(event(4,800),a);now=1700;move(event(4,930));end(event(4,930,500,'pointercancel'));
 assert.equal(motionFor(a).tracks.get('x'),x);
 now=1800;start(event(1,800),a);start(event(2,1000),a);
 now=2000;move(event(2,800,750));end(event(2));
 assert.equal(motionStatus(a),'REC');
 now=2100;end(event(1));
 assert(motionFor(a).tracks.has('angle')&&motionFor(a).tracks.has('size'));
 assert.equal(motionFor(a).tracks.get('density'),density);
 playLayer(a,now);$('pauseLoop').onclick();const held=a.angle;
 now+=900;playLayer(a,now);near(a.angle,held);
 $('pauseLoop').onclick();playLayer(a,now);near(a.angle,held);
 $('clearLoop').onclick();assert.equal(motionStatus(a),'');assert.equal(motionStatus(b),'↻');
 now+=5;start(event(5,500),b);now+=70;move(event(5,550));now+=70;end(event(5));
 const replacement=motionFor(b).tracks.get('x');assert.notEqual(replacement,bx);
 $('record').onclick();
 start(event(7,400),b);now+=120;move(event(7,500));end(event(7));
 assert.equal(motionFor(b).tracks.get('x'),replacement);near(replacement.offset,.1);
 // Five alternating sheets. Successive landings on one side do not
 // advance the other side. A held finger cannot be stolen at the centre.
 const c=add(18),d2=add(22),f=add(25);
 overhead=true;storedCrop=.54;linked=true;
 assert.deepEqual(pile(0),[a,c,f]);assert.deepEqual(pile(1),[b,d2]);
 assert.equal(pickFilm(0),a);assert.equal(pickFilm(0),c);assert.equal(pickFilm(1),b);
 assert.equal(pickFilm(0),f);assert.equal(pickFilm(0),a);
 c.locked=true;assert.equal(pickFilm(0),f);assert.equal(pickFilm(0,c.id),null);
 assert.equal(pickFilm(1),d2);
 assert.equal(pickFilm(0,a.id),a);
 lastFilm.fill(null);
 const down=(id,x)=>benchDown({...event(id,x),target:{closest:()=>null}});
 down(30,300);down(31,1200);
 assert.deepEqual(pointers.get(30).group,[a]);assert.deepEqual(pointers.get(31).group,[b]);
 const old=a.x,other=b.x;move(event(30,1250));
 near(a.x,old+.95*storedCrop/viewCrop());near(b.x,other);near(crop(),.54);
 assert.equal(pickFilm(0),f);assert.equal(pickFilm(1),d2);
 end(event(30));end(event(31));
 console.log('PASS independent piles, 3+2 split, direct selection, lock skip, two hands, cross-centre capture and crop');
 console.log('PASS independent sheet timing, slider overdub, lock, taps, cancel, pinch release, pause, erase, retake and offset');
}
eval(source+'\n('+run.toString()+')()');

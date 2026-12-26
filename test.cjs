const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try {
const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:8765');await page.waitForTimeout(500);
assert.equal(await page.locator('#error').isVisible(),false,await page.locator('#error').textContent());
assert.equal(await page.locator('.layer').count(),4);
await page.locator('.pattern:visible').nth(1).tap();assert.equal(await page.locator('.layer').count(),5);
await page.locator('#duplicate').click();assert.equal(await page.locator('.layer').count(),6);
await page.locator('#remove').click();assert.equal(await page.locator('.layer').count(),5);
// Two touches on one film rotate without changing size or recording scale.
const fingers=await context.newCDPSession(page);
const touch=(type,points)=>fingers.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({id,x,y}))});
const twist=async()=>{
 const pose=()=>page.evaluate(()=>[selected().size,selected().angle,selected().id]);
 await touch('touchStart',[[210,285]]);
 const original=await pose();
 await touch('touchStart',[[210,285],[300,285]]);
 await touch('touchMove',[[210,285],[384,285]]);
 assert.deepEqual(await pose(),original);
 await touch('touchMove',[[210,285],[210,399]]);
 const [size,angle,id]=await pose();
 assert.equal(size,original[0]);assert.equal(id,original[2]);
 assert.ok(Math.abs(angle-original[1]-Math.PI/2)<.01);
 await touch('touchEnd',[]);
};
await twist();
const beforeCrop=await page.evaluate(()=>crop());
await page.locator('#bench').tap();
assert.equal(await page.locator('#leftDots .pilot').count(),3);
assert.equal(await page.locator('#rightDots .pilot').count(),2);
assert.equal(await page.evaluate(()=>crop()),beforeCrop);
await twist();
await page.touchscreen.tap(250,300);
const first=await page.evaluate(()=>state.selected);
await page.touchscreen.tap(250,300);
assert.notEqual(await page.evaluate(()=>state.selected),first);
assert.equal(await page.locator('.layer').count(),5);
await page.locator('#benchRec').tap();
await page.mouse.move(220,320);await page.mouse.down();
await page.mouse.move(540,380,{steps:12});await page.mouse.up();
await page.waitForFunction(()=>motionStatus(selected())==='↻');
await page.locator('#benchRec').tap();
await page.locator('#benchSlew').tap();
assert.equal(await page.evaluate(()=>motionFor(selected()).slew),850);
await page.locator('#benchErase').tap();
assert.equal(await page.evaluate(()=>motionStatus(selected())),'');
assert.equal(await page.locator('.layer').count(),5);
await page.locator('#benchRec').tap();
await page.mouse.move(330,300);await page.mouse.down();
await page.mouse.move(410,400,{steps:10});await page.mouse.up();
await page.locator('#benchRec').tap();
await page.locator('#leaveBench').tap();
await page.locator('#pauseLoop').tap();await page.locator('#clearLoop').tap();
assert.equal(await page.evaluate(()=>motionStatus(selected())),'');
const output=await context.newPage();await output.goto('http://127.0.0.1:8765/?output=1');await output.waitForTimeout(300);
assert.equal(await output.locator('#outputnote').isVisible(),false);
assert.equal(await output.locator('#app').isVisible(),false);
const pixels=async(p,id)=>p.locator(id).evaluate(c=>{const g=c.getContext('webgl');const px=new Uint8Array(4);g.readPixels(Math.floor(c.width/2),Math.floor(c.height/2),1,1,g.RGBA,g.UNSIGNED_BYTE,px);return Array.from(px)});
await page.locator('#black').click();await output.waitForTimeout(200);assert.deepEqual(await pixels(output,'#out'),[0,0,0,255]);
await page.locator('#black').click();await output.waitForTimeout(200);assert.notDeepEqual(await pixels(output,'#out'),[0,0,0,255]);
await page.locator('#fx').click();
await page.locator('#loop').click();
await page.locator('#table').tap({position:{x:310,y:220}});
assert.ok(await page.evaluate(()=>state.loop && state.cy!==0));
await page.locator('#home').click();
await page.locator('#erase').click();
assert.ok(await page.evaluate(()=>state.cy===0 && state.epoch>1));
await page.locator('#loop').click();
await page.locator('#back').click();
await page.locator('#clear').click();assert.equal(await page.locator('.layer').count(),0);
await page.locator('.pattern:visible').nth(0).tap();await page.waitForTimeout(100);
const tab=page.locator('.tab');const a=await tab.boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(a.x+a.width/2+55,a.y+a.height/2+25);await page.mouse.up();await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>state.layers[0].x>0));
await page.locator('.pattern:visible').nth(0).tap();await page.waitForTimeout(100);
const menuBlocked=async id=>page.locator(id).evaluate(c=>!c.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})));
assert.ok(await menuBlocked('#light'));
await page.locator('.tab').first().dblclick();
assert.equal(await page.locator('.layer').count(),1);
await page.locator('.layer button').first().dblclick();
assert.equal(await page.locator('.layer').count(),0);
for(const tabID of ['edit','presets','sheets','fx']){
 await page.locator('#'+tabID).click();
 assert.ok(await page.locator('aside:visible').evaluate(c=>c.scrollHeight<=c.clientHeight+1),tabID);
}
await page.locator('#back').click();
await page.screenshot({path:'/tmp/acid-lab-test.png'});
const crtURL=output.url();
output.on('pageerror',e=>errors.push(e.message));
await page.locator('#liquid').click();
const oil=output.locator('#oilOut');
await oil.waitFor({state:'visible'});
await page.waitForFunction(()=>/fps/.test(document.querySelector('#crt').textContent));
assert.equal(await oil.evaluate(c=>c.width+'x'+c.height),'704x432');
assert.ok(await menuBlocked('#preview'));
for(const [i,values] of [[0,[0,0]],[1,[88,0]],[2,[0,78]],[3,[88,78]]]){
 await page.selectOption('#treatment',String(i));
 assert.deepEqual(await page.evaluate(()=>[+$('bubbles').value,+$('focus').value]),values);
}
for(const i of [0,2,3,1]){
 await page.selectOption('#lens',{index:i});
 await output.waitForFunction(i=>{
  const g=document.querySelector('#oilOut').getContext('webgl'),pr=g.getParameter(g.CURRENT_PROGRAM);
  return pr&&g.getUniform(pr,g.getUniformLocation(pr,'optics'))===i;
 },i);
}
await page.selectOption('#qualityRay',{index:1});
await output.waitForFunction(()=>{
 const g=document.querySelector('#oilOut').getContext('webgl'),pr=g.getParameter(g.CURRENT_PROGRAM);
 return g.getUniform(pr,g.getUniformLocation(pr,'hq'))===1;
});
await page.selectOption('#qualityRay',{index:0});
assert.ok(await page.evaluate(()=>engine.strength<.6&&engine.strength>.45));
assert.deepEqual(await page.evaluate(()=>{
 const f=snapshot();
 return [f.frontSet,f.rearSet].map(set=>new Set([0,3,6,9].map(i=>set.slice(i,i+3).join())).size);
}),[4,4]);
await page.selectOption('#frontInk',{label:'Gold'});
await page.selectOption('#rearInk',{label:'Violet'});
assert.deepEqual(await page.evaluate(()=>{const f=snapshot();return [f.frontSet.slice(0,3),f.rearSet.slice(0,3)]}),[[.99,.68,.065],[.32,.055,.91]]);
await page.locator('#dish').tap();
await page.waitForTimeout(250);
assert.notDeepEqual(await pixels(output,'#oilOut'),[0,0,0,255]);
await page.locator('#black').click();
await page.waitForTimeout(350);
assert.deepEqual(await pixels(output,'#oilOut'),[0,0,0,255]);
await page.locator('#black').click();
assert.equal(output.url(),crtURL);
await page.locator('#crt').click();
assert.equal(context.pages().length,2);
await output.reload();
await oil.waitFor({state:'visible'});
await page.locator('a[href="./index.html"]').click();
await oil.waitFor({state:'hidden'});
await output.locator('#out').waitFor({state:'visible'});
await page.locator('#banks button').nth(2).tap();
await page.locator('#solo').tap();
await page.locator('.pattern:visible').first().tap();
assert.equal(await page.evaluate(()=>state.layers[0].type),24);
await page.locator('#banks button').nth(3).tap();
assert.equal(await page.locator('.pattern:visible').count(),8);
for(let i=0;i<8;i++){
 await page.locator('.pattern:visible').nth(i).tap();
 assert.deepEqual(await page.evaluate(()=>state.layers.map(l=>l.type)),[32+i,32+i]);
 assert.ok(await page.evaluate(()=>state.layers[0].angle!==state.layers[1].angle));
}
await page.locator('#pair').tap();
await page.locator('.pattern:visible').first().tap();
assert.equal(await page.locator('.layer').count(),1);
await page.locator('#solo').tap();
await page.locator('#pair').tap();
for(let i=0;i<4;i++)await page.locator('.pattern:visible').first().tap();
assert.equal(await page.locator('.layer').count(),7,'a pair needs two free slots');
for(let i=0;i<8;i++){
 await page.selectOption('#demo',String(i));
 assert.deepEqual(await page.evaluate(()=>[state.layers.length,selected().type,state.palette,motionFor(selected()).tracks.size,motionFor(selected()).tracks.get('x').period]),[2,32+i,[4,2,1,3,4,1,3,2][i],3,6000]);
}
assert.equal(output.url(),crtURL);
assert.deepEqual(errors,[]);console.log('PASS: shader compilation, film stack, pointer drag, projector synchronization and blackout.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});


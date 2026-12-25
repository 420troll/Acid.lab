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
await page.locator('.pattern').nth(1).tap();assert.equal(await page.locator('.layer').count(),5);
await page.locator('#duplicate').click();assert.equal(await page.locator('.layer').count(),6);
await page.locator('#remove').click();assert.equal(await page.locator('.layer').count(),5);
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
await page.locator('.pattern').nth(0).tap();await page.waitForTimeout(100);
const tab=page.locator('.tab');const a=await tab.boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(a.x+a.width/2+55,a.y+a.height/2+25);await page.mouse.up();await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>state.layers[0].x>0));
await page.locator('.pattern').nth(0).tap();await page.waitForTimeout(100);
await page.screenshot({path:'/tmp/acid-lab-test.png'});
assert.deepEqual(errors,[]);console.log('PASS: shader compilation, film stack, pointer drag, projector synchronization and blackout.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});


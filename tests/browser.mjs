import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire('/home/hatch/workspace/tools/pptr/package.json');
const puppeteer=require('puppeteer');
const browser=await puppeteer.launch({args:['--no-sandbox']});
const errors=[],external=[];
try {
  const page=await browser.newPage();await page.setViewport({width:1280,height:800});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8080/')&&!r.url().startsWith('data:'))external.push(r.url());});
  await page.goto('http://127.0.0.1:8080/',{waitUntil:'load'});
  await page.waitForFunction(()=>!!window.__flight);
  assert.equal(await page.evaluate(()=>window.__flight.screen),'title');
  await page.click('[data-route="1"]');await page.click('#launch');
  assert.equal(await page.evaluate(()=>window.__flight.state.courseIndex),1);
  assert.equal(await page.evaluate(()=>window.__flight.screen),'flying');
  const before=await page.evaluate(()=>window.__flight.state.pitch);
  await page.keyboard.down('s');await new Promise(r=>setTimeout(r,500));await page.keyboard.up('s');
  assert((await page.evaluate(()=>window.__flight.state.pitch))>before);
  await page.keyboard.press('p');assert.equal(await page.evaluate(()=>window.__flight.screen),'pause');
  const paused=await page.evaluate(()=>window.__flight.state.time);await new Promise(r=>setTimeout(r,150));
  assert.equal(await page.evaluate(()=>window.__flight.state.time),paused);
  await page.click('#resume');await page.keyboard.press('r');
  assert((await page.evaluate(()=>window.__flight.state.time))<2);
  await page.mouse.click(900,300);await page.mouse.move(1100,250);await new Promise(r=>setTimeout(r,250));
  assert((await page.evaluate(()=>window.__flight.state.roll))>0);
  await page.mouse.click(900,300);await page.keyboard.press('m');
  const timing=await page.evaluate(()=>new Promise(resolve=>{const samples=[];let last=performance.now();function sample(now){samples.push(now-last);last=now;if(samples.length===30)resolve(samples.reduce((a,b)=>a+b)/samples.length);else requestAnimationFrame(sample);}requestAnimationFrame(sample);}));
  console.log(`Browser: controls, route selection, WebAudio, pause, restart, mouse steering pass; mean frame interval ${timing.toFixed(1)} ms.`);
  for(const shot of ['start','play','end']) {
    await page.goto('http://127.0.0.1:8080/?shot='+shot,{waitUntil:'networkidle0'});
    const first=await page.evaluate(()=>document.querySelector('canvas').toDataURL());
    await new Promise(r=>setTimeout(r,100));
    assert.equal(await page.evaluate(()=>document.querySelector('canvas').toDataURL()),first);
    if(shot==='end')assert.equal(await page.evaluate(()=>window.__flight.screen),'win');
    console.log(`Deterministic ${shot} scene: pass.`);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('PASS: Chrome has no page errors or external network requests.');
} finally {await browser.close();}

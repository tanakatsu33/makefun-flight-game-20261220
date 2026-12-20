import { createRequire } from 'node:module';
const puppeteer=createRequire('/home/hatch/workspace/tools/pptr/package.json')('puppeteer');
const b=await puppeteer.launch({args:['--no-sandbox']});
try{const p=await b.newPage();await p.setViewport({width:1280,height:800});await p.goto('http://127.0.0.1:8080/?shot=start',{waitUntil:'networkidle0'});
console.log(await p.evaluate(async()=>{
 const world=await import('./world.js'),plane=await import('./aircraft.js'),hud=await import('./hud.js');const c=document.querySelector('canvas').getContext('2d'),s=window.__flight.state,cam=world.makeCamera(s,1280,800),report={};
 for(const [name,fn] of Object.entries({sky:()=>world.drawSky(c,1280,800,s),terrain:()=>world.drawTerrain(c,1280,800,s,cam),rings:()=>world.drawDeliveryRings(c,s,cam),aircraft:()=>plane.drawAircraft(c,1280,800,s,3),hud:()=>hud.drawHUD(c,1280,800,s)})){const start=performance.now();for(let i=0;i<10;i++)fn();report[name]=(performance.now()-start)/10;}return report;
}));}finally{await b.close();}

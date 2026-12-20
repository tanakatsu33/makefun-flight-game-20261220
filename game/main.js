import { courses } from './courses.js';
import { createFlight, stepFlight, screenshotFlight } from './flight.js';
import { FlightInput } from './input.js';
import { FlightAudio } from './audio.js';
import { drawSky, makeCamera, drawTerrain, drawDeliveryRings } from './world.js';
import { drawAircraft } from './aircraft.js';
import { drawHUD } from './hud.js';
const canvas=document.querySelector('#flight'),ctx=canvas.getContext('2d'),overlay=document.querySelector('#overlay');
const query=new URLSearchParams(location.search),shot=query.get('shot');
let state=shot?screenshotFlight(shot):createFlight(),screen=shot?(shot==='end'?'win':'flying'):'title',selected=0,last=0,accumulator=0;
const audio=new FlightAudio();
const input=new FlightInput(canvas,code=>{
  if(shot)return;
  if(code==='KeyM')audio.toggle();
  if(code==='KeyR')start(selected);
  if(code==='Enter'){if(screen==='title'||screen==='crash')start(selected);else if(screen==='win')start((selected+1)%3);else if(screen==='pause')pause();}
  if(code==='Escape'||code==='KeyP')pause();
  if(code==='blur'&&screen==='flying'){screen='pause';showOverlay();}
});
function start(index){selected=index;state=createFlight(index);screen='flying';accumulator=0;input.keys.clear();audio.start();showOverlay();}
function pause(){if(screen==='flying')screen='pause';else if(screen==='pause')screen='flying';showOverlay();}
function showOverlay(){
  if(screen==='flying'){overlay.innerHTML='';return;}
  if(screen==='title')overlay.innerHTML=`<section class="card"><div class="eyebrow">THE COAST IS WAKING. SO ARE YOU.</div><h1>Firstlight<br>Dispatch</h1><p>A little plane. A coast full of stories.<br>Carry the morning post through amber delivery beacons, then bring your copper-winged courier home.</p><div class="routes">${courses.map((c,i)=>`<button data-route="${i}" class="${i===selected?'selected':''}">0${i+1}<br>${c.name}</button>`).join('')}</div><div class="controls"><span><b>W / S · ↑ / ↓</b> nose down / up</span><span><b>A / D · ← / →</b> bank & turn</span><span><b>SHIFT / CTRL</b> throttle</span><span><b>Q / E</b> rudder · <b>SPACE</b> brake</span><span><b>CLICK SCENE</b> mouse steering</span><span><b>P</b> pause · <b>R</b> retry · <b>M</b> mute</span></div><button class="primary" id="launch">TAKE THE MORNING POST →</button><div class="footer">ORIGINAL CANVAS ART · PROCEDURAL SOUND · NO DOWNLOADS</div></section>`;
  if(screen==='pause')overlay.innerHTML=`<section class="card"><div class="eyebrow">HOLDING PATTERN</div><h2>A moment of quiet.</h2><p>The coast can wait. Your flight is paused.</p><button class="primary" id="resume">RESUME FLIGHT →</button><p><b>Landing checklist</b><br>Deliver every parcel. Approach runway 36 northbound. Throttle back, keep under 101 kt, level your wings and descend at less than 1,575 ft/min. Use Space to slow.</p><button id="retry">RESTART SORTIE</button></section>`;
  if(screen==='crash')overlay.innerHTML=`<section class="card"><div class="eyebrow">DISPATCH INTERRUPTED</div><h2>Let's bring you home.</h2><p>${state.reason}</p><div class="result-grid"><span>DELIVERED<strong>${state.delivered} / ${state.course.rings.length}</strong></span><span>SCORE<strong>${state.score}</strong></span></div><button class="primary" id="retry">FLY AGAIN →</button><p>Tip: bank gently to turn. Pull up with S or ↓. The amber compass arrow always points to your next delivery.</p></section>`;
  if(screen==='win')overlay.innerHTML=`<section class="card win"><div class="eyebrow">FIRSTLIGHT POSTAL SERVICE / SORTIE COMPLETE</div><h2>Every story.<br>Safely delivered.</h2><p>The harbour has its letters. The lighthouse has its news.<br>And you made it home before breakfast.</p><div class="result-grid"><span>POST DELIVERED<strong>${state.delivered} / ${state.course.rings.length}</strong></span><span>SORTIE SCORE<strong>${state.score.toLocaleString()}</strong></span><span>FUEL SAVED<strong>${Math.round(state.fuel)}%</strong></span></div><button class="primary" id="next">${state.courseIndex===2?'FLY THE COAST AGAIN':'NEXT ROUTE: '+courses[(state.courseIndex+1)%3].name.toUpperCase()} →</button><div class="footer">SOFT LANDING · MORNING SERVICE COMPLETE</div></section>`;
  overlay.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.route);state=createFlight(selected);showOverlay();});
  const bind=(id,fn)=>{const b=document.getElementById(id);if(b)b.onclick=fn;};bind('launch',()=>start(selected));bind('resume',pause);bind('retry',()=>start(selected));bind('next',()=>{if(!shot)start((state.courseIndex+1)%3);});
}
function resize(){canvas.width=innerWidth;canvas.height=innerHeight;}
window.addEventListener('resize',resize);resize();showOverlay();
function frame(timestamp){
  const dt=Math.min(.05,(timestamp-last)/1000||0);last=timestamp;
  if(!shot && screen==='flying'){
    accumulator+=dt;
    while(accumulator>=1/60){stepFlight(state,input.sample(),1/60,()=>audio.chime());accumulator-=1/60;}
    if(state.mode==='win'||state.mode==='crash'){screen=state.mode;if(screen==='win')audio.chime(true);showOverlay();}
  }
  const w=canvas.width,h=canvas.height,cam=makeCamera(state,w,h);
  drawSky(ctx,w,h,state);drawTerrain(ctx,w,h,state,cam);drawDeliveryRings(ctx,state,cam);
  drawAircraft(ctx,w,h,state,shot?3.12:timestamp/1000);drawHUD(ctx,w,h,state,input);
  if(screen==='crash'){ctx.fillStyle='#c24c3330';ctx.fillRect(0,0,w,h);}
  audio.update(state,screen!=='flying');
  window.__flight={state,screen,start,step:(controls,dt)=>stepFlight(state,controls,dt,()=>{})};
  // Fixed showcase states render once: pixel-identical and idle for browser capture.
  if(!shot)requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

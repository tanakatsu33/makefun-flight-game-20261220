import { targetFor, distanceToTarget } from './courses.js';
const cream='#ffdf9f',white='#e6f1dc',muted='#9cbbc0';
export function drawHUD(ctx,w,h,s,input) {
  const sc=Math.min(w/1280,h/800);ctx.save();ctx.scale(sc,sc);const W=w/sc,H=h/sc;
  const text=(t,x,y,size=12,color=white,align='left',font='Arial')=>{ctx.fillStyle=color;ctx.font=`${size>20?'500':'600'} ${size}px ${font}`;ctx.textAlign=align;ctx.fillText(t,x,y);};
  const panel=(x,y,ww,hh)=>{ctx.fillStyle='#0c2e3bdc';ctx.strokeStyle='#b3c9bb40';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x,y,ww,hh,5);ctx.fill();ctx.stroke();};
  const heading=((s.heading*180/Math.PI)%360+360)%360;
  // Editorial masthead, navigation ribbon and mission card.
  ctx.fillStyle='#102f3b90';ctx.fillRect(0,0,W,82);
  text('FIRSTLIGHT',30,35,25,cream,'left','Georgia');text('D I S P A T C H   /   ISLAND AIRMAIL',31,55,10,muted);
  text('N',W/2,31,13,cream,'center');
  ctx.save();ctx.beginPath();ctx.rect(W/2-205,38,410,32);ctx.clip();
  for(let deg=Math.floor(heading/10)*10-70;deg<heading+70;deg+=10){const x=W/2+(deg-heading)*4;ctx.strokeStyle=muted;ctx.beginPath();ctx.moveTo(x,41);ctx.lineTo(x,deg%30===0?51:46);ctx.stroke();if(deg%30===0)text(String((deg+360)%360).padStart(3,'0'),x,65,10,muted,'center');}
  ctx.restore();polygonArrow(ctx,W/2,42,cream);
  text(`${String(Math.round(heading)%360).padStart(3,'0')}°`,W/2,27,16,white,'center');
  text('DAWN SERVICE  /  '+String(s.courseIndex+1).padStart(2,'0'),W-30,30,11,cream,'right');text(s.course.name.toUpperCase(),W-30,53,12,white,'right');
  panel(28,106,236,93);text('SPECIAL DELIVERY',45,130,10,cream);text(`${s.delivered} / ${s.course.rings.length}  parcels delivered`,45,155,17);text(s.delivered===s.course.rings.length?'RETURN TO FIRSTLIGHT AIRFIELD':'FOLLOW THE AMBER BEACON',45,180,10,muted);
  const t=targetFor(s),dist=distanceToTarget(s);let angle=Math.atan2(t.x-s.x,t.z-s.z)-s.heading;angle=Math.atan2(Math.sin(angle),Math.cos(angle));
  panel(W-257,106,229,93);text(s.delivered===s.course.rings.length?'FINAL APPROACH':'NEXT DROP  /  '+String(s.delivered+1).padStart(2,'0'),W-240,130,10,cream);text(`${(dist/1000).toFixed(2)} km`,W-240,159,26);text(`TARGET ALT ${Math.round(t.y*3.281)} FT`,W-240,181,10,muted);
  ctx.save();ctx.translate(W-64,153);ctx.rotate(angle);ctx.fillStyle=cream;ctx.beginPath();ctx.moveTo(0,-21);ctx.lineTo(12,13);ctx.lineTo(0,7);ctx.lineTo(-12,13);ctx.closePath();ctx.fill();ctx.restore();
  // Small navigation crosshair leaves the aircraft silhouette unobstructed.
  ctx.strokeStyle='#edf4d560';ctx.lineWidth=1;ctx.beginPath();ctx.arc(W/2,H*.39,9,0,Math.PI*2);ctx.moveTo(W/2-20,H*.39);ctx.lineTo(W/2-10,H*.39);ctx.moveTo(W/2+10,H*.39);ctx.lineTo(W/2+20,H*.39);ctx.stroke();
  // A full-width instrument shelf: legible numerals and one physical attitude gauge.
  const bottom=H-123;panel(280,bottom,720,100);
  const metrics=[['AIRSPEED',Math.round(s.speed*1.944),'KT'],['ALTITUDE',Math.round(s.y*3.281),'FT'],['HEADING',String(Math.round(heading)%360).padStart(3,'0'),'DEG']];
  metrics.forEach((m,i)=>{const x=310+i*133;text(m[0],x,bottom+24,10,muted);text(String(m[1]),x,bottom+60,32,cream);text(m[2],x+81,bottom+59,10,muted);});
  drawHorizon(ctx,770,bottom+50,38,s);
  text('THR',832,bottom+25,10,muted);text(`${Math.round(s.throttle*100)}%`,832,bottom+49,17,cream);
  text('FUEL',912,bottom+25,10,muted);text(`${Math.round(s.fuel)}%`,912,bottom+49,17,s.fuel<20?'#ff9e7b':cream);
  for(let i=0;i<12;i++){ctx.fillStyle=i<s.throttle*12?'#eec588':'#38535a';ctx.fillRect(833+i*5,bottom+64,3,13);ctx.fillStyle=i<s.fuel/100*12?'#8bceba':'#38535a';ctx.fillRect(912+i*5,bottom+64,3,13);}
  panel(28,H-183,225,160);drawMinimap(ctx,42,H-170,197,133,s);text('COASTAL POSTAL ROUTE',44,H-32,9,muted);
  panel(W-253,H-123,225,100);text('SORTIE TIME',W-235,H-98,10,muted);text(`${Math.floor(s.time/60)}:${String(Math.floor(s.time%60)).padStart(2,'0')}`,W-235,H-65,27,cream);text('SCORE',W-125,H-98,10,muted);text(String(s.score).padStart(5,'0'),W-125,H-65,22,cream);text(`AIRFRAME ${s.integrity}%   •   ${s.course.wind?'CROSSWIND '+s.course.wind+' M/S':'CALM WIND'}`,W-235,H-39,9,muted);
  text('W/S PITCH    A/D BANK    Q/E RUDDER    SHIFT/CTRL THROTTLE    SPACE BRAKE    P PAUSE',W/2,H-9,9,muted,'center');
  if(s.mode==='flying') {
    if(s.stall){panel(W/2-130,215,260,40);text('STALL · LOWER THE NOSE',W/2,241,15,'#ff9e7b','center');}
    else if(s.flash>0){panel(W/2-160,215,320,40);text('PARCEL AWAY  +1,200',W/2,241,16,cream,'center');}
    else if(s.delivered===s.course.rings.length){text('LAND NORTHBOUND · BELOW 101 KT · WINGS LEVEL',W/2,230,13,cream,'center');}
  }
  if(input?.steering)text('MOUSE STEERING ACTIVE · CLICK TO RELEASE',W/2,103,10,cream,'center');
  ctx.restore();
}
function polygonArrow(ctx,x,y,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y+1);ctx.lineTo(x-5,y-6);ctx.lineTo(x+5,y-6);ctx.fill();}
function drawHorizon(ctx,x,y,r,s) {
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.clip();ctx.rotate(-s.roll);ctx.translate(0,s.pitch*60);ctx.fillStyle='#428798';ctx.fillRect(-100,-120,200,120);ctx.fillStyle='#aa855b';ctx.fillRect(-100,0,200,120);ctx.strokeStyle='#f8dfa2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-100,0);ctx.lineTo(100,0);ctx.stroke();ctx.lineWidth=1;for(const a of [-20,-10,10,20]){ctx.beginPath();ctx.moveTo(-12,a);ctx.lineTo(12,a);ctx.stroke();}ctx.restore();
  ctx.strokeStyle='#d1c093';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.strokeStyle='#fff0bb';ctx.beginPath();ctx.moveTo(x-24,y);ctx.lineTo(x-8,y);ctx.lineTo(x,y+6);ctx.lineTo(x+8,y);ctx.lineTo(x+24,y);ctx.stroke();
}
function drawMinimap(ctx,x,y,w,h,s) {
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle='#285563';ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#6f8c71';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.68,y);ctx.bezierCurveTo(x+w*.95,y+h*.4,x+w*.52,y+h*.5,x+w*.74,y+h);ctx.lineTo(x,y+h);ctx.fill();
  const map=p=>({x:x+w*.44+p.x*.045,y:y+h-12-p.z*.027});
  ctx.strokeStyle='#e1c58b88';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(x+w*.44,y+h-12);
  for(const p of s.course.rings){const m=map(p);ctx.lineTo(m.x,m.y);}ctx.stroke();ctx.setLineDash([]);
  s.course.rings.forEach((p,i)=>{const m=map(p);ctx.strokeStyle=i<s.delivered?'#8ce6c1':i===s.delivered?'#ffe09c':'#a8bfb0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x,m.y,5,0,7);ctx.stroke();});
  const r=map({x:s.course.runway.x,z:s.course.runway.z});ctx.fillStyle='#f9d99d';ctx.fillRect(r.x-2,r.y-14,4,18);
  const p=map(s);ctx.translate(p.x,p.y);ctx.rotate(s.heading);ctx.fillStyle='#fff5cd';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.fill();ctx.restore();
}

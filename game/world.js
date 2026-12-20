import { terrainHeight, terrainColor, coastAt, riverAt, hash, createScenery } from './terrain.js';
const scenery=createScenery();
const fogColors=new Map();
function foggedColor(color,depth){
  const amount=Math.min(.45,Math.max(0,Math.round((depth-2000)/850)/20));
  if(!amount)return color;
  const key=color+amount;if(fogColors.has(key))return fogColors.get(key);
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
  const blended=`rgb(${rgb.map((v,i)=>Math.round(v*(1-amount)+[205,190,166][i]*amount)).join(',')})`;
  fogColors.set(key,blended);return blended;
}
export function makeCamera(s,w,h) {
  const sin=Math.sin(s.heading),cos=Math.cos(s.heading),down=.07+s.pitch*.18;
  const cx=s.x-sin*105,cz=s.z-cos*105,cy=s.y+48;
  return { project(x,y,z) {
    const dx=x-cx,dz=z-cz,dy=y-cy;
    const side=dx*cos-dz*sin,forward=dx*sin+dz*cos;
    const depth=forward*Math.cos(down)-dy*Math.sin(down);
    if(depth<15)return null;
    const scale=w*.86/depth;
    return {x:w*.5+side*scale,y:h*.43-(dy*Math.cos(down)+forward*Math.sin(down))*scale,scale,depth};
  }};
}
export function polygon(ctx,points,fill,stroke=null) {
  if(points.some(p=>!p))return;
  ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
}
export function drawSky(ctx,w,h,s) {
  const g=ctx.createLinearGradient(0,0,0,h*.39);g.addColorStop(0,'#234d72');g.addColorStop(.4,'#8996a3');g.addColorStop(.72,'#e0b5a1');g.addColorStop(1,'#ffe0a5');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const sx=w*.77-Math.sin(s.heading)*w*.65,sy=h*.23;
  const glow=ctx.createRadialGradient(sx,sy,5,sx,sy,220);glow.addColorStop(0,'#fff6c6cf');glow.addColorStop(.25,'#ffd79b65');glow.addColorStop(1,'#ffc79400');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#fff1c5';ctx.beginPath();ctx.arc(sx,sy,29,0,Math.PI*2);ctx.fill();
  for(let layer=0;layer<3;layer++) {
    const base=h*(.37+layer*.035),height=115-layer*23;const shift=s.heading*220+layer*s.x*.004;
    const pts=[{x:-100,y:h*.58}];
    for(let i=-2;i<24;i++) {
      const x=i*w/20-shift%100,y=base-height*(.2+.8*hash(i+30,layer+8));pts.push({x,y});
    }
    pts.push({x:w+100,y:h*.58});polygon(ctx,pts,['#6b7c8d','#647e86','#5e8083'][layer]);
    if(layer===0)for(let i=1;i<pts.length-2;i++) {
      const p=pts[i],a=pts[i-1],b=pts[i+1];if(p.y<a.y && p.y<b.y)polygon(ctx,[p,{x:p.x+24,y:p.y+34},{x:p.x+7,y:p.y+26},{x:p.x-5,y:p.y+35},{x:p.x-23,y:p.y+31}],'#dfd8cf');
    }
  }
  // Long, translucent cloud banks; deterministic parallax, no image assets.
  for(let i=0;i<13;i++) {
    const x=((i*173+s.time*(1+i%3)-s.heading*160)%(w+400))-150,y=45+hash(i,9)*190;
    ctx.fillStyle=i%2?'#f8e0cf45':'#f9e7d759';
    ctx.beginPath();ctx.ellipse(x,y,80+hash(i,2)*65,8+hash(i,4)*12,-.04,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(x+30,y-8,55,13,0,0,Math.PI*2);ctx.fill();
  }
}
export function drawTerrain(ctx,w,h,s,cam) {
  // Painter-sorted world mesh, with continuous shoreline rather than a flat backdrop.
  const tiles=[],centerX=Math.floor(s.x/720)*720,centerZ=Math.floor(s.z/720)*720;
  const startZ=Math.floor(s.z/180)*180-1500;
  for(const [step,inner,outer] of [[180,0,2160],[360,2160,4320],[720,4320,10080]]) {
    for(let x=centerX-outer;x<centerX+outer;x+=step)for(let z=centerZ-outer;z<centerZ+outer;z+=step){
      if(inner && x>=centerX-inner && x<centerX+inner && z>=centerZ-inner && z<centerZ+inner)continue;
      const pts=[[x,z],[x+step,z],[x+step,z+step],[x,z+step]].map(([a,b])=>cam.project(a,terrainHeight(a,b),b));
      if(pts.some(p=>!p))continue;
      if(pts.every(p=>p.x< -100)||pts.every(p=>p.x>w+100)||pts.every(p=>p.y>h+100))continue;
      const depth=pts.reduce((a,p)=>a+p.depth,0)/4;
      tiles.push({pts,depth,color:foggedColor(terrainColor(x+step/2,z+step/2),depth)});
    }
  }
  tiles.sort((a,b)=>b.depth-a.depth);
  for(const t of tiles)polygon(ctx,t.pts,t.color,t.color);
  // Continuous ribbons hide grid stair-steps along the coast and river banks.
  const coastline=[],outer=[],shoal=[],leftBank=[],rightBank=[];
  for(let z=startZ+10000;z>=startZ;z-=55){
    const c=coastAt(z),r=riverAt(z);
    coastline.push(cam.project(c-90,1,z));outer.unshift(cam.project(c+12000,1,z));shoal.unshift(cam.project(c+110,1,z));
    leftBank.push(cam.project(r-130,1,z));rightBank.unshift(cam.project(r+130,1,z));
  }
  const valid=points=>points.filter(Boolean);
  polygon(ctx,valid([...coastline,...outer]),'#317482');
  polygon(ctx,valid([...coastline,...shoal]),'#438d96');
  polygon(ctx,valid([...leftBank,...rightBank]),'#519a9e');
  // Water sparkles follow world coordinates; surf traces the irregular headlands.
  ctx.lineWidth=1;
  for(let z=startZ;z<startZ+10000;z+=90) {
    const c=coastAt(z);const a=cam.project(c-80,2,z),b=cam.project(coastAt(z+75)-80,2,z+75);
    if(a&&b){ctx.strokeStyle='#e7e2bb99';ctx.lineWidth=Math.max(1,a.scale*4);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
    for(let i=0;i<4;i++){
      const x=c+180+i*430+hash(z,i)*180,p=cam.project(x,1,z);
      if(p && p.x>0&&p.x<w&&p.y<h){ctx.fillStyle='#eecb9a65';ctx.fillRect(p.x,p.y,Math.min(45,p.scale*35),1);}
    }
    const ra=cam.project(riverAt(z),2,z),rb=cam.project(riverAt(z+90),2,z+90);
    if(ra&&rb){ctx.strokeStyle='#96c3bb70';ctx.lineWidth=Math.max(1,ra.scale*10);ctx.beginPath();ctx.moveTo(ra.x,ra.y);ctx.lineTo(rb.x,rb.y);ctx.stroke();}
  }
  // Country lanes and a harbour road.
  for(const x of [-1250,250]){
    ctx.beginPath();let begun=false;
    for(let z=startZ;z<startZ+8500;z+=80){const p=cam.project(x+Math.sin(z*.001)*70,terrainHeight(x,z)+1,z);if(!p)continue;if(!begun){ctx.moveTo(p.x,p.y);begun=true;}else ctx.lineTo(p.x,p.y);}
    ctx.strokeStyle='#d2c4a070';ctx.lineWidth=3;ctx.stroke();
  }
  drawRunway(ctx,s,cam);
  const sorted=scenery.map(o=>({o,p:cam.project(o.x,o.y,o.z)})).filter(a=>a.p&&a.p.depth<7000).sort((a,b)=>b.p.depth-a.p.depth);
  for(const {o,p} of sorted){if(p.x< -100||p.x>w+100||p.y>h+150)continue;drawObject(ctx,o,p,cam,s);}
}
function drawRunway(ctx,s,cam) {
  const r=s.course.runway;
  const quad=(x,z,width,length,y,color)=>polygon(ctx,[[x-width/2,z],[x+width/2,z],[x+width/2,z+length],[x-width/2,z+length]].map(([a,b])=>cam.project(a,y,b)),color);
  for(let z=r.z-60;z<r.z+r.length+60;z+=60)quad(r.x,z,r.width+90,60,9,'#b3ab83');
  for(let z=r.z;z<r.z+r.length;z+=50)quad(r.x,z,r.width,Math.min(50,r.z+r.length-z),10,'#354b50');
  for(let z=r.z+100;z<r.z+r.length;z+=100)quad(r.x,z,5,44,11,'#f4dfb8');
  for(let i=-3;i<=3;i++){if(!i)continue;quad(r.x+i*13,r.z+30,7,65,11,'#e9dcc1');}
  for(let z=r.z;z<r.z+r.length;z+=70)for(const side of [-1,1]) {
    const p=cam.project(r.x+side*(r.width/2+6),12,z);if(!p)continue;
    ctx.shadowColor='#ffe6a0';ctx.shadowBlur=8;ctx.fillStyle='#ffe9a6';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.5,p.scale*2),0,7);ctx.fill();ctx.shadowBlur=0;
  }
  const p=cam.project(r.x,13,r.z+100);if(p){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#fff1c7';ctx.font=`bold ${Math.max(9,p.scale*32)}px Arial`;ctx.textAlign='center';ctx.fillText('36',0,0);ctx.restore();}
}
function drawObject(ctx,o,p,cam,s) {
  const k=p.scale,sz=o.size*k;
  if(o.type==='pine') {
    ctx.fillStyle='#284e48';ctx.fillRect(p.x-1,p.y-sz*.8,2,sz*.8);
    for(let j=0;j<3;j++)polygon(ctx,[{x:p.x,y:p.y-sz*(1.2-j*.26)},{x:p.x-sz*(.27+j*.04),y:p.y-sz*(.35-j*.2)},{x:p.x+sz*(.27+j*.04),y:p.y-sz*(.35-j*.2)}],j%2?'#315e50':'#3f705b');
  } else if(o.type==='house') {
    const a=cam.project(o.x-o.size*.5,o.y,o.z),b=cam.project(o.x+o.size*.5,o.y,o.z),c=cam.project(o.x+o.size*.5,o.y,o.z+o.size),d=cam.project(o.x-o.size*.5,o.y,o.z+o.size);
    if(!a||!b||!c||!d)return;
    const ht=sz*.85,up=q=>({x:q.x,y:q.y-ht});
    polygon(ctx,[a,b,up(b),up(a)],o.tone>.5?'#eed8aa':'#b6c4b0');polygon(ctx,[b,c,up(c),up(b)],'#7e9387');
    const ridge1={x:(a.x+b.x)/2,y:(a.y+b.y)/2-ht-sz*.4},ridge2={x:(c.x+d.x)/2,y:(c.y+d.y)/2-ht-sz*.4};
    polygon(ctx,[up(a),ridge1,ridge2,up(d)],'#ad6c51');polygon(ctx,[ridge1,up(b),up(c),ridge2],'#6c5146');
    ctx.fillStyle='#ffdc8e';if(sz>4)for(let i=0;i<2;i++)ctx.fillRect(a.x+sz*(.15+i*.45),a.y-ht*.7,Math.max(1,sz*.15),Math.max(1,sz*.2));
  } else if(o.type==='lighthouse') {
    ctx.fillStyle='#e5d4b3';ctx.fillRect(p.x-sz*.1,p.y-sz,sz*.2,sz);ctx.fillStyle='#ad6350';ctx.fillRect(p.x-sz*.1,p.y-sz*.65,sz*.2,sz*.15);
    ctx.fillStyle='#243f48';ctx.fillRect(p.x-sz*.17,p.y-sz*1.07,sz*.34,sz*.1);
    const glow=ctx.createRadialGradient(p.x,p.y-sz,1,p.x,p.y-sz,sz*.65);glow.addColorStop(0,'#ffe9a6');glow.addColorStop(1,'#ffe8ac00');ctx.fillStyle=glow;ctx.fillRect(p.x-sz,p.y-sz*2,sz*2,sz*2);
  } else if(o.type==='boat') {
    polygon(ctx,[{x:p.x-sz*.5,y:p.y},{x:p.x+sz*.5,y:p.y},{x:p.x+sz*.25,y:p.y+sz*.14},{x:p.x-sz*.3,y:p.y+sz*.14}],'#e4d9b7');ctx.fillStyle='#384f54';ctx.fillRect(p.x-sz*.1,p.y-sz*.2,sz*.25,sz*.2);
    ctx.strokeStyle='#a8d0c47a';ctx.beginPath();ctx.moveTo(p.x-sz*.4,p.y+sz*.2);ctx.lineTo(p.x-sz,p.y+sz*.4);ctx.stroke();
  }
}
export function drawDeliveryRings(ctx,s,cam) {
  for(let i=s.course.rings.length-1;i>=s.delivered;i--) {
    const r=s.course.rings[i],p=cam.project(r.x,r.y,r.z);if(!p)continue;
    const radius=s.course.radius*p.scale,active=i===s.delivered;
    ctx.save();ctx.translate(p.x,p.y);ctx.lineWidth=active?5:2;
    ctx.strokeStyle=active?'#ffdc8c':'#bbdbce80';ctx.shadowColor='#ffbf63';ctx.shadowBlur=active?23:3;
    ctx.beginPath();ctx.ellipse(0,0,radius,radius*.95,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
    ctx.strokeStyle=active?'#fff4cf':'#e4f7df60';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,radius+8,radius*.95+8,0,0,Math.PI*2);ctx.stroke();
    for(let j=0;j<12;j++){const a=j*Math.PI/6;ctx.fillStyle=active?'#fff3be':'#b5cfc5';ctx.beginPath();ctx.arc(Math.cos(a)*radius,Math.sin(a)*radius*.95,active?3:2,0,7);ctx.fill();}
    if(active){ctx.textAlign='center';ctx.fillStyle='#fff1c5';ctx.font='bold 12px Arial';ctx.letterSpacing='2px';ctx.fillText(`DELIVERY  ${String(i+1).padStart(2,'0')}`,0,-radius-25);}
    ctx.restore();
  }
}

import { polygon } from './world.js';
export function drawAircraft(ctx,w,h,s,time) {
  ctx.save();ctx.translate(w*.5,h*.615);ctx.rotate(s.roll*.85);
  const scale=Math.min(w/1280,h/800);ctx.scale(scale,scale);
  // Two sunlit ribbons curl out of the wing tips into the slipstream.
  for(const side of [-1,1]){
    const g=ctx.createLinearGradient(side*205,0,side*260,250);g.addColorStop(0,'#f8e7ce88');g.addColorStop(1,'#f8e7ce00');ctx.strokeStyle=g;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(side*208,-10);ctx.bezierCurveTo(side*225,45,side*260,180,side*335,295);ctx.stroke();
  }
  ctx.shadowColor='#092d3a90';ctx.shadowBlur=22;ctx.shadowOffsetY=15;
  const shape=(points,fill,stroke='#263e46')=>polygon(ctx,points.map(([x,y])=>({x,y})),fill,stroke);
  // Exposed main wheels and their faired struts.
  ctx.strokeStyle='#274650';ctx.lineWidth=6;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*46,4);ctx.lineTo(side*63,55);ctx.stroke();ctx.fillStyle='#182c35';ctx.beginPath();ctx.ellipse(side*64,57,10,16,-side*.15,0,7);ctx.fill();ctx.strokeStyle='#8b9a92';ctx.lineWidth=2;ctx.stroke();}
  const wing=ctx.createLinearGradient(0,-65,0,40);wing.addColorStop(0,'#fff0c9');wing.addColorStop(.38,'#ecd3a5');wing.addColorStop(1,'#b18c61');
  shape([[-34,-58],[-212,-12],[-238,20],[-224,38],[-35,20],[35,20],[224,38],[238,20],[212,-12],[34,-58]],wing);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  for(const side of [-1,1]) {
    shape([[side*184,-5],[side*211,-12],[side*238,20],[side*224,38],[side*194,35]],'#c36445');
    shape([[side*170,0],[side*181,-3],[side*198,35],[side*187,34]],'#273f49');
    // Hinged ailerons, ribs and inspection panels.
    shape([[side*61,9],[side*181,22],[side*187,34],[side*61,23]],'#d4bb8e','#8f805f');
    ctx.strokeStyle='#ac956d80';ctx.lineWidth=1;
    for(let i=65;i<180;i+=24){ctx.beginPath();ctx.moveTo(side*i,-48+i*.2);ctx.lineTo(side*(i+7),23+i*.04);ctx.stroke();}
    ctx.fillStyle='#4e655b';ctx.font='bold 16px Arial';ctx.save();ctx.translate(side*130,2);ctx.rotate(side*.1);ctx.textAlign='center';ctx.fillText(side<0?'FD':'07',0,0);ctx.restore();
    ctx.fillStyle=side<0?'#f98d72':'#a7f0d3';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(side*228,23,4,0,7);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='#5d6e68';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(side*33,55);ctx.lineTo(side*146,12);ctx.stroke();
  }
  const fuselage=ctx.createLinearGradient(-33,0,35,0);fuselage.addColorStop(0,'#8d4636');fuselage.addColorStop(.27,'#df9b64');fuselage.addColorStop(.52,'#ffe1a0');fuselage.addColorStop(.72,'#cc7a4a');fuselage.addColorStop(1,'#6f4336');
  shape([[0,-113],[-18,-98],[-30,-49],[-28,12],[-15,79],[0,114],[15,79],[28,12],[30,-49],[18,-98]],fuselage);
  shape([[-25,-62],[-20,-89],[0,-102],[20,-89],[25,-62],[18,-38],[-18,-38]],'#253f49','#f4d5a1');
  const glass=ctx.createLinearGradient(0,-100,0,-36);glass.addColorStop(0,'#7bd6d2');glass.addColorStop(.5,'#264f60');glass.addColorStop(1,'#f9cf7d');
  shape([[-18,-64],[-14,-85],[-3,-92],[-3,-59]],glass,'#d8bd86');shape([[3,-92],[14,-85],[18,-64],[3,-59]],glass,'#d8bd86');
  shape([[-17,-57],[-3,-53],[-3,-42],[-14,-42]],'#f4c573');shape([[3,-53],[17,-57],[14,-42],[3,-42]],'#e3b46e');
  ctx.fillStyle='#f8e7b5';ctx.fillRect(-2,-98,4,59);
  // Engine cowling and spinning propeller, ahead of the windscreen.
  shape([[-17,-100],[-13,-116],[13,-116],[17,-100]],'#344a4b','#e4bb80');
  ctx.save();ctx.translate(0,-116);ctx.rotate(time*32);ctx.strokeStyle='#f5e7c373';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,60,6,0,0,7);ctx.stroke();ctx.restore();
  ctx.strokeStyle='#fce8b540';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-116,60,11,0,0,7);ctx.stroke();ctx.fillStyle='#ffe2a1';ctx.beginPath();ctx.arc(0,-116,5,0,7);ctx.fill();
  // Tailplane, separate elevator, brass seams and a tall rudder.
  shape([[-10,63],[-84,87],[-91,105],[-12,99],[0,105],[12,99],[91,105],[84,87],[10,63]],wing);
  for(const side of [-1,1]){shape([[side*64,85],[side*84,87],[side*91,105],[side*70,103]],'#bd6549');ctx.strokeStyle='#957f5b';ctx.beginPath();ctx.moveTo(side*15,92);ctx.lineTo(side*73,98);ctx.stroke();}
  shape([[0,105],[-8,68],[-6,30],[0,12],[7,37],[10,88]],'#d38c58');shape([[0,21],[7,40],[10,88],[2,95]],'#f2cc8d');
  ctx.strokeStyle='#ffe3b584';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,7);ctx.lineTo(0,92);ctx.stroke();
  ctx.fillStyle='#4b5347';for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(-23+i*.9,-29+i*10,1,0,7);ctx.fill();ctx.beginPath();ctx.arc(23-i*.9,-29+i*10,1,0,7);ctx.fill();}
  ctx.strokeStyle='#293f43';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-90);ctx.lineTo(0,-141);ctx.stroke();
  ctx.restore();
}

import { terrainHeight } from './terrain.js';
import { courses, targetFor } from './courses.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createFlight(index=0) {
  return { course:courses[index], courseIndex:index, x:0,y:220,z:0,heading:0,roll:0,pitch:0,speed:62,throttle:.7,
    fuel:courses[index].fuel,integrity:100,time:0,delivered:0,score:0,mode:'flying',verticalSpeed:0,flash:0,landed:0,reason:'',trail:[],stall:false };
}
export function stepFlight(s,input,dt,onDelivery) {
  if (s.mode!=='flying') return;
  s.time+=dt; s.flash=Math.max(0,s.flash-dt);
  // Ground rollout is not an airborne stall: touchdown locks onto the runway.
  if(s.landed>0){
    s.throttle=0;s.pitch=0;s.roll=0;s.verticalSpeed=0;s.stall=false;
    s.speed=Math.max(0,s.speed-dt*28);s.z+=s.speed*dt;s.landed+=dt;
    if(s.landed>1.5){s.mode='win';s.score+=Math.round(s.fuel*25+Math.max(0,s.course.limit-s.time)*15);}
    return;
  }
  s.throttle=clamp(s.throttle+input.throttle*dt*.3,0,1);
  if (s.fuel<=0) s.throttle=0;
  s.fuel=Math.max(0,s.fuel-dt*(.18+s.throttle*.48));
  s.roll+=(clamp(input.roll,-1,1)*.9-s.roll)*dt*2.6;
  s.pitch=clamp(s.pitch+input.pitch*dt*.32,-.45,.45);
  if (!input.pitch) s.pitch*=Math.exp(-dt*.6);
  const stallFactor=clamp((s.speed-20)/20,0,1);
  s.heading+=(Math.sin(s.roll)*.38*stallFactor+input.yaw*.18)*dt;
  s.speed=clamp(s.speed+(s.throttle*15-6-s.speed*.065-Math.sin(s.pitch)*13-(input.brake?12:0))*dt,12,110);
  s.stall=s.speed<29;
  s.verticalSpeed=Math.sin(s.pitch)*s.speed-(s.stall?(29-s.speed)*1.3:0);
  s.y+=s.verticalSpeed*dt;
  s.x+=(Math.sin(s.heading)*s.speed+s.course.wind*Math.sin(s.time*.37))*dt;
  s.z+=Math.cos(s.heading)*s.speed*dt;
  s.y=Math.min(s.y,1400);
  const target=targetFor(s);
  if (s.delivered<s.course.rings.length && Math.hypot(s.x-target.x,s.y-target.y,s.z-target.z)<s.course.radius) {
    s.delivered++; s.score+=Math.round(1000+Math.max(0,200-Math.abs(s.roll)*180)); s.flash=2.8; onDelivery();
  }
  const r=s.course.runway;
  const overRunway=Math.abs(s.x-r.x)<r.width*.5 && s.z>r.z && s.z<r.z+r.length;
  const ground=overRunway?8:terrainHeight(s.x,s.z);
  if (s.y<=ground+7) {
    if (overRunway && s.delivered===s.course.rings.length && s.speed<52 && Math.abs(s.roll)<.22 && Math.abs(Math.sin(s.heading))<.22 && s.verticalSpeed>-8) {
      s.y=ground+7;s.pitch=0;s.throttle=0;s.landed=dt;
    } else {
      s.integrity=0;s.mode='crash';s.reason=overRunway?'Hard landing. Align north, under 101 kt, wings level, and descend gently.':'Terrain contact. Keep an eye on altitude and the artificial horizon.';
    }
  }
  if(s.time>s.course.limit) {s.mode='crash';s.reason='The morning ferry has left. Try a more direct route.';}
  if(Math.abs(s.x)>9000 || s.z < -7000 || s.z>16000) {s.mode='crash';s.reason='Beyond the postal service area. Follow the compass arrow home.';}
  s.trail.push({x:s.x,y:s.y,z:s.z}); if(s.trail.length>90)s.trail.shift();
}
export function screenshotFlight(kind) {
  const s=createFlight(kind==='play'?1:0);
  Object.assign(s,{x:-120,y:255,z:260,heading:.035,roll:-.27,pitch:.03,time:34,score:1200, fuel:86});
  if(kind==='play') Object.assign(s,{x:340,y:160,z:1010,heading:.065,roll:.2,pitch:-.03,delivered:1,score:2380,time:61,fuel:69});
  if(kind==='end') Object.assign(s,{x:0,y:15,z:3150,heading:0,roll:0,pitch:0,speed:0,throttle:0,delivered:3,score:9650,time:103,fuel:79,mode:'win'});
  return s;
}

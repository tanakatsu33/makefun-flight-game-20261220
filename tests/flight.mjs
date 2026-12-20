import assert from 'node:assert/strict';
import { createFlight, stepFlight, clamp } from '../game/flight.js';
import { targetFor } from '../game/courses.js';
const neutral={roll:0,pitch:0,yaw:0,throttle:0,brake:false};
let s=createFlight();s.speed=22;stepFlight(s,neutral,1/60,()=>{});assert(s.stall);assert(s.verticalSpeed<0);
s=createFlight();s.y=1;stepFlight(s,neutral,1/60,()=>{});assert.equal(s.mode,'crash');
s=createFlight();Object.assign(s,s.course.rings[0]);let chimes=0;stepFlight(s,neutral,1/60,()=>chimes++);assert.equal(s.delivered,1);assert.equal(chimes,1);
s=createFlight();Object.assign(s,{x:0,z:2900,y:14.9,speed:38,pitch:-.025,delivered:3,throttle:0});
for(let i=0;i<120;i++)stepFlight(s,neutral,1/60,()=>{});assert.equal(s.mode,'win');assert(s.score>0);
s=createFlight();Object.assign(s,{x:0,z:2900,y:14.9,speed:70,delivered:3});stepFlight(s,neutral,1/60,()=>{});assert.equal(s.mode,'crash');
// Real control-only pilot, using the same fixed-step model as the browser.
for(let course=0;course<3;course++) {
  s=createFlight(course);
  for(let frame=0;frame<18000 && s.mode==='flying';frame++) {
    const delivering=s.delivered<s.course.rings.length;
    const target=delivering?targetFor(s):{x:0,y:9,z:Math.max(s.course.runway.z+400,s.z+200)};
    const dx=target.x-s.x,dz=target.z-s.z,range=Math.hypot(dx,dz);
    let error=Math.atan2(dx,dz)-s.heading;error=Math.atan2(Math.sin(error),Math.cos(error));
    const desiredPitch=clamp(Math.atan2(target.y-s.y,Math.max(80,range)),-.28,.28);
    const controls={roll:clamp(error*3,-.8,.8),pitch:clamp((desiredPitch-s.pitch)*5,-1,1),yaw:0,
      throttle:clamp(((delivering?55:37)-s.speed)*.3,-1,1),brake:!delivering&&s.speed>43};
    stepFlight(s,controls,1/60,()=>{});
  }
  console.log(`Route ${course+1}: ${s.mode}, deliveries ${s.delivered}/${s.course.rings.length}, time ${s.time.toFixed(1)}, fuel ${s.fuel.toFixed(1)}, position ${s.x.toFixed(0)},${s.y.toFixed(0)},${s.z.toFixed(0)}, roll ${s.roll.toFixed(2)}, speed ${s.speed.toFixed(1)}, sink ${s.verticalSpeed.toFixed(1)}, ${s.reason}`);
  assert.equal(s.mode,'win',`Route ${course+1} must be completable using ordinary controls`);
}
console.log('PASS: stall, crash, delivery, safe/hard landing, rollout and all three complete routes.');

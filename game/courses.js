export const courses = [
  { name: 'The waking coast', subtitle: '01 / POSTCARDS & PROMISES', wind: 0, fuel: 100, radius: 115, limit: 240,
    rings: [{x:0,y:220,z:850},{x:110,y:180,z:1550},{x:-80,y:130,z:2250}], runway: {x:0,z:2800,length:950,width:120} },
  { name: 'Harbour express', subtitle: '02 / FRAGILE CARGO', wind: 5, fuel: 78, radius: 90, limit: 220,
    rings: [{x:180,y:170,z:750},{x:440,y:120,z:1400},{x:100,y:240,z:2050},{x:-120,y:150,z:2650}], runway: {x:0,z:3100,length:850,width:110} },
  { name: 'The last lantern', subtitle: '03 / AGAINST THE WIND', wind: 10, fuel: 65, radius: 75, limit: 210,
    rings: [{x:-200,y:290,z:700},{x:100,y:350,z:1350},{x:420,y:180,z:1950},{x:140,y:230,z:2550},{x:0,y:110,z:3100}], runway: {x:0,z:3500,length:850,width:100} },
];
export function targetFor(state) {
  return state.course.rings[state.delivered] || {x:state.course.runway.x,y:12,z:state.course.runway.z+200};
}
export function distanceToTarget(state) {
  const t=targetFor(state); return Math.hypot(t.x-state.x,t.y-state.y,t.z-state.z);
}

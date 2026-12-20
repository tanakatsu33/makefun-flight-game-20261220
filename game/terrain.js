export const coastAt=z=>780+270*Math.sin(z*.0015)+140*Math.cos(z*.003);
export const riverAt=z=>-720+250*Math.sin(z*.0017);
export function terrainHeight(x,z) {
  const coast=coastAt(z);
  if(x>coast || Math.abs(x-riverAt(z))<65) return 0;
  const foothills=Math.max(0,-x-1800)*.12;
  return 7+Math.sin(x*.004)*Math.cos(z*.003)*4+foothills*(.7+.3*Math.sin(z*.002));
}
export const hash=(x,z)=>{const n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n);};
export function terrainColor(x,z) {
  const c=coastAt(z),r=Math.abs(x-riverAt(z));
  if(x>c) return x<c+130?'#438d96':'#317482';
  if(r<65) return '#519a9e';
  if(r<85 || x>c-45) return '#b6bc91';
  if(x< -1900) return ['#526e67','#637c6c','#718471'][Math.floor(hash(Math.floor(x/170),Math.floor(z/170))*3)];
  const colors=['#78987c','#839c78','#9aa677','#b3ad7c','#668c75','#91a380','#b2b486'];
  return colors[Math.floor(hash(Math.floor(x/250),Math.floor(z/300))*colors.length)];
}
export function createScenery() {
  const objects=[];
  for(let z=-1200;z<9500;z+=140) for(let x=-2100;x<1300;x+=140) {
    const k=hash(x,z),xx=x+k*95,zz=z+hash(z,x)*95;
    if(terrainHeight(xx,zz)<3)continue;
    if(k<.42 && (xx< -850 || xx>260 || zz<600)) objects.push({type:'pine',x:xx,y:terrainHeight(xx,zz),z:zz,size:20+k*25});
  }
  // A proper harbour: quays, tightly packed roofs and streets beside the bay.
  for(let row=0;row<9;row++)for(let col=0;col<8;col++) {
    const x=340+col*52,z=1100+row*75;
    if(x>coastAt(z)-35)continue;
    objects.push({type:'house',x,y:terrainHeight(x,z),z,size:24+hash(row,col)*16,tone:hash(col,row)});
  }
  objects.push({type:'lighthouse',x:coastAt(1900)-15,y:8,z:1900,size:85});
  for(let i=0;i<7;i++)objects.push({type:'boat',x:coastAt(1200+i*105)+110+(i%2)*70,y:2,z:1200+i*105,size:35});
  return objects;
}

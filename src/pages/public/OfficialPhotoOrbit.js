// Five latitude bands, with a full rear half for every row. The visible half
// uses a regular projected spacing so portraits don't bunch up at the limb.
export const photoOrbitBands = [
 {latitude:-.68,count:6,phase:.11},
 {latitude:-.34,count:8,phase:.42},
 {latitude:0,count:12,phase:.18},
 {latitude:.34,count:8,phase:.68},
 {latitude:.68,count:6,phase:.33},
];
const TAU=Math.PI*2;
export function photoOrbitPosition(row,index,time){
 const band=photoOrbitBands[row];
 if(!band)return {visible:false,opacity:0,x:50,y:50,scale:0,depth:0};
 // One revolution in 54 seconds. Stagger each latitude for an ordered mosaic.
 const angle=((time/54+index/band.count+band.phase/band.count+.25)%1+1)%1*TAU-Math.PI/2;
 const front=angle>=-Math.PI/2&&angle<=Math.PI/2;
 const depth=front?Math.cos(angle):0;
 const x=angle/(Math.PI/2)*Math.sqrt(1-band.latitude**2)*.96;
 const y=band.latitude+.038*(1-depth);
 const opacity=front?Math.min(1,depth*4.8):0;
 return {x:50+x*270/660*100,y:50+y*270/660*100,visible:opacity>.025,
  opacity,scale:.79+.21*depth,depth};
}
export function orbitSlots(items){
 const slots=[];let i=0;
 for(const [row,band] of photoOrbitBands.entries()){
  for(let index=0;index<band.count&&i<items.length;index++,i++)slots.push({...items[i],row,index});
 }
 return slots;
}

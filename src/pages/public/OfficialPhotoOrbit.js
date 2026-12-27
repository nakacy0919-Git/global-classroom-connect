// A floating photo shell around the network globe. Photos keep an independent
// altitude and a softly tilted, readable face rather than being surface decals.
export const GLOBE_SIZE=660,GLOBE_RADIUS=270,GLOBE_LATITUDE=16*Math.PI/180;
export const GLOBE_ROTATION_SPEED=5.4;
export const GLOBE_PERIOD=360/GLOBE_ROTATION_SPEED;
export const PHOTO_WIDTH=144,PHOTO_HEIGHT=120;
export const PHOTO_SHELL_RADIUS=1.14*GLOBE_RADIUS;
const D=Math.PI/180;
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export const photoOrbitBands=[
 {latitude:62,count:6,phase:0},
 {latitude:42,count:9,phase:20},
 {latitude:21,count:11,phase:0},
 {latitude:0,count:12,phase:15},
 {latitude:-21,count:11,phase:0},
 {latitude:-42,count:9,phase:20},
 {latitude:-62,count:6,phase:0},
];
export function globeLongitude(time){return (103+time*GLOBE_ROTATION_SPEED)*D;}
export function globeProject(lon,lat,viewLongitude,viewLatitude=GLOBE_LATITUDE){
 const relative=lon*D-viewLongitude,latitude=lat*D;
 const front=Math.cos(latitude)*Math.cos(relative),x=Math.cos(latitude)*Math.sin(relative),z=Math.sin(latitude);
 const radius=GLOBE_RADIUS/GLOBE_SIZE;
 return {x:.5+radius*x,y:.5-radius*(z*Math.cos(viewLatitude)-front*Math.sin(viewLatitude)),depth:front*Math.cos(viewLatitude)+z*Math.sin(viewLatitude)};
}
export function photoOrbitPosition(row,index,time){
 const band=photoOrbitBands[row];
 if(!band)return {visible:false,opacity:0,depth:0,corners:[]};
 const longitude=index*360/band.count+band.phase;
 const p=globeProject(longitude,band.latitude,globeLongitude(time));
 const radius=GLOBE_RADIUS/GLOBE_SIZE, shell=PHOTO_SHELL_RADIUS/GLOBE_SIZE;
 const nx=(p.x-.5)/radius,ny=(p.y-.5)/radius,z=p.depth;
 const center={x:.5+shell*nx,y:.5+shell*ny,depth:z};
 // Edge cards gently narrow and tilt, but never flatten into the globe.
 // Small, consistently sized frames allow the Earth's texture to breathe.
 const yaw=Math.atan2(nx,Math.max(0,z))*.77;
 const pitch=Math.asin(clamp(ny,-1,1))*.65;
 const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
 const front=clamp(z);
 const scale=.73+.27*front;
 const hw=.046*scale,hh=.0383*scale;
 const right=[cy,0,-sy],down=[sy*sp,cp,cy*sp];
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
   const dx=u*hw*right[0]+v*hh*down[0],dy=u*hw*right[1]+v*hh*down[1],dz=u*hw*right[2]+v*hh*down[2];
   // Subtle perspective within each card, not a curved surface warp.
   const perspective=1/(1-dz*.55);
   return {x:center.x+dx*perspective,y:center.y+dy*perspective,depth:z+dz/shell};
 });
 const opacity=clamp((z-.09)/.19);
 return {corners,center,visible:opacity>.025,opacity,depth:z,brightness:.82+.18*front};
}
// A four-point homography maps the native rectangular HTML button, including
// its image and border, to the floating panel. CSS matrix3d uses
// column-major order and the homogeneous divide for genuine perspective.
export function photoQuadMatrix(corners,stageSize,width=PHOTO_WIDTH,height=PHOTO_HEIGHT){
 if(corners.length!==4||!stageSize)return null;
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=corners.map(p=>[p.x*stageSize,p.y*stageSize]);
 const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3;
 const det=dx1*dy2-dx2*dy1;
 if(Math.abs(det)<1e-6)return null;
 const g=(dx3*dy2-dx2*dy3)/det,h=(dx1*dy3-dx3*dy1)/det;
 // Reject degenerate corners instead of flipping or projecting a panel through
 // the camera. This only matters at the invisible back edge.
 if(Math.min(1,1+g,1+h,1+g+h)<.04)return null;
 const a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
 const matrix=[a/width,d/width,0,g/width,b/height,e/height,0,h/height,0,0,1,0,x0,y0,0,1];
 return matrix.every(Number.isFinite)?matrix:null;
}
export function orbitSlots(items){
 const slots=[];let i=0;
 for(const [row,band] of photoOrbitBands.entries()){
  for(let index=0;index<band.count&&i<items.length;index++,i++)slots.push({...items[i],row,index});
 }
 return slots;
}

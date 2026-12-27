// A floating photo shell around the network globe. Photos keep an independent
// altitude and a softly tilted, readable face rather than being surface decals.
export const GLOBE_SIZE=660,GLOBE_RADIUS=270,GLOBE_LATITUDE=16*Math.PI/180;
export const GLOBE_ROTATION_SPEED=5.4;
export const GLOBE_PERIOD=360/GLOBE_ROTATION_SPEED;
export const PHOTO_WIDTH=168,PHOTO_HEIGHT=142;
export const PHOTO_SHELL_RADIUS=1.16*GLOBE_RADIUS;
const D=Math.PI/180;
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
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
 const view=globeLongitude(time),relative=longitude*D-view;
 // Spread the gallery's visible arc more generously, and let the unseen
 // side of the shell carry the denser portion of the revolving gallery.
 const angle=relative+.48*Math.sin(relative);
 const p=globeProject((view+angle)/D,band.latitude,view,7*D);
 const radius=GLOBE_RADIUS/GLOBE_SIZE,shell=PHOTO_SHELL_RADIUS/GLOBE_SIZE;
 const nx=(p.x-.5)/radius,ny=(p.y-.5)/radius,z=p.depth;
 const camera=1/(1-.065*z);
 const center={x:.5+shell*nx*camera,y:.5+shell*ny*camera,depth:z};
 // A portrait is nearly parallel to the screen on the front. At the limb,
 // the radial axis turns into depth, naturally narrowing the panel as it
 // travels around the sphere. A modest camera perspective enlarges foreground
 // faces, and the actual globe occludes the cards in the rear layer.
 const radial=Math.hypot(nx,ny),rx=radial>1e-8?nx/radial:1,ry=radial>1e-8?ny/radial:0;
 const facing=smooth(.03,.86,z);
 const squeeze=.19+.81*facing;
 const size=.43+.28*smooth(-.44,.05,z)+.48*smooth(.05,.88,z);
 const hw=.0595*size,hh=.0503*size;
 const tilt=nx*ny*.10*(1-facing),cs=Math.cos(tilt),sn=Math.sin(tilt);
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
   const x=u*hw*cs-v*hh*sn,y=u*hw*sn+v*hh*cs;
   const radialOffset=x*rx+y*ry;
   const dx=x-radialOffset*rx*(1-squeeze),dy=y-radialOffset*ry*(1-squeeze);
   const dz=-radialOffset*Math.sqrt(Math.max(0,1-squeeze*squeeze));
   const perspective=1/(1-dz*.55);
   return {x:center.x+dx*perspective,y:center.y+dy*perspective,depth:z+dz/shell};
 });
 const opacity=smooth(-.58,.11,z)*(.16+.84*smooth(-.08,.32,z));
 return {corners,center,visible:opacity>.003,opacity,depth:z,behind:z<0,interactive:z>.045&&opacity>.72,brightness:.75+.25*smooth(-.26,.73,z)};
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

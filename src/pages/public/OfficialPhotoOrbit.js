// A geographical photo mosaic. Each panel has four fixed longitude/latitude
// corners on the same globe used by the satellite texture and network lines.
// The apparent tilt, width, height and trapezoid shape come from the projection,
// instead of translating always-front-facing rectangles across the stage.
export const GLOBE_SIZE=660,GLOBE_RADIUS=270,GLOBE_LATITUDE=16*Math.PI/180;
export const GLOBE_ROTATION_SPEED=5.4;
export const GLOBE_PERIOD=360/GLOBE_ROTATION_SPEED;
export const PHOTO_WIDTH=160,PHOTO_HEIGHT=132;
const D=Math.PI/180;
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export const photoOrbitBands=[
 {latitude:56,count:6,phase:0},
 {latitude:28,count:8,phase:22.5},
 {latitude:0,count:12,phase:5},
 {latitude:-28,count:8,phase:22.5},
 {latitude:-56,count:6,phase:0},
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
 // The margins leave deliberate breaks of exposed satellite imagery between
 // adjacent panels. Longitudinal width varies with the row's circumference.
 const halfLon=360/band.count*.405,halfLat=11.6;
 const view=globeLongitude(time);
 const corners=[
  globeProject(longitude-halfLon,band.latitude+halfLat,view),
  globeProject(longitude+halfLon,band.latitude+halfLat,view),
  globeProject(longitude+halfLon,band.latitude-halfLat,view),
  globeProject(longitude-halfLon,band.latitude-halfLat,view),
 ];
 const center=globeProject(longitude,band.latitude,view);
 const near=Math.min(...corners.map(p=>p.depth));
 // Never draw the back side through the globe. Fade only as the last visible
 // edge approaches the limb, where the picture is already foreshortened.
 const opacity=clamp(near/.14);
 return {corners,center,visible:opacity>.025,opacity,depth:center.depth,brightness:.78+.24*clamp(center.depth)};
}
// A four-point homography maps the native rectangular HTML button, including
// its image and border, to the projected spherical patch. CSS matrix3d uses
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

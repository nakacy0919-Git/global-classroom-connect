import {createPlanetSurface} from './planet.js';
// Stable orthographic projection, continuous ellipse arcs and one shared frame clock.
const TAU=Math.PI*2,RAD=Math.PI/180;
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const mod=(n,d)=>((n%d)+d)%d;
const vector=(lon,lat)=>{const l=lon*RAD,p=lat*RAD;return [Math.cos(p)*Math.cos(l),Math.cos(p)*Math.sin(l),Math.sin(p)]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const slerp=(a,b,t)=>{const theta=Math.acos(Math.max(-1,Math.min(1,dot(a,b))));if(theta<.0001)return a;const q=Math.sin(theta);return a.map((v,i)=>(v*Math.sin((1-t)*theta)+b[i]*Math.sin(t*theta))/q)};
const chain=['JP','KR','CN','TH','NP','IN','ID','PH','AE','KE','ZA','BR','AR','MX','US','CA','FR','ES','TR','JP'];
const colors=['255,218,117','106,231,255','255,250,219','255,193,87','142,223,255'];
// Exact visible intervals: the front half is visible; the back half appears
// only where its projected points lie outside the globe silhouette.
export function visibleRingIntervals(radius,rx,ry){
 const theta=Math.acos(Math.sqrt(clamp((radius*radius-ry*ry)/(rx*rx-ry*ry))));
 return [[0,Math.PI+theta],[TAU-theta,TAU]];
}
export function ringPoint(cx,cy,rx,ry,angle,a){
 const x=rx*Math.cos(a),y=ry*Math.sin(a),c=Math.cos(angle),s=Math.sin(angle);
 return [cx+x*c-y*s,cy+x*s+y*c,Math.sin(a)];
}
export function createWorldAnimation(canvas,planetCanvas){
 const ctx=canvas.getContext('2d');if(!ctx)return {setCountries(){}};
 const SIZE=660,C=330,R=277,BASE_LAT=14*RAD,CYCLE=11;
 // Both surfaces use the same resolution and frame clock; cap physical pixels
 // rather than rendering an oversized texture on small or high-DPI devices.
 const box=canvas.getBoundingClientRect();
 const pixels=Math.min(760,Math.max(420,Math.round(Math.min(box.width||SIZE,box.height||SIZE)*Math.min(devicePixelRatio||1,1.6))));
 canvas.width=canvas.height=pixels;ctx.scale(pixels/SIZE,pixels/SIZE);
 ctx.lineCap='round';ctx.lineJoin='round';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let places=[],connections=[],frame=0,lastDraw=null,previousTick=null,elapsed=0,visible=!document.hidden,interval=1000/30,cost=0;
 let expanded=document.body.classList.contains('lyrics-expanded');
 const surface=createPlanetSurface(planetCanvas,{size:SIZE,radius:R,latitude:BASE_LAT,pixels,onReady:()=>refresh()});
 const latSin=Math.sin(BASE_LAT),latCos=Math.cos(BASE_LAT);
 let cos=1,sin=0;
 const project=(v,scale=1)=>{const [x,y,z]=v,front=x*cos+y*sin;return [C+R*scale*(y*cos-x*sin),C-R*scale*(z*latCos-front*latSin),scale*(front*latCos+z*latSin)]};
 const score=p=>Math.max(p[2],(Math.hypot(p[0]-C,p[1]-C)-R)/R);
 const isVisible=p=>score(p)>=0;
 const interp=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
 const at=(points,t)=>{const n=(points.length-1)*clamp(t),i=Math.min(points.length-2,Math.floor(n));return interp(points[i],points[i+1],n-i)};
 function stroke(color,alpha,width){ctx.strokeStyle='rgba('+color+','+clamp(alpha)+')';ctx.lineWidth=width;ctx.stroke()}
 function spark(p,color,alpha,radius){
  if(!isVisible(p)||alpha<=0)return;
  ctx.fillStyle='rgba('+color+','+alpha*.17+')';ctx.beginPath();ctx.arc(p[0],p[1],radius*2.6,0,TAU);ctx.fill();
  ctx.fillStyle='rgba('+color+','+alpha+')';ctx.beginPath();ctx.arc(p[0],p[1],radius,0,TAU);ctx.fill()
 }
 // Draw one continuous polyline with interpolated endpoints and silhouette
 // crossings. Never snap a moving light to the nearest sampled vertex.
 function linkPath(points,end){
  ctx.beginPath();const n=(points.length-1)*clamp(end),last=Math.ceil(n);
  let a=points[0],sa=score(a),pen=false;
  for(let j=1;j<=last;j++){
   const b=j===last&&n<j?interp(points[j-1],points[j],n-j+1):points[j],sb=score(b);
   if(sa>=0||sb>=0){
    const crossing=sa*sb<0?interp(a,b,sa/(sa-sb)):null;
    const from=sa>=0?a:crossing,to=sb>=0?b:crossing;
    if(from&&to){if(!pen||sa<0)ctx.moveTo(from[0],from[1]);ctx.lineTo(to[0],to[1]);pen=sb>=0}
   }else pen=false;
   a=b;sa=sb;
  }
 }
 const rings=Array.from({length:5},(_,i)=>{
  const rx=R*(1.12+i*.012),ry=R*(.32+i*.105);
  return {rx,ry,intervals:visibleRingIntervals(R,rx,ry),tilt:-.96+i*.48,speed:(.85+i*.07)*(i%2?-1:1),color:colors[i],phase:i*1.72};
 });
 function ringPath(ring,angle,start,end){
  ctx.beginPath();
  // A moving arc can straddle the 0/2pi seam without changing its geometry.
  for(let k=Math.floor(start/TAU);k<=Math.floor(end/TAU);k++){
   for(const [lo,hi] of ring.intervals){
    const a=Math.max(start,lo+k*TAU),b=Math.min(end,hi+k*TAU);if(b<=a)continue;
    const p=ringPoint(C,C,ring.rx,ring.ry,angle,a);ctx.moveTo(p[0],p[1]);
    ctx.ellipse(C,C,ring.rx,ring.ry,angle,a,b);
   }
  }
 }
 // Create the atmosphere once; reuse for every frame.
 const halo=ctx.createRadialGradient(C,C,R-2,C,C,R+39);
 halo.addColorStop(0,'#9eeaff00');halo.addColorStop(.12,'#7be8fe66');halo.addColorStop(.6,'#4bd6ff20');halo.addColorStop(1,'#0a9ce200');
 const ocean=ctx.createRadialGradient(C-90,C-110,8,C+20,C+35,R*1.45);
 ocean.addColorStop(0,'#7cd9f1');ocean.addColorStop(.36,'#258bc1');ocean.addColorStop(.73,'#0d5594');ocean.addColorStop(1,'#073562');
 function draw(t){
  const phase=mod(t,CYCLE),lon=(85+t*4.2)*RAD;cos=Math.cos(lon);sin=Math.sin(lon);
  const real=surface.draw(lon);ctx.clearRect(0,0,SIZE,SIZE);
  ctx.fillStyle=halo;ctx.fillRect(0,0,SIZE,SIZE);
  if(!real){ctx.fillStyle=ocean;ctx.beginPath();ctx.arc(C,C,R,0,TAU);ctx.fill()}
  // Geographic pins are batched by brightness. No runtime borders/GeoJSON
  // are needed: the satellite surface already supplies the true coastlines.
  const points=[];
  for(const place of places){const p=project(place.v);if(p[2]>.025)points.push(p)}
  for(const [radius,fill] of [[4,'#ffdb8726'],[1.5,'#ffe3a9b8']]){
   ctx.fillStyle=fill;ctx.beginPath();for(const p of points){ctx.moveTo(p[0]+radius,p[1]);ctx.arc(p[0],p[1],radius,0,TAU)}ctx.fill()
  }
  ctx.beginPath();ctx.arc(C,C,R,0,TAU);stroke('151,237,255',.2,7);stroke('196,249,255',.85,1.7);
  // A soft hand-off at the end of each 11-second network sequence.
  const envelope=smooth(phase/.6)*(1-smooth((phase-8.6)/2.4));
  for(let i=0;i<connections.length;i++){
   const progress=smooth((phase-.15-i*.22)/1.1);if(progress<=0||envelope<.005)continue;
   const path=connections[i].map(({v,h})=>project(v,h)),color=colors[i%2];
   const alpha=(.42+.42*progress)*envelope;
   linkPath(path,progress);stroke(color,alpha*.18,7);stroke(color,alpha,1.8);
   spark(at(path,progress),color,envelope*(progress<.99?1:.35),3);
   if(progress>.99)spark(at(path,mod(t*.52+i*.173,1)),color,.85*envelope,2.5);
  }
  // Analytic ellipses never move relative to their own glow. Each comet and
  // tapered trail share exactly the same angle, independent of cycle resets.
  for(let i=0;i<rings.length;i++){
   const ring=rings[i],angle=ring.tilt+Math.sin(t*.22+i)*.07;
   const pulse=.48+.18*Math.sin(t*.7+i),head=mod(t*ring.speed+ring.phase,TAU);
   ringPath(ring,angle,0,TAU);stroke(ring.color,.13,8);stroke(ring.color,pulse,2);
   // Travel direction determines which side of the head the tail occupies.
   const direction=Math.sign(ring.speed);
   for(let j=2;j>=0;j--){
    const a=head-direction*(.24+j*.29),b=head-direction*j*.24;
    ringPath(ring,angle,Math.min(a,b),Math.max(a,b));stroke(ring.color,.25-j*.06,9-j*1.5);stroke(ring.color,.96-j*.22,2.5);
   }
   spark(ringPoint(C,C,ring.rx,ring.ry,angle,head),ring.color,.95,3.5);
  }
  canvas.dataset.phase=phase<3.4?'connecting':phase<9.2?'embracing':'fading';
  canvas.dataset.cycle=String(Math.floor(t/CYCLE));
 }
 function tick(now){
  if(!visible||expanded||reduced.matches)return;
  if(previousTick===null)previousTick=now;
  // A delayed frame never teleports the globe or comet across the screen.
  elapsed+=Math.min(.12,Math.max(0,(now-previousTick)/1000));previousTick=now;
  if(lastDraw===null||now-lastDraw>=interval-1){
   // Keep a stable vsync cadence, even at fractional refresh rates.
   lastDraw=now;const start=performance.now();draw(elapsed);cost=cost*.85+(performance.now()-start)*.15;
   interval=cost>22?50:cost>13?1000/24:1000/30;
   canvas.dataset.frameInterval=String(Math.round(interval));
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);visible=!document.hidden;expanded=document.body.classList.contains('lyrics-expanded');previousTick=null;lastDraw=null;
  if(!visible||expanded)return;
  if(reduced.matches){draw(7.8);return}
  frame=requestAnimationFrame(tick);
 }
 function refresh(){if(visible&&!expanded&&reduced.matches)draw(7.8)}
 document.addEventListener('visibilitychange',sync);
 if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener?.(sync);
 window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));window.addEventListener('pageshow',sync);
 new MutationObserver(()=>{if(expanded!==document.body.classList.contains('lyrics-expanded'))sync()}).observe(document.body,{attributes:true,attributeFilter:['class']});
 sync();
 return {setCountries(countries){
  places=countries.filter(c=>Number.isFinite(c.lon)&&Number.isFinite(c.lat)).map(c=>({...c,v:vector(c.lon,c.lat)}));
  const map=new Map(places.map(p=>[p.code,p]));connections=[];
  for(let i=0;i<chain.length-1;i++){
   const a=map.get(chain[i]),b=map.get(chain[i+1]);if(!a||!b)continue;
   connections.push(Array.from({length:41},(_,j)=>{const f=j/40;return {v:slerp(a.v,b.v,f),h:1+.145*Math.sin(Math.PI*f)}}));
  }
  refresh()
 }};
}

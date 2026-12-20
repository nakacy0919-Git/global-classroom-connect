import {createPlanetSurface} from "./planet.js";
// A rotating orthographic world with country-to-country light paths, followed by
// luminous enclosing rings. The animation is local Canvas; no mapping requests.
const TAU=Math.PI*2, RAD=Math.PI/180,clamp=(n)=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const mix=(a,b,t)=>a+(b-a)*t;
const vector=(lon,lat)=>{const l=lon*RAD,p=lat*RAD;return [Math.cos(p)*Math.cos(l),Math.cos(p)*Math.sin(l),Math.sin(p)]};
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const slerp=(a,b,t)=>{const theta=Math.acos(Math.max(-1,Math.min(1,dot(a,b))));if(theta<.0001)return a;const q=Math.sin(theta);return a.map((v,i)=>(v*Math.sin((1-t)*theta)+b[i]*Math.sin(t*theta))/q)};
const chain=['JP','KR','CN','VN','TH','IN','NP','AE','KE','ZA','BR','AR','MX','US','CA','GB','FR','DE','TR','JP'];
const ringColors=['255,218,117','106,231,255','255,250,219','255,193,87','142,223,255'];
const stars=Array.from({length:122},(_,i)=>({x:(i*137.508%660),y:(i*251.37%660),radius:.35+(i%4)*.29,phase:i*1.41}));
export function createWorldAnimation(canvas,planetCanvas){
 const ctx=canvas.getContext('2d');if(!ctx)return {setCountries(){},setGeography(){}};
 const SIZE=660,C=330,R=277,BASE_LAT=14*RAD,CYCLE=11;
 canvas.width=canvas.height=Math.round(SIZE*1.35);ctx.scale(canvas.width/SIZE,canvas.height/SIZE);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let places=[],borders=[],connections=[],frame=0,origin=null,last=-Infinity,visible=!document.hidden;
 const surface=createPlanetSurface(planetCanvas,{size:SIZE,radius:R,latitude:BASE_LAT,onReady:()=>refresh()});
 const latSin=Math.sin(BASE_LAT),latCos=Math.cos(BASE_LAT);let prevLon=NaN,cos=1,sin=0;
 const pointProject=(v,lon,scale=1)=>{if(lon!==prevLon){prevLon=lon;cos=Math.cos(lon);sin=Math.sin(lon)}const [x,y,z]=v,front=x*cos+y*sin;
   return [C+R*scale*(y*cos-x*sin),C-R*scale*(z*latCos-front*latSin),scale*(front*latCos+z*latSin)]};
 const projectedVisible=(p)=>p[2]>=0||Math.hypot(p[0]-C,p[1]-C)>R+.5;
 const grid=[];for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:91},(_,i)=>vector(-180+i*4,lat)));
 for(let lon=-180;lon<180;lon+=20)grid.push(Array.from({length:46},(_,i)=>vector(lon,-90+i*4)));
 function strokeVectors(arr,lon){ctx.beginPath();let on=false;for(const v of arr){const p=pointProject(v,lon);if(p[2]<0){on=false;continue}if(on)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);on=true}ctx.stroke()}
 function trace(points,start,end,color,alpha,width,glow=0){
   if(end<=start||alpha<=0)return;
   ctx.beginPath();let on=false;
   for(let i=Math.floor(start*(points.length-1));i<=Math.floor(end*(points.length-1));i++){
    const p=points[i];if(!projectedVisible(p)){on=false;continue}
    if(on)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);on=true;
   }
   ctx.lineWidth=width;ctx.strokeStyle='rgba('+color+','+alpha+')';ctx.stroke();
 }
 function sparkle(p,color,alpha,radius){if(!projectedVisible(p)||alpha<=0)return;for(const [scale,opacity] of [[4,.07],[2.4,.14],[1,1]]){ctx.fillStyle='rgba('+color+','+alpha*opacity+')';ctx.beginPath();ctx.arc(p[0],p[1],radius*scale,0,TAU);ctx.fill()}}
 function draw(now,still=false){
   const t=still?7.8:(now-origin)/1000,phase=((t%CYCLE)+CYCLE)%CYCLE,lon=(85+t*5.8)*RAD;
   const real=surface.draw(lon);
   ctx.clearRect(0,0,SIZE,SIZE);
   // A thin atmospheric halo, with transparent interior, sits above the texture.
   const globeGlow=ctx.createRadialGradient(C,C,R-2,C,C,R+44);globeGlow.addColorStop(0,'#9eeaff00');globeGlow.addColorStop(.12,'#7be8fe66');globeGlow.addColorStop(.6,'#4bd6ff20');globeGlow.addColorStop(1,'#0a9ce200');
   ctx.fillStyle=globeGlow;ctx.fillRect(0,0,SIZE,SIZE);
   for(const star of stars){const a=.12+.56*(.5+.5*Math.sin(t*1.4+star.phase));if(Math.hypot(star.x-C,star.y-C)>R+4)sparkle([star.x,star.y,1],'255,244,205',a,star.radius)}
   ctx.save();ctx.beginPath();ctx.arc(C,C,R,0,TAU);ctx.clip();
   if(!real){
    const ocean=ctx.createRadialGradient(C-90,C-110,8,C+20,C+35,R*1.45);ocean.addColorStop(0,'#7cd9f1');ocean.addColorStop(.36,'#258bc1');ocean.addColorStop(.73,'#0d5594');ocean.addColorStop(1,'#073562');ctx.fillStyle=ocean;ctx.fillRect(0,0,SIZE,SIZE);
    ctx.strokeStyle='#d9f4ff37';ctx.lineWidth=.7;for(const line of grid)strokeVectors(line,lon);
   }
   ctx.strokeStyle=real?'#c1f1ff48':'#def8f4ad';ctx.lineWidth=real?.65:.9;for(const line of borders)strokeVectors(line,lon);
   for(const p of places){const screen=pointProject(p.v,lon);if(screen[2]<.03)continue;const pulse=.54+.46*Math.sin(t*3.4+p.seed);sparkle(screen,'255,222,145',.45+screen[2]*.36,1.25+pulse*1.15)}
   ctx.restore();
   for(const [width,color] of [[17,'#79dfff18'],[7,'#97edff59'],[2,'#c4f9ffe2']]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(C,C,R,0,TAU);ctx.stroke()}
   // Stage 1: each luminous link grows between real geographic points. The glowing
   // head follows a lifted great-circle arc; the back of the planet occludes it.
   const envelope=.15+.85*(1-smooth((phase-8.6)/2.4));
   for(let i=0;i<connections.length;i++){
    const link=connections[i],start=.15+i*.21,progress=smooth((phase-start)/.82);
    if(progress<=0)continue;
    const path=link.points.map(({v,h})=>pointProject(v,lon,h));
    const color=ringColors[i%2],strength=(.35+.38*progress)*envelope;
    trace(path,0,progress,color,strength*.12,11,16);trace(path,0,progress,color,strength*.35,5,10);
    trace(path,0,progress,color,strength,2.05,5);
    const head=path[Math.min(path.length-1,Math.round(progress*(path.length-1)))];
    sparkle(head,color,(progress<.99?1:.55)*envelope,progress<.99?4.2:2.5);
    if(progress>.95){const f=(t*.84+i*.173)%1,traveler=path[Math.floor(f*(path.length-1))];sparkle(traveler,color,.9*envelope,3.1)}
    sparkle(path[0],color,.72*envelope,2.5);
   }
   // Five enveloping orbital rings, with different angles and fast comets.
   for(let i=0;i<5;i++){
    const amount=smooth((phase-3.4-i*.32)/1.35),fade=.26+.74*(1-smooth((phase-9.2)/1.8));
    const angle=-.96+i*.48+Math.sin(t*.47+i)*.16,rx=R*(1.12+i*.012),ry=R*(.30+i*.105),startAngle=t*(1.45+i*.15)*(i%2?-1:1)+i*1.72;
    const path=Array.from({length:181},(_,j)=>{const a=startAngle+TAU*j/180,x=rx*Math.cos(a),y=ry*Math.sin(a);return [C+x*Math.cos(angle)-y*Math.sin(angle),C+x*Math.sin(angle)+y*Math.cos(angle),Math.sin(a)]});
    const color=ringColors[i],alpha=fade*(.63+.37*amount);
    // Keep a delicate orbit even while the network is building. Its golden
    // comet accelerates around the sphere, leaving a tapered luminous trail.
    trace(path,0,1,color,.1*fade,5);
    if(amount>0){trace(path,0,amount,color,alpha*.13,15);trace(path,0,amount,color,alpha*.34,6);trace(path,0,amount,color,alpha*.9,1.9)}
    const head=Math.floor(amount*180);sparkle(path[head],color,fade*(.52+.48*amount),4.6);
    for(let k=1;k<=3;k++){const end=Math.max(0,amount-k*.035),begin=Math.max(0,end-.07);trace(path,begin,end,color,alpha*(.72-k*.16),4.4-k*.6)}
    if(amount>.99){sparkle(path[82],color,.55*fade,2.3);sparkle(path[135],color,.75*fade,3.1)}
   }
   if(phase>4.6&&phase<10.5){const a=Math.sin(Math.PI*(phase-4.6)/5.9)*.28;ctx.strokeStyle='rgba(255,226,153,'+a+')';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(C,C,R+6+26*(phase-4.6)/5.9,0,TAU);ctx.stroke()}
   canvas.dataset.phase=phase<3.4?'connecting':phase<9.2?'embracing':'fading';
   canvas.dataset.cycle=String(Math.floor(t/CYCLE));
 }
 function tick(now){if(!visible||reduced.matches)return;if(origin===null)origin=now;if(now-last>=33){last=now;draw(now)}frame=requestAnimationFrame(tick)}
 function sync(){cancelAnimationFrame(frame);visible=!document.hidden;if(!visible)return;if(reduced.matches){draw(0,true);return}if(origin===null)origin=performance.now();frame=requestAnimationFrame(tick)}
 document.addEventListener('visibilitychange',sync);if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener?.(sync);window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));window.addEventListener('pageshow',sync);
 function refresh(){if(reduced.matches)draw(0,true)}
 sync();
 return {
  setCountries(countries){places=countries.filter(c=>Number.isFinite(c.lon)&&Number.isFinite(c.lat)).map((c,i)=>({...c,v:vector(c.lon,c.lat),seed:i*1.77}));const map=new Map(places.map(p=>[p.code,p]));connections=[];
   for(let i=0;i<chain.length-1;i++){const a=map.get(chain[i]),b=map.get(chain[i+1]);if(!a||!b)continue;connections.push({points:Array.from({length:51},(_,j)=>{const f=j/50;return {v:slerp(a.v,b.v,f),h:1+.145*Math.sin(Math.PI*f)}})})}refresh()},
  setGeography(geo){borders=[];for(const f of geo?.features??[]){const g=f.geometry;if(!g)continue;const polygons=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];for(const p of polygons)for(const line of p)borders.push(line.map(([lon,lat])=>vector(lon,lat)))}refresh()}
 }
}

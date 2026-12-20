// A rotating orthographic world with country-to-country light paths, followed by
// luminous enclosing rings. The animation is local Canvas; no mapping requests.
const TAU=Math.PI*2, RAD=Math.PI/180,clamp=(n)=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const mix=(a,b,t)=>a+(b-a)*t;
const vector=(lon,lat)=>{const l=lon*RAD,p=lat*RAD;return [Math.cos(p)*Math.cos(l),Math.cos(p)*Math.sin(l),Math.sin(p)]};
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const slerp=(a,b,t)=>{const theta=Math.acos(Math.max(-1,Math.min(1,dot(a,b))));if(theta<.0001)return a;const q=Math.sin(theta);return a.map((v,i)=>(v*Math.sin((1-t)*theta)+b[i]*Math.sin(t*theta))/q)};
const chain=['JP','KR','CN','VN','TH','IN','NP','AE','KE','ZA','BR','AR','MX','US','CA','GB','FR','DE','TR','JP'];
const ringColors=['255,217,138','110,218,248','255,244,203'];
const stars=Array.from({length:95},(_,i)=>({x:(i*137.508%660),y:(i*251.37%660),radius:.35+(i%4)*.29,phase:i*1.41}));
export function createWorldAnimation(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return {setCountries(){},setGeography(){}};
 const SIZE=660,C=330,R=255,BASE_LAT=14*RAD,CYCLE=16;
 canvas.width=SIZE;canvas.height=SIZE;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let places=[],borders=[],connections=[],frame=0,origin=null,last=-Infinity,visible=!document.hidden;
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
   const t=still?11.2:(now-origin)/1000,phase=((t%CYCLE)+CYCLE)%CYCLE,lon=(90+t*4.1)*RAD;
   const globeGlow=ctx.createRadialGradient(C,C,R*.82,C,C,R+65);globeGlow.addColorStop(0,'#2486c633');globeGlow.addColorStop(.43,'#8de8f24a');globeGlow.addColorStop(1,'#1e8bbf00');
   ctx.clearRect(0,0,SIZE,SIZE);ctx.fillStyle=globeGlow;ctx.fillRect(0,0,SIZE,SIZE);
   for(const star of stars){ctx.fillStyle='rgba(190,226,255,'+(.12+.48*(.5+.5*Math.sin(t*.65+star.phase)))+')';ctx.beginPath();ctx.arc(star.x,star.y,star.radius,0,TAU);ctx.fill()}
   ctx.save();ctx.beginPath();ctx.arc(C,C,R,0,TAU);ctx.clip();
   const ocean=ctx.createRadialGradient(C-90,C-110,8,C+20,C+35,R*1.45);ocean.addColorStop(0,'#7cd9f1');ocean.addColorStop(.36,'#258bc1');ocean.addColorStop(.73,'#0d5594');ocean.addColorStop(1,'#073562');ctx.fillStyle=ocean;ctx.fillRect(0,0,SIZE,SIZE);
   ctx.strokeStyle='#b9eafa31';ctx.lineWidth=.7;for(const line of grid)strokeVectors(line,lon);
   ctx.strokeStyle='#def8f4ad';ctx.lineWidth=.9;for(const line of borders)strokeVectors(line,lon);
   for(const p of places){const screen=pointProject(p.v,lon);if(screen[2]<.03)continue;const pulse=.65+.35*Math.sin(t*2.8+p.seed);ctx.fillStyle='rgba(255,218,149,'+(.32+screen[2]*.4)+')';ctx.beginPath();ctx.arc(screen[0],screen[1],1.35+pulse*.7,0,TAU);ctx.fill()}
   ctx.restore();
   for(const [width,color] of [[10,'#60bdd819'],[4,'#8fe4f13b'],[1.5,'#9ddeed9a']]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(C,C,R,0,TAU);ctx.stroke()}
   // Stage 1: each luminous link grows between real geographic points. The glowing
   // head follows a lifted great-circle arc; the back of the planet occludes it.
   const envelope=1-smooth((phase-12.6)/3.4);
   for(let i=0;i<connections.length;i++){
    const link=connections[i],start=.3+i*.35,progress=smooth((phase-start)/1.15);
    if(progress<=0)continue;
    const path=link.points.map(({v,h})=>pointProject(v,lon,h));
    const color=ringColors[i%2],strength=(.35+.38*progress)*envelope;
    trace(path,0,progress,color,strength*.28,5,10);
    trace(path,0,progress,color,strength,1.5,5);
    const head=path[Math.min(path.length-1,Math.round(progress*(path.length-1)))];
    sparkle(head,color,(progress<.99?1:.36)*envelope,progress<.99?3.5:2.1);
    sparkle(path[0],color,.72*envelope,2.5);
   }
   // Stage 2: the accumulated network grows into three full, enveloping orbits.
   // The orbits are projected ellipses in screen space, with an actual front/back
   // depth so the light passes behind the sphere and reappears on the far edge.
   for(let i=0;i<3;i++){
    const amount=smooth((phase-6.4-i*.65)/2.2),fade=1-smooth((phase-13.4)/2.6);
    if(amount<=0)continue;
    const angle=(-.6+i*.62)+Math.sin(t*.24+i)*.1,rx=R*(1.17+i*.028),ry=R*(.40+i*.12),startAngle=t*.62+i*2.1;
    const path=Array.from({length:151},(_,j)=>{const a=startAngle+TAU*j/150,x=rx*Math.cos(a),y=ry*Math.sin(a);return [C+x*Math.cos(angle)-y*Math.sin(angle),C+x*Math.sin(angle)+y*Math.cos(angle),Math.sin(a)]});
    let alpha=fade*(.6+.3*amount);
    trace(path,0,amount,ringColors[i],alpha*.17,14,20);trace(path,0,amount,ringColors[i],alpha*.37,5,13);trace(path,0,amount,ringColors[i],alpha,1.8,10);
    const head=path[Math.min(150,Math.round(amount*150))];sparkle(head,ringColors[i],fade,3.7);
   }
   if(phase>9&&phase<14){const a=Math.sin(Math.PI*(phase-9)/5)*.18;ctx.strokeStyle='rgba(255,226,153,'+a+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(C,C,R+6+40*(phase-9)/5,0,TAU);ctx.stroke()}
   canvas.dataset.phase=phase<6.4?'connecting':phase<12.6?'embracing':'fading';
   canvas.dataset.cycle=String(Math.floor(t/CYCLE));
 }
 function tick(now){if(!visible||reduced.matches)return;if(origin===null)origin=now;if(now-last>=50){last=now;draw(now)}frame=requestAnimationFrame(tick)}
 function sync(){cancelAnimationFrame(frame);visible=!document.hidden;if(!visible)return;if(reduced.matches){draw(0,true);return}if(origin===null)origin=performance.now();frame=requestAnimationFrame(tick)}
 document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',sync);window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));window.addEventListener('pageshow',sync);
 function refresh(){if(reduced.matches)draw(0,true)}
 sync();
 return {
  setCountries(countries){places=countries.filter(c=>Number.isFinite(c.lon)&&Number.isFinite(c.lat)).map((c,i)=>({...c,v:vector(c.lon,c.lat),seed:i*1.77}));const map=new Map(places.map(p=>[p.code,p]));connections=[];
   for(let i=0;i<chain.length-1;i++){const a=map.get(chain[i]),b=map.get(chain[i+1]);if(!a||!b)continue;connections.push({points:Array.from({length:51},(_,j)=>{const f=j/50;return {v:slerp(a.v,b.v,f),h:1+.23*Math.sin(Math.PI*f)}})})}refresh()},
  setGeography(geo){borders=[];for(const f of geo?.features??[]){const g=f.geometry;if(!g)continue;const polygons=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];for(const p of polygons)for(const line of p)borders.push(line.map(([lon,lat])=>vector(lon,lat)))}refresh()}
 }
}

import {createPlanetSurface} from './OfficialEarthSurface.js';
import {photoOrbitPosition,photoQuadMatrix,globeLongitude,GLOBE_SIZE,GLOBE_RADIUS,GLOBE_LATITUDE} from './OfficialPhotoOrbit.js';

// Illustrative world network: real geographic coordinates, not a live participant map.
const cities=[
 ['Tokyo',139.7,35.7],['Seoul',127,37.6],['Taipei',121.6,25],['Beijing',116.4,39.9],['Shanghai',121.5,31.2],
 ['Manila',121,14.6],['Hanoi',105.8,21],['Bangkok',100.5,13.8],['Kuala Lumpur',101.7,3.1],['Singapore',103.8,1.35],
 ['Jakarta',106.8,-6.2],['Surabaya',112.7,-7.25],['Yangon',96.2,16.8],['Dhaka',90.4,23.8],['Kathmandu',85.3,27.7],
 ['Delhi',77.2,28.6],['Mumbai',72.9,19.1],['Bengaluru',77.6,13],['Colombo',79.9,6.9],['Karachi',67,24.9],
 ['Dubai',55.3,25.2],['Riyadh',46.7,24.7],['Yerevan',44.5,40.2],['Istanbul',29,41],['Athens',23.7,38],
 ['Cairo',31.2,30],['Nairobi',36.8,-1.3],['Addis Ababa',38.8,9],['Lagos',3.4,6.5],['Accra',-.2,5.6],
 ['Cape Town',18.4,-33.9],['Johannesburg',28,-26.2],['Casablanca',-7.6,33.6],['Tunis',10.2,36.8],
 ['Rome',12.5,41.9],['Madrid',-3.7,40.4],['Paris',2.4,48.9],['London',-.1,51.5],['Berlin',13.4,52.5],
 ['Amsterdam',4.9,52.4],['Stockholm',18.1,59.3],['Warsaw',21,52.2],['Bucharest',26.1,44.4],['Kyiv',30.5,50.5],
 ['Helsinki',24.9,60.2],['New York',-74,40.7],['Toronto',-79.4,43.7],['Montreal',-73.6,45.5],
 ['Chicago',-87.6,41.9],['Miami',-80.2,25.8],['Vancouver',-123.1,49.3],['Seattle',-122.3,47.6],['San Francisco',-122.4,37.8],
 ['Los Angeles',-118.2,34],['Honolulu',-157.9,21.3],['Mexico City',-99.1,19.4],['Bogotá',-74.1,4.7],['Lima',-77,-12],
 ['Santiago',-70.7,-33.4],['Buenos Aires',-58.4,-34.6],['São Paulo',-46.6,-23.5],['Rio de Janeiro',-43.2,-22.9],
 ['Sydney',151.2,-33.9],['Melbourne',145,-37.8],['Perth',115.9,-32],['Auckland',174.8,-36.9],['Brisbane',153,-27.5],
 ['Osaka',135.5,34.7],['Nagoya',136.9,35.2],['Ho Chi Minh City',106.7,10.8],['Phnom Penh',104.9,11.6],
 ['Ulaanbaatar',106.9,47.9],['Almaty',76.9,43.2],['Lisbon',-9.1,38.7],['Dakar',-17.4,14.7],['Santo Domingo',-69.9,18.5],
];
const TAU=2*Math.PI,D=Math.PI/180,SIZE=GLOBE_SIZE,C=SIZE/2,R=GLOBE_RADIUS,LAT=GLOBE_LATITUDE;
const vector=(lon,lat)=>[Math.cos(lat*D)*Math.cos(lon*D),Math.cos(lat*D)*Math.sin(lon*D),Math.sin(lat*D)];
const nodes=cities.map(([name,lon,lat])=>({name,lon,lat,v:vector(lon,lat)}));
const byName=new Map(nodes.map(n=>[n.name,n]));
const links=[
 ['Tokyo','Seoul'],['Tokyo','Taipei'],['Tokyo','Manila'],['Tokyo','Vancouver'],['Tokyo','Sydney'],['Tokyo','Delhi'],
 ['Taipei','Hanoi'],['Taipei','Bangkok'],['Manila','Jakarta'],['Jakarta','Colombo'],['Jakarta','Perth'],
 ['Singapore','Sydney'],['Sydney','Auckland'],['Sydney','Brisbane'],['Bangkok','Kathmandu'],['Hanoi','Shanghai'],
 ['Delhi','Kathmandu'],['Delhi','Dubai'],['Colombo','Nairobi'],['Dubai','Yerevan'],['Yerevan','Istanbul'],
 ['Istanbul','Rome'],['Athens','Cairo'],['Cairo','Nairobi'],['Nairobi','Cape Town'],['Cape Town','São Paulo'],
 ['Lagos','Lisbon'],['Madrid','London'],['London','Paris'],['Paris','Berlin'],['Berlin','Helsinki'],
 ['London','New York'],['New York','Toronto'],['Toronto','Chicago'],['New York','Miami'],['Miami','Bogotá'],
 ['Vancouver','San Francisco'],['San Francisco','Honolulu'],['Los Angeles','Mexico City'],
 ['Mexico City','Lima'],['Bogotá','São Paulo'],['São Paulo','Buenos Aires'],['Buenos Aires','Santiago'],
 ['Tokyo','Singapore'],['Bangkok','Istanbul'],['London','Dubai'],['Paris','Dakar'],['Seoul','Ulaanbaatar'],
 ['Tokyo','Nagoya'],['Nagoya','Osaka'],['Melbourne','Singapore'],['Cape Town','Johannesburg'],['Toronto','Montreal'],
 ['Madrid','Casablanca'],['Cairo','Athens'],['Rome','Bucharest'],['Beijing','Almaty'],['Singapore','Kuala Lumpur']
];
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
function arc(a,b,steps=36){
 const d=clamp(a.v.reduce((s,x,i)=>s+x*b.v[i],0),-1,1),theta=Math.acos(d),q=Math.sin(theta);
 return Array.from({length:steps+1},(_,i)=>{const t=i/steps,s=q>0.0001?Math.sin((1-t)*theta)/q:1-t,k=q>0.0001?Math.sin(t*theta)/q:t;return {v:a.v.map((x,j)=>x*s+b.v[j]*k),h:1+Math.min(.17,theta*.12)*Math.sin(Math.PI*t)}});
}
const paths=links.map(([a,b])=>({a:byName.get(a),b:byName.get(b),line:arc(byName.get(a),byName.get(b))}));
function interpolate(a,b,t){return a.map((n,i)=>n+(b[i]-n)*t)}
function drawGlobe(ctx,t,real,reduced){
 const lon=globeLongitude(t),co=Math.cos(lon),si=Math.sin(lon),sc=Math.cos(LAT),ss=Math.sin(LAT);
 const project=({v:[x,y,z],h=1})=>{const front=x*co+y*si;return [C+R*h*(y*co-x*si),C-R*h*(z*sc-front*ss),h*(front*sc+z*ss)]};
 const score=p=>Math.max(p[2],(Math.hypot(p[0]-C,p[1]-C)-R)/R);
 ctx.clearRect(0,0,SIZE,SIZE);
 const atmosphere=ctx.createRadialGradient(C,C,R-1,C,C,R+37);
 atmosphere.addColorStop(0,'#61d9ff00');atmosphere.addColorStop(.10,'#d4f9ffcc');atmosphere.addColorStop(.30,'#61d9ff7a');atmosphere.addColorStop(.60,'#42c9ff30');atmosphere.addColorStop(1,'#42c9ff00');
 ctx.fillStyle=atmosphere;ctx.fillRect(0,0,SIZE,SIZE);
 if(!real){const g=ctx.createRadialGradient(C-70,C-100,15,C,C,R*1.15);g.addColorStop(0,'#5ec2e5');g.addColorStop(.55,'#1265a8');g.addColorStop(1,'#05305e');ctx.fillStyle=g;ctx.beginPath();ctx.arc(C,C,R,0,TAU);ctx.fill()}
 ctx.beginPath();ctx.arc(C,C,R,0,TAU);ctx.strokeStyle='#5bdfff70';ctx.lineWidth=7;ctx.stroke();ctx.strokeStyle='#e5fbffeb';ctx.lineWidth=1.8;ctx.stroke();
 const projected=nodes.map(n=>project(n)).filter(p=>p[2]>.02);
 ctx.fillStyle='#ffd26e40';ctx.beginPath();for(const [i,p] of projected.entries()){const size=6+(reduced?0:2.1*Math.sin(t*2.1+i*.79));ctx.moveTo(p[0]+size,p[1]);ctx.arc(p[0],p[1],size,0,TAU)}ctx.fill();
 ctx.fillStyle='#fff3be';ctx.beginPath();for(const p of projected){ctx.moveTo(p[0]+1.65,p[1]);ctx.arc(p[0],p[1],1.65,0,TAU)}ctx.fill();
 const period=19,phase=t%period;
 let active=0;
 for(let i=0;i<paths.length;i++){
  const points=paths[i].line.map(project),progress=reduced?1:clamp((phase-(i%27)*.24+.7)/2.2);
  if(progress<=0)continue;
  const end=(points.length-1)*progress,limit=Math.ceil(end);
  ctx.beginPath();let started=false;
  for(let k=1;k<=limit;k++){let a=points[k-1],b=k===limit&&end<k?interpolate(a,points[k],end-k+1):points[k];const sa=score(a),sb=score(b);if(sa<0&&sb<0){started=false;continue}
   if(sa*sb<0){const c=interpolate(a,b,sa/(sa-sb));if(sa<0)a=c;else b=c}
   if(!started||sa<0)ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);started=sb>=0;
  }
  const cool=i%6===0;ctx.strokeStyle=cool?'rgba(109,225,255,.12)':'rgba(255,192,72,.15)';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle=cool?'rgba(181,245,255,.65)':'rgba(255,226,144,.76)';ctx.lineWidth=1.3;ctx.stroke();
  const f=reduced?(.3+i*.17)%1:progress<1?progress:((t*.23+i*.137)%1),n=f*(points.length-1),j=Math.min(points.length-2,Math.floor(n)),p=interpolate(points[j],points[j+1],n-j);
  if(score(p)>=0){active++;ctx.fillStyle=cool?'#b4f6ff55':'#ffce6a68';ctx.beginPath();ctx.arc(p[0],p[1],8,0,TAU);ctx.fill();ctx.fillStyle='#fff9df';ctx.beginPath();ctx.arc(p[0],p[1],2.65,0,TAU);ctx.fill();if(i%9===0){ctx.beginPath();ctx.moveTo(p[0]-6,p[1]);ctx.lineTo(p[0]+6,p[1]);ctx.moveTo(p[0],p[1]-6);ctx.lineTo(p[0],p[1]+6);ctx.strokeStyle='#fff4cf9e';ctx.lineWidth=.8;ctx.stroke()}}
 }
 return active;
}
function drawMap(canvas){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const w=Math.min(1090,Math.round(rect.width*1.25)),h=Math.round(w*rect.height/rect.width);
 canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)return;
 // Image is equirectangular and fitted to the entire map; lines use matching coordinates.
 const p=(n)=>[(n.lon+180)/360*w,(90-n.lat)/180*h];
 ctx.lineCap='round';
 for(const {a,b} of paths){const [x1,y1]=p(a),[x2,y2]=p(b);if(Math.abs(x1-x2)>w*.53)continue;
  const bend=Math.min(h*.17,Math.abs(x1-x2)*.21+5);
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo((x1+x2)/2,(y1+y2)/2-bend,x2,y2);ctx.strokeStyle='#ffc96637';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#ffedb2b0';ctx.lineWidth=1.05;ctx.stroke();
 }
 for(const n of nodes){const [x,y]=p(n),g=ctx.createRadialGradient(x,y,0,x,y,7);g.addColorStop(0,'#fff9e5');g.addColorStop(.25,'#ffed9c');g.addColorStop(1,'#ffce5d00');ctx.fillStyle=g;ctx.fillRect(x-7,y-7,14,14)}
}
export function mountOfficialNetwork(root){
 const hero=root.querySelector('.gc-hero'),surfaceCanvas=root.querySelector('[data-gc-earth]'),overlay=root.querySelector('[data-gc-network]'),map=root.querySelector('[data-gc-map]'),toggle=root.querySelector('[data-gc-motion]');
 if(!hero||!surfaceCanvas||!overlay)return()=>{};
 const ctx=overlay.getContext('2d');if(!ctx)return()=>{};
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const pixels=Math.min(760,Math.max(420,Math.round(overlay.getBoundingClientRect().width*Math.min(window.devicePixelRatio||1,1.45))));
 overlay.width=overlay.height=pixels;ctx.scale(pixels/SIZE,pixels/SIZE);ctx.lineCap='round';ctx.lineJoin='round';
 let frame=0,elapsed=3.8,last=0,lastPaint=0,visible=true,paused=motion.matches,dead=false,surface=null,interval=1000/30;
 const orbitLayer=root.querySelector('.gc-orbit-layer');
 const orbit=[...root.querySelectorAll('[data-gc-orbit-row]')].map(el=>({el,row:Number(el.dataset.gcOrbitRow),index:Number(el.dataset.gcOrbitIndex)}));
 let stageSize=orbitLayer?.clientWidth||overlay.getBoundingClientRect().width;
 function paintOrbit(){
   // Always share the planet's animation clock. A pointer, focus restoration,
   // or an open modal must never stop the photo layer independently.
   for(const {el,row,index} of orbit){
     const pos=photoOrbitPosition(row,index,elapsed);
     const matrix=pos.visible?photoQuadMatrix(pos.corners,stageSize):null;
     const shown=!!matrix;
     if(shown){
       el.style.transform='matrix3d('+matrix.map(n=>Number(n.toFixed(8))).join(',')+')';
       // Rear cards occupy the layer BELOW the actual Earth canvas; the opaque
       // planet naturally covers them as they travel further behind the rim.
       const side=pos.behind?'rear':'front';
       if(el.dataset.gcOrbitSide!==side)el.dataset.gcOrbitSide=side;
       el.style.zIndex=pos.behind?'0':String(10+Math.round(pos.depth*30));
       el.style.opacity=pos.opacity.toFixed(3);
       el.style.setProperty('--gc-photo-light',pos.brightness.toFixed(3));
     }
     // Back-facing panels must not receive pointer clicks or keyboard focus.
     const visibility=shown?'visible':'hidden',interactive=shown&&pos.interactive;
     if(el.style.visibility!==visibility)el.style.visibility=visibility;
     const tabIndex=interactive?0:-1;
     if(el.tabIndex!==tabIndex)el.tabIndex=tabIndex;
     const pointerEvents=interactive?'auto':'none';
     if(el.style.pointerEvents!==pointerEvents)el.style.pointerEvents=pointerEvents;
   }
   if(orbitLayer)orbitLayer.dataset.rotation=elapsed.toFixed(2);
 }
 function drawGlobeFrame(){if(dead)return;const real=surface?.draw(globeLongitude(elapsed))||false;overlay.dataset.activeLinks=String(drawGlobe(ctx,elapsed,real,paused));overlay.dataset.rotation=elapsed.toFixed(2);overlay.dataset.ready=real?'satellite':'fallback'}
 function draw(){if(dead)return;paintOrbit();drawGlobeFrame()}
 function tick(now){if(dead||!root.isConnected){cleanup();return}if(!visible||document.hidden||paused)return;
  if(last)elapsed+=Math.min(.1,(now-last)/1000);last=now;
  // CSS transforms are cheap: paint portraits every animation frame for
  // fluid edge-folding. Keep the costlier Earth/network canvas adaptive.
  paintOrbit();
  if(now-lastPaint>=interval-1){const start=performance.now();drawGlobeFrame();lastPaint=now;interval=performance.now()-start>20?1000/20:1000/30}
  frame=requestAnimationFrame(tick);
 }
 function sync(){cancelAnimationFrame(frame);last=0;lastPaint=0;root.classList.toggle('gc-motion-paused',paused||!visible||document.hidden);toggle?.setAttribute('aria-pressed',String(paused));if(toggle){toggle.querySelector('[data-gc-motion-symbol]').textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',paused?toggle.dataset.playLabel:toggle.dataset.pauseLabel);toggle.title=toggle.getAttribute('aria-label')}
  if(dead||!root.isConnected){cleanup();return}if(visible&&!document.hidden&&!paused)frame=requestAnimationFrame(tick);else if(visible)draw();
 }
 function cleanup(){if(dead)return;dead=true;cancelAnimationFrame(frame);intersection?.disconnect();resize?.disconnect();orbitResize?.disconnect();removal?.disconnect();document.removeEventListener('visibilitychange',sync);motion.removeEventListener?.('change',onMotion);toggle?.removeEventListener('click',onToggle)}
 const onMotion=()=>{paused=motion.matches;sync()},onToggle=()=>{paused=!paused;sync()};
 const intersection=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'40px'}):null;
 const resize=typeof ResizeObserver==='function'&&map?new ResizeObserver(()=>drawMap(map)):null;
 const orbitResize=typeof ResizeObserver==='function'&&orbitLayer?new ResizeObserver(()=>{stageSize=orbitLayer.clientWidth;draw()}):null;
 const removal=new MutationObserver(()=>{if(!root.isConnected)cleanup()});
 removal.observe(document.body,{childList:true,subtree:true});
 intersection?.observe(hero);resize?.observe(map);orbitResize?.observe(orbitLayer);
 document.addEventListener('visibilitychange',sync);motion.addEventListener?.('change',onMotion);toggle?.addEventListener('click',onToggle);
 surface=createPlanetSurface(surfaceCanvas,{size:SIZE,radius:R,latitude:LAT,pixels,onReady:()=>{if(!dead){draw();if(!paused)sync()}}});
 if(map)drawMap(map);draw();sync();return cleanup;
}

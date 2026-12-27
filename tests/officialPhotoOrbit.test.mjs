import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {photoOrbitBands,photoOrbitPosition,photoQuadMatrix,GLOBE_PERIOD,GLOBE_RADIUS,GLOBE_SIZE,PHOTO_SHELL_RADIUS,PHOTO_WIDTH,PHOTO_HEIGHT,orbitSlots} from '../src/pages/public/OfficialPhotoOrbit.js';
import {officialOrbitPhotos} from '../src/pages/public/OfficialOrbitPhotos.js';
import {voiceAuthor,voiceHeading} from '../src/pages/public/OfficialVoiceProfile.js';
test('64 distinct published portraits and activity photos fill the seven orbit rows',()=>{
 const photos=officialOrbitPhotos();
 assert.equal(photos.length,64);
 assert.equal(new Set(photos.map(p=>p.src)).size,64);
 assert.equal(photos.filter(p=>p.activity).length,21);
 for(const p of photos){assert.ok(fs.existsSync('public'+p.src),p.src);assert.ok(p.id);}
 assert.equal(orbitSlots(photos).length,64);
 assert.equal(orbitSlots(photos).filter(p=>p.row>=2&&p.row<=4&&/^(teacher|student)\|/.test(p.id)).length,34);
});
// Convex quad intersection using the separating-axis theorem.
function overlaps(a,b){
 for(const poly of [a,b])for(let i=0;i<4;i++){
   const p=poly[i],q=poly[(i+1)%4],ax=q.y-p.y,ay=p.x-q.x;
   const va=a.map(p=>p.x*ax+p.y*ay),vb=b.map(p=>p.x*ax+p.y*ay);
   if(Math.max(...va)<=Math.min(...vb)+1e-9||Math.max(...vb)<=Math.min(...va)+1e-9)return false;
 }
 return true;
}
function projectedPoint(m,x,y){
 const w=m[3]*x+m[7]*y+m[15];return [(m[0]*x+m[4]*y+m[12])/w,(m[1]*x+m[5]*y+m[13])/w];
}
test('64 cards orbit a larger shell, front panels never overlap, and their four corners project at responsive sizes',()=>{
 let outside=0,occludedRear=0;
 for(let t=0;t<GLOBE_PERIOD;t+=.12){
   const visible=photoOrbitBands.flatMap((b,row)=>Array.from({length:b.count},(_,i)=>photoOrbitPosition(row,i,t))).filter(p=>p.visible);
   const front=visible.filter(p=>!p.behind);
   assert.ok(front.length>=21&&front.length<=25);
   assert.ok(visible.length>=37&&visible.length<=41);
   for(let i=0;i<visible.length;i++){
     const a=visible[i],camera=1/(1-.065*a.depth);
     assert.ok(PHOTO_SHELL_RADIUS>GLOBE_RADIUS);
     assert.ok(Math.abs(Math.hypot((a.center.x-.5)/camera,(a.center.y-.5)/camera,a.center.depth*PHOTO_SHELL_RADIUS/GLOBE_SIZE)-PHOTO_SHELL_RADIUS/GLOBE_SIZE)<1e-9);
     if(a.behind){
       assert.equal(a.interactive,false);
       if(Math.hypot(a.center.x-.5,a.center.y-.5)<GLOBE_RADIUS/GLOBE_SIZE)occludedRear++;
     }
     for(const p of a.corners){
       assert.ok(Math.hypot(p.x-.5,p.y-.5)<.49);
       if(Math.hypot(p.x-.5,p.y-.5)>GLOBE_RADIUS/GLOBE_SIZE)outside++;
     }
     for(const size of [320,520,670]){
       const m=photoQuadMatrix(a.corners,size);assert.ok(m);
       for(const [index,corner] of [[0,[0,0]],[1,[PHOTO_WIDTH,0]],[2,[PHOTO_WIDTH,PHOTO_HEIGHT]],[3,[0,PHOTO_HEIGHT]]]){
         const [x,y]=projectedPoint(m,...corner);
         assert.ok(Math.abs(x-a.corners[index].x*size)<1e-7);
         assert.ok(Math.abs(y-a.corners[index].y*size)<1e-7);
       }
     }
     // Rear panels are physically occluded by the Earth and foreground cards.
     // Any foreground-foreground overlap would ruin the gallery's spacing.
     if(!a.behind)for(const b of visible.slice(i+1).filter(p=>!p.behind))assert.ok(!overlaps(a.corners,b.corners),'overlap at '+t);
   }
 }
 assert.ok(outside>1000);
 assert.ok(occludedRear>100,'some faint rear cards actually travel behind the solid globe');
 const a=photoOrbitPosition(2,1,0),b=photoOrbitPosition(2,1,GLOBE_PERIOD);
 assert.ok(a.corners.every((p,i)=>Math.hypot(p.x-b.corners[i].x,p.y-b.corners[i].y)<1e-9));
});
test('the photos grow toward the front, fold gradually through the limb and vanish behind the earth',()=>{
 const positions=Array.from({length:Math.ceil(GLOBE_PERIOD*60)},(_,i)=>photoOrbitPosition(3,0,i/60));
 const width=p=>Math.max(...p.corners.map(c=>c.x))-Math.min(...p.corners.map(c=>c.x));
 const largest=Math.max(...positions.map(width)),limb=positions.filter(p=>Math.abs(p.depth)<.01);
 assert.ok(largest>.134,'prominent foreground portraits');
 assert.ok(limb.length>0&&limb.every(p=>width(p)<largest*.30),'natural edge foreshortening');
 assert.ok(positions.some(p=>p.behind&&p.visible&&p.opacity>.15),'rear panels remain briefly visible');
 assert.ok(positions.some(p=>!p.visible&&p.depth<-.6),'hidden on the back');
 assert.ok(positions.filter(p=>p.depth>.9).every(p=>width(p)>.125),'faces stay generous and readable');
 for(let i=1;i<positions.length;i++){
   const a=positions[i-1],b=positions[i];
   assert.ok(Math.abs(a.opacity-b.opacity)<.01,'smooth opacity');
   assert.ok(Math.abs(width(a)-width(b))<.002,'smooth edge folding');
   assert.ok(Math.hypot(a.center.x-b.center.x,a.center.y-b.center.y)<.003,'smooth movement');
 }
});
test('the globe and photos share one animation clock, without hover, dialog or restored-focus pauses',()=>{
 const runtime=fs.readFileSync('src/pages/public/OfficialNetwork.js','utf8');
 const orbit=runtime.slice(runtime.indexOf('function paintOrbit()'),runtime.indexOf('function tick(now)'));
 assert.match(orbit,/photoOrbitPosition\(row,index,elapsed\)/);
 assert.match(orbit,/surface\?\.draw\(globeLongitude\(elapsed\)\)/);
 assert.match(orbit,/el.style.zIndex=pos.behind\?'0'/);
 assert.match(orbit,/paintOrbit\(\);drawGlobeFrame\(\)/);
 assert.match(runtime,/paintOrbit\(\);\s*if\(now-lastPaint/);
 assert.doesNotMatch(orbit,/matches\(.*hover|activeElement|dialog\[open\]|orbitTime/);
 const archive=fs.readFileSync('src/pages/public/OfficialArchiveUI.js','utf8');
 assert.match(archive,/returnFocus.tabIndex<0/);
 assert.match(archive,/restoreFocus\(\)/);assert.match(archive,/target\?\.focus\(\{preventScroll:true\}\)/);
});
test('student profile keeps the provided name, school and optional details separate, escaping text',()=>{
 const html=voiceAuthor({name:'Nayuta Goka',school:'The University of Nagano',detail:'Global Management',country:'',photoHtml:'<img alt="Nayuta Goka">'});
 assert.match(html,/<h3>Nayuta Goka<\/h3>/);
 assert.match(html,/<strong>The University of Nagano<\/strong>/);
 assert.match(html,/<small>Global Management<\/small>/);
 assert.doesNotMatch(html,/gc-voice-location/);
 assert.match(voiceAuthor({name:'<script>',country:'Taiwan'}),/&lt;script&gt;/);
 assert.match(voiceHeading({id:'gc-detail-title',title:'A place to grow',locale:'en',closeHtml:'<button>×</button>'}),/id="gc-detail-title">A place to grow/);
});

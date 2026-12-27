import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {photoOrbitBands,photoOrbitPosition,photoQuadMatrix,GLOBE_PERIOD,GLOBE_RADIUS,GLOBE_SIZE,PHOTO_WIDTH,PHOTO_HEIGHT,orbitSlots} from '../src/pages/public/OfficialPhotoOrbit.js';
import {founders,members,students,media} from '../src/pages/public/OfficialHomeData.js';
import {voiceAuthor,voiceHeading} from '../src/pages/public/OfficialVoiceProfile.js';
test('all 40 published photos fit the five orbit rows',()=>{
 const photos=[...founders,...members].filter(p=>p.image?.startsWith('/gc-archive/')).map(p=>p.image).concat(students.map(p=>p.photo),[media.sriLanka,media.session,media.classroom,'/gc-archive/activities/session-150.webp']);
 assert.equal(photos.length,40);
 assert.equal(new Set(photos).size,40);
 for(const path of photos)assert.ok(fs.existsSync('public'+path),path);
 assert.equal(orbitSlots(photos.map(src=>({src}))).length,40);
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
test('spherical tiles stay on the globe, do not overlap and perspective maps every corner at responsive sizes',()=>{
 for(let t=0;t<GLOBE_PERIOD;t+=.12){
   const visible=photoOrbitBands.flatMap((b,row)=>Array.from({length:b.count},(_,i)=>photoOrbitPosition(row,i,t))).filter(p=>p.visible);
   assert.ok(visible.length>=12&&visible.length<=16);
   for(let i=0;i<visible.length;i++){
     const a=visible[i];
     for(const p of a.corners){
       assert.ok(p.depth>0);
       assert.ok(Math.hypot(p.x-.5,p.y-.5)<=GLOBE_RADIUS/GLOBE_SIZE+1e-9);
     }
     for(const size of [310,520,670]){
       const m=photoQuadMatrix(a.corners,size);assert.ok(m);
       for(const [index,corner] of [[0,[0,0]],[1,[PHOTO_WIDTH,0]],[2,[PHOTO_WIDTH,PHOTO_HEIGHT]],[3,[0,PHOTO_HEIGHT]]]){
         const [x,y]=projectedPoint(m,...corner);
         assert.ok(Math.abs(x-a.corners[index].x*size)<1e-7);
         assert.ok(Math.abs(y-a.corners[index].y*size)<1e-7);
       }
     }
     for(const b of visible.slice(i+1))assert.ok(!overlaps(a.corners,b.corners),'overlap at '+t);
   }
 }
 const a=photoOrbitPosition(2,1,0),b=photoOrbitPosition(2,1,GLOBE_PERIOD);
 assert.ok(a.corners.every((p,i)=>Math.hypot(p.x-b.corners[i].x,p.y-b.corners[i].y)<1e-9));
});
test('a tile foreshortens at the limb and fully hides on the rear hemisphere',()=>{
 const positions=Array.from({length:500},(_,i)=>photoOrbitPosition(2,0,i*GLOBE_PERIOD/500));
 const visible=positions.filter(p=>p.visible);
 const width=p=>Math.max(...p.corners.map(c=>c.x))-Math.min(...p.corners.map(c=>c.x));
 assert.ok(Math.min(...visible.map(width))<Math.max(...visible.map(width))*.55);
 assert.ok(positions.some(p=>!p.visible&&p.depth<0));
 assert.ok(visible.some(p=>Math.abs(p.corners[0].y-p.corners[1].y)>.02),'tilted top edges');
});
test('the globe and photos share one animation clock, without hover, dialog or restored-focus pauses',()=>{
 const runtime=fs.readFileSync('src/pages/public/OfficialNetwork.js','utf8');
 const orbit=runtime.slice(runtime.indexOf('function paintOrbit()'),runtime.indexOf('function tick(now)'));
 assert.match(orbit,/photoOrbitPosition\(row,index,elapsed\)/);
 assert.match(orbit,/surface\?\.draw\(globeLongitude\(elapsed\)\)/);
 assert.doesNotMatch(orbit,/matches\(.*hover|activeElement|dialog\[open\]|orbitTime/);
 const archive=fs.readFileSync('src/pages/public/OfficialArchiveUI.js','utf8');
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

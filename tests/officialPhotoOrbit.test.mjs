import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {photoOrbitBands,photoOrbitPosition,orbitSlots} from '../src/pages/public/OfficialPhotoOrbit.js';
import {founders,members,students,media} from '../src/pages/public/OfficialHomeData.js';
import {voiceAuthor,voiceHeading} from '../src/pages/public/OfficialVoiceProfile.js';
test('all 40 published photos fit the five orbit rows',()=>{
 const photos=[...founders,...members].filter(p=>p.image?.startsWith('/gc-archive/')).map(p=>p.image).concat(students.map(p=>p.photo),[media.sriLanka,media.session,media.classroom,'/gc-archive/activities/session-150.webp']);
 assert.equal(photos.length,40);
 assert.equal(new Set(photos).size,40);
 for(const path of photos)assert.ok(fs.existsSync('public'+path),path);
 assert.equal(orbitSlots(photos.map(src=>({src}))).length,40);
});
test('visible photo cards do not overlap across a complete revolution',()=>{
 for(let t=0;t<54;t+=.1){
   const visible=photoOrbitBands.flatMap((b,row)=>Array.from({length:b.count},(_,i)=>photoOrbitPosition(row,i,t))).filter(p=>p.visible);
   assert.ok(visible.length>=19&&visible.length<=20);
   for(let i=0;i<visible.length;i++)for(const b of visible.slice(i+1)){
     const a=visible[i],combined=10.7*(a.scale+b.scale)/2;
     assert.ok(Math.abs(a.x-b.x)>=combined||Math.abs(a.y-b.y)>=combined/1.05,'overlap at '+t);
   }
 }
 const a=photoOrbitPosition(2,1,0),b=photoOrbitPosition(2,1,54);
 assert.ok(Math.abs(a.x-b.x)<1e-8&&Math.abs(a.y-b.y)<1e-8&&a.visible===b.visible);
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

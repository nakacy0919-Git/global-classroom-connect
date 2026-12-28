import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cropRectangle} from '../src/lib/teacherPhotoCrop.js';
import {loadPublicTeacherEdits,visiblePublicMembers,visiblePublicTeacher,publicTeacherPresentation,publicTeacherVisible} from '../src/pages/public/OfficialTeacherProfiles.js';
import {locales} from '../src/pages/public/OfficialHomeLocales.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('photo crop contains the square even at maximum zoom and position',()=>{
 for(const [w,h] of [[640,480],[480,640],[100,100]])for(const z of [1,2,3])for(const x of [-100,0,100])for(const y of [-100,0,100]){
  const r=cropRectangle(w,h,z,x,y);assert.ok(r.x>=0&&r.y>=0);assert.ok(r.x+r.size<=w+1e-8&&r.y+r.size<=h+1e-8);assert.equal(r.size,Math.min(w,h)/z);
 }
 assert.throws(()=>cropRectangle(0,20));assert.deepEqual(cropRectangle(600,400,1),{x:100,y:0,size:400});
});
test('published dynamic educator and archived legacy educator are handled by public gallery',async()=>{
 const key='registered:11111111-1111-4111-8111-111111111111',legacy='Hatice Bal';
 const edits=[{profile_key:key,display_name:'Fixture Educator',country_code:'JP',bio:'Public fixture.'}];
 const visibility=[{profile_key:key,published:true},{profile_key:legacy,published:false}];
 const mock=(rows,vis)=>({from:t=>({select:async()=>({data:t==='gcc_public_teacher_visibility'?vis:rows,error:null})})});
 await loadPublicTeacherEdits(mock(edits,visibility));
 assert.equal(publicTeacherVisible(legacy),false);assert.equal(visiblePublicTeacher(legacy),undefined);
 const p=visiblePublicMembers().find(x=>x.name===key);assert.ok(p);assert.equal(publicTeacherPresentation(p).name,'Fixture Educator');assert.equal(publicTeacherPresentation(p).country,'JP');
 await loadPublicTeacherEdits(mock(edits,[{profile_key:key,published:false}]));assert.equal(visiblePublicTeacher(key),undefined);
 await loadPublicTeacherEdits(mock([],[]));
});
test('directory uses a single popup, archived filter, confirmed publishing and photo crop',()=>{
 const s=read('src/pages/host/RegisteredTeacherEditor.js');assert.equal((s.match(/<dialog /g)||[]).length,1);assert.match(s,/data-directory-id/);assert.match(s,/data-directory-state/);assert.match(s,/cropRectangle/);assert.match(s,/gcc_admin_teacher_set_active/);assert.match(s,/gcc_admin_teacher_publish/);assert.match(s,/teacher’s permission/);
 const sql=read('supabase/migrations/20261228090000_gcc_admin_teacher_directory.sql');assert.match(sql,/security invoker/);assert.match(sql,/if not p_active and key is not null/);assert.match(sql,/p_consent is distinct from true/);assert.match(sql,/grant execute .* to authenticated/);
});
test('anonymous student submissions use a pending-only RPC and moderator flow',()=>{
 const s=read('src/pages/public/OfficialStudentVoices.js');assert.match(s,/show\(formMarkup\(locale\),button\)/);assert.doesNotMatch(s,/auth\.getSession|gcc_teacher_identity/);assert.match(s,/rpc\('gcc_submit_student_voice'/);assert.match(s,/data-review-set="approved"/);
 const sql=read('supabase/migrations/20261228090100_gcc_open_student_voices.sql');assert.match(sql,/security definer set search_path=''/);assert.match(sql,/true,'pending'/);assert.match(sql,/grant execute .* to anon,authenticated/);assert.match(sql,/consent.*distinct from 'true'/);
 assert.equal(locales.length,22);
});

import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {invitationHashV257,invitationParamsV257,privateGuestHashV257,guestTokenV257,guestPayloadV257,studentPayloadV275} from '../src/lib/invitationV257.js';
const id='932d3ab7-5942-431f-9c5a-2eb2f2b580f9',code='932d3ab75942',token='a'.repeat(64);
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('public short links use only the session alias; private edit keys stay in the fragment',()=>{
 assert.equal(invitationHashV257(id),'#/j/'+code);assert.deepEqual(invitationParamsV257(invitationHashV257(id)),{code,token:null,invalidToken:false});
 assert.equal(invitationParamsV257(privateGuestHashV257(code,token)).token,token);assert.equal(invitationParamsV257('#/j/'+code+'?t=invalid').invalidToken,true);
 assert.equal(invitationParamsV257('#/j/abc'),null);assert.throws(()=>privateGuestHashV257(code,'bad'));
 const a=guestTokenV257(),b=guestTokenV257();assert.match(a,/^[a-f0-9]{64}$/);assert.notEqual(a,b);
});
test('guest may submit without student names; facilitator only never consumes student seats',()=>{
 assert.deepEqual(guestPayloadV257('facilitator_only',0),{participation_mode:'facilitator_only',expected:0,students:[],helpers:[]});
 assert.equal(guestPayloadV257('with_students',0,[{name:'A'}]).expected,1);
 assert.equal(guestPayloadV257('students_only',0,[{name:'A'}]).expected,1);assert.throws(()=>guestPayloadV257('students_only',1,[{name:'A'}],[{name:'Adult'}]));assert.throws(()=>guestPayloadV257('facilitator_only',1));assert.throws(()=>guestPayloadV257('with_students',501));
});
test('both registration choices reuse the original device, time and five illustrated netiquette steps',()=>{
 const page=read('src/pages/public/InvitationPageV257.js'),guide=read('src/lib/netiquetteGuideV145.js');
 for(const feature of ['Use my GCC account','Guest registration','deviceRequirementMarkupV158','bindTimeConfirmationV160','netiquetteGuideMarkupV145','bindNetiquetteGuideV145','Review your registration','Registration submitted','Copy session link','Open session overview'])assert.ok(page.includes(feature),feature);
 assert.match(guide,/desktop-\$\{number\}\.webp/);assert.match(guide,/I understand — Continue registration/);
 for(let i=1;i<=5;i++)assert.ok(fs.existsSync(new URL('../public/assets/netiquette/desktop-0'+i+'.webp',import.meta.url)));
});
test('guest access is isolated and host approval gates Zoom and chart; capacity is shared',()=>{
 const sql=read('sql/gcc_v257_guest_registration.sql');
 for(const expr of ['secret_hash text NOT NULL UNIQUE','ENABLE ROW LEVEL SECURITY','REVOKE ALL ON gcc_ops_v248.guests_v257 FROM PUBLIC,anon,authenticated','sha256(convert_to(p_token','Private registration link not accepted','g.status=\'approved\' AND','guest_seats_v257','review_guest','refresh_guest_plan_v257','WHERE p.teacher_id=g.id','Host Admin access required'])assert.ok(sql.includes(expr),expr);
 assert.match(sql,/WHERE r.teacher_id=tid AND a.id<>p_offer/);
 assert.match(read('src/pages/teacher/TeacherOperationsV248.js'),/Import previous student list/);
});


test('student self-registration requires school, teacher, country, personal display name and grade; exactly one seat',()=>{
 const data={teacher:'Teacher A',school:'School A',country:'jp',name:'Student A',grade:'Grade 10'};
 assert.deepEqual(studentPayloadV275(data),{registration_role:'student',teacher:'Teacher A',school:'School A',country:'JP',email:'',participation_mode:'students_only',expected:1,students:[{name:'Student A',grade:'Grade 10'}],helpers:[]});
 for(const field of Object.keys(data))assert.throws(()=>studentPayloadV275({...data,[field]:'  '}));
 assert.throws(()=>studentPayloadV275({...data,grade:'x'.repeat(31)}));assert.equal(studentPayloadV275({...data,id:'stable'}).students[0].id,'stable');
 const page=read('src/pages/public/InvitationPageV257.js');assert.match(page,/roleCard\('Teacher'/);assert.match(page,/roleCard\('Student'/);assert.match(page,/studentPayloadV275/);
});

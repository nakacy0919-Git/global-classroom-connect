import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {requestFieldsV256,initialModeV256,rosterStatusV256} from '../src/lib/participationV256.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('facilitator alone needs no student count or age, class can apply before names are known',()=>{
 assert.deepEqual(requestFieldsV256('facilitator_only',3,12,18),{students:0,minAge:null,maxAge:null});
 assert.deepEqual(requestFieldsV256('with_students',0,null,null),{students:0,minAge:null,maxAge:null});
 assert.deepEqual(requestFieldsV256('students_only',3,12,16),{students:3,minAge:12,maxAge:16});
 assert.throws(()=>requestFieldsV256('',0,null,null));assert.throws(()=>requestFieldsV256('with_students',-1,null,null));assert.throws(()=>requestFieldsV256('with_students',2,14,null));assert.throws(()=>requestFieldsV256('with_students',2,18,12));
});
test('existing registered students are retained; empty legacy classes select participation type',()=>{
 assert.equal(initialModeV256({students:[{name:'Existing'}]}),'with_students');
 assert.equal(initialModeV256({students:[]}), '');
 assert.equal(rosterStatusV256({participation_mode:'facilitator_only',students:[]}),'Facilitator only');
 assert.equal(rosterStatusV256({participation_mode:'with_students',students:[]}),'Student names pending');
 assert.equal(rosterStatusV256({participation_mode:'students_only',students:[{name:'A'}]}),'Students only');
});
test('shared registration UI sends explicit mode, supports zero and reports recent additions',()=>{
 const page=read('src/pages/teacher/TeacherOperationsV248.js'),portal=read('src/pages/teacher/TeacherPortalPage.js'),svc=read('src/services/teacherSelfService.js'),sql=read('sql/gcc_v256_participation_modes.sql');
 assert.match(page,/requestFieldsV256\(mode/);assert.match(page,/participation_mode:mode/);assert.match(page,/last_students_added_at/);assert.match(page,/studentEditor.hidden=!hasStudentsV259\(mode\)/);
 assert.match(portal,/register.href=invitationHashV257\(o.id\)/);assert.match(svc,/gcc_v256_teacher_apply_to_session/);
 assert.match(sql,/FOR UPDATE/);assert.match(sql,/NOT gcc_ops_v248.active_teacher\(tid\)/);assert.match(sql,/Edit only your own class/);assert.match(sql,/requested_students=0/);assert.match(sql,/Student registration updated/);assert.match(sql,/arrange_v253/);
});


import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {contactRoleV262,contactRoleLabelV262,placementStatusV262,registrationModeV262} from '../src/lib/registrationPlacementV262.js';
const members=[
 {teacher_id:'host',is_host:true,teacher:'Host',expected:1,students:[{id:'a',name:'Student A'}],helpers:[{id:'h',name:'Host'}]},
 {teacher_id:'guest',guest:true,teacher:'Guest',participation_mode:'facilitator_only',expected:0,students:[],helpers:[]},
 {teacher_id:'student',guest:true,teacher:'Self',participation_mode:'students_only',expected:2,students:[{id:'b',name:' Self '}],helpers:[]},
 {teacher_id:'contact',teacher:'Contact',participation_mode:'students_only',expected:3,students:[],helpers:[]}
];
test('registration contact can participate as facilitator, student or non-attending contact independently of student seat counts',()=>{
 assert.deepEqual(members.map(contactRoleV262),['with_students','facilitator_only','student','contact_only']);
 assert.equal(registrationModeV262('student'),'students_only');assert.equal(contactRoleLabelV262('student'),'Student');
});
test('facilitator and student placement uses stable IDs and highlights missing names and duplicate contacts',()=>{
 const s=placementStatusV262({room_count:3,members,facilitator_pool:[{id:'host',name:'Host'},{id:'h',name:'Host'},{id:'guest',name:'Guest'}],facilitators:[{teacher_id:'host',room:1},{teacher_id:'h',room:9}],chart:[{student_id:'a',room:1},{student_id:'b',room:2}]});
 assert.equal(s.facPlaced,1);assert.equal(s.facCount,3);assert.equal(s.studentPlaced,2);assert.equal(s.covered,1);assert.equal(s.namesPending,2);assert.equal(s.missingNames,4);assert.equal(s.byMember.get('student').contactRoom,2);
 assert.equal(s.byMember.get('host').duplicateContact,true);assert.equal(s.byMember.get('guest').attention,true);assert.equal(s.byMember.get('contact').studentPlaced,0);
});
test('zero-student facilitator is complete once placed, not marked missing names',()=>{
 const s=placementStatusV262({room_count:1,members:[members[1]],facilitator_pool:[{id:'guest'}],facilitators:[{teacher_id:'guest',room:1}],chart:[]});
 assert.equal(s.byMember.get('guest').attention,false);assert.equal(s.namesPending,0);
});
test('server uses authenticated invoker and old transactional authorization, validates overrides and preserves placements',()=>{
 const sql=fs.readFileSync(new URL('../sql/gcc_v262_registration_placement.sql',import.meta.url),'utf8');
 for(const pattern of ['SECURITY INVOKER','auth.uid() IS NULL',"s->>'role' IS DISTINCT FROM 'host'","'save_roster'","'save_facilitators'","'arrange'",'Session changed. Refresh before saving.','NOT (wanted ?','GRANT EXECUTE ON FUNCTION','TO authenticated'])assert.ok(sql.includes(pattern),pattern);
});

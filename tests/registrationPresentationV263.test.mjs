import test from 'node:test';
import assert from 'node:assert/strict';
import {placementStatusV262,registrationNameSummaryV263,roleReviewV263,studentPlacementSummaryV263} from '../src/lib/registrationPlacementV262.js';
const member=(overrides={})=>({teacher_id:'contact',teacher:'Contact',participation_mode:'with_students',expected:0,students:[],...overrides});
const status=(m,facilitators=[],chart=[])=>placementStatusV262({members:[m],room_count:3,facilitators,chart}).byMember.get(m.teacher_id);
test('reserved seats without names are distinguished from room placement',()=>{
 const waiting=member({expected:5});
 assert.deepEqual(registrationNameSummaryV263(status(waiting)),{text:'0 of 5 names entered',detail:'5 more names to enter',warning:true});
 const listed=member({expected:2,students:[{id:'s',name:'A'}]});
 assert.deepEqual(registrationNameSummaryV263(status(listed)),{text:'1 of 2 names entered',detail:'1 more name to enter',warning:true});
 assert.equal(studentPlacementSummaryV263(status(listed)),'0 of 1 students in rooms');
 assert.equal(studentPlacementSummaryV263(status(listed,[],[{student_id:'s',room:2}])),'Student in room');
});
test('unknown student count and facilitator-only registrations have distinct messages',()=>{
 assert.equal(registrationNameSummaryV263(status(member())).text,'Student names not yet entered');
 assert.equal(registrationNameSummaryV263(status(member({participation_mode:'students_only'}))).text,'Student names not yet entered');
 assert.equal(registrationNameSummaryV263(status(member({participation_mode:'facilitator_only'}))).text,'No students expected');
});
test('unplaced facilitator prompts explicit role review; placed guest student retains role',()=>{
 const m=member({expected:1,students:[{id:'s',name:'Other student'}]});
 assert.equal(roleReviewV263(m,status(m)),true);
 assert.equal(roleReviewV263(m,status(m,[{teacher_id:'contact',room:1}])),false);
 const guest=member({guest:true,participation_mode:'students_only',expected:1,students:[{id:'s',name:'Contact'}]});
 const v=status(guest,[],[{student_id:'s',room:2}]);assert.equal(v.role,'student');assert.equal(v.contactRoom,2);assert.equal(roleReviewV263(guest,v),false);
});

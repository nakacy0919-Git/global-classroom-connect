import test from 'node:test';
import assert from 'node:assert/strict';
import {adminCalendarEntriesV255,adminCalendarSummaryV255,officialRegistrationOverviewV255} from '../src/lib/adminCalendarV255.js';
import {normalizeHostSessionsV233} from '../src/lib/hostSessionDirectoryV233.js';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const id='same-id',stamp='2026-12-26T12:00:00Z',end='2026-12-26T13:00:00Z';
test('calendar combines official and teacher sessions without conflating registrations, requested seats or IDs',()=>{
 const event={id,title:'Official session',starts_at:stamp,ends_at:end,status:'published',session_details:{host_country_code:'JP'}};
 const offer={id,teacher_id:'host',starts_at:stamp,ends_at:end,status:'open',session_details:{session_name:'Teacher exchange'}};
 const records=normalizeHostSessionsV233([event],[offer],[{id:'host',school_id:'jp'},{id:'guest',school_id:'ph'}],[{id:'jp',name:'Host school',country_name:'Japan'},{id:'ph',name:'Partner',country_name:'Philippines'}],[
  {offer_id:id,requesting_teacher_id:'guest',status:'pending',requested_students:20},
  {offer_id:id,requesting_teacher_id:'guest',status:'approved',requested_students:12},
  {offer_id:id,status:'declined',requested_students:30}
 ]);
 const signups=[{event_id:id,status:'approved',students:[{},{}],country_code:'JP',country_name:'Japan'},{event_id:id,status:'pending',students:[{}]},{event_id:'different',status:'approved',students:[{}]}];
 const entries=adminCalendarEntriesV255([event],records,signups);
 assert.deepEqual(entries.map(e=>e.id),['host:'+id,'teacher:'+id]);
 assert.deepEqual(entries[0].stats,{students:2,schools:1,pending:1,countries:['Japan']});
 assert.deepEqual(entries[1].stats,{schools:1,pending:1,reserved:12});
 assert.equal(entries[1].record.requestCountries.guest,'Philippines');
 assert.match(adminCalendarSummaryV255(entries[0]),/2 students/);
 assert.doesNotMatch(adminCalendarSummaryV255(entries[1]),/12 students/);
 assert.equal(entries[0].country,'JP');
 assert.equal(entries[1].country,'Japan');
 assert.equal(officialRegistrationOverviewV255('none',signups).students,0);
});
test('calendar opens review popup and keeps role-specific RPCs, compact controls and existing list',()=>{
 const host=read('src/pages/host/SimpleSessionsPage.js'),ops=read('src/pages/teacher/TeacherOperationsV248.js'),css=read('src/styles/adminCalendarV255.css');
 assert.match(host,/openWorkspaceV167\(event,1\)/);
 assert.match(host,/mountTeacherOperationsV248\(workspace,\{id:entry.sourceId,tab:'registrations',admin:true\}/);
 assert.match(host,/id="gcc-v233-directory" hidden/);
 assert.match(host,/controller.canClose\(\)/);
 assert.match(ops,/const active=s.admin_only&&pane==='messages'/);
 assert.match(ops,/hostFlagV255/);
 assert.match(ops,/registrationPane/);assert.match(ops,/roomsPane/);
 assert.match(css,/#df714e/);assert.match(css,/gcc255-stage-content\{flex:1 1 auto;min-height:0;overflow:auto/);
});

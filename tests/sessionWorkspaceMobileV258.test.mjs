import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roomDraftV258,roomPairMapV258,moveRoomDraftV258,roomPlanV258} from '../src/lib/roomDraftV258.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('moving a fixed pair updates both room assignments without changing unrelated students',()=>{
 const source=[{student_id:'a',room:'1'},{student_id:'b',room:1},{student_id:'c',room:2},{student_id:'d',room:3}];
 const draft=roomDraftV258(source),pairs=roomPairMapV258([['a','b']]);
 assert.equal(moveRoomDraftV258(draft,pairs,'a',5,15),true);
 assert.deepEqual(roomPlanV258(draft),[{student_id:'a',room:5},{student_id:'b',room:5},{student_id:'c',room:2},{student_id:'d',room:3}]);
 assert.equal(source[0].room,'1');
 assert.equal(moveRoomDraftV258(draft,pairs,'b',2,15),true);
 assert.equal(draft.get('a'),2);
 assert.equal(moveRoomDraftV258(draft,pairs,'c',1,15),true);
 assert.equal(draft.get('c'),1);
});
test('reject invalid rooms or missing students; stale pair IDs do not enter the save payload',()=>{
 const draft=roomDraftV258([{student_id:'a',room:1}]),pairs=roomPairMapV258([['a','missing']]);
 for(const room of [0,16,1.5,NaN])assert.equal(moveRoomDraftV258(draft,pairs,'a',room,15),false);
 assert.equal(moveRoomDraftV258(draft,pairs,'missing',2,15),false);
 assert.equal(moveRoomDraftV258(draft,pairs,'a',2,15),true);
 assert.deepEqual(roomPlanV258(draft),[{student_id:'a',room:2}]);
});
test('host mobile layout provides single scroll area, top tabs, scrolling directory and immediate room repaint',()=>{
 const page=read('src/pages/teacher/TeacherOperationsV248.js'),css=read('src/styles/sessionWorkspaceMobileV258.css');
 assert.match(page,/gcc265-top-nav/);
 assert.match(page,/gcc265-editor-dialog/);
 assert.match(page,/personBadge\('facilitator'/);
 assert.match(page,/personBadge\('student'/);
 assert.match(page,/plan:roomPlanV258\(draft\)/);
 assert.match(page,/filter.onchange=\(\)=>\{viewFilter=filter.value;if\(edit\)roomFilter=viewFilter;paintRooms\(\)/);
 assert.match(page,/revision:state.revision/);
 assert.match(css,/height:100dvh/);
 assert.match(css,/gcc255-stage-content\{flex:1 1 auto;min-height:0;overflow-y:auto/);
 assert.match(css,/safe-area-inset-bottom/);
 assert.match(css,/gcc258-host .gcc253-school-list\{display:none\}/);
});

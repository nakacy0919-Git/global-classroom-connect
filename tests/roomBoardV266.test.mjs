import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {facilitatorBoardV266,moveFacilitatorV266,facilitatorPlanV266,validLookupRoomsV266} from '../src/lib/roomBoardV266.js';
test('facilitator drag draft moves known IDs and supports unassigned staff without mutating the saved data',()=>{
 const pool=[{id:'a',name:'A'},{id:'b',name:'B'}],assigned=[{teacher_id:'a',room:1},{teacher_id:'stale',room:2}];
 const board=facilitatorBoardV266(pool,assigned,3);
 assert.equal(board.rooms.size,1);assert.equal(board.people.size,2);
 assert.equal(moveFacilitatorV266(board,'a',3,3),true);assert.equal(moveFacilitatorV266(board,'b',2,3),true);
 for(const to of [0,4,1.5,NaN])assert.equal(moveFacilitatorV266(board,'a',to,3),false);
 assert.equal(moveFacilitatorV266(board,'unknown',1,3),false);
 assert.deepEqual(facilitatorPlanV266(board),[{teacher_id:'a',room:3},{teacher_id:'b',room:2}]);assert.equal(assigned[0].room,1);
});
test('public result only uses valid distinct room numbers',()=>{
 assert.deepEqual(validLookupRoomsV266(['2',1,2,0,4,1.2,'bad'],3),[1,2]);
});
test('board save is one invoker RPC with host and revision checks and no anonymous execution',()=>{
 const sql=readFileSync(new URL('../sql/gcc_v266_room_board.sql',import.meta.url),'utf8');
 for(const token of ['SECURITY INVOKER','auth.uid() IS NULL',"s->>'role' IS DISTINCT FROM 'host'","'save_plan'","'save_facilitators'",'Session changed','FROM PUBLIC,anon,authenticated','TO authenticated'])assert.ok(sql.includes(token),token);
 const api=readFileSync(new URL('../src/services/teacherOperationsV248.js',import.meta.url),'utf8');
 assert.ok(api.includes("action==='save_room_board'?'gcc_v266_room_board'"));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PARTICIPATION_V256,hasStudentsV259,requestFieldsV256,rosterStatusV256} from '../src/lib/participationV256.js';
import {guestPayloadV257} from '../src/lib/invitationV257.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('three participation roles; students-only includes students and excludes adult helpers',()=>{
 assert.deepEqual(PARTICIPATION_V256.map(x=>x[0]),['facilitator_only','with_students','students_only']);
 assert.equal(hasStudentsV259('students_only'),true);
 assert.equal(hasStudentsV259('facilitator_only'),false);
 assert.deepEqual(requestFieldsV256('students_only',2,10,14),{students:2,minAge:10,maxAge:14});
 assert.deepEqual(guestPayloadV257('students_only',0,[{name:'A'}]),{participation_mode:'students_only',expected:1,students:[{name:'A'}],helpers:[]});
 assert.throws(()=>guestPayloadV257('students_only',1,[],[{name:'Adult'}]));
 assert.equal(rosterStatusV256({participation_mode:'students_only',students:[{}]}),'Students only');
});
test('student-only SQL retains school roster and filters facilitator pool, with guarded atomic migration',()=>{
 const sql=read('sql/gcc_v259_students_only.sql');
 assert.match(sql,/BEGIN;/);assert.match(sql,/COMMIT;/);
 assert.match(sql,/gcc259_no_adult_helpers/);
 assert.match(sql,/pg_get_functiondef/);assert.match(sql,/Unexpected installed definition/);
 assert.match(sql,/coalesce\(g.participation_mode,q.participation_mode\) IS DISTINCT FROM 'students_only'/);
 assert.match(sql,/gcc_ops_v248.members\(p_offer\)/);
});

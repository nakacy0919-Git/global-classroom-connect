import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {overviewRoomsV260} from '../src/lib/sessionOverviewDataV260.js';
test('link-only overview uses school groups instead of private roster',()=>{
 const r=overviewRoomsV260({public_view:true,room_count:2,chart:[{name:'private name',room:1}],student_groups:[{school:'School',room:1,count:4}],facilitators:[{name:'Facilitator',room:2}]});
 assert.equal(r[0].students[0].count,4);assert.equal(r[0].students[0].name,undefined);assert.equal(r[1].facilitators.length,1);
});
test('public API only offers published grouped chart and exact name lookup returning room numbers',()=>{
 const sql=fs.readFileSync(new URL('../sql/gcc_v261_public_overview.sql',import.meta.url),'utf8');
 for(const x of ['public.gcc_v257_invitation(p_code)','w.plan_signature=gcc_ops_v248.signature(a.id)','IF published THEN','GROUP BY p.school_name','lower(btrim(p.student_name))=lower(btrim(p_name))',"'matched_rooms',matches",'GRANT EXECUTE'])assert.ok(sql.includes(x),x);
 for(const x of ["'zoom_url'","'student_id'","'grade'","'email'","'chart'","'secret_hash'"])assert.ok(!sql.includes(x),x);
});

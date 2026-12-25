import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sessionZonesV260,overviewRoomsV260} from '../src/lib/sessionOverviewDataV260.js';
test('overview computes country time zones including multiple IANA zones',()=>{
 const master=[{code:'JP',name:'Japan',zones:['Asia/Tokyo']},{code:'US',name:'United States',zones:['America/New_York','America/Los_Angeles']}];
 assert.equal(sessionZonesV260(['JP','US','jp'],master).length,3);
});
test('full chart preserves empty rooms, students and facilitators by room',()=>{
 const a=overviewRoomsV260({room_count:3,chart:[{room:1,name:'Student'}],facilitators:[{room:2,name:'Facilitator'}]});
 assert.equal(a.length,3);assert.equal(a[0].students.length,1);assert.equal(a[1].facilitators.length,1);assert.equal(a[2].students.length,0);
});
test('overview requires account membership or private ticket and publication before names and Zoom',()=>{
 const sql=fs.readFileSync(new URL('../sql/gcc_v260_participant_overview.sql',import.meta.url),'utf8');
 for(const str of ["secret_hash=encode(sha256","auth.uid() IS NOT NULL","active_teacher(tid)","Registered participant access required","published:=approved AND","IF published THEN","CASE WHEN published THEN e.zoom_url END","REVOKE ALL ON FUNCTION"])assert.ok(sql.includes(str),str);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {safeZoomV269,visibleOverviewV269,lookupSchoolsV269,exactLocalRoomsV269,roomStudentCountV269} from '../src/lib/sessionAccessDataV269.js';
test('Zoom is accessible only for approved published private views and HTTPS Zoom hosts',()=>{
 const data={approved:true,published:true,zoom_url:'https://us02web.zoom.us/j/123'};
 assert.equal(safeZoomV269(data),data.zoom_url);
 for(const overrides of [{approved:false},{published:false},{public_view:true},{zoom_url:'https://zoom.us.evil.test/j/123'},{zoom_url:'http://zoom.us/j/123'},{zoom_url:'https://user:password@zoom.us/j/123'}])assert.equal(safeZoomV269({...data,...overrides}),null);
});
test('public visibility and exact participant-name lookup never use private student data without approval',()=>{
 const pub={public_view:true,published:true,room_count:18,student_groups:[{school:'School A',room:1,count:4}],facilitators:[{school:'School B',name:'Teacher A',room:18}],chart:[{school:'School A',name:'Student A',room:1}]};
 const priv={...pub,public_view:false,approved:true};
 assert.equal(visibleOverviewV269({privateData:{...priv,approved:false},publicData:pub}),pub);
 assert.equal(visibleOverviewV269({privateData:priv,publicData:pub}),priv);
 assert.deepEqual(lookupSchoolsV269(pub),['School A','School B']);
 assert.deepEqual(exactLocalRoomsV269(pub,'School A','Student A'),[]);
 assert.deepEqual(exactLocalRoomsV269(pub,'School B','teacher a'),[18]);
 assert.deepEqual(exactLocalRoomsV269(priv,'School A','Student A'),[1]);
 assert.deepEqual(exactLocalRoomsV269(priv,'School A','Student'),[]);
 assert.equal(roomStudentCountV269({students:[{count:4},{count:2}]},true),6);
});

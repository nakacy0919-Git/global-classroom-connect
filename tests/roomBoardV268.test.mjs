import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roomCountsV268,roomDropSelectorV268} from '../src/lib/roomBoardV268.js';
test('18-room navigator counts every draft assignment and highlights missing facilitators after a move',()=>{
 const students=new Map(Array.from({length:85},(_,i)=>['s'+i,i%18+1]));
 const teachers=new Map(Array.from({length:25},(_,i)=>['f'+i,i%15+1]));
 const initial=roomCountsV268(18,students,teachers);
 assert.equal(initial.length,18);
 assert.deepEqual(initial.filter(r=>r.facilitators===0).map(r=>r.room),[16,17,18]);
 assert.equal(initial.reduce((n,r)=>n+r.facilitators,0),25);
 assert.equal(initial.reduce((n,r)=>n+r.students,0),85);
 teachers.set('f0',18);students.set('s0',18);
 const updated=roomCountsV268(18,students,teachers);
 assert.equal(updated[17].facilitators,1);assert.equal(updated[0].facilitators,1);
 assert.equal(updated[17].students,initial[17].students+1);assert.equal(updated[0].students,initial[0].students-1);
 assert.equal(roomDropSelectorV268,'.gcc266-room-target,.gcc268-room-shortcut');
});
test('full screen reuses the live draft and has an accessible dialog, a dedicated scroll canvas and a persistent room dock',()=>{
 const page=readFileSync(new URL('../src/pages/teacher/TeacherOperationsV248.js',import.meta.url),'utf8');
 for(const fragment of ["fullscreen.append(p);fullscreen.showModal()","wrapper.insertBefore(p,fullscreen)","fullscreen.addEventListener('cancel'","bindDrop(b,room)","fullscreen.open?canvas","boardExpanded)queueMicrotask","save_room_board"])assert.ok(page.includes(fragment),fragment);
 const css=readFileSync(new URL('../src/styles/roomBoardV268.css',import.meta.url),'utf8');
 assert.match(css,/100dvh/);assert.match(css,/repeat\(6,minmax\(0,1fr\)\)/);assert.match(css,/\.gcc268-fac-only \.gcc266-person-row\.student/);
});

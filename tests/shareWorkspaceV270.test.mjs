import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validZoomLinkV270} from '../src/lib/shareWorkspaceV270.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('only valid HTTPS Zoom links can be saved or opened',()=>{
 for(const value of ['https://zoom.us/j/123','https://us02web.zoom.us/j/123?pwd=example'])assert.equal(validZoomLinkV270(value),value);
 for(const value of ['',null,'http://zoom.us/j/123','https://zoom.us.evil.test/j/123','https://evil.test/zoom.us','https://u:p@zoom.us/j/123','javascript:alert(1)'])assert.equal(validZoomLinkV270(value),null);
});
test('share retains the original permanent invitation and publication rules',()=>{
 const mod=read('src/lib/shareWorkspaceV270.js'),page=read('src/pages/teacher/TeacherOperationsV248.js');
 assert.match(page,/link:linkFor\(\)/);
 assert.match(page,/mutate\('publish',\{allow_partial:!s.ready\}/);
 assert.match(mod,/publish.disabled=!chartReady\|\|!zoomSaved/);
 assert.match(mod,/published&&zoomSaved\?anchor/);
 assert.match(mod,/join.removeAttribute\('href'\)/);
 assert.match(page,/const board=chart\(s,false\)/);
 assert.match(page,/only visible to the host/);
 assert.match(mod,/placement.studentPlaced\+' \/ '\+placement.studentCount/);
});

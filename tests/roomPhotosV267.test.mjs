import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('teacher photo RPC only resolves exact facilitator account and respects existing private storage permissions',()=>{
 const sql=read('sql/gcc_v267_room_photos.sql');
 for(const token of ['t.id=p.facilitator_id AND t.id=p.teacher_id','gcc_v116_can_read_photo(t.photo_path)','TO authenticated','p_token IS NULL','Session room access required'])assert.ok(sql.includes(token),token);
 assert.ok(!read('sql/gcc_v261_public_overview.sql').includes('photo_path'));
});
test('batch signed URLs and default fallback are used; participant top actions are direct',()=>{
 const service=read('src/services/roomPhotosV267.js');
 assert.match(service,/from\('teacher-photos'\)\.createSignedUrls\(unique,600\)/);
 assert.match(read('src/lib/roomPhotosV267.js'),/addEventListener\('error'/);
 const page=read('src/pages/public/InvitationPageV257.js');
 assert.ok(page.includes('createSessionAccessV269'));const access=read('src/lib/sessionAccessV269.js');assert.ok(access.includes('View all breakout rooms'));assert.ok(access.includes('Join Zoom'));
});

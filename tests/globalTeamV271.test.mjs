import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sql=read('sql/gcc_v271_global_team_gallery.sql');
const gallery=read('src/pages/teacher/VolunteerGalleryV122.js');
const css=read('src/styles/volunteerGalleryV122.css');
const wizard=read('src/pages/teacher/VolunteerV117.js');
test('all verified, consenting teachers are eligible regardless of role, photo or profile completeness',()=>{
 assert.match(sql,/t\.directory_visible IS TRUE/);
 assert.match(sql,/gcc_ops_v248\.active_teacher\(viewer\)/);
 assert.match(sql,/gcc_ops_v248\.active_teacher\(t\.id\)/);
 const where=sql.slice(sql.indexOf('WHERE t.is_active'));
 assert.doesNotMatch(where,/photo_path|volunteer_facilitator|volunteer_host|gcc_founder|bio|website/);
 assert.doesNotMatch(sql,/UPDATE public\.teachers|INSERT INTO|DELETE FROM|['"]email['"]|volunteer_note|auth_user_id/);
 assert.match(sql,/FROM PUBLIC,anon,authenticated/);
 assert.match(sql,/TO authenticated/);
});
test('ordinary teacher badge, optional profile details, and larger responsive teacher name',()=>{
 assert.match(gallery,/GCC Teacher/);
 assert.match(gallery,/person\.name\|\|'G'/);
 assert.match(css,/font-size:clamp\(1\.32rem,1\.75vw,1\.65rem\)/);
 assert.match(css,/overflow-wrap:anywhere/);
 assert.match(wizard,/A photo, introduction and website are optional/);
 assert.match(wizard,/if\(!\$\('gcc123-visible'\)\.checked\)/);
 assert.doesNotMatch(wizard,/if\(missing\.length\)return say/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {locales} from '../src/pages/public/OfficialHomeLocales.js';
import {publicTeachers,publicTeacherPresentation,originalTeacherDetails,safeProfileUrl,safeProfilePhoto,loadPublicTeacherEdits} from '../src/pages/public/OfficialTeacherProfiles.js';
import {retryLabels,speakControlState} from '../src/lib/practiceSpeakControl.js';
test('one microphone button for start, stop and score, retry in every locale',()=>{
 for(const [code] of locales)assert.ok(retryLabels[code],code);
 assert.equal(speakControlState({}),'ready');assert.equal(speakControlState({recording:true}),'recording');
 assert.equal(speakControlState({recording:true,ending:true}),'scoring');assert.equal(speakControlState({retry:true}),'retry');
 const src=readFileSync(new URL('../src/pages/public/PracticePageV170.js',import.meta.url),'utf8');
 assert.equal((src.match(/id="gcc170-start"/g)||[]).length,1);assert.doesNotMatch(src,/id="gcc170-end"/);
 assert.match(src,/if\(!recording\)\{begin\(\);return;\}/);assert.match(src,/ending=true;paintSpeakControl/);
});
test('all published biographies have appropriate localized summaries or full text in 22 languages',()=>{
 assert.equal(locales.length,22);
 for(const person of publicTeachers){
   const original=originalTeacherDetails(person.name);
   for(const [locale] of locales){
     const p=publicTeacherPresentation(person,locale);
     assert.equal(p.profileKey,person.name);
     if(original.en?.length){assert.ok(p.bio.length,person.name+' '+locale);if(!['en','ja'].includes(locale)){assert.equal(p.summary,true,person.name+' '+locale);assert.equal(p.fallback,false);}}
   }
 }
});
test('public edits have stable identity, safe links, private-data-free source and accurate translation fallback',async()=>{
 const person=publicTeachers.find(p=>p.name==='Hatice Bal');
 const row={profile_key:person.name,display_name:'Example edited name',bio:'New biography',qualification:'New school',photo_data:'',website_url:'https://example.com',translations:{ko:{bio:'새 소개'}}};
 const client={from:()=>({select:async()=>({data:[row,{...row,profile_key:'unpublished account'}],error:null})})};
 await loadPublicTeacherEdits(client);
 const ko=publicTeacherPresentation(person,'ko');assert.equal(ko.profileKey,person.name);assert.equal(ko.name,row.display_name);assert.equal(ko.bio[0],'새 소개');assert.equal(ko.fallback,false);assert.equal(ko.image,'');
 const fr=publicTeacherPresentation(person,'fr');assert.equal(fr.bio[0],'New biography');assert.equal(fr.fallback,true);assert.equal(fr.summary,false);
 assert.equal(safeProfileUrl('javascript:alert(1)'),'');assert.equal(safeProfileUrl('https://username@example.com'),'');assert.equal(safeProfilePhoto('data:image/svg+xml;base64,c3Zn'),'');
 await loadPublicTeacherEdits({from:()=>({select:async()=>({data:[],error:null})})});
});
test('SQL grants public read only and host-only mutations',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/20261228083000_gcc_public_teacher_edits.sql',import.meta.url),'utf8');
 assert.match(sql,/enable row level security/);assert.match(sql,/revoke all .*anon, authenticated/);
 assert.match(sql,/grant select .* to anon, authenticated/);assert.match(sql,/grant insert, update, delete .* to authenticated/);
 assert.equal((sql.match(/p\.role='host'/g)||[]).length,4);
 for(const p of publicTeachers)assert.ok(sql.includes("'"+p.name.replaceAll("'","''")+"'"),p.name);
});

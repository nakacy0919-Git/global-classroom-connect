import test from 'node:test';
import assert from 'node:assert/strict';
import {students} from '../src/pages/public/OfficialHomeData.js';
import {voiceDetails} from '../src/pages/public/OfficialLegacyContent.js';
import {t} from '../src/pages/public/OfficialHomeLocales.js';
import {archiveVoiceSource,archiveVoicePresentation,archiveVoicePayload,loadArchiveVoiceEdits,archiveVoiceEdit,archiveVoiceTable} from '../src/pages/public/OfficialStudentVoiceProfiles.js';
test('archive original text and localized presentation survive photo edits',async()=>{
 const s=students[0],d=voiceDetails[s.name],original=archiveVoiceSource(s,null);
 const mock=rows=>({from:table=>({select:async()=>{assert.equal(table,archiveVoiceTable);return {data:rows,error:null};}})});
 for(const student of students){const x=archiveVoiceSource(student,null);assert.ok(x.display_name.length<=80&&x.country.length<=80&&x.affiliation.length<=120&&x.title.length<=160&&x.summary.length<=500&&x.story.length<=5000&&x.story.length>=20);}
 const payload=archiveVoicePayload(s,original,'');assert.equal(payload.photo_webp,'');assert.equal(payload.story,null);assert.equal(payload.summary,null);
 await loadArchiveVoiceEdits(mock([payload,{archive_key:'unrecognized'}]));assert.equal(archiveVoiceEdit('unrecognized'),undefined);
 const shown=archiveVoicePresentation(s,'en');assert.equal(shown.photo,'');assert.equal(shown.title,d.title.en);assert.equal(shown.summary,t('en',s.summary));assert.equal(shown.customStory,false);
 const story='Updated public story for this test only.';
 const saved=archiveVoicePayload(s,{...original,display_name:'Fixture Student',story,language:'en'},null);
 await loadArchiveVoiceEdits(mock([saved]));assert.equal(archiveVoicePresentation(s,'ja').customStory,true);assert.equal(archiveVoicePresentation(s,'ja').story,story);assert.equal(archiveVoicePresentation(s,'ja').display_name,'Fixture Student');assert.equal(archiveVoicePresentation(s,'ja').summary,original.title);
 await loadArchiveVoiceEdits(mock([]));assert.equal(archiveVoicePresentation(s,'en').photo,s.photo);assert.equal(archiveVoicePresentation(s,'en').summary,t('en',s.summary));
});

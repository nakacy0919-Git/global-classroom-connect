import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {locales} from '../src/pages/public/OfficialHomeLocales.js';
import {createPracticeTranslator,staticPracticeSource} from '../src/lib/practiceLocalesV270.js';
import {PRACTICE_STAGES} from '../src/lib/practiceDataV169.js';
import {PRACTICE_MISSION_STEPS} from '../src/lib/practiceMissionV190.js';
import {getPracticeItemsV174,PRACTICE_SCENES_V174} from '../src/lib/practiceCurriculumV174.js';
const page=fs.readFileSync(new URL('../src/pages/public/PracticePageV170.js',import.meta.url),'utf8');
const load=code=>JSON.parse(fs.readFileSync(new URL('../public/practice-locales/'+code+'.json',import.meta.url),'utf8'));
const expected=new Set([...page.matchAll(/\bt\('([^']+)'/g)].map(m=>m[1]));
for(const s of ['How would you like to practice?','Choose your practice level','⚙ My Profile','Choose a Stage','🎙️ Start Speaking','■ End & Score','Select interface language','Your name','School','Hobby','Hometown','Enter your profile details in English. Personal details are not scored.','Reading mission {n} / 5','↻ Replay mission {n} / 5'])expected.add(s);
for(const s of PRACTICE_MISSION_STEPS)expected.add(s.label.split(' / ')[0]);
let count=0;
for(const [role,stages] of Object.entries(PRACTICE_STAGES))for(const stage of stages){
 for(const k of ['title','scene','hint'])expected.add(stage[k]);
 for(const k of ['goal','scenario','mission'])expected.add(PRACTICE_SCENES_V174[role][stage.id][k]);
 for(const level of ['standard','advanced','challenge'])for(const item of getPracticeItemsV174(role,stage.id,level)){
  count++;expected.add(item.text);if(item.cue)expected.add(item.cue);if(item.context)expected.add(item.context);
 }
}
test('Exact official 22-language list and all 320 phrases, stages, missions and UI strings are covered',()=>{
 assert.equal(locales.length,22);assert.equal(count,320);assert.equal(new Set(locales.map(x=>x[0])).size,22);
 for(const [locale] of locales.filter(x=>x[0]!=='en')){
  const d=load(locale);
  for(const key of expected){
   assert.ok(d[key],locale+': '+key);
   assert.deepEqual((d[key].match(/\{\w+\}/g)||[]).sort(),(key.match(/\{\w+\}/g)||[]).sort(),locale+': placeholder '+key);
   assert.doesNotMatch(d[key],/ZXQA|⟦|⟧|#N\/A|読み込んでいます/);
  }
  assert.notEqual(d['How would you like to practice?'],'How would you like to practice?');
  assert.notEqual(d['Hi! Can you hear me clearly?'],'Hi! Can you hear me clearly?');
 }
 assert.match(page,/for\(const \[code,label\] of locales\)/);
 assert.equal((page.match(/class="gcc270-practice-select"/g)||[]).length,3);
});
test('locale changes reuse cached dictionaries, preserve profile substitution and fail without replacing current language',async()=>{
 const calls=[];
 const translator=createPracticeTranslator(async path=>{
  const code=path.split('/').at(-1).replace('.json','');calls.push(code);
  return {ok:code!=='nope',json:async()=>load(code)};
 });
 assert.equal(await translator.load('ko'),true);
 assert.equal(translator.translate('How would you like to practice?'),load('ko')['How would you like to practice?']);
 assert.ok(translator.translate('Level {level} best: {score}%',{level:3,score:90}).includes('90'));
 assert.equal(await translator.load('nope'),false);
 assert.equal(translator.translate('Choose a Stage'),load('ko')['Choose a Stage']);
 await translator.load('vi');await translator.load('ko');
 assert.deepEqual(calls,['ko','nope','vi']);
 await translator.load('ar');assert.ok(translator.translate('Reading mission {n} / 5',{n:1}).includes('\u20661 / 5\u2069'));
 assert.ok(translator.translate('Target: {n}%',{n:80}).includes('\u206680%\u2069'));
 await translator.load('en');assert.equal(translator.translate('Choose a Stage'),'Choose a Stage');
 assert.equal(staticPracticeSource('Practice as a student / 生徒として練習'),'Practice as a student');
 assert.equal(staticPracticeSource('Host / Facilitator'),'Host / Facilitator');
});
test('English input speech and pronunciation scoring remain language-independent',()=>{
 assert.match(page,/rec\.lang='en-US'/);
 assert.match(page,/u\.lang='en-US'/);
 assert.match(page,/scorePracticePhrase\(item\.text,text,state\.profile\)/);
 assert.match(page,/setOfficialLanguage\(language\)/);
 assert.match(page,/data-i18n-skip/);
});

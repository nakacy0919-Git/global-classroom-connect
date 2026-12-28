import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {countries} from '../src/data/countries.js';
import {locales} from '../src/pages/public/OfficialHomeLocales.js';
import {students,founders,members} from '../src/pages/public/OfficialHomeData.js';
import {publicCountryCode,publicCountryLabel,profileCountryMarkup,publicCountryOptions} from '../src/lib/publicProfileCountries.js';
import {voiceAuthor} from '../src/pages/public/OfficialVoiceProfile.js';

test('all 197 country flags resolve to bundled, existing SVG files, with meaningful text',()=>{
 assert.equal(countries.length,197);
 for(const {code,name} of countries){
  assert.equal(publicCountryCode(name),code);
  const markup=profileCountryMarkup(code,'en');
  assert.match(markup,new RegExp('data-country-code="'+code+'"'));
  const url=markup.match(/src="([^"]+)"/)[1];
  assert.ok(fs.readFileSync(fileURLToPath(url),'utf8').includes('<svg'),code);
  assert.match(markup,/class="gc-profile-flag"/);
  assert.ok(publicCountryLabel(code,'ja'));
 }
});
test('existing user-supplied country names resolve in supported languages without guessing',()=>{
 for(const [value,code] of [['JP','JP'],['Egypt','EG'],['日本','JP'],['台灣','TW'],['ประเทศไทย','TH'],['대한민국','KR'],['Indonesia','ID'],['Canada','CA'],['日本国','JP']])assert.equal(publicCountryCode(value),code,value);
 assert.equal(publicCountryCode('Unknown'),'');
 assert.doesNotMatch(profileCountryMarkup('Unknown'),/<img/);
 assert.match(profileCountryMarkup('<script>'),/&lt;script&gt;/);
 assert.equal(profileCountryMarkup(''),'');
});
test('all existing public students and educators have valid country assets',()=>{
 for(const p of [...students,...founders,...members]){
  assert.ok(publicCountryCode(p.country),p.name);
  assert.match(profileCountryMarkup(p.country),/<img/);
 }
 assert.equal(students.find(p=>p.name==='Kihiro Takahashi').country,'CA');
});
test('all 22 GCC languages offer country choices and localized flag labels',()=>{
 for(const [locale] of locales){
  assert.equal((publicCountryOptions(locale).match(/<option /g)||[]).length,197);
  assert.match(profileCountryMarkup('JP',locale),/<img/);
 }
 assert.match(voiceAuthor({name:'Example',country:'Taiwan',locale:'ja'}),/data-country-code="TW".*台湾/);
});
test('public cards and detail popups render actual profile flags, not emoji',()=>{
 const read=p=>fs.readFileSync(p,'utf8');
 const home=read('src/pages/public/OfficialHome.js'),archive=read('src/pages/public/OfficialArchiveUI.js'),voice=read('src/pages/public/OfficialStudentVoices.js');
 assert.match(home,/profileCountryMarkup\(p.country,locale\)/);
 assert.match(home,/profileCountryMarkup\(s.country,locale\)/);
 assert.match(archive,/profileCountryMarkup\(p.country,selected\)/);
 assert.match(archive,/country:student.country,locale:selected/);
 assert.match(voice,/profileCountryMarkup\(p.country,locale\)/);
 assert.match(voice,/country:p.country,locale,photoHtml/);
 assert.match(voice,/publicCountryOptions\(locale\)/);
 assert.doesNotMatch(home,/const flags=code=>String.fromCodePoint/);
});

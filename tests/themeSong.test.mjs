import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {meanings,verses} from '../public/theme-song/lyrics.js';
import {languagesFor,likelyLanguages} from '../public/theme-song/countries.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('all 197 GCC countries have explicit supported meaning language choices',()=>{
 const {countries}=JSON.parse(read('public/country-master.json'));
 assert.equal(countries.length,197);
 assert.ok(Object.keys(meanings).length>=75);
 for(const country of countries){assert.ok(likelyLanguages[country.code],country.code);for(const code of languagesFor(country.code)){assert.ok(meanings[code],country.code+':'+code)}}
 for(const [lang,parts] of Object.entries(meanings)){assert.equal(parts.length,verses.length,lang);assert.ok(parts.every(s=>typeof s==='string'&&s.trim().length>20),lang)}
});
test('theme song includes three verse groups, attached audio, direct public entry and controls',()=>{
 assert.equal(verses.length,3);assert.match(verses[2].lines.join(' '),/Unity will shine/);
 assert.ok(fs.statSync(new URL('../public/theme-song/unity-will-shine.mp3',import.meta.url)).size>1_000_000);
 const html=read('public/theme-song/index.html'),js=read('public/theme-song/theme.js');
 assert.match(html,/preload="metadata"/);assert.match(html,/id="picker"/);assert.match(html,/id="seek"/);
 assert.match(js,/audio\.play\(\)/);assert.match(js,/audio\.pause\(\)/);assert.match(js,/translation\.dir/);
 assert.match(read('src/pages/public/WelcomeV117.js'),/href="\.\/theme-song\//);
});

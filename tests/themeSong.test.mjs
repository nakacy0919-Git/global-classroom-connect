import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lyricLanguages,languageByCode,verses} from '../public/theme-song/lyrics.js';
import {countryPoints} from '../public/theme-song/points.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('exactly the requested 20 meaning languages cover all 24 English lines; 197 geographic pins retained',()=>{
 const expected=['ja','zh','zh-Hant','th','ne','hi','id','fil','fr','es','ms','hy','el','ar','tr','ru','my','vi','it','ko'];
 assert.deepEqual(lyricLanguages.map(l=>l.code),expected);
 for(const lang of lyricLanguages){assert.equal(lang.lines.length,24,lang.code);assert.ok(lang.lines.every(s=>s.trim().length>1),lang.code);assert.equal(languageByCode[lang.code],lang)}
 const {countries}=JSON.parse(read('public/country-master.json'));
 assert.equal(countryPoints.length,197);assert.deepEqual(countryPoints,countries.map(({code,lon,lat})=>({code,lon,lat})));
});
test('theme song includes three verse groups, attached audio, direct public entry and controls',()=>{
 assert.equal(verses.length,3);assert.match(verses[2].lines.join(' '),/Unity will shine/);
 assert.ok(fs.statSync(new URL('../public/theme-song/unity-will-shine.mp3',import.meta.url)).size>1_000_000);
 const html=read('public/theme-song/index.html'),js=read('public/theme-song/theme.js');
 assert.match(html,/preload="metadata"/);assert.match(html,/id="picker"/);assert.match(html,/id="seek"/);
 assert.match(js,/audio\.play\(\)/);assert.match(js,/audio\.pause\(\)/);assert.match(js,/translation\.dir/);
 assert.match(read('src/pages/public/WelcomeV117.js'),/href="\.\/theme-song\//);
});


test('each of the twenty languages has a local image flag, not a regional indicator emoji',()=>{
 const js=read('public/theme-song/theme.js'),css=read('public/theme-song/theme.css'),html=read('public/theme-song/index.html');
 const flags=js.match(/const flagOrder=\[([^\]]+)\]/)[1].match(/[A-Z]{2}/g);
 assert.deepEqual(flags,lyricLanguages.map(l=>l.flag));assert.match(css,/background-image:url\('flags.png'\)/);
 assert.match(html,/id="current-flag" class="flag-image"/);
 assert.ok(fs.statSync(new URL('../public/theme-song/flags.png',import.meta.url)).size>1000);
});

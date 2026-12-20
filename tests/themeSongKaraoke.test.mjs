import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {visibleRingIntervals,ringPoint} from '../public/theme-song/globe.js';
import {alignment} from '../public/theme-song/alignment.js';
import {lyricLines,cues,lyricAt,centeredScrollTarget,edgeSpacerHeight} from '../public/theme-song/sync.js';
test('recording cues cover the supplied lyrics with monotonic bounded intervals and exact MP3 fingerprint',()=>{
 assert.equal(cues.length,lyricLines.length);
 assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../public/theme-song/unity-will-shine.mp3',import.meta.url))).digest('hex'),alignment.sha256);
 cues.forEach((c,i)=>{assert.equal(c.line,i);assert.ok(c.start>=0&&c.end>c.start&&c.end<=alignment.duration);if(i)assert.ok(c.start>=cues[i-1].end&&c.start>cues[i-1].start);assert.deepEqual(lyricAt(c.start),{index:i,progress:0,singing:true});assert.ok(Math.abs(lyricAt((c.start+c.end)/2).progress-.5)<1e-8)});
});
test('karaoke reflects intro, gaps, outro, instant forward/backward seeking and loop restart',()=>{
 assert.equal(lyricAt(0).index,-1);assert.equal(lyricAt(20.0).singing,false);
 assert.equal(lyricAt(cues[23].end).index,cues.length);
 assert.equal(lyricAt(cues[19].start).index,19);assert.equal(lyricAt(cues[2].start).index,2);assert.equal(lyricAt(0).index,-1);
});
test('center-follow matches TimePalette geometry including trailing space',()=>{
 assert.equal(centeredScrollTarget(100,300,80,400,1200),240);
 assert.equal(centeredScrollTarget(0,0,80,400,1200),0);
 assert.equal(centeredScrollTarget(900,400,80,400,1200),800);
 assert.equal(edgeSpacerHeight(400,80),160);
});
test('ocean concert reuses GCC artwork, moves song entry to the top and keeps the lyrics area free from fixed translation cards',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const home=read('src/pages/public/WelcomeV117.js'),html=read('public/theme-song/index.html'),script=read('public/theme-song/theme.js'),css=read('public/theme-song/theme.css');
 assert.match(home,/<header class="gcc117-topbar">[\s\S]*class="gcc-theme-link"[\s\S]*<\/nav><\/header>/);
 assert.equal((home.match(/class="gcc-theme-link"/g)||[]).length,1);
 assert.doesNotMatch(html,/id="(?:quick-languages|meaning-card|section-meaning)"/);
 assert.match(script,/line-translation/);
 assert.match(script,/translation\.textContent=language\.lines\[cues\[i\]\.line\]/);
 assert.match(script,/translation\.hidden=originalOnly/);
 assert.doesNotMatch(script,/inline-section-translation/);
 assert.match(css,/url\('ocean-islands\.webp'\)/);
 assert.deepEqual(fs.readFileSync(new URL('../public/theme-song/ocean-islands.webp',import.meta.url)),fs.readFileSync(new URL('../src/assets/landing-v118/ocean-islands.webp',import.meta.url)));
});
test('language picker is anchored and nonmodal; realistic Earth and sky use local assets',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const html=read('public/theme-song/index.html'),js=read('public/theme-song/theme.js'),globe=read('public/theme-song/globe.js'),planet=read('public/theme-song/planet.js'),css=read('public/theme-song/theme.css');
 assert.match(html,/aria-expanded="false" aria-controls="picker"/);
 assert.match(html,/<div id="picker" class="language-dropdown" hidden/);
 assert.doesNotMatch(html,/<dialog/);assert.doesNotMatch(js,/showModal\(/);
 assert.match(js,/visualViewport/);assert.match(globe,/R=277/);assert.match(globe,/CYCLE=11/);
 assert.match(planet,/earth-blue-marble\.webp/);assert.match(planet,/getContext\('webgl'/);
 assert.match(css,/@keyframes sky-meteor/);assert.match(css,/@keyframes sky-twinkle/);
 assert.ok(fs.statSync(new URL('../public/theme-song/earth-blue-marble.webp',import.meta.url)).size>50000);
});

test('rings use exact continuous geometry at the globe limb and the wrap seam',()=>{
 const radius=277,rx=316,ry=151,intervals=visibleRingIntervals(radius,rx,ry),center=330;
 assert.equal(intervals.length,2);
 for(const a of [intervals[0][1],intervals[1][0]]){
  const p=ringPoint(center,center,rx,ry,.52,a);
  assert.ok(Math.abs(Math.hypot(p[0]-center,p[1]-center)-radius)<1e-9);
 }
 const a=ringPoint(center,center,rx,ry,.52,0),b=ringPoint(center,center,rx,ry,.52,Math.PI*2);
 assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-9);
});
test('static theme lowers network bytes and caches only large theme binaries',()=>{
 const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const js=read('public/theme-song/theme.js'),config=JSON.parse(read('vercel.json'));
 assert.doesNotMatch(js,/fetch\(|world\.geojson|country-master\.json/);
 assert.match(js,/countryPoints/);assert.equal(config.headers.length,5);
 assert.ok(config.headers.every(h=>h.source.startsWith('/theme-song/')&&/max-age=86400/.test(h.headers[0].value)));
});

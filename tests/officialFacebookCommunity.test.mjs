import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {facebookCommunitySnapshot,facebookCommunityCopy,facebookCommunityCard} from '../src/pages/public/OfficialFacebookCommunity.js';
import {addedLanguages} from '../src/pages/public/OfficialExpandedLocales.js';

test('Facebook membership is a fixed manually confirmed count and date',()=>{
 assert.deepEqual(facebookCommunitySnapshot,{members:7776,confirmedOn:'2026-12-27'});
 assert.deepEqual(facebookCommunityCopy('en'),{count:'7,776',label:'Facebook Community Members',date:'As of Dec 27, 2026',confirmedOn:'2026-12-27'});
 assert.equal(facebookCommunityCopy('ja').date,'2026年12月27日現在');
 assert.equal(facebookCommunityCopy('en',{members:8001,confirmedOn:'2027-01-01'}).date,'As of Jan 1, 2027');
 assert.equal(facebookCommunityCopy('en',{members:8001,confirmedOn:'2027-01-01'}).count,'8,001');
});

test('every existing public language has localized count and fixed as-of date',()=>{
 for(const code of ['en','ja','ko','vi','id','es','pt','zh',...addedLanguages.map(x=>x[0])]){
  const copy=facebookCommunityCopy(code);
  assert.equal(copy.count,'7,776');
  assert.ok(copy.label.includes('Facebook'),code);
  assert.equal(copy.confirmedOn,'2026-12-27');
  assert.ok(!copy.date.includes('{date}'),code);
  assert.ok(code==='en'||copy.label!==facebookCommunityCopy('en').label,code);
 }
});

test('the hero links directly to the Facebook group with an accessible confirmed figure',()=>{
 const html=facebookCommunityCard('en','https://www.facebook.com/groups/onlineglobalclassroom','/facebook.webp');
 assert.match(html,/href="https:\/\/www.facebook.com\/groups\/onlineglobalclassroom"/);
 assert.match(html,/target="_blank" rel="noopener noreferrer"/);
 assert.match(html,/aria-label="7,776 · Facebook Community Members · As of Dec 27, 2026"/);
 assert.match(html,/<time datetime="2026-12-27">As of Dec 27, 2026<\/time>/);
 const home=fs.readFileSync('src/pages/public/OfficialHome.js','utf8');
 assert.match(home,/gc-hero-actions[^\n]+\n\s*\$\{facebookCommunityCard\(locale,facebook,media.facebookIcon\)\}/);
 assert.match(home,/animateFacebookCommunity\(root\)/);
});

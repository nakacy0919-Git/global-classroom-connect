import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {facebookCommunitySnapshot,facebookCommunityCopy,facebookCommunityCard,facebookCommunityDialog,communityShare,unlistedMembers} from '../src/pages/public/OfficialFacebookCommunity.js';
import {facebookCountries,listedMembers} from '../src/pages/public/OfficialFacebookCountries.js';
import {addedLanguages} from '../src/pages/public/OfficialExpandedLocales.js';
import {countryInsightsCopy} from '../src/pages/public/OfficialFacebookCountryLocales.js';

const group='https://www.facebook.com/groups/onlineglobalclassroom';
const asset=code=>'/flags/'+code.toLowerCase()+'.svg';
test('Facebook membership is a fixed manually confirmed count and date',()=>{
 assert.deepEqual(facebookCommunitySnapshot,{members:7777,confirmedOn:'2026-12-27'});
 assert.deepEqual(facebookCommunityCopy('en'),{count:'7,777',label:'Facebook Community Members',date:'As of Dec 27, 2026',confirmedOn:'2026-12-27'});
 assert.equal(facebookCommunityCopy('ja').date,'2026年12月27日現在');
 assert.equal(facebookCommunityCopy('en',{members:8001,confirmedOn:'2027-01-01'}).date,'As of Jan 1, 2027');
 assert.equal(facebookCommunityCopy('en',{members:8001,confirmedOn:'2027-01-01'}).count,'8,001');
});
test('100 reported locations reconcile to 7,599 and unlisted 178, using the full group total',()=>{
 assert.equal(facebookCountries.length,100);
 assert.equal(new Set(facebookCountries.map(([code])=>code)).size,100);
 assert.equal(listedMembers,7599);
 assert.equal(unlistedMembers,178);
 assert.equal(listedMembers+unlistedMembers,facebookCommunitySnapshot.members);
 assert.deepEqual(facebookCountries.slice(0,3),[['VN',1234],['TW',610],['IN',388]]);
 assert.equal(communityShare(1234),'15.87%');
 assert.equal(communityShare(178),'2.29%');
 assert.ok(facebookCountries.every(([code,count],i)=>/^[A-Z]{2}$/.test(code)&&Number.isInteger(count)&&count>0&&(!i||count<=facebookCountries[i-1][1])));
});
test('every public language has localized copy and country labels',()=>{
 for(const code of ['en','ja','ko','vi','id','es','pt','zh',...addedLanguages.map(x=>x[0])]){
  const copy=facebookCommunityCopy(code);
  assert.equal(copy.count,'7,777');
  assert.ok(copy.label.includes('Facebook'),code);
  assert.equal(copy.confirmedOn,'2026-12-27');
  assert.ok(!copy.date.includes('{date}'),code);
  assert.ok(code==='en'||copy.label!==facebookCommunityCopy('en').label,code);
  assert.equal(countryInsightsCopy[code].length,11);
  const dialog=facebookCommunityDialog(code,group,asset);
  assert.equal((dialog.match(/data-gc-community-row/g)||[]).length,101);
  assert.ok(dialog.includes(countryInsightsCopy[code][6]));
 }
});
test('hero opens the country dialog and Facebook group link remains available',()=>{
 const html=facebookCommunityCard('en',group,'/facebook.webp',asset);
 assert.equal((html.match(/aria-haspopup="dialog"/g)||[]).length,2);
 assert.match(html,/aria-label="7,777 · Facebook Community Members · As of Dec 27, 2026 · View country breakdown"/);
 assert.match(html,/<time datetime="2026-12-27">As of Dec 27, 2026<\/time>/);
 assert.equal((html.match(/class="gc-community-flag"/g)||[]).length,12);
 const dialog=facebookCommunityDialog('en',group,asset);
 assert.match(dialog,/href="https:\/\/www.facebook.com\/groups\/onlineglobalclassroom"/);
 assert.match(dialog,/target="_blank" rel="noopener noreferrer"/);
 assert.match(dialog,/Other \/ not listed/);
 assert.match(dialog,/15\.87%/);
 assert.match(dialog,/2\.29%/);
 assert.equal((dialog.match(/<img class="gc-community-flag"/g)||[]).length,100);
 const home=fs.readFileSync('src/pages/public/OfficialHome.js','utf8');
 assert.match(home,/gc-hero-actions[^\n]+\n\s*\$\{facebookCommunityCard\(locale,facebook,media.facebookIcon,communityFlag\)\}/);
 assert.match(home,/facebookCommunityDialog\(locale,facebook,communityFlag\)/);
 assert.match(home,/animateFacebookCommunity\(root\)/);
 assert.match(home,/bindFacebookCommunity\(root\)/);
});

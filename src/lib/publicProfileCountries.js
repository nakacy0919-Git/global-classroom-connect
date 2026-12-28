import {countries} from '../data/countries.js';
import {countryCodeForFlagV131} from './countryFlagCodeV131.js';
import {locales} from '../pages/public/OfficialHomeLocales.js';

const escapeHTML=(value='')=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=value=>String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const codes=new Set(countries.map(c=>c.code));
const labels=new Map();
function regionName(locale,code){
 const key=locale||'en';
 if(!labels.has(key)){
  try{labels.set(key,new Intl.DisplayNames([key],{type:'region'}));}
  catch{labels.set(key,new Intl.DisplayNames(['en'],{type:'region'}));}
 }
 return labels.get(key).of(code)||countries.find(c=>c.code===code)?.name||code;
}
let aliases;
export function publicCountryCode(value,explicitCode=''){
 const direct=countryCodeForFlagV131(value,explicitCode);
 if(direct)return direct;
 const key=normalize(value);
 if(!key)return '';
 if(!aliases){
  aliases=new Map([['ประเทศไทย','TH'],['中華民國','TW'],['中华民国','TW'],['日本国','JP']]);
  for(const {code,name} of countries){
   for(const label of [name,...locales.map(([locale])=>regionName(locale,code))]){
    const normalized=normalize(label);
    if(!aliases.has(normalized))aliases.set(normalized,code);
    else if(aliases.get(normalized)!==code)aliases.set(normalized,'');
   }
  }
 }
 return aliases.get(key)||'';
}
export function publicCountryLabel(value,locale='en',explicitCode=''){
 const code=publicCountryCode(value,explicitCode);
 return code?regionName(locale,code):String(value??'').trim();
}
export function profileCountryMarkup(value,locale='en',explicitCode=''){
 const code=publicCountryCode(value,explicitCode);
 const label=code?regionName(locale,code):String(value??'').trim();
 if(!label)return '';
 if(!code||!codes.has(code))return '<span class="gc-flag-country"><span>'+escapeHTML(label)+'</span></span>';
 // Vite bundles the existing SVG assets; the URL also works in Node-based markup tests.
 const url=new URL(`../assets/world-flags-v131/${code.toLowerCase()}.svg`,import.meta.url).href;
 return '<span class="gc-flag-country" data-country-code="'+code+'"><img class="gc-profile-flag" src="'+escapeHTML(url)+'" width="26" height="19" alt="" decoding="async" aria-hidden="true"><span>'+escapeHTML(label)+'</span></span>';
}
export function publicCountryOptions(locale='en'){
 return countries.map(({code,name})=>({value:name,label:regionName(locale,code)}))
   .sort((a,b)=>a.label.localeCompare(b.label,locale))
   .map(({value,label})=>'<option value="'+escapeHTML(value)+'">'+escapeHTML(label)+'</option>').join('');
}

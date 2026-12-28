import {t} from './OfficialHomeLocales.js';
import {profileCountryMarkup} from '../../lib/publicProfileCountries.js';
const e=(x='')=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Shared author presentation for the legacy stories and consented submissions.
// All metadata comes from the public story; optional fields are never invented.
export function voiceAuthor({name,school='',detail='',country='',photoHtml='',locale='en'}){
 const icon='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v6c3.5 3 8.5 3 12 0v-6m4-2v6"/></svg>';
 return '<div class="gc-voice-author"><div class="gc-voice-author-photo">'+(photoHtml||'<span class="gc-voice-avatar">'+e(name.slice(0,1))+'</span>')+'</div><div class="gc-voice-author-info"><h3>'+e(name)+'</h3>'+(school?'<div class="gc-voice-affiliation">'+icon+'<div><strong>'+e(school)+'</strong>'+(detail?'<small>'+e(detail)+'</small>':'')+'</div></div>':'')+(country?'<div class="gc-voice-location">'+profileCountryMarkup(country,locale)+'</div>':'')+'</div></div>';
}
export function voiceHeading({id,title,locale,closeHtml}){
 return '<header class="gc-dialog-head gc-voice-heading"><div><p>'+e(t(locale,'students'))+'</p><h2 id="'+e(id)+'">'+e(title)+'</h2></div>'+closeHtml+'</header>';
}

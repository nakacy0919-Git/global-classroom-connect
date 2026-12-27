import {facebookCountries, listedMembers} from './OfficialFacebookCountries.js';
import {countryInsightsCopy} from './OfficialFacebookCountryLocales.js';

// Manually confirmed Facebook group total. Update both fields together only
// when the administrator supplies a new count; never advance the date automatically.
export const facebookCommunitySnapshot = Object.freeze({
  members: 7777,
  confirmedOn: '2026-12-27',
});

const labels = {
  en: ['Facebook Community Members', 'As of {date}'],
  ja: ['Facebookコミュニティ メンバー', '{date}現在'],
  ko: ['Facebook 커뮤니티 회원', '{date} 기준'],
  vi: ['Thành viên cộng đồng Facebook', 'Tính đến {date}'],
  id: ['Anggota komunitas Facebook', 'Per {date}'],
  es: ['Miembros de la comunidad de Facebook', 'Al {date}'],
  pt: ['Membros da comunidade do Facebook', 'Em {date}'],
  zh: ['Facebook 社群成员', '截至{date}'],
  'zh-TW': ['Facebook 社群成員', '截至{date}'],
  my: ['Facebook အသိုင်းအဝိုင်း အဖွဲ့ဝင်များ', '{date} အထိ'],
  th: ['สมาชิกชุมชน Facebook', 'ณ วันที่ {date}'],
  ne: ['Facebook समुदायका सदस्यहरू', '{date} सम्म'],
  ru: ['Участники сообщества Facebook', 'На {date}'],
  ta: ['Facebook சமூக உறுப்பினர்கள்', '{date} நிலவரப்படி'],
  hi: ['Facebook समुदाय के सदस्य', '{date} तक'],
  ar: ['أعضاء مجتمع Facebook', 'حتى {date}'],
  hy: ['Facebook համայնքի անդամներ', '{date} դրությամբ'],
  el: ['Μέλη κοινότητας Facebook', 'Στις {date}'],
  tr: ['Facebook topluluğu üyeleri', '{date} itibarıyla'],
  fil: ['Mga miyembro ng komunidad sa Facebook', 'Hanggang {date}'],
  ms: ['Ahli komuniti Facebook', 'Setakat {date}'],
  fr: ['Membres de la communauté Facebook', 'Au {date}'],
};

const esc = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const countFormat = new Intl.NumberFormat('en-US');

export function facebookCommunityCopy(locale = 'en', snapshot = facebookCommunitySnapshot) {
  const [label, asOf] = labels[locale] || labels.en;
  const date = new Intl.DateTimeFormat(labels[locale] ? locale : 'en', {
    year: 'numeric', month: 'short', day: 'numeric', calendar: 'gregory', timeZone: 'UTC',
  }).format(new Date(snapshot.confirmedOn + 'T12:00:00Z'));
  return { label, count: countFormat.format(snapshot.members), date: asOf.replace('{date}',date), confirmedOn:snapshot.confirmedOn };
}

export const unlistedMembers = facebookCommunitySnapshot.members - listedMembers;
export function communityShare(count, locale='en') {
  return new Intl.NumberFormat(locale, {style:'percent', minimumFractionDigits:2, maximumFractionDigits:2}).format(count/facebookCommunitySnapshot.members);
}

const insights = locale => countryInsightsCopy[locale] || countryInsightsCopy.en;
function regionName(locale, code) {
  return new Intl.DisplayNames([locale || 'en'], {type:'region'}).of(code);
}
function flag(code, flagAsset, label='') {
  return '<img class="gc-community-flag" src="'+esc(flagAsset(code))+'" alt="'+esc(label)+'" width="32" height="24" decoding="async">';
}

export function facebookCommunityCard(locale, href, iconSrc, flagAsset) {
  const copy = facebookCommunityCopy(locale);
  const [regions, view] = insights(locale);
  const preview = facebookCountries.slice(0,12).map(([code])=>flag(code,flagAsset)).join('');
  return '<div class="gc-community-summary">'
    +'<button type="button" class="gc-facebook-community" data-gc-facebook-community aria-haspopup="dialog" aria-controls="gc-community-dialog" aria-label="'+esc(copy.count+' · '+copy.label+' · '+copy.date+' · '+view)+'">'
    +'<img class="gc-facebook-community-icon" src="'+esc(iconSrc)+'" alt="" width="52" height="52" decoding="async">'
    +'<span class="gc-facebook-community-count" aria-hidden="true" data-gc-facebook-count>'+esc(copy.count)+'</span>'
    +'<span class="gc-facebook-community-info" dir="auto"><span class="gc-facebook-community-label">'+esc(copy.label)+'</span>'
    +'<time datetime="'+esc(copy.confirmedOn)+'">'+esc(copy.date)+'</time></span>'
    +'<svg class="gc-facebook-community-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button>'
    +'<button type="button" class="gc-community-reach" data-gc-facebook-community aria-haspopup="dialog" aria-controls="gc-community-dialog" aria-label="'+esc(facebookCountries.length+' '+regions+' · '+view)+'">'
    +'<span class="gc-community-reach-title"><strong>'+facebookCountries.length+'</strong> '+esc(regions)+'</span>'
    +'<span class="gc-community-preview" aria-hidden="true">'+preview+'</span>'
    +'<span class="gc-community-view">'+esc(view)+' <span aria-hidden="true">›</span></span></button></div>';
}

export function facebookCommunityDialog(locale, href, flagAsset) {
  const copy = facebookCommunityCopy(locale);
  const [regions, view, title, members, share, search, other, note, visit, close, empty] = insights(locale);
  const row = (code,count) => {
    const name = code ? regionName(locale,code) : other;
    const keywords = code ? [code,name,regionName('en',code)].join(' ') : other;
    const percentage = count/facebookCommunitySnapshot.members*100;
    return '<tr data-gc-community-row data-search="'+esc(keywords.toLocaleLowerCase())+'">'
      +'<th scope="row"><span class="gc-community-country">'+(code?flag(code,flagAsset):'<span class="gc-community-flag gc-community-other" aria-hidden="true">…</span>')+'<span>'+esc(name)+'</span></span></th>'
      +'<td class="gc-community-numeric">'+countFormat.format(count)+'</td>'
      +'<td class="gc-community-share"><span>'+esc(communityShare(count,locale))+'</span><span class="gc-community-track" aria-hidden="true"><i style="width:'+percentage.toFixed(4)+'%"></i></span></td></tr>';
  };
  return '<dialog id="gc-community-dialog" class="gc-detail-dialog gc-community-dialog" aria-labelledby="gc-community-title">'
    +'<header class="gc-community-dialog-head"><div><h2 id="gc-community-title">'+esc(title)+'</h2><time datetime="'+copy.confirmedOn+'">'+esc(copy.date)+'</time></div>'
    +'<button class="gc-dialog-close" type="button" data-gc-community-close aria-label="'+esc(close)+'">×</button></header>'
    +'<div class="gc-community-dialog-body"><div class="gc-community-dialog-stats"><div><strong>'+copy.count+'</strong><span>'+esc(copy.label)+'</span></div><div><strong>'+facebookCountries.length+'</strong><span>'+esc(regions)+'</span></div></div>'
    +'<p class="gc-community-note">'+esc(note)+'</p>'
    +'<label class="gc-community-search"><span>'+esc(search)+'</span><input type="search" data-gc-community-search placeholder="'+esc(search)+'"></label>'
    +'<table class="gc-community-table"><thead><tr><th scope="col">'+esc(regions)+'</th><th scope="col">'+esc(members)+'</th><th scope="col">'+esc(share)+'</th></tr></thead><tbody>'
    +facebookCountries.map(([code,count])=>row(code,count)).join('')+row(null,unlistedMembers)
    +'</tbody></table><p data-gc-community-empty hidden role="status">'+esc(empty)+'</p>'
    +'<a class="gc-button gc-outline gc-community-visit" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(visit)+'</a></div></dialog>';
}

export function bindFacebookCommunity(root) {
  const dialog = root.querySelector('#gc-community-dialog');
  if (!dialog) return;
  const search = dialog.querySelector('[data-gc-community-search]');
  const rows = [...dialog.querySelectorAll('[data-gc-community-row]')];
  const empty = dialog.querySelector('[data-gc-community-empty]');
  let opener = null;
  const filter = () => {
    const query = search.value.trim().toLocaleLowerCase();
    let matches = 0;
    for(const row of rows) {
      row.hidden = !row.dataset.search.includes(query);
      if(!row.hidden) matches++;
    }
    empty.hidden = matches !== 0;
  };
  search.addEventListener('input',filter);
  root.querySelectorAll('[data-gc-facebook-community]').forEach(button=>button.addEventListener('click',()=>{
    opener = button;
    if (!dialog.open) {
      search.value = ''; filter(); dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector('[data-gc-community-close]').focus();
    }
  }));
  dialog.querySelector('[data-gc-community-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) dialog.close();
  });
  dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
}

export function animateFacebookCommunity(root) {
  const count = root.querySelector('[data-gc-facebook-count]');
  if (!count || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = facebookCommunitySnapshot.members;
  const duration = 850, start = performance.now();
  const tick = now => {
    if (!count.isConnected) return;
    const p = Math.min(1, Math.max(0,(now-start)/duration));
    count.textContent = countFormat.format(Math.round(target*(1-Math.pow(1-p,3))));
    if (p<1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}


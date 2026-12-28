import {facebookCountries, listedMembers, communityContinents, communityContinentFor} from './OfficialFacebookCountries.js';
import {countryInsightsCopy} from './OfficialFacebookCountryLocales.js';

// Manually confirmed Facebook group total. Update both fields together only
// when the administrator supplies a new count; never advance the date automatically.
export const facebookCommunitySnapshot = Object.freeze({
  members: 7790,
  confirmedOn: '2026-12-29',
});

// Country counts are a separate dated report; keep the original denominator until fresh insights arrive.
export const facebookCountrySnapshot = Object.freeze({members:7777,confirmedOn:'2026-12-27'});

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

export const unlistedMembers = facebookCountrySnapshot.members - listedMembers;
export function communityShare(count, locale='en') {
  return new Intl.NumberFormat(locale, {style:'percent', minimumFractionDigits:2, maximumFractionDigits:2}).format(count/facebookCountrySnapshot.members);
}

const insights = locale => countryInsightsCopy[locale] || countryInsightsCopy.en;
function regionName(locale, code) {
  return new Intl.DisplayNames([locale || 'en'], {type:'region'}).of(code);
}
// Fisher–Yates sampling without replacement; injection makes the random choice testable.
export function randomCommunityFlags(random=Math.random, pool=facebookCountries.map(([code])=>code), count=12) {
  const shuffled=[...pool];
  for(let i=shuffled.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  return shuffled.slice(0,count);
}
function flag(code, flagAsset, label='') {
  return '<img class="gc-community-flag" src="'+esc(flagAsset(code))+'" alt="'+esc(label)+'" width="32" height="24" decoding="async">';
}

export function facebookCommunityCard(locale, href, iconSrc, flagAsset) {
  const copy = facebookCommunityCopy(locale);
  const [regions, view] = insights(locale);
  const preview = randomCommunityFlags().map(code=>flag(code,flagAsset)).join('');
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
  const copy = facebookCommunityCopy(locale, facebookCountrySnapshot);
  const [regions, view, title, members, share, search, other, note, visit, close, empty] = insights(locale);
  const tile = (code,count) => {
    const name=regionName(locale,code);
    const keywords=[code,name,regionName('en',code)].join(' ');
    const percent=communityShare(count,locale);
    const description=name+' · '+countFormat.format(count)+' '+members+' · '+percent;
    return '<li class="gc-community-tile" data-gc-community-row data-code="'+code+'" data-continent="'+communityContinentFor(code)+'" data-search="'+esc(keywords.toLocaleLowerCase())+'" title="'+esc(description)+'">'
      +flag(code,flagAsset)
      +'<span class="gc-community-tile-name">'+esc(name)+'</span>'
      +'<span class="gc-community-tile-stats"><strong>'+esc(percent)+'</strong><span class="gc-community-tile-members" aria-label="'+esc(countFormat.format(count)+' '+members)+'">'+countFormat.format(count)+'</span></span></li>';
  };
  const filterButton=(region,count,label,active=false)=>'<button type="button" class="gc-community-continent" data-gc-community-continent="'+region+'" aria-pressed="'+active+'">'+esc(label)+' <span>'+count+'</span></button>';
  const continentButtons=filterButton('all',facebookCountries.length,regionName(locale,'001'),true)+communityContinents.map(({region,codes})=>filterButton(region,codes.length,regionName(locale,region))).join('');
  return '<dialog id="gc-community-dialog" class="gc-detail-dialog gc-community-dialog" aria-labelledby="gc-community-title">'
    +'<header class="gc-community-dialog-head"><div class="gc-community-dialog-title"><h2 id="gc-community-title">'+esc(title)+'</h2><time datetime="'+copy.confirmedOn+'">'+esc(copy.date)+'</time></div>'
    +'<div class="gc-community-dialog-stats"><div><strong>'+copy.count+'</strong><span>'+esc(members)+'</span></div><div><strong>'+facebookCountries.length+'</strong><span>'+esc(regions)+'</span></div></div>'
    +'<button class="gc-dialog-close" type="button" data-gc-community-close aria-label="'+esc(close)+'">×</button></header>'
    +'<div class="gc-community-dialog-body"><div class="gc-community-toolbar"><div class="gc-community-continents" role="group" aria-label="'+esc(regions)+'">'+continentButtons+'</div>'
    +'<label class="gc-community-search"><span class="gc-community-visually-hidden">'+esc(search)+'</span><input type="search" data-gc-community-search placeholder="'+esc(search)+'"></label></div>'
    +'<ul class="gc-community-gallery" aria-label="'+esc(regions)+'">'+facebookCountries.map(([code,count])=>tile(code,count)).join('')+'</ul>'
    +'<p data-gc-community-empty hidden role="status">'+esc(empty)+'</p>'
    +'<footer class="gc-community-footer"><div><p class="gc-community-unlisted"><strong>'+esc(other)+'</strong> · '+countFormat.format(unlistedMembers)+' '+esc(members)+' · '+esc(communityShare(unlistedMembers,locale))+'</p><p class="gc-community-note">'+esc(note)+'</p></div>'
    +'<a class="gc-button gc-outline gc-community-visit" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(visit)+'</a></footer></div></dialog>';
}

export function bindFacebookCommunity(root) {
  const dialog = root.querySelector('#gc-community-dialog');
  if (!dialog) return;
  const search = dialog.querySelector('[data-gc-community-search]');
  const rows = [...dialog.querySelectorAll('[data-gc-community-row]')];
  const buttons = [...dialog.querySelectorAll('[data-gc-community-continent]')];
  const empty = dialog.querySelector('[data-gc-community-empty]');
  let opener = null, continent='all';
  const filter = () => {
    const query = search.value.trim().toLocaleLowerCase();
    let matches = 0;
    for(const row of rows) {
      row.hidden = (continent!=='all' && row.dataset.continent!==continent) || !row.dataset.search.includes(query);
      if(!row.hidden) matches++;
    }
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.gcCommunityContinent===continent)));
    empty.hidden = matches !== 0;
  };
  buttons.forEach(button=>button.addEventListener('click',()=>{
    continent=button.dataset.gcCommunityContinent;
    filter();
  }));
  search.addEventListener('input',filter);
  root.querySelectorAll('[data-gc-facebook-community]').forEach(button=>button.addEventListener('click',()=>{
    opener = button;
    if (!dialog.open) {
      search.value = ''; continent='all'; filter(); dialog.showModal();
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

  // Refresh the decorative ribbon every 8 seconds, with no animation or motion
  // for users who request reduced motion; a freshly rendered page still samples.
  const preview=root.querySelector('.gc-community-preview');
  if(preview && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const flagByCode=new Map(rows.map(row=>[row.dataset.code,row.querySelector('img')]));
    let previous=new Set([...preview.querySelectorAll('img')].map(img=>img.getAttribute('src')));
    const refresh=()=>{
      if(!preview.isConnected) return;
      if(!dialog.open && !document.hidden) {
        const candidates=[...flagByCode.keys()].filter(code=>!previous.has(flagByCode.get(code).getAttribute('src')));
        const images=randomCommunityFlags(Math.random,candidates).map(code=>flagByCode.get(code).cloneNode());
        preview.replaceChildren(...images);
        previous=new Set(images.map(img=>img.getAttribute('src')));
      }
      setTimeout(refresh,8000);
    };
    setTimeout(refresh,8000);
  }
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


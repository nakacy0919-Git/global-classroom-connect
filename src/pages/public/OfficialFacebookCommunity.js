// Manually confirmed Facebook group total. Update both fields together only
// when the administrator supplies a new count; never advance the date automatically.
export const facebookCommunitySnapshot = Object.freeze({
  members: 7776,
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

export function facebookCommunityCard(locale, href, iconSrc) {
  const copy = facebookCommunityCopy(locale);
  return '<a class="gc-facebook-community" data-gc-facebook-community href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(copy.count+' · '+copy.label+' · '+copy.date)+'">'
    +'<img class="gc-facebook-community-icon" src="'+esc(iconSrc)+'" alt="" width="52" height="52" decoding="async">'
    +'<span class="gc-facebook-community-count" aria-hidden="true" data-gc-facebook-count>'+esc(copy.count)+'</span>'
    +'<span class="gc-facebook-community-info" dir="auto"><span class="gc-facebook-community-label">'+esc(copy.label)+'</span>'
    +'<time datetime="'+esc(copy.confirmedOn)+'">'+esc(copy.date)+'</time></span>'
    +'<svg class="gc-facebook-community-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></a>';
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

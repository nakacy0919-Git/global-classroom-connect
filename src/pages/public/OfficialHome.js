import {profileCountryMarkup,publicCountryCode} from '../../lib/publicProfileCountries.js';
import {loadPublicTeacherEdits,publicTeacherPresentation,visiblePublicFounders,visiblePublicMembers} from './OfficialTeacherProfiles.js';
import {supabase} from '../../services/supabase.js';
import '../../styles/officialHome.css';
import ocean from '../../assets/landing-v118/ocean-islands.webp';
import hostArt from '../../assets/landing-v118/host-session.webp';
import findArt from '../../assets/landing-v118/find-session.webp';
import facilitatorArt from '../../assets/landing-v118/facilitator-host.webp';
import practiceArt from '../../assets/landing-v118/practice-english.avif';
import {getGccLanguage,setGccLanguage} from '../../lib/i18nV157.js';
import {instagram,youtube,facebook,media,founders,members,students,videos,instagramReels} from './OfficialHomeData.js';
import {locales,t,languageFlag,getOfficialLanguage,setOfficialLanguage} from './OfficialHomeLocales.js';
import {archiveVoicePresentation,loadArchiveVoiceEdits} from './OfficialStudentVoiceProfiles.js';
import {bindStudentVoices,studentVoiceCallout,publicVoiceCard} from './OfficialStudentVoices.js';
import {activityNav,milestoneMedia,activitySections,bindActivities} from './OfficialActivities.js';
import {mountOfficialNetwork} from './OfficialNetwork.js';
import {facebookCommunityCard,facebookCommunityDialog,bindFacebookCommunity,animateFacebookCommunity} from './OfficialFacebookCommunity.js';
import {orbitSlots} from './OfficialPhotoOrbit.js';
import {officialOrbitPhotos} from './OfficialOrbitPhotos.js';
import {a,aboutButton,archiveGallery,teacherGallery,archiveSections,detailDialog,bindArchiveDialogs} from './OfficialArchiveUI.js';
const esc=(x='')=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=esc;
const communityFlagFiles=import.meta.glob('../../assets/world-flags-v131/*.svg',{eager:true,query:'?url',import:'default'});
const communityFlag=code=>communityFlagFiles['../../assets/world-flags-v131/'+code.toLowerCase()+'.svg'];
const icons={
  arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/>',
  music:'<path d="M9 18V5l11-2v13M9 7l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
  play:'<path d="m9 5 12 7-12 7z" fill="currentColor" stroke="none"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4m8-4v4M3 10h18m-13 5h3m3 0h3"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
const icon=n=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>';
const link=(href,label,cls='',extra='')=>'<a class="'+cls+'" href="'+e(href)+'" '+extra+'>'+label+'</a>';
const external=(href,label,cls='')=>link(href,label,cls,'target="_blank" rel="noopener noreferrer"');
const image=(src,alt='',cls='',lazy=true)=>'<img class="'+cls+'" src="'+e(src)+'" alt="'+e(alt)+'" decoding="async" '+(lazy?'loading="lazy"':'fetchpriority="high"')+'>';
const actions=[
 {key:'host',href:'#/teacher-portal?view=create',art:hostArt,color:'blue'},
 {key:'find',href:'#/teacher-portal?view=find',art:findArt,color:'green'},
 {key:'facilitate',href:'#/teacher-portal?view=volunteer',art:facilitatorArt,color:'purple'},
 {key:'practice',href:'#/practice',art:practiceArt,color:'amber'},
];
const sectionNav=[['home','gc-home'],['about','gc-about'],['latest','gc-latest'],['students','gc-students'],['team','gc-team'],['media','gc-media']];
const state={filter:'all',query:'',expandedVideos:false,expandedTeam:true};
const tr=(locale,k)=>e(t(locale,k));
const motionLabels={
 en:['Pause animation','Play animation','Illustrative global network'],ja:['アニメーションを停止','アニメーションを再開','世界を結ぶイメージ'],ko:['애니메이션 일시 정지','애니메이션 재생','세계 연결 이미지'],vi:['Tạm dừng hiệu ứng','Phát hiệu ứng','Minh họa kết nối toàn cầu'],id:['Jeda animasi','Putar animasi','Ilustrasi jaringan global'],es:['Pausar animación','Reproducir animación','Red mundial ilustrativa'],pt:['Pausar animação','Reproduzir animação','Rede global ilustrativa'],'zh-CN':['暂停动画','播放动画','全球连接示意'],zh:['暂停动画','播放动画','全球连接示意']
};

const scrollButton=(locale,k,id,cls='')=>'<button type="button" class="'+cls+'" data-gc-scroll="'+id+'">'+tr(locale,k)+'</button>';
function videoCard(v,locale){
  const title=e(v.title);
  return '<article class="gc-video"><div class="gc-video-thumb" data-video-slot="'+v.id+'"><button type="button" class="gc-play" data-video="'+v.id+'" aria-label="'+tr(locale,'play')+': '+title+'">'+image('https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg',v.title)+'<span class="gc-play-icon">'+icon('play')+'</span></button></div><div class="gc-video-body"><span class="gc-media-type">'+tr(locale,v.category==='media'?'mediaFilter':v.category)+(v.year?' · '+v.year:'')+'</span><h3>'+title+'</h3>'+external('https://www.youtube.com/watch?v='+v.id,tr(locale,'watchYoutube'),'gc-text-link')+'</div></article>';
}
function filteredVideos(){
  const q=state.query.trim().toLowerCase();
  return videos.filter(v=>(state.filter==='all'||v.category===state.filter)&&(!q||[v.title,v.volume,v.year].join(' ').toLowerCase().includes(q)));
}
function videoList(locale){
 const list=filteredVideos(), shown=state.expandedVideos?list:list.slice(0,3);
 return shown.length?shown.map(v=>videoCard(v,locale)).join(''):'<p class="gc-empty">'+tr(locale,'noResults')+'</p>';
}
function personCard(person,locale,founder=false){
 const p=publicTeacherPresentation(person,locale);
 const role=tr(locale,p.role);
 return '<button type="button" aria-haspopup="dialog" data-gc-detail="teacher|'+e(person.name)+'" class="gc-person gc-person-open '+(founder?'gc-founder':'')+'"><div class="gc-portrait"><span aria-hidden="true">'+e(p.name.split(' ').slice(0,2).map(s=>s[0]).join(''))+'</span>'+('<img class="gc-portrait-image" data-gc-portrait="'+e(person.name)+'" alt="'+e(p.name)+'" '+(p.image?'src="'+e(p.image)+'" loading="lazy"':'hidden')+'>')+'</div><div class="gc-person-text"><span class="gc-person-role">'+role+'</span><h3 data-gc-teacher-name>'+e(p.name)+'</h3><p class="gc-country">'+profileCountryMarkup(p.country,locale)+'</p><span class="gc-detail-link">'+tr(locale,'profile')+'</span></div></button>';
}
function studentCard(entry,locale){
 const s=archiveVoicePresentation(entry,locale);
 return '<button type="button" aria-haspopup="dialog" data-gc-detail="student|'+e(entry.name)+'" class="gc-student gc-person-open"><div class="gc-student-photo">'+studentPortrait(s)+'</div><div class="gc-student-content"><h3>'+e(s.display_name)+'</h3><p class="gc-student-country">'+profileCountryMarkup(s.country,locale)+'</p>'+(s.cardSchool&&publicCountryCode(s.cardSchool)!==publicCountryCode(s.country)?'<p class="gc-student-school">'+e(s.cardSchool)+'</p>':'')+'<p>'+e(s.summary)+'</p><span class="gc-detail-link">'+a(locale,'read')+'</span></div></button>';
}
function studentPortrait(p){return p.photo?image(p.photo,p.display_name):'<span class="gc-voice-avatar">'+e(p.display_name.slice(0,1))+'</span>';}
function orbitPhotos(locale){
 return '<div class="gc-orbit-layer">'+orbitSlots(officialOrbitPhotos()).map(p=>{
   const label=(locale==='ja'&&p.ja)||p.name||t(locale,'realSession');
   return '<button type="button" aria-haspopup="dialog" aria-label="'+e(label)+'" '+(p.activity?'data-gc-activity-open':'data-gc-detail')+'="'+e(p.id)+'" data-gc-orbit-row="'+p.row+'" data-gc-orbit-index="'+p.index+'" class="gc-orbit-card'+(p.activity?' gc-orbit-scene':'')+'" tabindex="-1" style="visibility:hidden">'+image(p.src,label)+'</button>';
 }).join('')+'</div>';
}
function celestialLights(){
 // Deterministic positions avoid visual jumps on locale changes.
 const stars=Array.from({length:34},(_,i)=>{
   const x=(i*37.31+7)%100,y=(i*19.73+3)%92,sz=i%7===0?3.4:i%3===0?2.2:1.35;
   return '<i class="gc-star'+(i%7===0?' gc-star-cross':'')+'" style="--x:'+x.toFixed(1)+'%;--y:'+y.toFixed(1)+'%;--s:'+sz+'px;--d:'+(-i*.61).toFixed(2)+'s;--dur:'+(3.4+i%5*.71)+'s"></i>';
 }).join('');
 return '<div class="gc-celestial" aria-hidden="true">'+stars+'<i class="gc-meteor gc-meteor-a"></i><i class="gc-meteor gc-meteor-b"></i><i class="gc-meteor gc-meteor-c"></i></div>';
}
function markup(locale){
 const labels=motionLabels[locale]||motionLabels.en;
 const nav=sectionNav.map(([k,id])=>k==='about'?'<button type="button" data-gc-detail="about" aria-haspopup="dialog">'+tr(locale,k)+'</button>':scrollButton(locale,k,id)).join('')+activityNav(locale);
 const options=locales.map(([code,label])=>'<option value="'+code+'" '+(code===locale?'selected':'')+'>'+e(languageFlag(code)+' '+label)+'</option>').join('');
 return `<div class="gc-official" data-i18n-skip data-gc-locale="${e(locale)}" style="--gc-ocean:url('${e(ocean)}')">
 <header class="gc-header">
  <div class="gc-header-inner">
    <button class="gc-brand" data-gc-scroll="gc-home" type="button">${image(media.logo,'Global Classroom','gc-logo',false)}<span>GLOBAL<br>CLASSROOM</span></button>
    <nav class="gc-main-nav" aria-label="${tr(locale,'home')}">${nav}</nav>
    <div class="gc-header-tools">
      <label class="gc-lang gcc269-language">${icon('globe')}<select data-gc-language aria-label="Language">${options}</select></label>
      ${link('#/teacher-access',icon('user')+'<span>'+tr(locale,'teacher')+'</span>','gc-button gc-outline gc-teacher-button')}
      ${link('#/signup',tr(locale,'join'),'gc-button gc-primary gc-join-button')}
      <button class="gc-menu-button" type="button" aria-label="Menu" aria-expanded="false" data-gc-menu>${icon('menu')}</button>
    </div>
  </div>
  <nav class="gc-mobile-nav" aria-label="${tr(locale,'home')}" hidden>${nav}${link('#/teacher-access',tr(locale,'teacher'))}${link('#/login',tr(locale,'admin'))}</nav>
 </header>
 <div class="gc-content" id="gc-home">
  <section class="gc-hero" aria-labelledby="gc-hero-title">
    ${celestialLights()}
    <div class="gc-hero-inner gc-wrap">
      <div class="gc-hero-copy">
        <h1 id="gc-hero-title">${tr(locale,'hero1')}<br><span>${tr(locale,'hero2')}</span></h1>
        <p>${tr(locale,'lead')}</p>
        <div class="gc-hero-actions">${scrollButton(locale,'explore','gc-journey','gc-button gc-white')}${link('#/signup',icon('user')+' '+tr(locale,'join'),'gc-button gc-primary')}</div>
        ${facebookCommunityCard(locale,facebook,media.facebookIcon,communityFlag)}
      </div>
      <div class="gc-hero-visual">
        <div class="gc-earth-stage">
          <div class="gc-earth-glow" aria-hidden="true"></div><div class="gc-earth-aura" aria-hidden="true"></div><div class="gc-earth-rings" aria-hidden="true"><i></i><i></i><i></i></div><canvas data-gc-earth class="gc-earth-surface" aria-hidden="true"></canvas><canvas data-gc-network class="gc-earth-network" aria-hidden="true"></canvas><div class="gc-sunflare" aria-hidden="true"></div>
          ${orbitPhotos(locale)}
        </div>
      </div>
      ${link('./theme-song/index.html',icon('music')+'<strong>Unity Will Shine</strong>','gc-song')}
      <div class="gc-art-credit"><button type="button" class="gc-motion-toggle" data-gc-motion data-pause-label="${e(labels[0])}" data-play-label="${e(labels[1])}" aria-label="${e(labels[0])}" aria-pressed="false"><span data-gc-motion-symbol>Ⅱ</span></button></div>
    </div>
  </section>
  <section class="gc-action-panel gc-wrap" aria-label="Connect">
    <div class="gc-action-grid">${actions.map((a,i)=>link(a.href,'<span class="gc-action-illustration gc-banner-art gc-banner-'+i+'"></span><span class="gc-action-label">'+tr(locale,a.key)+'</span>','gc-action gc-'+a.color)).join('')}</div>
    ${link('#/connect',tr(locale,'connect'),'gc-text-link gc-connect-link')}
    ${link('#/certificates',locale==='ja'?'参加証明書':'Participation Certificates','gc-button gc-outline')}
  </section>
  <section class="gc-wrap gc-section gc-latest" id="gc-latest"><div class="gc-section-head"><div><h2>${tr(locale,'latest')}</h2><p>${tr(locale,'newsSubtitle')}</p></div></div><div class="gc-about" id="gc-about">
    <div class="gc-impact-story">
      <div class="gc-impact"><div class="gc-impact-number">150<span>+</span></div><h2>${tr(locale,'milestone')}</h2></div>
      <div class="gc-impact-rule"></div><p class="gc-impact-since">${tr(locale,'since')}</p>
      <h3 class="gc-news-title">${tr(locale,'newsTitle')}</h3><p class="gc-impact-mission">${tr(locale,'newsBody')}</p><p class="gc-news-topic">${tr(locale,'newsTopic')}</p>
      <div class="gc-about-links">${scrollButton(locale,'explore','gc-journey','gc-button gc-outline')}${aboutButton(locale)}</div>
    </div>
    ${milestoneMedia(locale)}
  </div></section>
  <section class="gc-wrap gc-upcoming" aria-labelledby="gc-upcoming-title">
    <div class="gc-calendar-icon">${icon('calendar')}</div><div class="gc-upcoming-copy"><h2 id="gc-upcoming-title">${tr(locale,'upcoming')}</h2><p>${tr(locale,'upcomingText')}</p></div><div class="gc-upcoming-actions">${link('#/teacher-portal?view=find',tr(locale,'schedule'),'gc-button gc-outline')}${link('#/signup',tr(locale,'register'),'gc-button gc-primary')}</div>
  </section>
  <section class="gc-wrap gc-feature-links">
    <article class="gc-feature-card"><div><h2>${tr(locale,'students')}</h2><p>${tr(locale,'studentLead')}</p>${scrollButton(locale,'students','gc-students','gc-button gc-outline')}</div><div class="gc-feature-photo">${students.slice(0,2).map(s=>studentPortrait(archiveVoicePresentation(s,locale))).join('')}</div></article>
    <article class="gc-feature-card"><div><h2>${tr(locale,'team')}</h2><p>${tr(locale,'teamLead')}</p>${scrollButton(locale,'team','gc-team','gc-button gc-outline')}</div><div class="gc-feature-team">${visiblePublicFounders().slice(0,4).map(p=>publicTeacherPresentation(p,locale)).filter(p=>p.image).map(p=>image(p.image,p.name)).join('')}</div></article>
  </section>
  <section class="gc-student-section" id="gc-students">
    <div class="gc-wrap gc-section">
      <div class="gc-section-head"><div><h2>${tr(locale,'students')}</h2><p>${tr(locale,'studentLead')}</p></div></div>
      <div class="gc-student-grid" data-gc-student-grid>${students.map(s=>studentCard(s,locale)).join('')}</div>
      <div class="gc-student-cta-grid">${studentVoiceCallout(locale)}
      <div class="gc-award"><span class="gc-award-medallion" aria-hidden="true">★</span><div><h3>${tr(locale,'awardTitle')}</h3><p>${tr(locale,'awardText')}</p></div><button class="gc-button gc-outline" type="button" data-gc-awards>${tr(locale,'awards')}</button></div></div>
    </div>
  </section>
  <section class="gc-wrap gc-section gc-team" id="gc-team">
    <div class="gc-section-head"><div><h2>${tr(locale,'team')}</h2><p>${tr(locale,'teamLead')}</p></div></div>
    <h3 class="gc-group-title">${tr(locale,'founderHeading')}</h3><div class="gc-founder-grid">${visiblePublicFounders().map(p=>personCard(p,locale,true)).join('')}</div>
    <h3 class="gc-group-title">${tr(locale,'memberHeading')}</h3><div class="gc-member-grid" data-gc-member-grid>${visiblePublicMembers().map(p=>personCard(p,locale)).join('')}</div>
    
    ${teacherGallery(locale)}
  </section>
  ${activitySections(locale)}
    <section class="gc-wrap gc-section gc-journey" id="gc-journey">
    <div class="gc-section-head"><div><span class="gc-eyebrow">2020 — ${new Date().getFullYear()}</span><h2>${tr(locale,'journey')}</h2><p>${tr(locale,'archiveLead')}</p></div>${external(youtube+'/videos',tr(locale,'allVideos'),'gc-text-link')}</div>
    <div class="gc-filters"><div class="gc-filter-tabs" role="group" aria-label="${tr(locale,'all')}">${[['all','all'],['sessions','sessions'],['awards','awards'],['media','mediaFilter']].map(([value,k])=>'<button type="button" data-gc-filter="'+value+'" aria-pressed="'+(state.filter===value)+'">'+tr(locale,k)+'</button>').join('')}</div><input data-gc-search type="search" aria-label="${tr(locale,'search')}" placeholder="${tr(locale,'search')}" value="${e(state.query)}"></div>
    <div class="gc-video-grid" data-gc-video-grid>${videoList(locale)}</div>
    <div class="gc-more"><button type="button" class="gc-button gc-outline" data-gc-more-videos ${filteredVideos().length<=3?'hidden':''}>${tr(locale,state.expandedVideos?'less':'more')}</button></div>
  </section>

  ${archiveSections(locale)}
  <section class="gc-social-section" id="gc-media"><div class="gc-wrap gc-section">
    <div class="gc-section-head"><div><h2>${tr(locale,'media')}</h2><p>${tr(locale,'socialText')}</p></div></div>
    <div class="gc-social-grid">
      <article class="gc-social-card gc-instagram"><div class="gc-social-identity">${image(media.instagramIcon,'Instagram')}<div><strong>Instagram</strong><span>@global_classroom_official</span></div></div><div class="gc-social-collage">${image(media.session,tr(locale,'realSession'))}${image(media.sriLanka,tr(locale,'realSession'))}</div><div class="gc-social-controls">${external(instagram,tr(locale,'instagram'),'gc-button gc-ig-button')}${external(instagram+'reels/',tr(locale,'reels'),'gc-text-link')}</div></article>
      <article class="gc-social-card gc-youtube"><div class="gc-social-identity"><span class="gc-youtube-icon">${icon('youtube')}</span><div><strong>YouTube</strong><span>Animation English</span></div></div><div class="gc-social-collage gc-youtube-thumbs">${videos.slice(0,2).map(v=>external('https://www.youtube.com/watch?v='+v.id,image('https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg',v.title)+ '<span class="gc-social-play">'+icon('play')+'</span>')).join('')}</div><div class="gc-social-controls">${external(youtube+'/videos',tr(locale,'allVideos'),'gc-button gc-yt-button')}</div></article>
    </div>
  </div></section>
 </div>
 <footer class="gc-footer"><div class="gc-wrap gc-footer-inner">
  <button class="gc-brand gc-footer-brand" type="button" data-gc-scroll="gc-home">${image(media.logo,'Global Classroom')}<span>GLOBAL<br>CLASSROOM</span></button>
  <div class="gc-footer-links">${scrollButton(locale,'latest','gc-latest')}${scrollButton(locale,'journey','gc-journey')}${scrollButton(locale,'contact','gc-contact')}${link('#/login',tr(locale,'admin'))}</div>
  <div class="gc-footer-social">${external(instagram,image(media.instagramIcon,'Instagram'))}${external(youtube,icon('youtube'))}${external(facebook,image(media.facebookIcon,'Facebook'))}</div>
  <p>Global Classroom · ${tr(locale,'since')}</p>
 </div></footer>
 ${detailDialog()}
 ${facebookCommunityDialog(locale,facebook,communityFlag)}
 </div>`;
}
export async function OfficialHome(){await Promise.allSettled([loadPublicTeacherEdits(supabase),loadArchiveVoiceEdits(supabase)]);return markup(getOfficialLanguage());}
export function bindOfficialHome(){
 const root=document.querySelector('.gc-official'); if(!root||root.dataset.bound)return;
 root.dataset.bound='1'; let locale=getOfficialLanguage(); document.documentElement.lang=locale;
 const refreshTeacherCards=()=>{
  if(!root.isConnected)return;
  for(const person of [...visiblePublicFounders(),...visiblePublicMembers()]){
   const p=publicTeacherPresentation(person,locale);
   root.querySelectorAll('[data-gc-portrait]').forEach(img=>{
    if(img.dataset.gcPortrait!==person.name)return;
    if(p.image){if(img.getAttribute('src')!==p.image)img.src=p.image;img.hidden=false;}else{img.removeAttribute('src');img.hidden=true;}
    img.alt=p.name;
    const card=img.closest('.gc-person');const heading=card?.querySelector('[data-gc-teacher-name]');if(heading)heading.textContent=p.name;
    const initials=img.parentElement.querySelector('span');if(initials)initials.textContent=p.name.split(' ').slice(0,2).map(x=>x[0]).join('');
   });
  }
 };
 for(const p of visiblePublicMembers().filter(p=>p.photoPath&&!p.image)){supabase?.storage.from('teacher-photos').createSignedUrl(p.photoPath,3600).then(({data,error})=>{if(error||!data?.signedUrl)return;p.image=data.signedUrl;refreshTeacherCards();}).catch(()=>{});}
 const stopNetwork=mountOfficialNetwork(root);
 animateFacebookCommunity(root);
 bindFacebookCommunity(root);
 bindArchiveDialogs(root,locale);
 bindStudentVoices(root,locale);
 bindActivities(root,locale);
 const updateVideoGrid=()=>{
   root.querySelector('[data-gc-video-grid]').innerHTML=videoList(locale);
   const more=root.querySelector('[data-gc-more-videos]');
   more.hidden=filteredVideos().length<=3;more.textContent=t(locale,state.expandedVideos?'less':'more');
   root.querySelectorAll('[data-gc-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gcFilter===state.filter)));
 };
 const scrollTo=(id)=>{const section=root.querySelector('#'+id); if(section){section.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}};
 root.addEventListener('error',(ev)=>{ if(ev.target instanceof HTMLImageElement) ev.target.classList.add('gc-image-error');},true);
 root.addEventListener('click',ev=>{
   const item=ev.target.closest('button'); if(!item)return;
   if(item.hasAttribute('data-gc-scroll')){scrollTo(item.dataset.gcScroll);const nav=root.querySelector('.gc-mobile-nav');nav.hidden=true;root.querySelector('[data-gc-menu]').setAttribute('aria-expanded','false');}
   if(item.hasAttribute('data-gc-menu')){const nav=root.querySelector('.gc-mobile-nav');nav.hidden=!nav.hidden;item.setAttribute('aria-expanded',String(!nav.hidden));}
   if(item.hasAttribute('data-gc-filter')){state.filter=item.dataset.gcFilter;state.expandedVideos=false;updateVideoGrid();}
   if(item.hasAttribute('data-gc-more-videos')){state.expandedVideos=!state.expandedVideos;updateVideoGrid();if(!state.expandedVideos)scrollTo('gc-journey');}
   if(item.hasAttribute('data-gc-awards')){state.filter='awards';state.query='';state.expandedVideos=false;root.querySelector('[data-gc-search]').value='';updateVideoGrid();scrollTo('gc-journey');}
   if(item.hasAttribute('data-gc-more-team')){state.expandedTeam=!state.expandedTeam;root.querySelector('[data-gc-member-grid]').innerHTML=visiblePublicMembers().map(p=>personCard(p,locale)).join('');item.textContent=t(locale,state.expandedTeam?'less':'more')+' ('+visiblePublicMembers().length+')';if(!state.expandedTeam)scrollTo('gc-team');}
   if(item.hasAttribute('data-video')){const v=videos.find(v=>v.id===item.dataset.video);if(!v)return;const slot=item.parentElement;const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&playsinline=1';iframe.title=v.title;iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';slot.replaceChildren(iframe);}
 });
 root.querySelector('[data-gc-search]').addEventListener('input',ev=>{state.query=ev.target.value;state.expandedVideos=false;updateVideoGrid();});
 root.querySelector('[data-gc-language]').addEventListener('change',ev=>{
   const y=window.scrollY;stopNetwork();locale=setOfficialLanguage(ev.target.value);root.outerHTML=markup(locale);bindOfficialHome();window.scrollTo(0,y);document.querySelector('[data-gc-language]')?.focus({preventScroll:true});
 });
}


import {activities,asset,categories,specialDetails,rooms,albums,galleryVideos,winnieSource,localAlbumCover} from './OfficialActivitiesData.js';
import {act} from './OfficialActivitiesLocales.js';
import {t} from './OfficialHomeLocales.js';
import {community} from './OfficialCommunityLocales.js';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=(l,k)=>e(act(l,k));
const tr=(l,k)=>e(t(l,k));
const lang=l=>l==='ja'?1:0;
const title=(l,r)=>e(l==='ja'?r.ja:r.en);
const date=(l,d)=>d?new Intl.DateTimeFormat(l==='zh'?'zh-CN':l,{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z')):'';
const img=(src,alt,cls='')=>'<img src="'+e(src)+'" alt="'+e(alt)+'" loading="lazy" decoding="async" class="'+cls+'">';
const ext=(url,txt,cls='gc-text-link')=>'<a href="'+e(url)+'" class="'+cls+'" target="_blank" rel="noopener noreferrer">'+txt+'</a>';
const button=(id,contents,cls='gc-library-card')=>'<button type="button" class="'+cls+'" data-gc-activity-open="'+e(id)+'" aria-haspopup="dialog">'+contents+'</button>';
const filters={tab:'flyers',year:'all',cat:'all',query:'',limit:6};
const options=(opts,value)=>opts.map(([id,name])=>'<option value="'+e(id)+'" '+(value===id?'selected':'')+'>'+e(name)+'</option>').join('');
function posterCard(l,r){
 return button('vol|'+r.vol,'<div class="gc-library-thumb">'+img(r.image,r.en)+'<span class="gc-library-tag">Vol. '+r.vol+'</span></div><div class="gc-library-card-copy"><span class="gc-library-meta">'+e(date(l,r.date))+' · '+e(categories[r.cat][lang(l)])+'</span><h3>'+title(l,r)+'</h3><span class="gc-text-link">'+tr(l,'read')+'</span></div>');
}
function albumCard(l,a){
 const name=a[2+lang(l)];
 return button('album|'+a[0],'<div class="gc-library-thumb gc-album-cover"><span class="gc-album-placeholder" aria-hidden="true">▧</span>'+img(localAlbumCover(a[0]),name)+'</div><div class="gc-library-card-copy"><span class="gc-library-meta">'+e(date(l,a[1]))+'</span><h3>'+e(name)+'</h3><span class="gc-text-link">'+e(community(l,4))+'</span></div>','gc-library-card gc-library-album');
}
function videoCard(l,v){
 const name=v[2+lang(l)];
 return button('video|'+v[0],'<div class="gc-library-thumb">'+img('https://i.ytimg.com/vi/'+v[0]+'/hqdefault.jpg',name)+'<span class="gc-library-play" aria-hidden="true">▶</span></div><div class="gc-library-card-copy"><span class="gc-library-meta">YouTube'+(v[1]?' · '+v[1]:'')+'</span><h3>'+e(name)+'</h3><span class="gc-text-link">'+tr(l,'play')+'</span></div>');
}
function list(){
 const q=filters.query.trim().toLocaleLowerCase(), match=(...parts)=>!q||parts.join(' ').toLocaleLowerCase().includes(q);
 if(filters.tab==='albums')return albums.filter(a=>(filters.year==='all'||a[1].startsWith(filters.year))&&match(...a.slice(1)));
 if(filters.tab==='videos')return galleryVideos.filter(v=>(filters.year==='all'||v[1]===filters.year)&&match(...v.slice(1)));
 return activities.filter(r=>(filters.year==='all'||r.date.startsWith(filters.year))&&(filters.cat==='all'||r.cat===filters.cat)&&match(r.vol,r.en,r.ja,r.cat,r.date,...r.questions,...r.questionsJa));
}
function renderCards(l){
 const rows=list(),card=filters.tab==='albums'?albumCard:filters.tab==='videos'?videoCard:posterCard;
 return rows.length?rows.slice(0,filters.limit).map(r=>card(l,r)).join(''):'<p class="gc-empty">'+tr(l,'noResults')+'</p>';
}
export function activityNav(l){return '<button type="button" data-gc-scroll="gc-library">'+label(l,'library')+'</button>'}
export function milestoneMedia(l){
 return '<div class="gc-milestone-media"><div class="gc-milestone-poster">'+button('vol|150',img(asset('vol-150'),label(l,'poster')),'gc-milestone-image')+'</div><div class="gc-milestone-small">'+button('image|session-150',img(asset('session-150'),label(l,'snapshot'))+'<span>'+label(l,'snapshot')+' · 2026-12-26</span>','gc-milestone-image gc-snapshot')+button('image|online-mate-150',img(asset('online-mate-150'),'Online Mate')+'<span>Online Mate</span>','gc-milestone-image gc-snapshot')+'</div></div>';
}
export function activitySections(l){
 return `<section class="gc-mate-section" id="gc-mate"><div class="gc-wrap gc-section gc-mate-inner">
 <div class="gc-mate-content"><div class="gc-mate-name">Online Mate</div><h2>${label(l,'mateTitle')}</h2><p>${label(l,'mateBody')}</p><button type="button" data-gc-activity-open="image|online-mate-150" class="gc-button gc-outline" aria-haspopup="dialog">${label(l,'lineup')}</button>
 <div class="gc-mate-rooms">${rooms.slice(0,6).map(r=>'<span>'+e(r[1+lang(l)])+'</span>').join('')}<span>+9</span></div></div>
 ${button('image|online-mate-150',img(asset('online-mate-150'),'Online Mate — Breakout Lineups')+'<span>'+label(l,'lineup')+'</span>','gc-mate-poster')}
 </div></section>
 <section class="gc-wrap gc-section gc-library" id="gc-library"><div class="gc-section-head"><div><h2>${label(l,'recent')}</h2><p>${label(l,'library')} · 2020–2026</p></div></div>
 <div class="gc-library-controls"><div class="gc-library-tabs" role="group" aria-label="${label(l,'library')}">${[['flyers',activities.length],['albums',albums.length+1],['videos',galleryVideos.length]].map(([k,n])=>'<button type="button" data-gc-library-tab="'+k+'" aria-pressed="'+(filters.tab===k)+'">'+label(l,k)+' <span>'+n+'</span></button>').join('')}</div>
 <div class="gc-library-filters"><select data-gc-library-year aria-label="${label(l,'allYears')}"></select><select data-gc-library-cat aria-label="${label(l,'allTopics')}"></select><input type="search" data-gc-library-search placeholder="${tr(l,'search')}" aria-label="${tr(l,'search')}" value="${e(filters.query)}"></div></div>
 <div class="gc-library-grid" data-gc-library-grid>${renderCards(l)}</div><div class="gc-library-bottom"><button type="button" class="gc-button gc-outline" data-gc-library-more>${tr(l,'more')}</button><span data-gc-library-source hidden></span></div></section>
 <dialog class="gc-detail-dialog gc-activity-dialog" aria-labelledby="gc-activity-title" aria-modal="true"><div data-gc-activity-frame></div></dialog>`;
}
function detail(l,key){
 const [kind,id]=key.split('|');
 let h='',sub='',body='';
 if(kind==='vol'){
  const r=activities.find(r=>r.vol===Number(id));if(!r)return '';
  h=title(l,r);sub='Vol. '+r.vol+' · '+e(date(l,r.date))+' · 21:00–22:00 JST';
  const qs=l==='ja'?r.questionsJa:r.questions;
  body='<div class="gc-activity-detail-grid"><div><figure class="gc-detail-poster">'+img(r.image,r.en)+'</figure>'+ext(r.image,label(l,'poster'))+(r.vol===150?'<button type="button" class="gc-subimage" data-gc-activity-open="image|session-150">'+img(asset('session-150'),label(l,'snapshot'))+'<span>'+label(l,'snapshot')+'</span></button>':'')+'</div><div>'+(specialDetails[r.vol]?'<p>'+e(specialDetails[r.vol][lang(l)])+'</p>':'')+(qs.length?'<h3>'+label(l,'questions')+'</h3><ol class="gc-discussion-questions">'+qs.map(q=>'<li>'+e(q)+'</li>').join('')+'</ol>':'')+'<div class="gc-reflection"><h3>'+label(l,'reflection')+'</h3><p>'+e(l==='ja'?r.reflectJa:r.reflect)+'</p></div>'+(r.vol===149||r.vol===150?'<button type="button" class="gc-button gc-outline" data-gc-activity-open="image|online-mate-150">Online Mate · '+label(l,'lineup')+'</button>':'')+'</div></div>';
  if(l!=='en'&&l!=='ja')body+='<p class="gc-dialog-note" lang="en">Original session questions and example reflections are provided in English; Japanese is available using the site language selector.</p>';
 } else if(kind==='image'){
  if(!['session-150','online-mate-150','vol-150'].includes(id))return '';
  h=id==='session-150'?label(l,'snapshot'):id==='online-mate-150'?'Online Mate — '+label(l,'lineup'):label(l,'poster');sub='Vol. 150 · 2026-12-26';
  body='<figure class="gc-detail-poster gc-detail-full">'+img(asset(id),h)+'</figure>';
  if(id==='online-mate-150')body+='<p>'+label(l,'mateBody')+'</p><div class="gc-room-lineup">'+rooms.map(r=>'<div><strong>'+e(r[0])+'</strong><span>'+e(r[1+lang(l)])+'</span></div>').join('')+'</div>';
 } else if(kind==='album'){
  const a=albums.find(a=>a[0]===id);if(!a)return '';
  h=e(a[2+lang(l)]);sub=e(date(l,a[1]));body='<figure class="gc-detail-poster gc-detail-full">'+img(localAlbumCover(a[0]),h)+'</figure>';
 } else if(kind==='video'){
  const v=galleryVideos.find(v=>v[0]===id);if(!v)return '';
  h=e(v[2+lang(l)]);sub=e(v[1]);
  body='<div class="gc-activity-video"><iframe src="https://www.youtube-nocookie.com/embed/'+e(v[0])+'?autoplay=1&playsinline=1" title="'+h+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'+ext('https://www.youtube.com/watch?v='+v[0],tr(l,'watchYoutube'),'gc-button gc-outline');
 } else return '';
 return '<div class="gc-dialog-head"><div><h2 id="gc-activity-title">'+h+'</h2><p>'+sub+'</p></div><button type="button" class="gc-dialog-close" data-gc-activity-close aria-label="'+tr(l,'close')+'" autofocus>×</button></div><div class="gc-activity-dialog-body">'+body+'</div>';
}
export function bindActivities(root,l){
 const dialog=root.querySelector('[aria-labelledby="gc-activity-title"]'), frame=dialog?.querySelector('[data-gc-activity-frame]'), section=root.querySelector('#gc-library');
 if(!dialog||!section)return;
 const grid=section.querySelector('[data-gc-library-grid]'), year=section.querySelector('[data-gc-library-year]'), cat=section.querySelector('[data-gc-library-cat]'), search=section.querySelector('[data-gc-library-search]'),more=section.querySelector('[data-gc-library-more]'),source=section.querySelector('[data-gc-library-source]');
 let opener=null;
 function update(){
  const years=[...new Set((filters.tab==='albums'?['2026',...albums.map(a=>a[1].slice(0,4))]:filters.tab==='videos'?galleryVideos.map(v=>v[1]):activities.map(r=>r.date.slice(0,4))).filter(Boolean))].sort().reverse();
  year.innerHTML=options([['all',act(l,'allYears')],...years.map(v=>[v,v])],filters.year);
  cat.hidden=filters.tab!=='flyers';cat.innerHTML=options([['all',act(l,'allTopics')],...Object.entries(categories).map(([k,v])=>[k,v[lang(l)]])],filters.cat);
  section.querySelectorAll('[data-gc-library-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gcLibraryTab===filters.tab)));
  const showSnapshot=filters.tab==='albums'&&(filters.year==='all'||filters.year==='2026')&&(!filters.query||('150 2026 12 26 session snapshot 集合写真 交流'.includes(filters.query.toLowerCase())));
  grid.innerHTML=(showSnapshot?button('image|session-150','<div class="gc-library-thumb">'+img(asset('session-150'),label(l,'snapshot'))+'</div><div class="gc-library-card-copy"><span class="gc-library-meta">2026-12-26 · Vol. 150</span><h3>'+label(l,'snapshot')+'</h3><span class="gc-text-link">'+tr(l,'read')+'</span></div>'):'')+(list().length?renderCards(l):showSnapshot?'':renderCards(l));
  more.hidden=list().length<=filters.limit;more.textContent=t(l,'more')+' ('+Math.min(filters.limit,list().length)+' / '+list().length+')';
  source.hidden=filters.tab!=='videos';source.innerHTML=filters.tab==='videos'?ext(winnieSource+'videio-gallery',label(l,'source')):'';
 }
 root.addEventListener('click',ev=>{
  const open=ev.target.closest('[data-gc-activity-open]');
  if(open){const html=detail(l,open.dataset.gcActivityOpen);if(!html)return;if(!dialog.open)opener=open;frame.innerHTML=html;if(!dialog.open)dialog.showModal();else frame.querySelector('[data-gc-activity-close]')?.focus();return;}
  if(ev.target===dialog||ev.target.closest('[data-gc-activity-close]')){if(dialog.open)dialog.close();return;}
  const tab=ev.target.closest('[data-gc-library-tab]');if(tab){filters.tab=tab.dataset.gcLibraryTab;filters.year=filters.cat='all';filters.query='';search.value='';filters.limit=6;update();}
  if(ev.target.closest('[data-gc-library-more]')){filters.limit+=6;update();}
 });
 dialog.addEventListener('close',()=>{frame.replaceChildren();const target=opener?.classList.contains('gc-orbit-card')&&(opener.tabIndex<0||getComputedStyle(opener).visibility!=='visible')?root.querySelector('[data-gc-motion]'):opener;target?.focus({preventScroll:true});});
 year.addEventListener('change',()=>{filters.year=year.value;filters.limit=6;update()});cat.addEventListener('change',()=>{filters.cat=cat.value;filters.limit=6;update()});
 search.addEventListener('input',()=>{filters.query=search.value;filters.limit=6;update()});
 update();
}

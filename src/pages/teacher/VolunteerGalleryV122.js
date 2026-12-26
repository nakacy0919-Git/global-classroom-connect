import '../../styles/volunteerGalleryV122.css';
import {volunteerGalleryV122} from '../../services/volunteerGalleryV122.js';
import {signedTeacherPhotoV116} from '../../services/teacherNetworkV116.js';
import {countryFlagAssetV131} from '../../lib/countryFlagAssetsV131.js';
const el=(tag,cls='',content='')=>{const node=document.createElement(tag);if(cls)node.className=cls;node.textContent=content;return node;};
const validHttps=(value)=>{try{const u=new URL(value);return u.protocol==='https:'&&u.hostname?u.href:null;}catch{return null;}};

export function volunteerGalleryMarkupV122(){return `<section class="gcc122-team" aria-labelledby="gcc122-heading">
 <div class="gcc122-team-head"><div><span class="gcc122-eyebrow">🌍 THE PEOPLE BEHIND THE CONNECTIONS</span>
 <h2 id="gcc122-heading">Meet Our Global Team</h2><p>Meet verified GCC educators across the world, including our volunteers and session hosts.</p></div>
 <a class="gcc122-join-button" href="#gcc122-join-form">+ I'd love to help!</a></div>
 <div class="gcc122-toolbar"><label>Country <select id="gcc122-country"><option value="">All countries</option></select></label>
 <label>Role <select id="gcc122-role"><option value="">All educators</option><option value="teacher">GCC teachers</option><option value="facilitator">Facilitators</option><option value="host">GC session hosts</option></select></label>
 <label>Find a teacher <input id="gcc122-query" type="search" placeholder="Name, school or country" autocomplete="off"></label></div>
 <p id="gcc122-summary" class="gcc122-summary" aria-live="polite">Loading our team…</p>
 <div id="gcc122-cards" class="gcc122-cards" aria-live="polite"></div>
 <div id="gcc133-profile-modal" class="gcc133-profile-modal" role="dialog" aria-modal="true" aria-label="Teacher profile" aria-labelledby="gcc133-profile-title" hidden>
  <div class="gcc133-profile-backdrop" data-gcc133-close></div>
  <section class="gcc133-profile-dialog">
   <button type="button" class="gcc133-profile-close" data-gcc133-close aria-label="Close teacher profile">✕</button>
   <div id="gcc133-profile-content" class="gcc133-profile-content"></div>
  </section>
 </div>
 </section>`;}

export function mountVolunteerGalleryV122(root,openTab,{loadPeople=()=>volunteerGalleryV122(),loadPhoto=path=>signedTeacherPhotoV116(path)}={}){
 const cards=root.querySelector('#gcc122-cards');if(!cards)return async()=>{};
 const country=root.querySelector('#gcc122-country');
 const role=root.querySelector('#gcc122-role');
 const query=root.querySelector('#gcc122-query');
 const summary=root.querySelector('#gcc122-summary');
 let people=[];let generation=0,activePerson=null,returnFocus=null;
 const modal=root.querySelector('#gcc133-profile-modal');
 const modalContent=root.querySelector('#gcc133-profile-content');
 const photoCache=new Map();
 const photoUrl=(path)=>{
  if(!path)return Promise.resolve(null);
  if(!photoCache.has(path))photoCache.set(path,loadPhoto(path).catch(()=>null));
  return photoCache.get(path);
 };
 const placeFlag=(person)=>{
  const row=el('div','gcc122-person-location');
  const img=el('img');img.src=countryFlagAssetV131(person.country,person.country_code);
  img.alt='';img.width=38;img.height=27;img.loading='lazy';img.decoding='async';row.append(img);
  row.append(el('span','',person.country||person.country_code||'Global Classroom'));
  return row;
 };
 const roleBadges=(person)=>{
  const badges=el('div','gcc122-person-roles');
  if(person.founder)badges.append(el('span','gcc122-role-founder','Founder · Global Classroom'));
  else if(person.cofounder)badges.append(el('span','gcc122-role-founder','Co-Founder · Global Classroom'));
  if(person.facilitator)badges.append(el('span','gcc122-role-facilitator','Facilitator'));
  if(person.gc_host)badges.append(el('span','gcc122-role-host','GC Session Host'));
  if(!person.founder&&!person.cofounder&&!person.facilitator&&!person.gc_host)badges.append(el('span','gcc122-role-teacher','GCC Teacher'));
  return badges;
 };
 const closeProfile=()=>{
  if(modal.hidden)return;
  modal.hidden=true;activePerson=null;modalContent.replaceChildren();
  document.body.classList.remove('gcc133-profile-open');
  if(returnFocus?.isConnected)returnFocus.focus();
  returnFocus=null;
 };
 const openProfile=(person,trigger)=>{
  if(!modal.hidden)closeProfile();
  activePerson=person;returnFocus=trigger;
  modalContent.replaceChildren();
  const photo=el('div','gcc133-detail-photo');
  photo.append(el('span','gcc122-person-placeholder',(person.name||'G').slice(0,1).toUpperCase()));
  const body=el('div','gcc133-detail-body');
  const headline=el('h2','gcc133-detail-name',person.name||'Global Classroom Educator');
  headline.id='gcc133-profile-title';
  body.append(placeFlag(person),headline,el('p','gcc133-detail-school',[person.school,person.school_level].filter(Boolean).join(' · ')),roleBadges(person));
  if(person.title)body.append(el('p','gcc133-detail-title',person.title));
  if(person.city)body.append(el('p','gcc133-detail-city',person.city));
  if(person.bio){body.append(el('h3','gcc133-detail-section','About this educator'),el('p','gcc133-detail-bio',person.bio));}
  const links=el('div','gcc122-links gcc133-detail-links');
  for(const [key,label] of [['website','Website'],['instagram','Instagram'],['facebook','Facebook']]){
   const href=validHttps(person[key]);if(!href)continue;
   const a=el('a','',label+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
  }
  if(links.childElementCount)body.append(links);
  modalContent.append(photo,body);
  modal.hidden=false;document.body.classList.add('gcc133-profile-open');
  modal.querySelector('.gcc133-profile-close').focus();
  if(person.photo_path)photoUrl(person.photo_path).then(url=>{
   if(!url||modal.hidden||activePerson!==person)return;
   const img=el('img');img.src=url;img.alt=(person.name||'Educator')+' profile photograph';
   img.addEventListener('error',()=>img.remove());photo.append(img);
  });
 };
 for(const dismiss of modal.querySelectorAll('[data-gcc133-close]'))dismiss.addEventListener('click',closeProfile);
 modal.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeProfile();return;}
  if(event.key!=='Tab')return;
  const focusable=[...modal.querySelectorAll('button:not([disabled]),a[href]')].filter(node=>node.getClientRects().length);
  if(!focusable.length){event.preventDefault();return;}
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 const empty=(headline,message,action=false)=>{
  const panel=el('div','gcc122-empty');
  const mark=el('div','gcc122-empty-icon','🌍');mark.setAttribute('aria-hidden','true');
  panel.append(mark,el('h3','',headline),el('p','',message));
  if(action){const button=el('button','gcc122-empty-action','My profile');button.type='button';button.addEventListener('click',()=>openTab('network'));panel.append(button);}
  cards.replaceChildren(panel);
 };
 async function render(){
  if(!modal.hidden)closeProfile();
  const id=++generation;
  const term=query.value.trim().toLocaleLowerCase();
  const visible=people.filter(p=>(!country.value||p.country_code===country.value)&&
   (!role.value||(role.value==='host'?p.gc_host:role.value==='facilitator'?p.facilitator:!p.founder&&!p.cofounder&&!p.facilitator&&!p.gc_host))&&
   (!term||[p.name,p.school,p.country,p.city,p.title].join(' ').toLocaleLowerCase().includes(term)));
  summary.textContent=`${visible.length} educator${visible.length===1?'':'s'} · ${new Set(visible.map(p=>p.country_code).filter(Boolean)).size} countr${new Set(visible.map(p=>p.country_code).filter(Boolean)).size===1?'y':'ies'}`;
  if(!people.length){empty('Your name could be here!','Share your teacher profile to appear in the Global Team gallery. Photos and introductions are optional.',true);return;}
  if(!visible.length){empty('No matches yet','Try another country, role or name.');return;}
  const list=document.createDocumentFragment();
  for(const person of visible){
   const card=el('article','gcc122-person');
   const open=el('button','gcc133-person-open');open.type='button';
   open.setAttribute('aria-haspopup','dialog');
   open.setAttribute('aria-label','View profile of '+(person.name||'Global Classroom Educator'));
   const frame=el('div','gcc122-person-photo');
   frame.append(el('span','gcc122-person-placeholder',(person.name||'G').slice(0,1).toUpperCase()));
   const body=el('div','gcc122-person-body');
   body.append(placeFlag(person),el('h3','gcc122-person-name',person.name||'Global Classroom Educator'),
    el('p','gcc122-person-school',[person.school,person.school_level].filter(Boolean).join(' · ')),roleBadges(person),
    el('span','gcc133-open-hint','View profile ↗'));
   open.append(frame,body);card.append(open);list.append(card);
   open.addEventListener('click',()=>openProfile(person,open));
   if(person.photo_path)photoUrl(person.photo_path).then(url=>{
    if(!url||id!==generation||!frame.isConnected)return;
    const img=el('img');img.src=url;img.alt=(person.name||'Teacher')+' profile photograph';
    img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.remove());frame.append(img);
   });
  }
  cards.replaceChildren(list);
 }
 async function refresh(){
  try{people=await loadPeople();
   const selected=country.value;country.replaceChildren(new Option('All countries',''));
   const countries=new Map();for(const p of people)if(p.country_code)countries.set(p.country_code,p.country||p.country_code);
   for(const [code,name] of [...countries.entries()].sort((a,b)=>a[1].localeCompare(b[1])))country.append(new Option(name,code));
   country.value=countries.has(selected)?selected:'';
   await render();
  }catch(e){people=[];summary.textContent='Unable to load the Global Team gallery';empty('Unable to load our team','Please try again in a moment. You can still update your teacher profile.');}
 }
 for(const field of [country,role,query])field.addEventListener(field===query?'input':'change',()=>{render().catch(()=>{});});
 refresh().catch(()=>{});
 return refresh;
}

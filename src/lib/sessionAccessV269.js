// Focused participant screens: no roster / Zoom credentials on the public home.
import {overviewRoomsV260,sessionZonesV260} from './sessionOverviewDataV260.js';
import {hostFlagV255} from './hostFlagV255.js';
import {facilitatorAvatarV267,setFacilitatorPhotoV267} from './roomPhotosV267.js';
import {signedRoomPhotosV267} from '../services/roomPhotosV267.js';
import {validLookupRoomsV266} from './roomBoardV266.js';
import {safeZoomV269,visibleOverviewV269,lookupSchoolsV269,exactLocalRoomsV269,roomStudentCountV269} from './sessionAccessDataV269.js';
import '../styles/sessionAccessV269.css';

const el=(tag,cls='',str='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=str;return n;};
const text=(tag,cls,value)=>{const n=el(tag,cls,value||'');n.dataset.i18nSkip='';return n;};
const btn=(value,fn,cls='gcc257-secondary')=>{const b=el('button',cls,value);b.type='button';b.onclick=fn;return b;};
const heading=(str)=>el('h1','gcc269-heading',str);
const normalized=v=>String(v||'').trim().toLocaleLowerCase();
const paths={
 room:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M17.5 12.5a4.5 4.5 0 0 0-4.5 4.5c0 3 4.5 6 4.5 6s4.5-3 4.5-6a4.5 4.5 0 0 0-4.5-4.5z M17.5 17h.01',
 video:'M3 6h13v12H3z M16 10l6-4v12l-6-4',
 register:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M20 7v8 M16 11h8',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z M16 16l5 5',
 people:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3 M17 4a3.5 3.5 0 0 1 0 7 M19 14a4 4 0 0 1 3 4v3'
};
function icon(name){
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.classList.add('gcc269-icon');
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',paths[name]||paths.grid);s.append(p);return s;
}
function tile(title,sub,name,cls,fn){
 const b=btn('',fn,'gcc269-tile '+cls),copy=el('span','gcc269-tile-copy'),description=el('small','',sub);
 b.dataset.action=name;copy.append(el('strong','',title),description);b.append(icon(name),copy,el('span','gcc269-arrow','›'));return {button:b,description};
}
function label(str,input){const n=el('label','gcc269-field');n.append(el('span','',str),input);return n;}
function date(value,zone){try{return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:zone,timeZoneName:'short'}).format(new Date(value));}catch{return 'Time unavailable';}}
function verifiedStatus(snapshot){
 const p=snapshot?.privateData;
 if(p?.approved===true)return 'Registration approved';
 if(p?.approved===false)return 'Awaiting host approval';
 if(snapshot?.ticketError)return 'Check your registration';
 return null;
}
function renderPerson(role,person,publicView,photoNodes){
 const p=el('div','gcc269-person '+role+(person.own?' own':''));
 const info=el('div','gcc269-person-copy');
 if(role==='student'&&publicView){
  p.append(icon('people'));info.append(text('strong','',person.school),el('small','',String(person.count||0)+' student'+(Number(person.count)===1?'':'s')));
  if(person.country)info.firstChild.prepend(hostFlagV255(person.country));
 }else{
  info.append(text('strong','',person.name||person.teacher));
  const school=text('small','',person.school);if(person.country)school.prepend(hostFlagV255(person.country));info.append(school);
  if(role==='facilitator'){
   const avatar=facilitatorAvatarV267('gcc269-avatar');p.append(avatar);if(!publicView&&person.photo_path)photoNodes.push([avatar,person.photo_path]);
  }else p.append(icon('people'));
 }
 p.append(info);return p;
}
function signPhotos(nodes,signer){
 if(!nodes.length)return;
 Promise.resolve().then(()=>signer(nodes.map(([,path])=>path))).then(urls=>{
  for(const [img,path] of nodes)if(img.isConnected)setFacilitatorPhotoV267(img,urls.get(path));
 }).catch(()=>{});
}

// All subviews share one snapshot. A return to the entry page does not re-fetch
// every chart; refresh is deliberate, and a new registration creates a new snapshot.
export function createSessionAccessV269({session,place,loadSnapshot,lookupPublic,onRegister,onSignIn,onGuestManage,getCountries,copySession,signer=signedRoomPhotosV267}){
 let snapshot=null,promise=null,lastLookup=null,listQuery='',loadGeneration=0;
 const ensure=()=>{
  if(!promise){
   const generation=++loadGeneration;
   promise=Promise.resolve().then(loadSnapshot).then(value=>{if(generation===loadGeneration)snapshot=value;return value;}).catch(()=>{const value={publicError:true};if(generation===loadGeneration)snapshot=value;return value;});
  }return promise;
 };
 const refresh=()=>{snapshot=null;promise=null;lastLookup=null;listQuery='';return ensure();};
 const makeScreen=(cls,back=null,backLabel='← Session')=>{
  const s=el('section','gcc257-screen gcc269-screen '+cls);
  if(back)s.append(btn(backLabel,back,'gcc269-back'));
  return s;
 };
 const mount=(section,focus=true)=>{place(section);if(focus){const h=section.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}};
 const getData=()=>visibleOverviewV269(snapshot);
 const unavailable=(body,again)=>{
  if(snapshot?.publicError&&!getData()){body.append(el('p','gcc269-notice error','Could not load the room chart. Please try again.'));}
  else body.append(el('p','gcc269-notice','The host has not published the room chart yet.'));
  body.append(btn('Refresh information',()=>{refresh();again();}));
 };
 function screenData(section,body,render){
  body.append(el('p','gcc269-notice','Loading room chart…'));
  ensure().then(s=>{if(!section.isConnected)return;body.replaceChildren();render(visibleOverviewV269(s));});
 }
 function showHome(){
  const section=makeScreen('gcc269-home');
  const intro=el('div','gcc269-intro'),title=heading(session.title||'Global Classroom Session');title.dataset.i18nSkip='';
  intro.append(title,el('p','gcc269-date',date(session.starts_at)+' · Your local time'));
  const tiles=el('div','gcc269-actions');
  const find=tile('Find my room','Check your breakout room','room','gcc269-room-action',showFind);
  const zoom=tile('Join Zoom','Already know your room?','video','gcc269-zoom-action',()=>openZoom(section));
  const reg=tile('Registration',session.can_apply?'Register or manage your details':'View your registration','register','gcc269-register-action',()=>onRegister(snapshot));
  tiles.append(find.button,zoom.button,reg.button);section.append(intro,tiles,btn('Session details',showDetails,'gcc269-text-link'));
  mount(section,false);
  ensure().then(s=>{
   if(!section.isConnected)return;
   const rs=verifiedStatus(s);if(rs)reg.description.textContent=rs;
   if(s.publicError&&!visibleOverviewV269(s))find.description.textContent='Check room chart availability';
   else if(!visibleOverviewV269(s)?.published)find.description.textContent='Room chart not published yet';
   else find.description.textContent='Check your breakout room';
  });
 }
 function showFind(){
  const section=makeScreen('gcc269-find',showHome);section.append(heading('Find my room'));
  const body=el('div','gcc269-view-body');section.append(body);mount(section);
  screenData(section,body,data=>{
   const allRooms=tile('View all breakout rooms',data?.room_count?String(data.room_count)+' rooms':'Browse room chart','grid','gcc269-browse-action',()=>{listQuery='';showChart();});
   if(!data?.published){unavailable(body,showFind);return;}
   const ownPeople=!data.public_view?[...(data.facilitators||[]),...(data.chart||[])].filter(p=>p.own&&Number(p.room)>0):[];
   if(ownPeople.length){
    const own=el('section','gcc269-own-rooms');own.append(el('h2','','Your registration'));
    const ownList=el('div','gcc269-own-grid');
    for(const person of ownPeople){const b=btn('',()=>showRoom(Number(person.room),showFind),'gcc269-own-result');b.append(el('strong','','Room '+person.room),text('span','',person.name||person.teacher));ownList.append(b);}own.append(ownList);body.append(own);
   }
   const form=el('form','gcc269-lookup'),school=el('select'),name=el('input'),result=el('div','gcc269-lookup-result');result.setAttribute('role','status');result.hidden=true;
   const placeholder=el('option','','Choose your school');placeholder.value='';school.append(placeholder);
   const schools=lookupSchoolsV269(data);
   for(const n of schools){const opt=el('option','',n);opt.value=n;opt.dataset.i18nSkip='';school.append(opt);}
   school.required=true;school.setAttribute('aria-label','School');if(schools.length===1)school.value=schools[0];
   name.type='text';name.maxLength=100;name.placeholder='Enter your name';name.required=true;name.autocomplete='off';name.setAttribute('aria-label','Registered name');
   const submit=el('button','gcc257-primary gcc269-search-submit');submit.type='submit';submit.append(icon('search'),el('span','','Find my room'));
   const paintMatch=rooms=>{
    result.hidden=false;result.replaceChildren();
    if(!rooms.length){result.append(el('p','gcc269-notice','No matching room. Check your school and registered name.'));return;}
    result.append(el('p','gcc269-result-caption',rooms.length===1?'Your breakout room':'Matching rooms'));
    const matches=el('div','gcc269-match-grid');
    for(const room of rooms){const b=btn('',()=>showRoom(room,showFind),'gcc269-result-card');b.append(el('strong','','Room '+room),el('span','','View room details ›'));matches.append(b);}result.append(matches);
    if(rooms.length>1)result.append(el('small','','Confirm the correct room with your teacher.'));
   };
   let generation=0;
   const reset=()=>{generation++;submit.disabled=false;result.hidden=true;lastLookup=null;};
   school.onchange=reset;name.oninput=reset;
   if(lastLookup&&schools.includes(lastLookup.school)){school.value=lastLookup.school;name.value=lastLookup.name;paintMatch(lastLookup.rooms);}
   form.onsubmit=async event=>{
    event.preventDefault();const selectedSchool=school.value,query=name.value.trim();if(!selectedSchool||!query)return;
    const request=++generation;submit.disabled=true;result.hidden=false;result.textContent='Searching…';
    try{
     let latest=getData(),matches=exactLocalRoomsV269(latest,selectedSchool,query);
     if(latest?.public_view){
      const fresh=await lookupPublic(selectedSchool,query);
      if(!section.isConnected||generation!==request)return;
      if(fresh?.public_view!==true)throw Error('Room lookup unavailable');
      snapshot.publicData=fresh;latest=getData();
      if(!latest?.published){result.textContent='The host has not published the room chart yet.';return;}
      matches=validLookupRoomsV266([...(fresh.matched_rooms||[]),...exactLocalRoomsV269(latest,selectedSchool,query)],latest.room_count);
     }
     if(!section.isConnected||generation!==request)return;
     lastLookup={school:selectedSchool,name:query,rooms:matches};paintMatch(matches);
    }catch{if(section.isConnected&&generation===request){result.textContent='Could not check your room. Please try again.';}}
    finally{if(generation===request)submit.disabled=false;}
   };
   form.append(label('School',school),label('Registered name',name),submit,result);
   body.append(form,el('div','gcc269-divider'),allRooms.button);
  });
 }
 function showChart(){
  const section=makeScreen('gcc269-chart',showFind,'← Find my room');section.append(heading('Breakout room chart'));
  const body=el('div','gcc269-view-body');section.append(body);mount(section);
  screenData(section,body,data=>{
   if(!data?.published){unavailable(body,showChart);return;}
   const rooms=overviewRoomsV260(data),publicView=data.public_view===true,photos=[];
   body.append(el('p','gcc269-chart-count',rooms.length+' rooms'));
   const tools=el('div','gcc269-chart-tools'),input=el('input'),nav=el('nav','gcc269-room-nav'),grid=el('div','gcc269-room-grid'),notice=el('p','gcc269-notice');
   input.type='search';input.placeholder=publicView?'Find school or facilitator':'Find name, school or facilitator';input.setAttribute('aria-label',input.placeholder);input.value=listQuery;
   nav.setAttribute('aria-label','Jump to room');const navGrid=el('div','gcc269-room-nav-grid');nav.append(el('span','','Jump to room'),navGrid);
   const cards=new Map(),navButtons=new Map();
   for(const room of rooms){
    const card=el('article','gcc269-room-card');card.dataset.room=room.room;card.tabIndex=-1;
    const top=btn('',()=>showRoom(room.room,showChart),'gcc269-room-head');
    top.append(el('strong','','Room '+room.room),el('small','',room.facilitators.length+' F · '+roomStudentCountV269(room,publicView)+' S'),el('span','gcc269-arrow','›'));
    card.append(top);
    if(!room.facilitators.length)card.append(el('p','gcc269-empty-fac','No facilitator assigned'));
    for(const f of room.facilitators)card.append(renderPerson('facilitator',f,publicView,photos));
    for(const st of room.students)card.append(renderPerson('student',st,publicView,photos));
    if(!room.students.length)card.append(el('p','gcc269-no-students','No students assigned'));
    grid.append(card);cards.set(room.room,card);
    const jump=btn(String(room.room),()=>{
     if(card.hidden){input.value='';applyFilter();}
     card.scrollIntoView({block:'start',behavior:'auto'});top.focus({preventScroll:true});
    },'gcc269-room-number');jump.setAttribute('aria-label','Room '+room.room);navGrid.append(jump);navButtons.set(room.room,jump);
   }
   function applyFilter(){
    listQuery=input.value;const q=normalized(input.value);let visible=0;
    for(const [number,card] of cards){const name='room '+number;const numbered=q.match(/^(?:room\s+)?(\d+)$/);const match=!q||(numbered?Number(numbered[1])===number:normalized(card.textContent).includes(q)||q===name);card.hidden=!match;navButtons.get(number).classList.toggle('filtered',!match);if(match)visible++;}
    notice.hidden=visible>0;notice.textContent='No matching rooms.';
   }
   input.oninput=applyFilter;tools.append(input,nav);body.append(tools,notice,grid);applyFilter();signPhotos(photos,signer);
  });
 }
 function showRoom(number,back=showChart){
  const section=makeScreen('gcc269-room-detail',back,back===showFind?'← Find my room':'← All rooms');
  const body=el('div','gcc269-view-body');section.append(body);mount(section,false);
  screenData(section,body,data=>{
   if(!data?.published){unavailable(body,()=>showRoom(number,back));return;}
   const room=overviewRoomsV260(data).find(r=>r.room===Number(number));if(!room){body.append(el('p','gcc269-notice','Room not found.'),btn('View all breakout rooms',showChart));return;}
   const publicView=data.public_view===true,photos=[],hero=el('header','gcc269-room-hero');
   hero.append(heading('Room '+room.room),el('p','',room.facilitators.length+' Facilitators · '+roomStudentCountV269(room,publicView)+' Students'));
   body.append(hero);const h=hero.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
   for(const [role,title,people] of [['facilitator','Facilitators',room.facilitators],['student',publicView?'Students by school':'Students',room.students]]){
    const group=el('section','gcc269-detail-group '+role);group.append(el('h2','',title));
    if(!people.length)group.append(el('p','gcc269-notice',role==='facilitator'?'No facilitator assigned':'No students assigned'));
    for(const p of people)group.append(renderPerson(role,p,publicView,photos));body.append(group);
   }
   if(back!==showChart)body.append(btn('View all breakout rooms',showChart,'gcc269-text-link'));
   body.append(btn('Join Zoom',()=>openZoom(section),'gcc257-primary gcc269-zoom-button'));signPhotos(photos,signer);
  });
 }
 function showDetails(){
  const section=makeScreen('gcc269-details',showHome);section.append(heading('Session details'));
  const body=el('div','gcc269-view-body');section.append(body);mount(section);
  const schedule=el('div','gcc269-detail-summary');
  for(const [title,value] of [['Your local time',date(session.starts_at)],['Host time',date(session.starts_at,session.timezone)+' · '+(session.timezone||'')]]){const item=el('div');item.append(el('small','',title),el('strong','',value));schedule.append(item);}
  body.append(schedule);
  const flyer=(()=>{try{const u=new URL(session.flyer_url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}})();
  ensure().then(s=>{
   if(!section.isConnected)return;const d=visibleOverviewV269(s)||s.publicData;if(!d)return;
   const stats=el('div','gcc269-detail-summary gcc269-counts');
   for(const [title,value] of [['Schools',d.school_count],['Students',d.student_count],['Facilitators',d.facilitator_count],['Rooms',d.room_count]]){const item=el('div');item.append(el('strong','',String(value??'—')),el('small','',title));stats.append(item);}schedule.after(stats);
   if(d.countries?.length){
    const more=el('details','gcc257-bulk');more.append(el('summary','','Local times by country'));const zones=el('div','gcc269-zones');more.append(zones);stats.after(more);
    more.ontoggle=()=>{if(!more.open||more.dataset.loaded)return;more.dataset.loaded='1';zones.textContent='Loading…';Promise.resolve().then(getCountries).then(master=>{if(!zones.isConnected)return;zones.replaceChildren();for(const item of sessionZonesV260(d.countries,master)){const row=el('p');row.append(hostFlagV255(item.country),text('span','',item.country+' · '+date(session.starts_at,item.zone)));zones.append(row);}}).catch(()=>{zones.textContent='Local times unavailable.';});};
   }
  });
  if(flyer){const details=el('details','gcc257-bulk'),img=el('img','gcc257-flyer');details.append(el('summary','','Session flyer'),img);img.loading='lazy';img.alt='Session flyer';img.src=flyer;img.referrerPolicy='no-referrer';img.onerror=()=>details.remove();body.append(details);}
  body.append(btn('Copy session link',copySession),btn('Refresh information',()=>{refresh();showDetails();}));
 }
 // No Zoom href exists until authenticated publication is verified and the
 // participant explicitly checks the room-confirmation checkbox.
 function openZoom(section){
  if(!section.isConnected||section.querySelector('.gcc269-zoom-dialog[open]'))return;
  const dialog=el('dialog','gcc269-zoom-dialog');dialog.setAttribute('aria-label','Before joining Zoom');
  const inner=el('div','gcc269-zoom-modal'),close=btn('×',()=>dialog.close(),'gcc269-close');close.setAttribute('aria-label','Close');
  const body=el('div','gcc269-modal-body');inner.append(close,icon('video'),el('h2','','Have you checked your breakout room?'),el('p','','Please confirm your room before joining Zoom.'),body);dialog.append(inner);section.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();
  const find=btn('Find my room',()=>{dialog.close();showFind();});
  body.append(el('p','gcc269-notice','Checking meeting access…'),find);
  ensure().then(s=>{
   if(!dialog.isConnected||!dialog.open)return;body.replaceChildren();
   const zoom=safeZoomV269(s.privateData);
   if(zoom){
    const check=el('input');check.type='checkbox';check.checked=false;const ack=el('label','gcc269-zoom-ack');ack.append(check,el('span','','I know my room number'));
    const join=el('a','gcc257-primary gcc269-zoom-button gcc269-verified-join','Join Zoom');join.target='_blank';join.rel='noopener noreferrer';join.tabIndex=-1;join.setAttribute('aria-disabled','true');
    check.onchange=()=>{if(check.checked){join.href=zoom;join.tabIndex=0;join.setAttribute('aria-disabled','false');}else{join.removeAttribute('href');join.tabIndex=-1;join.setAttribute('aria-disabled','true');}};
    join.onclick=event=>{if(!check.checked){event.preventDefault();check.focus();return;}setTimeout(()=>{if(dialog.open)dialog.close();},150);};
    body.append(ack,join,find);
   }else{
    const privateData=s.privateData;
    if(privateData?.approved===true)body.append(el('p','gcc269-notice',privateData.published?'The host has not saved a Zoom link yet.':'Zoom will be available when the room chart is published.'),btn('Refresh access',()=>{dialog.close();refresh();openZoom(section);}));
    else if(privateData?.approved===false)body.append(el('p','gcc269-notice','Awaiting host approval'),btn('Refresh access',()=>{dialog.close();refresh();openZoom(section);}));
    else{
     body.append(el('p','gcc269-notice','Zoom is available to approved registrations.'),btn('Sign in to open Zoom',()=>{dialog.close();onSignIn();},'gcc257-primary gcc269-zoom-button'));
     if(s.hasTicket)body.append(btn('Open saved guest registration',()=>{dialog.close();onGuestManage();}));
     body.append(el('p','gcc257-note','Students can ask their teacher for the meeting link.'));
    }body.append(find);
   }
  });
 }
 return {showHome,showFind,showChart,showRoom,showDetails,openZoom,refresh,getSnapshot:()=>snapshot};
}

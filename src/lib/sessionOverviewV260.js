import {hostFlagV255} from './hostFlagV255.js';
import {timeRangeV112,viewerZoneV112} from './sessionTimeV112.js';
import '../styles/sessionWorkspaceV260.css';
import '../styles/roomBoardV266.css';
import {facilitatorAvatarV267,setFacilitatorPhotoV267} from './roomPhotosV267.js';
import {signedRoomPhotosV267} from '../services/roomPhotosV267.js';
import {validLookupRoomsV266} from './roomBoardV266.js';
const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;};
import {sessionZonesV260,overviewRoomsV260} from './sessionOverviewDataV260.js';
const safeZoom=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname==='zoom.us'||u.hostname.endsWith('.zoom.us'))?u.href:null}catch{return null}};
const time=(data,zone)=>{try{return timeRangeV112(data.starts_at,data.ends_at,zone)}catch{return 'Time unavailable'}};
export function renderSessionOverviewV260(root,data,{findRoom=null,priority=false,signPhotos=signedRoomPhotosV267,getCountries=async()=>{const r=await fetch('/country-master.json');if(!r.ok)throw Error('Country list unavailable');return (await r.json()).countries;}}={}){
 root.replaceChildren();root.classList.add('gcc260-overview');
 const publicView=data.public_view===true,approved=data.approved!==false;
 if(!priority)root.append(el('h2','','Session overview'),el('p','gcc260-muted',data.title||''));
 else root.append(el('h2','','Breakout room chart'));
 const atAGlance=el('div','gcc260-at-a-glance'),schedule=el('div','gcc260-schedule');
 for(const [caption,zone] of [['Your local time',viewerZoneV112()],['Host time',data.timezone||'Asia/Tokyo']]){
  const box=el('div');box.append(el('small','',caption),el('strong','',time(data,zone)),el('small','',zone));schedule.append(box);
 }atAGlance.append(schedule);
 const stats=el('div','gcc260-summary');
 for(const [caption,value] of [['Schools',data.school_count],['Registered students',data.student_count],['Facilitators',data.facilitator_count],['Rooms',data.room_count]]){
  const b=el('div');b.append(el('strong','',String(value??'—')),el('small','',caption));stats.append(b);
 }atAGlance.append(stats);
 const world=el('details'),worldGrid=el('div','gcc260-world');world.append(el('summary','','Start and end times by participating country'),worldGrid);
 const summary=priority?el('details','gcc264-session-summary'):root;
 if(priority)summary.append(el('summary','','Session schedule & participant counts'));
 summary.append(atAGlance,world);
 const appendSummary=()=>{if(priority)root.append(summary);};
 worldGrid.append(el('p','gcc260-muted','Loading country time zones…'));
 const fetchZones=()=>getCountries().then(master=>{
  if(!worldGrid.isConnected)return;worldGrid.replaceChildren();
  const zones=sessionZonesV260(data.countries,master);
  for(const item of zones){const card=el('div','gcc260-zone'),name=el('strong');name.append(hostFlagV255(item.country,item.code),el('span','',item.country));card.append(name,el('span','',time(data,item.zone)),el('small','',item.zone));worldGrid.append(card);}
  const resolved=new Set(zones.map(z=>z.code));const unknown=(data.countries||[]).filter(c=>!resolved.has(String(c).toUpperCase()));
  if(unknown.length)worldGrid.append(el('p','gcc260-muted','Time zone not listed for '+unknown.join(', ')+'. Confirm with your school.'));
  if(!zones.length&&!unknown.length)worldGrid.append(el('p','gcc260-muted','No country time zones yet.'));
 }).catch(()=>{worldGrid.replaceChildren(el('p','gcc260-muted','Country time zones unavailable. Use your local time above.'));});
 if(priority){world.addEventListener('toggle',()=>{if(world.open&&!world.dataset.loaded){world.dataset.loaded='true';fetchZones();}});}else fetchZones();
 if(!data.published||!approved){root.append(el('p','gcc260-muted',approved?'The host has not published the room chart yet. Refresh this page for updates.':'Awaiting host approval. Room assignments and the Zoom link are available after approval and publication.'));appendSummary();return;}
 let matchedRooms=null,lookupResult=null,clearLookup=null,lookupGeneration=0;
 if(publicView&&findRoom){
  const lookup=el('form','gcc261-lookup gcc266-lookup'),fields=el('div','gcc261-lookup-fields'),school=el('select'),name=el('input'),submit=el('button','gcc257-primary','Find my room'),result=el('div','gcc261-result gcc266-lookup-result');
  const schools=[...new Set((data.student_groups||[]).map(g=>g.school))].filter(Boolean).sort((a,b)=>a.localeCompare(b));
  const placeholder=el('option','','Choose your school');placeholder.value='';school.append(placeholder);
  for(const schoolName of schools){const option=el('option','',schoolName);option.value=schoolName;school.append(option);}
  if(schools.length===1)school.value=schools[0];
  school.required=true;school.setAttribute('aria-label','Your school');name.required=true;name.maxLength=100;name.placeholder='Your registered display name';name.setAttribute('aria-label','Your registered display name');name.autocomplete='off';
  submit.type='submit';result.setAttribute('role','status');result.hidden=true;
  clearLookup=el('button','gcc257-secondary','Show all rooms');clearLookup.type='button';clearLookup.hidden=true;
  lookupResult=result;
  fields.append(school,name,submit);lookup.append(el('strong','','Find your breakout room'),el('p','gcc260-muted','Select your school, enter your registered name, then find your room. No account needed.'),fields,result,clearLookup);
  const clearMatch=()=>{lookupGeneration++;matchedRooms=null;result.hidden=true;clearLookup.hidden=true;submit.disabled=false;filter();};
  clearLookup.onclick=clearMatch;
  school.onchange=name.oninput=()=>{if(matchedRooms!==null||!result.hidden)clearMatch();};
  lookup.onsubmit=async event=>{
   event.preventDefault();const query=name.value.trim();if(!school.value||!query)return;
   const generation=++lookupGeneration;
   submit.disabled=true;result.hidden=false;result.textContent='Checking…';
   try{
    const rooms=validLookupRoomsV266(await findRoom(school.value,query),data.room_count);
    if(generation!==lookupGeneration||!lookup.isConnected)return;
    matchedRooms=rooms.length?new Set(rooms):null;search.value='';ownOnly=false;clearLookup.hidden=!rooms.length;
    result.replaceChildren();
    if(rooms.length){
     result.append(el('strong','gcc266-result-label',rooms.length===1?'Your breakout room: Room '+rooms[0]:'Matching rooms: '+rooms.join(', ')));
     const roomButtons=el('div','gcc266-room-results');
     for(const n of rooms){const b=el('button','gcc266-room-result','Room '+n+' ↓');b.type='button';b.onclick=()=>{const card=[...grid.children].find(c=>Number(c.dataset.room)===n);if(card){card.scrollIntoView({block:'start',behavior:'auto'});card.focus({preventScroll:true});}};roomButtons.append(b);}
     result.append(roomButtons);
     if(rooms.length>1)result.append(el('p','gcc260-muted','More than one matching room. Confirm with your teacher which one is yours.'));
    }else result.append(el('strong','','No matching room yet. Check your registered name and school with your teacher.'));
    filter();
   }catch{if(generation===lookupGeneration&&lookup.isConnected){matchedRooms=null;clearLookup.hidden=true;result.textContent='Could not check your room. Please try again.';filter();}}
   finally{if(generation===lookupGeneration)submit.disabled=false;}
  };
  root.append(lookup);
 }
 if(priority&&!publicView){
  const myPeople=[...(data.facilitators||[]),...(data.chart||[])].filter(p=>p.own);
  const mine=el('section','gcc264-my-rooms');mine.append(el('h3','','Your room assignments'));
  if(myPeople.length){
   const entries=el('div','gcc264-room-results');
   for(const person of myPeople){const entry=el('div','gcc264-room-result');entry.append(el('strong','','Room '+person.room),el('span','',person.name||person.teacher||''));entries.append(entry);}mine.append(entries);
  }else mine.append(el('p','gcc260-muted','No room assigned to your registration yet. Contact the host if you think this is incorrect.'));
  root.append(mine);
 }
 const zoom=publicView||priority?null:safeZoom(data.zoom_url);
 const heading=el('h3','','Breakout rooms'),tools=el('div','gcc260-tools gcc266-chart-search'),search=el('input');
 if(zoom){const join=el('a','gcc260-join','Join Zoom meeting ↗');join.href=zoom;join.target='_blank';join.rel='noopener noreferrer';tools.append(join);}search.type='search';search.placeholder=publicView?'Filter chart by school, facilitator or room':'Search your name, school or room';search.setAttribute('aria-label',search.placeholder);
 const own=el('button','gcc257-secondary','My school only');own.type='button';own.setAttribute('aria-pressed','false');tools.append(search);if(!publicView&&[...(data.chart||[]),...(data.facilitators||[])].some(p=>p.own))tools.append(own);
 if(!priority)root.append(heading);
 root.append(tools,el('p','gcc260-muted',publicView?'Green: facilitators · Blue: students by school. Ask your teacher for the meeting link.':'Green: facilitators · Blue: students · Outlined: your registration'));
 if(priority&&!publicView){const ownRooms=root.querySelector('.gcc264-my-rooms');if(ownRooms)root.insertBefore(tools,ownRooms);}
 const grid=el('div','gcc260-room-grid'),rooms=overviewRoomsV260(data),feedback=el('p','gcc260-muted');feedback.hidden=true;root.append(feedback,grid);
 let ownOnly=false;
 const photoNodes=[];
 for(const room of rooms){
  const card=el('section','gcc260-room'),header=el('h4','','Room '+room.room);header.append(el('small','',room.facilitators.length+' F · '+(publicView?room.students.reduce((n,p)=>n+Number(p.count||0),0):room.students.length)+' S'));card.append(header);card.dataset.room=String(room.room);card.tabIndex=-1;
  for(const [role,people] of [['facilitator',room.facilitators],['student',room.students]])for(const person of people){
   const p=el('div','gcc260-person '+role+(person.own?' own':''));p.title=[person.name||person.teacher,person.school].filter(Boolean).join(' · ');p.append(el('strong','',publicView&&role==='student'?person.count+' student'+(person.count===1?'':'s'):person.name||person.teacher||''));const school=el('small');if(person.country)school.append(hostFlagV255(person.country));school.append(el('span','',person.school||''));p.append(school);if(role==='facilitator'){const img=facilitatorAvatarV267('gcc267-overview-avatar');p.prepend(img);if(!publicView&&person.photo_path)photoNodes.push([img,person.photo_path]);}card.append(p);
  }
  if(!room.students.length&&!room.facilitators.length)card.append(el('p','gcc260-muted','No assignments'));
  card.dataset.own=String([...room.students,...room.facilitators].some(p=>p.own));grid.append(card);
 }
 if(photoNodes.length)Promise.resolve().then(()=>signPhotos(photoNodes.map(([,path])=>path))).then(urls=>{for(const [img,path] of photoNodes)if(img.isConnected)setFacilitatorPhotoV267(img,urls.get(path));}).catch(()=>{});
 const filter=()=>{
  const q=search.value.trim().toLocaleLowerCase();let visible=0;
  for(const c of grid.children){
   c.hidden=(ownOnly&&c.dataset.own!=='true')||(matchedRooms!==null&&!matchedRooms.has(Number(c.dataset.room)))||!c.textContent.toLocaleLowerCase().includes(q);
   c.classList.toggle('gcc266-room-match',!c.hidden&&(matchedRooms!==null||!!q));
   for(const person of c.querySelectorAll('.gcc260-person'))person.classList.toggle('gcc266-person-match',!publicView&&!!q&&person.textContent.toLocaleLowerCase().includes(q));
   if(!c.hidden)visible++;
  }
  feedback.hidden=visible!==0&&!q&&matchedRooms===null;
  feedback.textContent=visible===0?'No matching rooms.':visible+' matching room'+(visible===1?'':'s')+'.';
 };
 appendSummary();
 search.oninput=()=>{if(lookupResult&&!lookupResult.hidden){lookupGeneration++;matchedRooms=null;lookupResult.hidden=true;if(clearLookup)clearLookup.hidden=true;const submit=root.querySelector('.gcc266-lookup button[type=submit]');if(submit)submit.disabled=false;}filter();};
 own.onclick=()=>{ownOnly=!ownOnly;own.setAttribute('aria-pressed',String(ownOnly));own.textContent=ownOnly?'All rooms':'My school only';filter();};

}

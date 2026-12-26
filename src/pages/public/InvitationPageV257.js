import {invitationParamsV257,guestTokenV257,guestPayloadV257,localDateV257,privateGuestHashV257} from '../../lib/invitationV257.js';
import {publicInvitationV257,guestRegistrationV257,participantOverviewV260,publicOverviewV261} from '../../services/invitationV257.js';
import {operationsHashV248,parseRosterV248} from '../../lib/teacherOperationsV248.js';
import {PARTICIPATION_V256,modeLabelV256,hasStudentsV259} from '../../lib/participationV256.js';
import {deviceRequirementMarkupV158,bindDeviceRequirementV158} from '../../lib/registrationDeviceGateV158.js';
import {timeConfirmationMarkupV160,bindTimeConfirmationV160} from '../../lib/registrationTimeGateV160.js';
import {netiquetteGuideMarkupV145,bindNetiquetteGuideV145} from '../../lib/netiquetteGuideV145.js';
import '../../styles/netiquetteGuideV145.css';
import '../../styles/invitationV257.css';
import {renderSessionOverviewV260} from '../../lib/sessionOverviewV260.js';
import {supabase} from '../../services/supabase.js';
import logo from '../../assets/gcc-v119-official.webp';
const el=(tag,cls='',str='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=str;return x;};
const label=(title,input)=>{const x=el('label','',title);x.append(input);return x;};
const button=(text,fn,primary=false)=>{const b=el('button',primary?'gcc257-primary':'gcc257-secondary',text);b.type='button';b.onclick=fn;return b;};
const field=(type,value='',placeholder='',max=160)=>{const x=el('input');x.type=type;x.value=value;x.placeholder=placeholder;x.maxLength=max;return x;};
const flag=code=>/^[A-Z]{2}$/.test(code||'')?[...code].map(c=>String.fromCodePoint(c.charCodeAt(0)+127397)).join(''):'';
const safeHttps=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};
export function InvitationPageV257(){return '<section class="gcc257" id="gcc257-invitation" aria-label="Session registration"><div class="gcc257-shell"><p role="status" class="gcc257-status">Loading session…</p><div class="gcc257-view"></div></div></section>';}
export async function bindInvitationPageV257(root=document.querySelector('#gcc257-invitation'),{metadata=publicInvitationV257,registration=guestRegistrationV257,publicOverview=publicOverviewV261,participantOverview=participantOverviewV260,hasAccount=async()=>!!(await supabase?.auth.getSession())?.data?.session,params=invitationParamsV257(location.hash),getCountries=async()=>{const r=await fetch('/country-master.json');if(!r.ok)throw Error('Country list unavailable');return (await r.json()).countries;}}={}){
 if(!root)return;
 const view=root.querySelector('.gcc257-view'),status=root.querySelector('.gcc257-status');
 let session=null,token=params?.token||null,guest=null,countries=null,draft=null,busy=false;
 const say=(message='',bad=false)=>{status.textContent=message;status.classList.toggle('bad',bad);};
 const place=node=>{view.replaceChildren(node);say();};
 const header=(title,sub='')=>{const h=el('header','gcc257-header'),img=el('img');img.src=logo;img.alt='Global Classroom Connect';h.append(img);const text=el('div');text.append(el('span','gcc257-brand','GLOBAL CLASSROOM CONNECT'),el('h1','',title));if(sub)text.append(el('p','',sub));h.append(text);return h;};
 const btn=(text,fn,primary=false)=>button(text,async()=>{if(busy)return;busy=true;try{await fn();}catch(e){say(e.message||'Unable to continue.',true);}finally{busy=false;}},primary);
 const row=(title,value)=>{const r=el('div','gcc257-detail');r.append(el('span','',title),el('strong','',String(value)));return r;};
 const actions=(...buttons)=>{const a=el('div','gcc257-actions');a.append(...buttons);return a;};
 const dateInfo=()=>el('p','gcc257-date',localDateV257(session.starts_at)+' · Your local time');
 const sessionHash=()=> '#/j/'+params.code;
 const sessionLink=()=>location.origin+location.pathname+sessionHash();
 const copy=async(value)=>{try{await navigator.clipboard.writeText(value);say('Copied.');}catch{const x=el('input');x.value=value;x.readOnly=true;status.after(x);x.focus();x.select();say('Select and copy the link.');}};
 const loadGuest=async()=>{guest=await registration(params.code,token,'read',{});showWelcome();};
 const savedTicketKey=()=> 'gcc260-ticket-'+params.code;
 const savedTicket=()=>{try{const t=sessionStorage.getItem(savedTicketKey())||localStorage.getItem(savedTicketKey());return /^[a-f0-9]{64}$/.test(t||'')?t:null;}catch{return null;}};
 const rememberRegistration=()=>{try{sessionStorage.setItem(savedTicketKey(),token);}catch{}};
 function sharedLink(){history.replaceState(null,'',sessionHash());}
 function forgetGuest(){
  try{sessionStorage.removeItem(savedTicketKey());localStorage.removeItem(savedTicketKey());}catch{}
  token=null;guest=null;sharedLink();showWelcome();
 }
 function accountSignIn(){location.hash='#/teacher-access?next=invitation&code='+params.code;}
 const jump=node=>{node.scrollIntoView({block:'start',behavior:'auto'});node.focus({preventScroll:true});};
 function showPublicOverview(){showWelcome();}
 function showWelcome(){
  const section=el('section','gcc257-screen gcc264-home');
  section.append(header('Registration & Overview'),el('h2','gcc257-session-title',session.title),dateInfo());
  const quick=el('div','gcc264-quick');
  const meeting=el('article','gcc264-action gcc264-meeting'),room=el('article','gcc264-action'),register=el('article','gcc264-action');
  const meetingState=el('p','gcc264-action-note','Checking meeting access…'),meetingActions=el('div','gcc264-action-buttons');
  meetingActions.append(button('Already registered? Sign in',accountSignIn,true));
  meeting.append(el('h3','','Zoom meeting link'),meetingState,meetingActions);
  const roomState=el('p','gcc264-action-note','Checking room assignments…'),registerState=el('p','gcc264-action-note',session.can_apply?'New registration or edit your registration.':'Registration is closed. Existing registrations can still be viewed.');
  const registrationBox=el('details','gcc264-registration'),registrationSummary=el('summary','','Registration & updates'),overview=el('section','gcc264-chart');
  registrationBox.append(registrationSummary);
  overview.tabIndex=-1;
  const roomActions=el('div','gcc264-action-buttons');
  roomActions.append(button('View breakout room chart ↓',()=>jump(overview),true),button('Find my room ↓',()=>{const name=overview.querySelector('.gcc261-lookup input,.gcc266-chart-search input');jump(name||overview);}));
  room.append(el('h3','','Breakout room chart'),roomState,roomActions);
  register.classList.add('gcc267-registration-entry');register.append(el('h3','','Registration'),registerState,button('Register / manage ↓',()=>{registrationBox.open=true;jump(registrationSummary);}));
  room.classList.add('gcc266-room-entry');quick.append(room,meeting,register);section.append(quick);
  const tools=actions(btn('Refresh information',showWelcome),btn('Copy session link',()=>copy(sessionLink())));tools.classList.add('gcc264-utilities');section.append(tools);
  const statusLine=el('p','gcc264-access-status');statusLine.hidden=true;statusLine.setAttribute('role','status');section.append(statusLine);
  const options=el('div','gcc257-options'),option=(title,desc,...controls)=>{const card=el('article','gcc257-option');card.append(el('h3','',title),el('p','',desc),...controls);return card;};
  const accountControls=[];
  if(session.can_apply)accountControls.push(btn('Register with GCC',()=>showDevice('account'),true));
  accountControls.push(btn('View or edit my GCC registration',()=>openAccount('register')));
  options.append(option('Use my GCC account','Sign in to register your school or reuse previous student lists.',...accountControls));
  const guestControls=[],activeToken=token||savedTicket();
  if(session.can_apply)guestControls.push(btn(activeToken?'Register another school / class':'Register without an account',()=>{token=null;guest=null;draft=null;showDevice('guest');}));
  if(activeToken){
   guestControls.push(btn('Edit my guest registration',async()=>{token=activeToken;guest=await registration(params.code,token,'read',{});showTicket();},true),btn('Forget registration on this device',forgetGuest));
  }
  options.append(option('Guest registration',activeToken?'Open your saved registration to check status or edit your students.':session.can_apply?'Teachers can register without creating an account.':'New guest registrations are closed.',...guestControls));
  if(!activeToken)options.children[1].append(el('p','gcc257-note','Already registered as a guest? Reopen your private registration link or use the device where you registered.'));
  registrationBox.append(options);
  const publicNote=el('p','gcc264-action-note','Students: find your room below without an account. Ask your teacher for the meeting link.');
  section.append(publicNote,overview,registrationBox);
  const flyer=safeHttps(session.flyer_url);
  if(flyer){const details=el('details','gcc257-bulk'),img=el('img','gcc257-flyer');details.append(el('summary','','Session flyer'),img);img.src=flyer;img.alt='Session flyer';img.referrerPolicy='no-referrer';img.loading='lazy';img.onerror=()=>details.remove();section.append(details);}
  overview.append(el('p','gcc257-note','Loading breakout room chart…'));place(section);
  function renderAccess(data,privileged=false){
   if(!section.isConnected)return;
   const published=data?.published===true,approved=privileged&&data.approved===true;
   roomState.textContent=published?'Published · find your school or registered name.':'The host has not published the room chart yet.';
   meetingActions.replaceChildren();
   const zoom=approved&&published?safeHttps(data.zoom_url):null;
   if(zoom&&/(^|\.)zoom\.us$/.test(new URL(zoom).hostname)){
    meetingState.textContent='Ready to join';const join=el('a','gcc257-primary gcc264-join','Join Zoom meeting ↗');join.href=zoom;join.target='_blank';join.rel='noopener noreferrer';meetingActions.append(join);
   }else{
    meetingState.textContent=approved?(published?'The host has not added a Zoom link yet.':'Available when the host publishes the room chart.'):privileged?'Awaiting host approval.':'For approved registrations. Sign in or use your guest registration.';
    if(!privileged){meetingActions.append(button('Sign in to open Zoom',accountSignIn,true));if(activeToken)meetingActions.append(button('Open saved guest registration',async()=>{token=activeToken;guest=await registration(params.code,token,'read',{});showTicket();}));}
    else meetingActions.append(button('Refresh access',showWelcome));
   }
   if(privileged){
    publicNote.textContent='Share the session link with students so they can find their room without an account.';
    statusLine.hidden=false;statusLine.textContent=approved?'✓ Registration approved':'Registration submitted · awaiting host approval';
    statusLine.classList.toggle('approved',approved);registerState.textContent=approved?'You are registered. View or update your details.':'Check your registration status and details.';
   }
   renderSessionOverviewV260(overview,data,{getCountries,priority:true,findRoom:privileged?null:async(school,name)=>(await publicOverview(params.code,school,name)).matched_rooms||[]});
  }
  // Anonymous view remains available independently of any saved ticket or account.
  // Only the server-verified participant RPC can unlock private names and Zoom.
  let privateLoaded=false,participantStatus=null;
  Promise.resolve().then(()=>publicOverview(params.code)).then(data=>{if(!privateLoaded){renderAccess(data);if(participantStatus)showPending(participantStatus);}}).catch(()=>{
   if(!section.isConnected||privateLoaded)return;
   roomState.textContent='Room chart unavailable. Try refreshing.';meetingState.textContent='Sign in to check meeting access.';meetingActions.replaceChildren(button('Already registered? Sign in',accountSignIn,true));
   overview.replaceChildren(el('p','gcc257-note','Unable to load session information. Please refresh.'));if(participantStatus)showPending(participantStatus);
  });
  function showPending(data){
     statusLine.hidden=false;statusLine.textContent=data.approved===true?'✓ Registration approved · waiting for publication':'Registration submitted · Awaiting host approval';
     statusLine.classList.toggle('approved',data.approved===true);registerState.textContent='You have a registration. View or update your details.';
     meetingState.textContent=data.approved===true?'Available when the host publishes the room chart.':'Awaiting host approval.';
     meetingActions.replaceChildren(button('Refresh access',showWelcome));
  }
  (async()=>{
   try{
    if(!activeToken&&!await hasAccount())return;
    let data;
    try{data=await participantOverview(params.code,activeToken||null);}catch(error){if(!activeToken||!await hasAccount())throw error;data=await participantOverview(params.code,null);}
    if(!section.isConnected)return;
    if(data.approved===true&&data.published===true){privateLoaded=true;renderAccess(data,true);}
    else{
     // Pending participants must still be able to see the same public room chart.
     participantStatus=data;showPending(data);
    }
   }catch{
    if(!section.isConnected||!activeToken)return;
    statusLine.hidden=false;statusLine.textContent='Could not verify the saved registration. Open your guest registration to check its status.';
   }
  })();
 }
 function openAccount(tab='register'){location.hash=operationsHashV248(session.id,tab)+'&account=1';}
 function showDevice(choice){
  const section=el('section','gcc257-screen');
  section.innerHTML=deviceRequirementMarkupV158()+'<div id="gcc158-register-form" hidden>'+timeConfirmationMarkupV160()+netiquetteGuideMarkupV145({registration:true})+'<section id="gcc-v145-room-access" hidden></section></div>';
  place(section);
  // This is the original responsive poster and clock confirmation, not a separate duplicate of the old wizard.
  const time=bindTimeConfirmationV160(section,{getSession:()=>session,onConfirmed:()=>{
   if(session.platform&&session.platform!=='zoom'){complete();return;}
   guide.show(complete);
  },onBack:showWelcome});
  const guide=bindNetiquetteGuideV145(section,true,{registration:true});
  const complete=()=>{if(choice==='account')openAccount();else showIdentity();};
  bindDeviceRequirementV158(section);
  section.querySelector('#gcc158-understand').addEventListener('click',()=>time.show(),{once:true});
 }
 async function showIdentity(){
  if(!countries)countries=await getCountries();
  if(!root.isConnected)return;
  const section=el('section','gcc257-screen');section.append(header('Your school','Guest registration · Step 1 of 3'));
  const teacher=field('text',draft?.teacher||'','Your name or school contact',120),school=field('text',draft?.school||'','School or organisation',160),email=field('email',draft?.email||'','Email (optional)',254);
  teacher.autocomplete='name';school.autocomplete='organization';email.autocomplete='email';
  const country=el('select');const placeholder=el('option','','Choose country');placeholder.value='';country.append(placeholder);
  for(const c of countries){const op=el('option','',flag(c.code)+' '+c.name);op.value=c.code;country.append(op);}country.value=draft?.country||'';
  const fields=el('div','gcc257-form');fields.append(label('Your name / school contact *',teacher),label('School / organisation *',school),label('Country *',country),label('Contact email (optional, host only)',email));section.append(fields);
  section.append(actions(btn('← Back',showWelcome),btn('Continue →',()=>{
   if(!teacher.value.trim()||!school.value.trim()||!country.value||!email.checkValidity())throw Error('Enter your name, school and country. Check the optional email address.');
   draft={...draft,teacher:teacher.value.trim(),school:school.value.trim(),country:country.value,email:email.value.trim()};showRoster(false);
  },true)));place(section);
 }
 function showRoster(edit=false){
  const data=edit?guest:draft||{},section=el('section','gcc257-screen');section.append(header(edit?'Edit your registration':'How will you participate?',edit?'Your school registration':'Guest registration · Step 2 of 3'));
  let mode=data.participation_mode||'',expected=Number(data.expected||0);const radios=el('fieldset','gcc257-options gcc257-role');radios.append(el('legend','gcc257-sr-only','Participation type'));
  const studentBox=el('div','gcc257-students'),rows=el('div','gcc257-roster'),helpers=el('div','gcc257-roster');
  const count=field('number',String(expected));count.min='0';count.max='500';count.setAttribute('aria-label','Estimated student count');
  function addRow(target,person={},student=true){
   const r=el('div',student?'gcc257-student-row':'gcc257-helper-row');r.dataset.id=person.id||'';
   const name=field('text',person.name||'',student?'Student display name':'Adult facilitator name',100);name.setAttribute('aria-label',name.placeholder);
   r.append(name);if(student){const grade=field('text',person.grade||'','Grade (optional)',30);grade.setAttribute('aria-label','Grade');r.append(grade);}
   const remove=button('×',()=>r.remove());remove.setAttribute('aria-label','Remove name');r.append(remove);target.append(r);
  }
  for(const st of data.students||[])addRow(rows,st);for(const h of data.helpers||[])addRow(helpers,h,false);
  const collect=(target,student=true)=>[...target.children].map(r=>{const inputs=r.querySelectorAll('input');const name=inputs[0].value.trim();const grade=student?inputs[1].value.trim():'';if(!name&&grade)throw Error('A student name is required.');return {...(r.dataset.id?{id:r.dataset.id}:{}),name,...(student?{grade}:{})};}).filter(r=>r.name);
  for(const [key,title,detail] of PARTICIPATION_V256){
   const l=el('label','gcc257-option');const radio=field('radio');radio.value=key;radio.name='gcc257-role';radio.checked=mode===key;
   const text=el('span');text.append(el('strong','',title),el('small','',detail));l.append(radio,text);radios.append(l);
   radio.onchange=()=>{if(key==='students_only'&&collect(helpers,false).length){say('Remove adult facilitators before changing to students only.',true);for(const x of radios.querySelectorAll('input'))x.checked=x.value===mode;return;}if(key==='facilitator_only'&&[...rows.querySelectorAll('input:first-child')].some(x=>x.value.trim())){say('Remove student names before changing to facilitator only.',true);for(const x of radios.querySelectorAll('input'))x.checked=x.value===mode;return;}mode=key;studentBox.hidden=!hasStudentsV259(mode);adultBox.hidden=mode==='students_only';say();};
  }
  section.append(radios);studentBox.hidden=!hasStudentsV259(mode);
  studentBox.append(label('Estimated students (0 if undecided)',count),el('p','gcc257-note','Enter display names of students from your school, or add names later using this registration.'),rows,button('+ Add student',()=>{if(rows.children.length<500)addRow(rows);}));
  const bulk=el('details','gcc257-bulk');bulk.append(el('summary','','Paste student names'));const paste=el('textarea');paste.rows=3;paste.placeholder='One name per line; optional tab-separated grade';bulk.append(paste,button('Append names',()=>{try{const list=parseRosterV248(paste.value,500-rows.children.length);for(const st of list)addRow(rows,st);paste.value='';say();}catch(e){say(e.message,true);}}));studentBox.append(bulk);section.append(studentBox);
  const adultBox=el('details','gcc257-bulk');adultBox.append(el('summary','','Additional adult facilitators (optional)'),helpers,button('+ Add facilitator',()=>{if(helpers.children.length<100)addRow(helpers,{},false);}));if(helpers.children.length)adultBox.open=true;adultBox.hidden=mode==='students_only';section.append(adultBox);
  section.append(actions(btn('← Back',()=>{if(edit){showTicket();return;}draft={...draft,participation_mode:mode,expected:Number(count.value)||0,students:collect(rows),helpers:collect(helpers,false)};return showIdentity();}),btn(edit?'Save registration':'Review →',async()=>{
   if(hasStudentsV259(mode)&&(!count.checkValidity()||count.value===''))throw Error('Enter a valid estimated student count.');
   const payload=guestPayloadV257(mode,mode==='facilitator_only'?0:Number(count.value),mode==='facilitator_only'?[]:collect(rows),mode==='students_only'?[]:collect(helpers,false));
   if(edit){guest=await registration(params.code,token,'update',{...payload,version:guest.version});showTicket();say('Registration saved.');}
   else{draft={...draft,...payload};showReview();}
  },true)));place(section);
 }
 function showReview(){
  const section=el('section','gcc257-screen');section.append(header('Review your registration','Guest registration · Step 3 of 3'),el('h2','gcc257-session-title',session.title),dateInfo());
  const info=el('div','gcc257-ticket-data');
  for(const [k,v] of [['Registrant / contact',draft.teacher],['School',flag(draft.country)+' '+draft.school],['Participation',modeLabelV256(draft.participation_mode)],['Student places',draft.expected],['Names entered',draft.students.length]])info.append(row(k,v));
  section.append(info);if(draft.participation_mode==='students_only')section.append(el('p','gcc257-note','Students will be registered under this school. No adult facilitator will be assigned.'));if(draft.students.length){const names=el('details','gcc257-bulk');names.append(el('summary','','Check student names'));for(const st of draft.students)names.append(el('p','',st.name+(st.grade?' · '+st.grade:'')));section.append(names);}
  const ack=field('checkbox');const ackLabel=el('label','gcc257-ack');ackLabel.append(ack,el('span','','I confirm these details and have permission from my school and, where required, a parent or guardian, to share student display names with the host and approved registered participants in the published breakout room chart, and allow students to find their own room using their registered school and display name.'));
  section.append(ackLabel,el('p','gcc257-note','Guest registrations require host approval. Use the same session link to view the overview; no GCC account is required.'));
  section.append(actions(btn('← Back',()=>showRoster(false)),btn('Submit registration ✓',async()=>{
   if(!ack.checked)throw Error('Confirm the registration details first.');if(!token)token=guestTokenV257();
   guest=await registration(params.code,token,'create',draft);
   // Editing stays protected in this tab, but viewing never needs an edit credential.
   rememberRegistration();sharedLink();showWelcome();
  },true)));place(section);
 }
 function showTicket(){
  const section=el('section','gcc257-screen gcc260-ticket-screen');section.append(header('Registration submitted',guest.status==='approved'?'✓ Approved':guest.status==='declined'?'Registration declined':'Awaiting host approval'));
  const ticket=el('article','gcc257-ticket'),state=el('span','gcc257-ticket-status '+guest.status,guest.status==='approved'?'✓ Approved':guest.status==='declined'?'Registration declined':'Awaiting host approval');
  ticket.append(state,el('h2','',session.title),dateInfo(),el('p','gcc257-note','Host time: '+localDateV257(session.starts_at,session.timezone)+' · '+session.timezone));
  const data=el('div','gcc257-ticket-data');for(const [k,v] of [['Registrant / contact',guest.teacher],['School',flag(guest.country)+' '+guest.school],['Participation',modeLabelV256(guest.participation_mode)],['Students registered',guest.students.length]])data.append(row(k,v));ticket.append(data);
  if(guest.published){
   const zoom=safeHttps(guest.zoom_url);if(zoom&&new URL(zoom).hostname.match(/(^|\.)zoom\.us$/)){const join=el('a','gcc257-primary','Join Zoom meeting');join.href=zoom;join.target='_blank';join.rel='noopener noreferrer';ticket.append(join);}
   for(const r of [...(guest.facilitator_rooms||[]),...(guest.student_rooms||[])])ticket.append(row(r.name,'Room '+r.room));
   if(guest.facilitator_room_students?.length){const assigned=el('details','gcc257-bulk');assigned.append(el('summary','','Students in my breakout room'));for(const r of guest.facilitator_room_students)assigned.append(row(flag(r.country)+' '+r.name+' · '+r.school,'Room '+r.room));ticket.append(assigned);}
  }else ticket.append(el('p','gcc257-note',guest.status==='approved'?'Your Zoom link and room assignments will appear when the host publishes the plan.':'Your Zoom link is not available until the host approves your registration and publishes the plan.'));
  const privateDetails=el('details','gcc257-bulk');privateDetails.open=true;privateDetails.append(el('summary','','My registration details'),ticket);
  if(guest.status!=='declined'){const overview=el('section','gcc260-overview');overview.append(el('p','','Loading session overview…'));section.append(overview);
   if(registration===guestRegistrationV257)participantOverviewV260(params.code,token).then(data=>{if(overview.isConnected)renderSessionOverviewV260(overview,data);}).catch(()=>{if(overview.isConnected){overview.replaceChildren(el('p','gcc257-note','Session overview unavailable. Refresh your registration to try again.'));privateDetails.open=true;}});
   else {overview.remove();privateDetails.open=true;}
  }
  if(guest.status==='declined')privateDetails.open=true;section.append(privateDetails);
  section.append(el('p','gcc257-note','Share the session link with your students. They can view the overview without logging in. You can edit your registration here or choose to remember it on this device.'));
  const controls=[btn('Open session overview',showPublicOverview,true),btn('Copy session link',()=>copy(sessionLink())),btn('Refresh registration',loadGuest)];if(guest.status!=='declined')controls.push(btn('Edit registration',()=>showRoster(true)));
  if(guest.status!=='declined'){let remembered=false;try{remembered=localStorage.getItem(savedTicketKey())===token;}catch{}
   const manage=el('details','gcc257-bulk');manage.append(el('summary','','Registration editing options'),el('p','gcc257-note','Only for the teacher managing this registration. Viewing the session does not require saving anything.'),btn('Copy private registration link',()=>{if(confirm('This private link allows anyone who has it to edit your registration. Keep it private. Copy it now?'))return copy(location.origin+location.pathname+privateGuestHashV257(params.code,token));}),btn(remembered?'Forget on this device':'Remember registration on this device',()=>{if(remembered)localStorage.removeItem(savedTicketKey());else{if(!confirm('Remember the registration on this device? Do not use this on a shared computer.'))return;localStorage.setItem(savedTicketKey(),token);}showTicket();}));section.append(manage);
  }
  controls.push(btn('← Session home',showWelcome));
  section.insertBefore(actions(...controls),section.children[1]);place(section);
 }
 try{
  if(!params||params.invalidToken)throw Error('Invalid session link. Ask your host for the registration link.');
  session=await metadata(params.code);if(!root.isConnected)return;
  if(token){await registration(params.code,token,'read',{}).then(data=>{guest=data;rememberRegistration();sharedLink();}).catch(()=>{token=null;sharedLink();});}showWelcome();
 }catch(e){say(e.message||'Could not load the session.',true);view.replaceChildren(button('← GCC Home',()=>location.hash='#/welcome'));}
}

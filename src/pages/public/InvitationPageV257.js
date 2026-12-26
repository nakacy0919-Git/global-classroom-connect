import {invitationParamsV257,guestTokenV257,guestPayloadV257,localDateV257,privateGuestHashV257} from '../../lib/invitationV257.js';
import {publicInvitationV257,guestRegistrationV257,participantOverviewV260,publicOverviewV261,joinZoomV273} from '../../services/invitationV257.js';
import {operationsHashV248,parseRosterV248} from '../../lib/teacherOperationsV248.js';
import {PARTICIPATION_V256,modeLabelV256,hasStudentsV259} from '../../lib/participationV256.js';
import {deviceRequirementMarkupV158,bindDeviceRequirementV158} from '../../lib/registrationDeviceGateV158.js';
import {timeConfirmationMarkupV160,bindTimeConfirmationV160} from '../../lib/registrationTimeGateV160.js';
import {netiquetteGuideMarkupV145,bindNetiquetteGuideV145} from '../../lib/netiquetteGuideV145.js';
import '../../styles/netiquetteGuideV145.css';
import '../../styles/invitationV257.css';
import {createSessionAccessV269} from '../../lib/sessionAccessV269.js';
import {supabase} from '../../services/supabase.js';
import logo from '../../assets/gcc-v119-official.webp';
const el=(tag,cls='',str='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=str;return x;};
const label=(title,input)=>{const x=el('label','',title);x.append(input);return x;};
const button=(text,fn,primary=false)=>{const b=el('button',primary?'gcc257-primary':'gcc257-secondary',text);b.type='button';b.onclick=fn;return b;};
const field=(type,value='',placeholder='',max=160)=>{const x=el('input');x.type=type;x.value=value;x.placeholder=placeholder;x.maxLength=max;return x;};
const flag=code=>/^[A-Z]{2}$/.test(code||'')?[...code].map(c=>String.fromCodePoint(c.charCodeAt(0)+127397)).join(''):'';
export function InvitationPageV257(){return '<section class="gcc257 gcc269" id="gcc257-invitation" aria-label="Session registration"><header class="gcc269-topbar"><img src="'+logo+'" alt="Global Classroom Connect"><strong>Registration &amp; Overview</strong><div class="gcc269-language"><select data-lang-select aria-label="Select interface language"><option value="en">English</option><option value="ja">日本語</option></select></div></header><div class="gcc257-shell"><p role="status" class="gcc257-status">Loading session…</p><div class="gcc257-view"></div></div></section>';}
export async function bindInvitationPageV257(root=document.querySelector('#gcc257-invitation'),{metadata=publicInvitationV257,registration=guestRegistrationV257,publicOverview=publicOverviewV261,participantOverview=participantOverviewV260,joinZoom=joinZoomV273,navigateZoom=url=>location.assign(url),hasAccount=async()=>!!(await supabase?.auth.getSession())?.data?.session,params=invitationParamsV257(location.hash),getCountries=async()=>{const r=await fetch('/country-master.json');if(!r.ok)throw Error('Country list unavailable');return (await r.json()).countries;}}={}){
 if(!root)return;
 const view=root.querySelector('.gcc257-view'),status=root.querySelector('.gcc257-status');
 let session=null,token=params?.token||null,guest=null,countries=null,draft=null,busy=false,access=null;
 const say=(message='',bad=false)=>{status.textContent=message;status.classList.toggle('bad',bad);};
 const place=node=>{view.replaceChildren(node);say();window.scrollTo({top:0,behavior:'auto'});};
 const header=(title,sub='')=>{const h=el('header','gcc257-header'),img=el('img');img.src=logo;img.alt='Global Classroom Connect';h.append(img);const text=el('div');text.append(el('span','gcc257-brand','GLOBAL CLASSROOM CONNECT'),el('h1','',title));if(sub)text.append(el('p','',sub));h.append(text);return h;};
 const btn=(text,fn,primary=false)=>button(text,async()=>{if(busy)return;busy=true;try{await fn();}catch(e){say(e.message||'Unable to continue.',true);}finally{busy=false;}},primary);
 const row=(title,value)=>{const r=el('div','gcc257-detail');r.append(el('span','',title),el('strong','',String(value)));return r;};
 const actions=(...buttons)=>{const a=el('div','gcc257-actions');a.append(...buttons);return a;};
 const dateInfo=()=>el('p','gcc257-date',localDateV257(session.starts_at)+' · Your local time');
 const sessionHash=()=> '#/j/'+params.code;
 const sessionLink=()=>location.origin+location.pathname+sessionHash();
 const copy=async(value)=>{try{await navigator.clipboard.writeText(value);say('Copied.');}catch{const x=el('input');x.value=value;x.readOnly=true;status.after(x);x.focus();x.select();say('Select and copy the link.');}};
 const loadGuest=async()=>{guest=await registration(params.code,token,'read',{});showTicket();};
 const savedTicketKey=()=> 'gcc260-ticket-'+params.code;
 const savedTicket=()=>{try{const t=sessionStorage.getItem(savedTicketKey())||localStorage.getItem(savedTicketKey());return /^[a-f0-9]{64}$/.test(t||'')?t:null;}catch{return null;}};
 const rememberRegistration=()=>{try{sessionStorage.setItem(savedTicketKey(),token);}catch{}};
 function sharedLink(){history.replaceState(null,'',sessionHash());}
 function forgetGuest(){
  try{sessionStorage.removeItem(savedTicketKey());localStorage.removeItem(savedTicketKey());}catch{}
  token=null;guest=null;sharedLink();showWelcome();
 }
 function accountSignIn(){location.hash='#/teacher-access?next=invitation&code='+params.code;}
 function showPublicOverview(){showWelcome();}
 async function getSnapshot(){
  const activeToken=token||savedTicket();
  const pub=Promise.resolve().then(()=>publicOverview(params.code)).then(publicData=>({publicData})).catch(()=>({publicError:true}));
  const priv=(async()=>{
   let account=false;try{account=await hasAccount();}catch{}
   if(!activeToken&&!account)return {account,hasTicket:false};
   try{
    let privateData;
    try{privateData=await participantOverview(params.code,activeToken||null);}
    catch(e){if(!activeToken||!account)throw e;privateData=await participantOverview(params.code,null);}
    return {privateData,account,hasTicket:!!activeToken};
   }catch{return {account,hasTicket:!!activeToken,ticketError:!!activeToken};}
  })();
  const [publicResult,privateResult]=await Promise.all([pub,priv]);
  return {...publicResult,...privateResult};
 }
 async function openSavedGuest(){
  const activeToken=token||savedTicket();if(!activeToken){showRegistration();return;}
  token=activeToken;
  try{guest=await registration(params.code,token,'read',{});showTicket();}catch(e){say(e.message||'Registration could not be opened.',true);}
 }
 function showWelcome(){
  access=createSessionAccessV269({session,place,loadSnapshot:getSnapshot,lookupPublic:(school,name)=>publicOverview(params.code,school,name),onRegister:showRegistration,loadJoinZoom:()=>joinZoom(params.code),navigateZoom,getCountries,copySession:()=>copy(sessionLink())});
  access.showHome();
 }
 function showRegistration(snapshot=access?.getSnapshot()){
  const section=el('section','gcc257-screen gcc269-screen gcc269-register-screen');
  section.append(button('← Session',()=>access.showHome()),el('h1','gcc269-heading','Registration'));
  const options=el('div','gcc257-options'),activeToken=token||savedTicket();
  const option=(title,desc,...controls)=>{const card=el('article','gcc257-option');card.append(el('h3','',title));if(desc)card.append(el('p','',desc));card.append(...controls);return card;};
  const existing=snapshot?.privateData;
  if(activeToken){
   options.append(option('Guest registration',existing?.approved===true?'Registration approved':existing?.approved===false?'Awaiting host approval':'Open your saved registration.',btn('Edit my guest registration',openSavedGuest,true)));
   const other=el('details','gcc257-bulk');other.append(el('summary','','Other registration options'));
   if(session.can_apply)other.append(btn('Register another school / class',()=>{token=null;guest=null;draft=null;showDevice('guest');}));
   other.append(btn('View or edit my GCC registration',()=>openAccount('register')),btn('Forget registration on this device',forgetGuest));section.append(options,other);
  }else if(existing&&snapshot?.account){
   options.append(option('Use my GCC account',existing.approved===true?'Registration approved':'Awaiting host approval',btn('View or edit my GCC registration',()=>openAccount('register'),true)));
   section.append(options);
  }else{
   if(session.can_apply){
    options.append(option('Use my GCC account','Register your school or reuse previous student lists.',btn('Register with GCC',()=>showDevice('account'),true)),option('Guest registration','Register without creating an account.',btn('Register without an account',()=>{token=null;guest=null;draft=null;showDevice('guest');})));
   }else section.append(el('p','gcc269-notice','Registration is closed. You can still view or edit an existing registration.'));
   section.append(options,btn('View or edit my GCC registration',()=>openAccount('register')),el('p','gcc257-note','Already registered as a guest? Reopen your private registration link or use the device where you registered.'));
  }
  place(section);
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
  section.append(ticket);
  const controls=[btn('Open session overview',showPublicOverview,true),btn('Copy session link',()=>copy(sessionLink())),btn('Refresh registration',loadGuest)];
  if(guest.status!=='declined')controls.push(btn('Edit registration',()=>showRoster(true)));
  if(guest.status!=='declined'){let remembered=false;try{remembered=localStorage.getItem(savedTicketKey())===token;}catch{}
   const manage=el('details','gcc257-bulk');manage.append(el('summary','','Registration editing options'),el('p','gcc257-note','Only for the teacher managing this registration. Viewing the session does not require saving anything.'),btn('Copy private registration link',()=>{if(confirm('This private link allows anyone who has it to edit your registration. Keep it private. Copy it now?'))return copy(location.origin+location.pathname+privateGuestHashV257(params.code,token));}),btn(remembered?'Forget on this device':'Remember registration on this device',()=>{if(remembered)localStorage.removeItem(savedTicketKey());else{if(!confirm('Remember the registration on this device? Do not use this on a shared computer.'))return;localStorage.setItem(savedTicketKey(),token);}showTicket();}));section.append(manage);
  }
  section.insertBefore(actions(...controls),section.children[1]);place(section);
 }
 try{
  if(!params||params.invalidToken)throw Error('Invalid session link. Ask your host for the registration link.');
  session=await metadata(params.code);if(!root.isConnected)return;
  if(token){await registration(params.code,token,'read',{}).then(data=>{guest=data;rememberRegistration();sharedLink();}).catch(()=>{token=null;sharedLink();});}showWelcome();
 }catch(e){say(e.message||'Could not load the session.',true);view.replaceChildren(button('← GCC Home',()=>location.hash='#/welcome'));}
}

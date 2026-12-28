import {teacherOperationsV248} from '../../services/teacherOperationsV248.js';
import {teacherApply,teacherRequests} from '../../services/teacherSelfService.js';
import {parseRosterV248} from '../../lib/teacherOperationsV248.js';
import '../../styles/teacherOperationsV248.css';
import {HOST_WORKFLOW_V254 as stages,hostWorkflowNavV254} from '../../lib/hostWorkflowV254.js';
import '../../styles/hostWorkflowV254.css';
import {invitationHashV257,localDateV257} from '../../lib/invitationV257.js';
import {previousRosterV257} from '../../services/invitationV257.js';
import {hostFlagV255} from '../../lib/hostFlagV255.js';
import '../../styles/adminCalendarV255.css';
import {PARTICIPATION_V256,modeLabelV256,initialModeV256,rosterStatusV256,requestFieldsV256,hasStudentsV259} from '../../lib/participationV256.js';
import '../../styles/participationV256.css';
import '../../styles/invitationV257.css';
import '../../styles/sessionWorkspaceMobileV258.css';
import '../../styles/sessionWorkspaceV260.css';
import {participantOverviewV260} from '../../services/invitationV257.js';
import {renderSessionOverviewV260} from '../../lib/sessionOverviewV260.js';
import {roomDraftV258,roomPairMapV258,moveRoomDraftV258,roomPlanV258} from '../../lib/roomDraftV258.js';
import {contactRoleV262,facilitatorRoleV262,registrationModeV262,contactRoleLabelV262,placementStatusV262,registrationNameSummaryV263,roleReviewV263,studentPlacementSummaryV263} from '../../lib/registrationPlacementV262.js';
import '../../styles/registrationPlacementV262.css';
import '../../styles/registrationWorkspaceV265.css';
import '../../styles/roomBoardV266.css';
import '../../styles/roomBoardV268.css';
import '../../styles/shareWorkspaceV270.css';
import {renderShareWorkspaceV270,shareIconV270,validZoomLinkV270} from '../../lib/shareWorkspaceV270.js';
import {roomCountsV268,roomDropSelectorV268} from '../../lib/roomBoardV268.js';
import {roomBoardPhotosV267} from '../../services/roomPhotosV267.js';
import {facilitatorAvatarV267,setFacilitatorPhotoV267} from '../../lib/roomPhotosV267.js';
import {facilitatorBoardV266,moveFacilitatorV266,facilitatorPlanV266} from '../../lib/roomBoardV266.js';
import {splitRegistrationNamesV265,registrationTotalsV265} from '../../lib/registrationWorkspaceV265.js';
import {prepareSuccessChime,showSuccessCelebration} from '../../lib/successCelebrationV142.js';
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;};
const label=(title,input)=>{const n=el('label','',title);n.append(input);return n;};
const number=(value,min,max)=>{const n=el('input');n.type='number';n.min=String(min);n.max=String(max);n.value=String(value);n.required=true;return n;};
const integer=n=>{if(!n.checkValidity()||!Number.isInteger(Number(n.value)))throw Error('Check the number fields.');return Number(n.value);};
const select=(choices,value='')=>{const n=el('select');for(const [v,t] of choices){const o=el('option','',t);o.value=String(v);n.append(o);}n.value=String(value);return n;};
let modeGroup=0;
const rolePicker=(value,onChoose)=>{
 const box=el('fieldset','gcc256-role-picker'),legend=el('legend','','How will you participate?');box.append(legend);
 const name='gcc256-mode-'+(++modeGroup);
 for(const [key,title,detail] of PARTICIPATION_V256){
  const opt=el('label','gcc256-role-option'),radio=el('input');radio.type='radio';radio.name=name;radio.value=key;radio.checked=value===key;
  const desc=el('span');desc.append(el('strong','',title),el('small','',detail));opt.append(radio,desc);box.append(opt);
  radio.onchange=()=>{if(radio.checked)onChoose(key,box);};
 }return box;
};
const panel=title=>{const p=el('section','gcc248-panel');p.append(el('h3','',title));return p;};
const flagged=(tag,txt,country)=>{const n=el(tag,'gcc255-flagged');if(country)n.append(hostFlagV255(country));n.append(el('span','',txt));return n;};

// Bundled role illustrations; names and flags remain visible for accessibility.
const avatars={
 facilitator:new URL('../../assets/room-avatars/teacher.svg',import.meta.url).href,
 student:new URL('../../assets/room-avatars/student.svg',import.meta.url).href
};
function personBadge(role,name,school='',country=''){
 const wrap=el('div','gcc258-person-badge gcc258-'+role);
 const avatar=role==='facilitator'?facilitatorAvatarV267('gcc258-avatar'):el('img','gcc258-avatar');if(role==='student')avatar.src=avatars[role];avatar.alt='';avatar.width=36;avatar.height=36;
 const identity=el('div','gcc258-identity');wrap.title=[name,school].filter(Boolean).join(' · ');identity.append(el('strong','',name||role),flagged('small',school,country));wrap.append(avatar,identity);return wrap;
}
const reveal=(title,...children)=>{const d=el('details','gcc258-disclosure');d.append(el('summary','',title),...children);return d;};
export async function mountTeacherOperationsV248(root,params,{rpc=teacherOperationsV248,apply=teacherApply,requestCountries={},loadRoomPhotos=rpc===teacherOperationsV248?roomBoardPhotosV267:async()=>new Map()}={}){
 if(!root)return;
 root.replaceChildren();const status=el('p','gcc248-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const body=el('div','gcc248-body gcc255-operation-body');root.append(status,body);
 if(!params){status.textContent='Invalid session link.';return;}
 let state=null,busy=false,dirty=false,stage=params.tab==='chart'?3:1,selectedClass='',participantStage=params.tab==='chart'?'chart':'roster',threadId='',registrationPane='auto',roomsPane='setup',sharePane='publish',roomFilter='auto',registrationFilter='all',selectedTrigger=null;
 let boardExpanded=false,boardCompact=false,boardFacOnly=false,boardScroll=0;
 const say=(text,error=false)=>{status.textContent=text;status.classList.toggle('error',error);for(const local of body.querySelectorAll('.gcc265-editor-status,.gcc268-board-status')){local.textContent=text;if(local.classList.contains('gcc268-board-status'))local.hidden=!text;local.classList.toggle('error',error);}};
 const button=(text,action,primary=false)=>{const b=el('button',primary?'gct-primary':'gct-secondary',text);b.type='button';b.onclick=async()=>{
  if(busy)return;busy=true;b.disabled=true;say('');
  try{await action();}catch(e){say(e.message||'Unable to complete this action.',true);}
  finally{busy=false;b.disabled=false;}
 };return b;};
 const discard=()=>!dirty||confirm('Discard unsaved changes on this screen?');
 const adminData=params.admin?{admin_mode:true}:{};
 let photoRequest=null,photoRequestedAt=0;
 const photoURLs=()=>{if(!photoRequest||Date.now()-photoRequestedAt>540000){photoRequestedAt=Date.now();photoRequest=Promise.resolve().then(()=>loadRoomPhotos(params.id,!!params.admin)).catch(()=>{photoRequest=null;return new Map();});}return photoRequest;};
 const countriesByTeacher={...requestCountries};
 const load=async()=>{
  state=await rpc(params.id,'read',adminData);photoRequest=null;
  // Owner-scoped request records contain verified school countries. Do not infer
  // country from names, or request another teacher's private data.
  if(rpc===teacherOperationsV248&&state.role==='host'&&!state.admin_only){
   try{for(const r of (await teacherRequests())||[])if(r.offer_id===params.id&&r.direction==='incoming'&&r.requesting_teacher_id) countriesByTeacher[r.requesting_teacher_id]=r.guest_country_name||r.guest_country_code;}catch{}
  }
  if(state.chart&&roomsPane==='setup'&&!dirty&&stage!==2)roomsPane='chart';
  if(root.isConnected)render();
 };
 const mutate=async(action,data={},message='Saved successfully.')=>{state=await rpc(params.id,action,{...data,...adminData,revision:state.revision});dirty=false;if(action==='save_roster_and_place'||action==='withdraw'||action==='review_guest')selectedClass='';if(root.isConnected){render();if(action==='save_roster_and_place')[...body.querySelectorAll('[data-school-id]')].find(n=>n.dataset.schoolId===selectedTrigger)?.focus({preventScroll:true});}say(message);};
 const linkFor=()=>location.origin+location.pathname+invitationHashV257(params.id);
 const share=(title,tab)=>{
  const box=el('div','gcc248-share'),input=el('input');input.readOnly=true;input.value=linkFor(tab);input.setAttribute('aria-label',title);
  const open=el('a','gct-secondary','Open link');open.href=input.value;open.target='_blank';open.rel='noopener noreferrer';
  box.append(label(title,input),open,button('Copy link',async()=>{try{await navigator.clipboard.writeText(input.value);say('Link copied.');}catch{input.focus();input.select();say('Select and copy the link manually.');}}));return box;
 };
 function navigation(s){
  if(s.role==='host'){
   const nav=hostWorkflowNavV254(stage,i=>{if(busy||i===stage||!discard())return;dirty=false;selectedClass='';say('');stage=i;render();});
   nav.classList.add('gcc265-top-nav');
   for(const [i,b] of [...nav.children].entries()){
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.7');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');icon.classList.add('gcc265-nav-icon');
    const paths=['M3 5h18v14H3z M3 6l9 7 9-7','M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M19 8a3 3 0 0 1 0 6 M21 21v-2a4 4 0 0 0-3-4 M9.5 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M14 4h6v6 M20 4l-9 9 M11 5H4v15h15v-7'];
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',paths[i]);icon.append(path);b.prepend(icon);
   }
   return nav;
  }
  const wrap=el('div','gcc249-steps');
  {
   for(const [key,name] of [['roster','My registration'],['messages','Private messages'],['chart','Ticket & rooms']]){
    const b=button(name,()=>{if(!discard())return;dirty=false;participantStage=key;render();});b.className='gcc249-step';b.setAttribute('aria-current',participantStage===key?'step':'false');wrap.append(b);
   }
  }return wrap;
 }
 function subnav(items,current,onChoose){
  const nav=el('nav','gcc255-subnav');nav.setAttribute('aria-label','Section views');
  for(const [key,name] of items){const b=el('button','gcc255-subtab',name);b.type='button';b.setAttribute('aria-pressed',String(key===current));b.onclick=()=>{if(busy||key===current||!discard())return;dirty=false;selectedClass='';say('');onChoose(key);render();};nav.append(b);}return nav;
 }
 function threads(s,host){
  const p=panel('Private teacher messages');
  p.append(el('p','','Messages are visible only to the host and the selected approved partner. Do not include sensitive student information. Refresh to check for replies.'));
  const approved=host?(s.requests||[]).filter(r=>!r.guest&&r.status==='approved'&&!r.reconfirmation):[];
  if(host&&!approved.length){p.append(el('p','','No approved partner yet. Accept a request first.'));return p;}
  const choices=approved.map(r=>[r.id,r.school+' · '+r.teacher]);
  if(host){if(!approved.some(r=>r.id===threadId))threadId=approved[0].id;const picker=select(choices,threadId);picker.onchange=()=>{if(!discard()){picker.value=threadId;return;}dirty=false;threadId=picker.value;render();};p.append(label('Partner teacher',picker));}
  const req=host?threadId:s.request_id;
  const list=el('div','gcc249-thread');
  const messages=(s.messages||[]).filter(m=>m.request_id===req);
  if(!messages.length)list.append(el('p','','No messages yet.'));
  for(const m of messages){
   const item=el('article','gcc249-message'+(m.sender_id===s.teacher_id?' mine':''));
   item.append(el('strong','',m.sender),el('small','',new Date(m.created_at).toLocaleString()),el('p','',m.body));
   if(m.registration_link){const a=el('a','gct-secondary','Open registration form');a.href=invitationHashV257(params.id);item.append(a);}list.append(item);
  }p.append(list);
  const message=el('textarea');message.rows=3;message.maxLength=2000;message.oninput=()=>{dirty=true;};
  p.append(label('Message',message));
  const include=el('input');include.type='checkbox';include.checked=host;include.onchange=()=>{dirty=true;};
  if(host){const l=el('label','gcc249-check','Include registration form link');l.prepend(include);p.append(l);}
  p.append(button('Send message',async()=>{if(!message.value.trim())throw Error('Enter a message.');await mutate('message',{request_id:req,body:message.value.trim(),registration_link:host&&include.checked},'Message sent.');},true));
  return p;
 }
 function requests(s){
  const p=panel('Review participation requests');
  if(!s.requests?.length)p.append(el('p','','No participation requests yet.'));
  const cards=el('div','gcc249-school-grid');
  for(const r of s.requests||[]){
   const row=el('article','gcc248-request');row.append(flagged('strong',r.school,r.country||s.members?.find(m=>m.teacher_id===r.teacher_id)?.country||countriesByTeacher[r.teacher_id]),el('span','',r.registration_role==='student'?(r.student_name||'Student')+(r.student_grade?' · '+r.student_grade:'')+' · Student registration':r.teacher+(r.guest?' · Guest (unverified)':'')),el('span','gcc249-state',modeLabelV256(r.participation_mode)+' · '+r.students+' student places · '+r.status+(r.reconfirmation?' · Awaiting schedule confirmation':'')));
   if(r.registration_role==='student'){
    row.append(el('small','','Supervising teacher: '+r.teacher));
    const norm=v=>String(v||'').normalize('NFKC').trim().toLocaleLowerCase(),sameSchool=m=>norm(m.school)===norm(r.school)&&(!m.country||!r.country||m.country===r.country);
    if(r.status==='pending'&&((s.members||[]).some(m=>m.teacher_id!==r.teacher_id&&sameSchool(m)&&(m.students||[]).some(st=>norm(st.name)===norm(r.student_name)))||
      (s.requests||[]).some(q=>q.id!==r.id&&q.status==='pending'&&q.registration_role==='student'&&sameSchool(q)&&norm(q.student_name)===norm(r.student_name))))row.append(el('strong','gcc263-warning','Possible duplicate student · Check before approving'));
   }
   if(r.guest&&r.contact_email)row.append(el('small','',r.contact_email));
   if(r.status==='pending'&&(!s.admin_only||r.guest)){
    const actions=el('div','gcc248-actions');
    for(const [decision,caption] of [['approved','Accept'],['declined','Deny']])actions.append(button(caption,async()=>{
     if(!discard()||!confirm(caption+' this participation request?'))return;threadId=r.id;
     registrationPane='auto';await mutate(r.guest?'review_guest':'review',{request_id:r.id,decision},decision==='approved'?(r.guest?'Guest approved. The session overview will update.':'Accepted. Registration invitation sent in GCC.'):'Request declined.');
    },decision==='approved'));row.append(actions);
   }else if(!r.guest&&!s.admin_only&&r.status==='approved'&&!r.reconfirmation)row.append(button('Message teacher',()=>{if(!discard())return;dirty=false;threadId=r.id;registrationPane='messages';render();}));
   cards.append(row);
  }p.append(cards);return p;
 }
 function rosters(s,host){
  const p=panel(host?'School registrations':'My registration');p.classList.add('gcc260-registrations');
  const placement=host?placementStatusV262(s):null;
  const members=s.members||[],desk=el('div',host?'gcc253-registration-desk':'gcc253-registration-desk single'),cards=el('div','gcc253-registration-editor');
  if(host){
   const overview=el('div','gcc262-overview');
   const rolesToReview=members.filter(m=>roleReviewV263(m,placement.byMember.get(m.teacher_id))).length;
   const namesTotal=placement.studentCount+placement.missingNames;
   for(const [value,caption,detail,warning] of [
    [placement.studentCount+' / '+namesTotal,'Names entered / student places',placement.missingNames?placement.missingNames+' more names to enter':placement.namesPending?'Check schools without names':'All reserved names entered',placement.namesPending>0],
    [placement.facPlaced+' / '+placement.facCount,'Facilitators in rooms',placement.facPlaced<placement.facCount?placement.facCount-placement.facPlaced+' not assigned':'All assigned',placement.facPlaced<placement.facCount],
    [placement.studentPlaced+' / '+placement.studentCount,'Named students in rooms',placement.studentPlaced<placement.studentCount?placement.studentCount-placement.studentPlaced+' not assigned':'All assigned',placement.studentPlaced<placement.studentCount],
    [placement.covered+' / '+placement.roomCount,'Rooms with a facilitator',placement.covered<placement.roomCount?placement.roomCount-placement.covered+' need a facilitator':'All covered',placement.covered<placement.roomCount]]){
    const box=el('div','gcc262-metric'+(warning?' attention':''));
    const copy=el('div','gcc263-metric-copy');copy.append(el('span','',caption),el('small','',detail));box.append(el('strong','',value),copy);overview.append(box);
   }
   const auto=button('Assign remaining rooms',async()=>{const duplicates=[...placement.byMember.values()].filter(v=>v.duplicateContact).length;if(!discard()||!confirm('Assign unplaced participants using their currently saved roles? Existing room assignments remain unchanged where possible.'+(rolesToReview?' '+rolesToReview+' contact(s) have a role or room to review. Cancel to check their roles first.':'')+(duplicates?' '+duplicates+' registration(s) have a possible duplicate facilitator; review these first if they are the same person.':'')))return;await mutate('auto_place',{},'Room assignments updated.');},true);
   auto.disabled=placement.facPlaced===placement.facCount&&Array.isArray(s.chart)&&placement.studentPlaced===placement.studentCount;
   const viewRooms=button('View room chart',()=>{if(!discard())return;dirty=false;stage=2;roomsPane='chart';render();});
   const tools=el('div','gcc262-tools');
   const filter=select([['all','All registrations'],['attention','Needs attention ('+placement.attention+')'],['names','Names to enter ('+placement.namesPending+')'],['roles','Check contact role / room ('+rolesToReview+')']],registrationFilter);
   filter.setAttribute('aria-label','Filter registrations');filter.onchange=()=>{if(!discard()){filter.value=registrationFilter;return;}registrationFilter=filter.value;selectedClass='';dirty=false;say('');render();};
   const rooms=number(s.room_count||1,1,100);rooms.setAttribute('aria-label','Number of breakout rooms');
   const resizeRooms=button('Rearrange rooms',async()=>{const count=integer(rooms);if(!discard()||!confirm('Rearrange the current roster into '+count+' breakout rooms? Fixed pairs and valid existing facilitator placements are preserved.'))return;await mutate('arrange_and_place',{room_count:count},'Room assignments updated.');});
   const roomTools=el('div','gcc265-room-tools');roomTools.append(label('Breakout rooms',rooms),resizeRooms);
   tools.append(filter,auto,viewRooms,roomTools);p.append(overview,tools);
  }else p.append(el('p','','Save now, even with no students. Return anytime to add, edit or remove names before the session ends.'));
  if(host&&members.length){
   const visibleMembers=members.filter(m=>{const v=placement.byMember.get(m.teacher_id);return registrationFilter==='all'||(registrationFilter==='attention'&&v.attention)||(registrationFilter==='names'&&v.namesPending)||(registrationFilter==='roles'&&roleReviewV263(m,v));});
   if(!visibleMembers.some(m=>m.teacher_id===selectedClass))selectedClass='';
   const list=el('div','gcc253-school-list gcc262-school-list');
   const summary=el('div','gcc253-school-summary');summary.append(el('strong','','Schools / contacts ('+members.length+')'));
   summary.append(el('span','',visibleMembers.length+' shown · Select a school to edit'));list.append(summary);
   if(!visibleMembers.length)list.append(el('p','gcc248-meta','All registrations are up to date.'));
   for(const m of visibleMembers){
    const v=placement.byMember.get(m.teacher_id);
    const b=button('',()=>{if(!discard())return;selectedTrigger=m.teacher_id;selectedClass=m.teacher_id;dirty=false;render();});
    b.className='gcc253-school-choice gcc262-school-card'+(v.attention?' attention':' complete');b.setAttribute('aria-haspopup','dialog');b.dataset.schoolId=m.teacher_id;b.setAttribute('aria-pressed',String(m.teacher_id===selectedClass));
    const identity=el('span','gcc253-school-identity');
    const review=roleReviewV263(m,v),nameStatus=registrationNameSummaryV263(v);
    identity.append(flagged('strong',m.school,m.country),el('small','',m.registration_role==='student'?(m.students[0]?.name||'Student')+' · Student registration':m.teacher+(m.guest?' · Guest':'')));
    const roleText=v.roleUnconfirmed?'Role not selected':(facilitatorRoleV262(v.role)?'Facilitator':contactRoleLabelV262(v.role))+(v.contactRoom?' · Room '+v.contactRoom:facilitatorRoleV262(v.role)||v.role==='student'?' · No room yet':'');
    identity.append(el('small','gcc262-contact-label',roleText));
    const counts=el('span','gcc265-school-counts');
    for(const [type,count,labelText] of [['facilitator',v.facCount,'Facilitators'],['student',v.studentCount,'Students']]){
     const group=el('span','gcc265-role-count '+type),copy=el('span','gcc265-count-copy'),icons=el('span','gcc265-avatar-stack');
     copy.append(el('strong','',String(count)),el('small','',labelText));
     // One icon per registered person. Large schools wrap instead of hiding people.
     for(let i=0;i<count;i++){const icon=el('img');icon.src=avatars[type];icon.alt='';icon.width=18;icon.height=18;icons.append(icon);}
     group.setAttribute('aria-label',count+' '+labelText.toLowerCase());group.append(copy,icons);counts.append(group);
    }
    const names=el('span','gcc263-name-status');names.append(el('span','',nameStatus.text));
    if(nameStatus.detail)names.append(el('strong','gcc263-warning',nameStatus.detail));
    const badges=el('span','gcc262-card-badges');
    const studentText=studentPlacementSummaryV263(v);
    if(studentText&&(v.role!=='student'||v.studentCount>1))badges.append(el('span','gcc263-placement'+(v.studentPlaced<v.studentCount?' gcc263-warning':''),studentText));
    if(v.facCount>1)badges.append(el('span','gcc263-placement'+(v.facPlaced<v.facCount?' gcc263-warning':''),v.facPlaced+' of '+v.facCount+' facilitators in rooms'));
    if(review)badges.append(el('span','gcc263-warning','Check role / room'));
    if(v.duplicateContact)badges.append(el('span','gcc263-warning','Check duplicate facilitator'));
    if(m.students.some(st=>splitRegistrationNamesV265(st).length>1))badges.append(el('span','gcc263-warning','Review multiple names in one row'));
    b.append(identity,counts,names);if(badges.children.length)b.append(badges);list.append(b);
   }
   desk.append(list);

  }
  for(const m of (host?members.filter(m=>m.teacher_id===selectedClass):members)){
   const section=el('article','gcc248-roster');
   const extra=Number.isInteger(s.extra_seats)?Math.max(0,s.extra_seats):0;
   const selfStudent=m.registration_role==='student';
   const limit=selfStudent?1:Math.min(500,Math.max(m.students.length,m.expected+extra));
   let hostSaveSlot=null;
   if(host){
    const editorHeader=el('div','gcc263-editor-header');hostSaveSlot=el('div','gcc263-save-slot');
    const schoolTitle=flagged('h4',m.school,m.country);schoolTitle.id='gcc265-editor-title';
    const close=button('Close ×',()=>closeEditor());close.classList.add('gcc265-editor-close');close.setAttribute('aria-label','Close registration editor');
    editorHeader.append(schoolTitle,hostSaveSlot,close);section.append(editorHeader);
    const feedback=el('p','gcc265-editor-status');feedback.setAttribute('role','status');section.append(feedback);
   }else section.append(flagged('h4',m.school,m.country),el('p','gcc248-meta',m.teacher+' · '+m.students.length+' registered · '+(m.finalized?'Saved · editable':m.students.length?'Draft · editable':'Awaiting student list')),
    el('p','gcc248-meta','Reserved: '+m.expected+' · Session seats available: '+extra+' · Class limit: '+limit));
   let role=contactRoleV262(m),mode=host?registrationModeV262(role):m.is_host?'with_students':initialModeV256(m);
   const studentEditor=el('div','gcc256-student-editor');
   let contactPicker=null,contactRoomPicker=null;const needsRoleReview=host&&roleReviewV263(m,placement.byMember.get(m.teacher_id));let roleConfirmed=!needsRoleReview;const helperPickers=new Map();
   const roomChoices=[['','Auto assign if unplaced'],...Array.from({length:s.room_count||1},(_,i)=>[i+1,'Room '+(i+1)])];
   const roomLabel=(id,kind)=>{const r=(kind==='student'?placement?.studentRooms:placement?.facRooms)?.get(id);return el('span','gcc262-chip '+(r?'ok':'warn'),r?'Room '+r:'Unplaced');};
   const roomPicker=(id,name)=>{const picker=select(roomChoices,placement?.facRooms.get(id)||'');picker.setAttribute('aria-label','Room for '+name);picker.onchange=()=>{dirty=true;};return picker;};
   if(host){
    const contact=el('div','gcc262-contact-control');
    const choices=[...(needsRoleReview?[['','Choose role (saved: '+contactRoleLabelV262(role)+')']]:[]),['with_students','Facilitator with students'],['facilitator_only','Facilitator only'],['student','Student (this person participates)'],['contact_only','Registration contact (not attending)']];
    contactPicker=select(choices,needsRoleReview?'':role);contactPicker.setAttribute('aria-label','Registration contact role');contactPicker.disabled=!!m.is_host||selfStudent;
    contactRoomPicker=roomPicker(m.teacher_id,m.teacher);
    const roleField=label('Role of registration contact',contactPicker),roomField=label('Facilitator room',contactRoomPicker);
    roomField.hidden=!facilitatorRoleV262(role);
    contact.append(el('strong','',m.teacher+(selfStudent?' · Supervising teacher':m.guest?' · Guest':m.is_host?' · Host':'')),roleField,roomField);
    if(needsRoleReview)contact.append(el('p','gcc262-contact-warning','Confirm whether this person is a facilitator, a student, or a contact who will not attend.'));
    if(placement.byMember.get(m.teacher_id)?.duplicateContact)contact.append(el('p','gcc262-contact-warning','The contact also appears in the extra facilitators. Check whether this is the same person.'));
    section.append(contact);
    contactPicker.onchange=()=>{
     const chosen=contactPicker.value,oldRole=role;if(!chosen){roleConfirmed=false;dirty=true;return;}
     const rowMatches=[...rows.children].filter(row=>row.querySelector('input').value.trim().toLocaleLowerCase()===String(m.teacher).trim().toLocaleLowerCase());
     const deny=msg=>{say(msg,true);contactPicker.value=roleConfirmed?oldRole:'';};
     if(!facilitatorRoleV262(chosen)&&collectHelpers().length){deny('Remove additional adult facilitators before choosing Student or Contact only.');return;}
     if(oldRole==='student'&&chosen!=='student'&&rowMatches.length){
      if(rowMatches.length!==1){deny('Check duplicate contact names in the student list before changing the role.');return;}
      const otherNames=[...rows.children].filter(row=>!rowMatches.includes(row)&&row.querySelector('input').value.trim());
      if(chosen==='facilitator_only'&&otherNames.length){deny('Other students are registered. Choose Facilitator + students instead.');return;}
      if(!confirm('Remove the registration contact from the student list and change their role?')){contactPicker.value=roleConfirmed?oldRole:'';return;}
      rowMatches[0].remove();
     }else if(chosen==='facilitator_only'&&[...rows.children].some(row=>row.querySelector('input').value.trim())){deny('Other students are registered. Choose Facilitator + students instead.');return;}
     if(chosen==='student'&&!rowMatches.length){
      if(rows.children.length>=limit){deny('No more student places for this class.');return;}
      if([...rows.children].some(row=>row.querySelector('input').value.trim())&&!confirm('Add '+m.teacher+' as a student? This name is not in the current student list. Check the list first if the person is already registered under another name.')){contactPicker.value=roleConfirmed?oldRole:'';return;}
      addRow({name:m.teacher});
     }
     if(chosen==='student'&&rowMatches.length>1){deny('Check duplicate contact names before selecting Student.');return;}
     role=chosen;roleConfirmed=true;mode=registrationModeV262(role);studentEditor.hidden=!hasStudentsV259(mode);adultEditor.hidden=mode==='students_only';roomField.hidden=!facilitatorRoleV262(role);dirty=true;repaintNames();say('');
    };
   }else if(!m.is_host){
    const picker=rolePicker(mode,(key,box)=>{
     if(key==='facilitator_only'&&[...rows.children].some(row=>row.querySelector('input').value.trim())){
      say('Remove student names and save before changing to facilitator only.',true);
      for(const radio of box.querySelectorAll('input'))radio.checked=radio.value===mode;
      return;
     }
     if(key==='students_only'&&collectHelpers().length){say('Remove additional adult facilitators before changing to students only.',true);for(const radio of box.querySelectorAll('input'))radio.checked=radio.value===mode;return;}
     mode=key;studentEditor.hidden=!hasStudentsV259(mode);adultEditor.hidden=mode==='students_only';dirty=true;
    });section.append(picker);
   }
   if(host){const capacity=el('details','gcc263-capacity');capacity.append(el('summary','','Registration details'),el('p','gcc248-meta','Student places reserved: '+m.expected+' · Available session seats: '+extra+' · Maximum class size: '+limit+(m.student_list_updated_at?' · Updated: '+new Date(m.student_list_updated_at).toLocaleString():'')));if(m.last_students_added_at)capacity.append(el('p','gcc256-recent','+'+m.last_students_added+' added · '+new Date(m.last_students_added_at).toLocaleString()));section.append(capacity);}
   studentEditor.hidden=!hasStudentsV259(mode);
   const studentsHeading=el('div','gcc263-students-heading'),studentNamesStatus=el('span','gcc248-meta');studentsHeading.append(el('h4','gcc253-subheading','Students'));
   if(host)studentsHeading.append(studentNamesStatus);
   studentEditor.append(studentsHeading);
   if(host){const labels=el('div','gcc263-student-labels');labels.append(el('span','','Name'),el('span','','Grade'),el('span','','Room'),el('span','',''));studentEditor.append(labels);}
   const rows=el('div','gcc249-student-rows');
   const addRow=(st={})=>{
    const row=el('div','gcc249-student-row');if(st.id)row.dataset.studentId=st.id;
    const name=el('input');name.value=st.name||'';name.maxLength=100;name.placeholder='Student name';name.setAttribute('aria-label','Student name');
    const grade=el('input');grade.value=st.grade||'';grade.maxLength=30;grade.placeholder='Grade';grade.setAttribute('aria-label','Grade');
    name.oninput=grade.oninput=()=>{dirty=true;updateNamesStatus();};
    const remove=button('×',()=>{row.remove();dirty=true;repaintNames();});remove.setAttribute('aria-label','Remove student row');remove.hidden=selfStudent;
    row.append(name,grade);if(host){row.classList.add('gcc262-student-row');row.append(roomLabel(st.id,'student'));}row.append(remove);rows.append(row);
   };
   const updateNamesStatus=()=>{if(!host)return;const entered=[...rows.children].filter(row=>row.querySelector('input').value.trim()).length,missing=Math.max(0,Number(m.expected||0)-entered),info=registrationNameSummaryV263({studentCount:entered,missing,namesPending:missing>0||(!entered&&['with_students','contact_only','student'].includes(role)&&!m.expected)});studentNamesStatus.className=info.warning?'gcc263-warning':'gcc248-meta';studentNamesStatus.textContent=info.text+(info.detail?' · '+info.detail:'');};
   const repaintNames=()=>{updateNamesStatus();};
   for(const st of m.students)addRow(st);
   if(!host&&hasStudentsV259(mode))while(rows.children.length<Math.min(limit,m.expected||0))addRow();
   repaintNames();

   if(!m.guest&&m.teacher_id===s.teacher_id){
    studentEditor.append(button('Import previous student list',async()=>{
     const previous=await previousRosterV257(params.id);if(!previous?.students?.length){say('No previous student list found.');return;}
     const existing=new Set([...rows.children].map(row=>{const inputs=row.querySelectorAll('input');return inputs[0].value.trim().toLowerCase()+'|'+inputs[1].value.trim().toLowerCase();}));
     const names=previous.students.filter(st=>!existing.has(st.name.trim().toLowerCase()+'|'+(st.grade||'').trim().toLowerCase()));
     const blanks=[...rows.children].filter(row=>!row.dataset.studentId&&[...row.querySelectorAll('input')].every(x=>!x.value.trim()));
     if(rows.children.length-blanks.length+names.length>limit)throw Error('Not enough remaining student places.');
     if(!names.length){say('All previous names are already listed.');return;}
     if(!confirm('Add '+names.length+' students from '+previous.title+'? Review and save the names for this session.'))return;
     blanks.forEach(row=>row.remove());for(const st of names)addRow({name:st.name,grade:st.grade});while(rows.children.length<Math.min(limit,m.expected||0))addRow();repaintNames();dirty=true;say('Previous names imported. Review and save.');
    }));
   }
   studentEditor.append(rows);const studentActions=el('div','gcc265-student-actions');
   if(!selfStudent)studentActions.append(button('+ Add student',()=>{const blank=[...rows.children].find(row=>!row.querySelector('input').value.trim());if(blank){blank.querySelector('input').focus();return;}if(rows.children.length>=limit)throw Error('No more places for this class. Refresh to check the latest session capacity.');addRow();repaintNames();rows.lastElementChild.querySelector('input').focus();dirty=true;}));
   if(host&&!selfStudent)studentActions.append(button('Split multiple names',()=>{
    const before=collect(),after=before.flatMap(splitRegistrationNamesV265);
    if(after.length===before.length){say('No comma-separated names found.');return;}
    if(after.length>limit)throw Error('Not enough remaining student places for '+after.length+' names.');
    if(!confirm('Split '+before.length+' entries into '+after.length+' separate students? Repeated names will be kept. Unmatched multiple grades will be left blank. Review names and grades before saving.'))return;
    rows.replaceChildren();for(const st of after)addRow(st);repaintNames();dirty=true;say('Names split. Review the individual records, then Save registration to update room placements.');
   }));
   if(!selfStudent)studentEditor.append(studentActions);
   const bulk=el('details');bulk.append(el('summary','','Paste a class list'));const paste=el('textarea');paste.rows=3;paste.placeholder='One name per line; optional tab-separated grade';paste.oninput=()=>{dirty=true;};
   bulk.append(paste,button('Append names',()=>{const newStudents=parseRosterV248(paste.value,limit);const blank=[...rows.children].filter(row=>!row.dataset.studentId&&!row.querySelector('input').value.trim());if(rows.children.length-blank.length+newStudents.length>limit)throw Error('Not enough remaining session seats.');blank.forEach(row=>row.remove());for(const st of newStudents)addRow(st);repaintNames();paste.value='';dirty=true;}));if(!selfStudent)studentEditor.append(bulk);section.append(studentEditor);
   const collect=()=>[...rows.children].map(row=>{const inputs=row.querySelectorAll('input');const name=inputs[0].value.trim(),grade=inputs[1].value.trim();if(!name&&grade)throw Error('Student name is required.');return {id:row.dataset.studentId||undefined,name,grade};}).filter(x=>x.name);
   const helpers=el('div','gcc249-student-rows');
   const addHelper=(person={})=>{const row=el('div','gcc249-helper-row');if(person.id)row.dataset.helperId=person.id;
    const name=el('input');name.value=person.name||'';name.maxLength=100;name.placeholder='Adult facilitator display name';name.setAttribute('aria-label','Adult facilitator display name');name.oninput=()=>{dirty=true;};
    const remove=button('×',()=>{row.remove();dirty=true;});remove.setAttribute('aria-label','Remove facilitator');row.append(name);if(host){row.classList.add('gcc262-helper-row');const picker=roomPicker(person.id,person.name||'new facilitator');if(person.id)helperPickers.set(row,picker);else{picker.disabled=true;picker.title='The room will be assigned on save. You can change it after saving.';}row.append(picker);}row.append(remove);helpers.append(row);};
   for(const person of m.helpers||[])addHelper(person);
   const adultEditor=el(host?'details':'div','gcc256-student-editor gcc263-adults');adultEditor.hidden=mode==='students_only';if(host)adultEditor.open=!!(m.helpers||[]).length;adultEditor.append(el(host?'summary':'h4','','Additional adult facilitators'+(host?' ('+(m.helpers||[]).length+')':'')),el('p','','Optional: additional adult facilitators (not the registration contact).'),helpers,button('+ Add facilitator',()=>{if(helpers.children.length>=100)throw Error('Maximum 100 helpers per class.');addHelper();dirty=true;}));section.append(adultEditor);
   const collectHelpers=()=>[...helpers.children].map(row=>({id:row.dataset.helperId||undefined,name:row.querySelector('input').value.trim()})).filter(x=>x.name);
   const actions=el('div','gcc248-actions');
   actions.append(button('Save registration',async()=>{
    if(host&&!roleConfirmed)throw Error('Confirm the registration contact role before saving.');
    if(!mode)throw Error('Choose how you will participate.');
    const students=mode==='facilitator_only'?[]:collect();if(selfStudent&&(students.length!==1||!students[0].grade))throw Error('A student registration needs one student name and grade.');if(students.length>limit)throw Error('This class exceeds the available student places ('+limit+').');
    if(m.students.length&&!students.length&&!confirm('Remove all student names from this class? The teacher remains registered.'))return;
     if(!host)participantStage='chart';
    const payload={teacher_id:m.teacher_id,students,helpers:mode==='students_only'?[]:collectHelpers(),finalized:true,release_seats:false,roster_version:m.roster_version,...(!m.is_host?{participation_mode:mode}:{})};
    if(host){
     if(role==='student'&&students.filter(st=>st.name.trim().toLocaleLowerCase()===String(m.teacher).trim().toLocaleLowerCase()).length!==1)throw Error('Include the registration contact exactly once in the student list.');
     const room_overrides={};if(facilitatorRoleV262(role)&&contactRoomPicker?.value)room_overrides[m.teacher_id]=Number(contactRoomPicker.value);
     if(mode!=='students_only')for(const [row,picker] of helperPickers)if(row.isConnected&&row.querySelector('input').value.trim()&&picker.value)room_overrides[row.dataset.helperId]=Number(picker.value);
     await mutate('save_roster_and_place',{...payload,contact_role:role,room_overrides},'Registration saved; room placements updated.');
    }else await mutate('save_roster',payload,'Registration saved. You can return and edit anytime.');

   },true));if(hostSaveSlot)hostSaveSlot.append(actions);else section.append(actions);
   if(host&&m.guest)section.append(button('Withdraw guest registration',async()=>{if(!discard()||!confirm('Withdraw this guest registration and update room assignments?'))return;await mutate('review_guest',{request_id:m.teacher_id,decision:'declined'},'Guest registration withdrawn.');}));
   if(host&&!m.is_host&&!m.guest){const removal=el('details');removal.append(el('summary','','Participation withdrawal'));
    for(const [scope,value,caption] of [['teacher',m.teacher_id,'Remove this class'],['school',m.school_id,'Remove all classes from this school'],['country',m.country,'Remove all guest classes from '+m.country]])if(value)removal.append(button(caption,async()=>{if(!discard()||!confirm(caption+'? This will remove the selected guest registration(s), release their places and update any current room chart.'))return;await mutate('withdraw',{scope,value},'Withdrawal saved. Any current room chart has been updated.');}));
    section.append(removal);
   }cards.append(section);
  }
  function closeEditor(){
   if(!discard())return;
   dirty=false;selectedClass='';say('');render();
   const trigger=[...body.querySelectorAll('[data-school-id]')].find(n=>n.dataset.schoolId===selectedTrigger);trigger?.focus({preventScroll:true});
  }
  if(host&&selectedClass&&cards.children.length){
   const editor=el('dialog','gcc265-editor-dialog');
   editor.setAttribute('aria-labelledby','gcc265-editor-title');
   editor.append(cards);editor.addEventListener('cancel',event=>{event.preventDefault();if(!busy)closeEditor();});
   desk.append(editor);
   // The session workspace may itself be a dialog. A native nested dialog
   // supplies focus trapping and Escape handling without covering its close control.
   queueMicrotask(()=>{if(editor.isConnected&&!editor.open)editor.showModal();});
  }else if(!host)desk.append(cards);
  p.append(desk);
  if(host){const registrationTools=el('div','gcc260-registration-tools');registrationTools.append(reveal('Registration link',share('Registration form · same link for teachers and students','register')));const w=el('details','gcc253-withdrawal');w.append(el('summary','','Registration withdrawal options'));
   const choices=(s.requests||[]).filter(r=>r.status==='approved'&&!r.guest).map(r=>[r.teacher_id,r.school+' · '+r.teacher]);if(choices.length){const picker=select(choices,choices[0][0]);w.append(label('Approved class (including unconfirmed schedule)',picker),button('Withdraw selected class',async()=>{if(!discard()||!confirm('Withdraw the selected approved class?'))return;await mutate('withdraw',{scope:'teacher',value:picker.value},'Class withdrawn.');}));}else w.append(el('p','','No guest classes to withdraw.'));registrationTools.append(w);p.append(registrationTools);}
  return p;
 }
 function roomSetup(s){
  const p=panel('Arrange breakout rooms');
  p.append(el('p','',s.ready?'All approved registrations are saved.':'You can arrange rooms now using the current student list. Later registrations will be added automatically; empty rooms remain available.'));
  const count=number(s.room_count||1,1,100);count.oninput=()=>{dirty=true;};
  p.append(label('Number of rooms',count),button('Arrange rooms',async()=>{if(!confirm('Rebalance the rooms while preserving fixed pairs and existing placements where possible?'))return;roomsPane='chart';await mutate('arrange_and_place',{room_count:integer(count)},'Students and facilitators arranged.');},true));
  if(s.plan_stale)p.append(el('p','gcc248-warning','Session or participation changed. Rebuild the chart before sharing.'));return p;
 }
 function fixedPairs(s){
  const p=panel('Fixed pairs');p.append(el('p','','Keep two students together through room changes. A student may belong to one fixed pair.'));
  const people=new Map((s.people||[]).map(x=>[x.id,x]));
  const pairs=(s.pairs||[]).filter(pair=>people.has(pair[0])&&people.has(pair[1])).map(x=>[...x]);
  const list=el('div','gcc249-pairs');
  const refresh=()=>{list.replaceChildren();for(const [i,pair] of pairs.entries()){
   const r=el('div','gcc249-pair gcc258-pair');const group=el('div','gcc258-pair-people');
   for(const id of pair){const st=people.get(id);group.append(personBadge('student',st.name,st.school,st.country));}
   const remove=button('Remove pair',()=>{pairs.splice(i,1);dirty=true;refresh();});r.append(group,remove);list.append(r);
  }if(!pairs.length)list.append(el('p','gcc248-meta','No fixed pairs yet.'));
  };
  refresh();const choices=[['','Select student'],...[...people.values()].map(x=>[x.id,x.name+' · '+x.school])];const one=select(choices),two=select(choices);
  const fields=el('div','gcc249-two');fields.append(label('Student 1',one),label('Student 2',two));
  p.append(fields,button('Add fixed pair',()=>{if(!one.value||!two.value||one.value===two.value||pairs.flat().includes(one.value)||pairs.flat().includes(two.value))throw Error('Choose two different, unpaired students.');pairs.push([one.value,two.value]);one.value=two.value='';dirty=true;refresh();}),list,button('Save fixed pairs',async()=>{if(!confirm('Save fixed pairs? Existing rooms will be rebalanced if a complete chart exists.'))return;await mutate('save_pairs',{pairs},'Fixed pairs saved.');},true));return p;
 }
 function facilitators(s){
  const p=panel('Facilitator placement');
  p.append(el('p','','Assign participating teachers and registered adult helpers to rooms. Several facilitators may share one room.'));
  p.append(button('Auto-assign unplaced',async()=>{if(!discard()||!confirm('Assign all unplaced facilitators? Existing placements are kept.'))return;await mutate('auto_place',{},'Unplaced facilitators assigned.');},true));
  const members=(s.members||[]).filter(m=>m.is_host||m.participation_mode!=='students_only');
  if(members.length){
   const owner=select(members.map(m=>[m.teacher_id,m.school+' · '+m.teacher]),members.find(m=>m.is_host)?.teacher_id||members[0].teacher_id);
   const helperName=el('input');helperName.placeholder='Adult facilitator display name';helperName.maxLength=100;
   const addFields=el('div','gcc249-two');addFields.append(label('School / class',owner),label('New facilitator',helperName));
   helperName.oninput=()=>{dirty=true;};
   p.append(reveal('+ Register facilitator',addFields,button('Register facilitator',async()=>{
    const m=members.find(x=>x.teacher_id===owner.value),name=helperName.value.trim();
    if(!m||!name)throw Error('Enter a facilitator name.');
    if((m.helpers||[]).length>=100)throw Error('Maximum 100 helpers per class.');
    if(!confirm('Register '+name+' as an adult facilitator? Save any other room edits separately first.'))return;
    await mutate('save_helpers',{teacher_id:m.teacher_id,helpers:[...(m.helpers||[]),{name}],roster_version:m.roster_version},'Facilitator registered. Select a room below.');
   },true)));
  }
  const byTeacher=new Map((s.facilitators||[]).map(x=>[x.teacher_id,x.room])),choices=[['','Unassigned'],...Array.from({length:s.room_count||1},(_,i)=>[i+1,'Room '+(i+1)])],items=[];
  const placement=el('div','gcc253-placement-grid'),progress=el('p','gcc253-placement-progress');
  const updateProgress=()=>{const assigned=items.filter(x=>x.picker.value),covered=new Set(assigned.map(x=>x.picker.value));progress.textContent=assigned.length+' / '+items.length+' facilitators assigned · '+covered.size+' / '+(s.room_count||1)+' rooms covered';};
  for(const m of s.facilitator_pool||members.map(m=>({id:m.teacher_id,name:m.teacher,school:m.school,country:m.country}))){const picker=select(choices,byTeacher.get(m.id)||'');picker.onchange=()=>{dirty=true;updateProgress();};items.push({id:m.id,picker});const row=el('label','gcc253-placement-row');picker.setAttribute('aria-label','Room for facilitator '+m.name);row.append(personBadge('facilitator',m.name,m.school,m.country),picker);placement.append(row);}
  updateProgress();const tools=el('div','gcc258-save-tools');tools.append(progress,button('Save placements',async()=>{if(!confirm('Save facilitator assignments?'))return;await mutate('save_facilitators',{facilitators:items.filter(x=>x.picker.value).map(x=>({teacher_id:x.id,room:Number(x.picker.value)}))},'Facilitators saved.');},true));p.append(tools,placement);return p;
 }
 function chart(s,edit){
  const p=panel(edit?'Arrange breakout rooms':'Breakout room chart');p.classList.add('gcc260-chart','gcc266-board');
  const status=placementStatusV262(s),assignments=s.chart||[],count=s.room_count||0;
  const stateLine=el('p','gcc248-meta gcc260-chart-state',s.published?'Published · saved room changes appear on the same participant link':s.chart?'Working room chart · host only':'No current room chart.');
  if(!s.chart){p.append(stateLine);if(edit)p.append(button('Set up breakout rooms',()=>{roomsPane='setup';render();},true));return p;}
  const draft=roomDraftV258(assignments),pairMap=roomPairMapV258(s.pairs||[]);
  const board=facilitatorBoardV266(s.facilitator_pool,s.facilitators,count);
  const grid=el('div','gcc248-room-grid gcc258-room-grid');grid.classList.toggle('gcc260-editing',edit);
  const wrapper=el('div','gcc268-chart-shell'),fullscreen=el('dialog','gcc268-fullscreen');
  fullscreen.setAttribute('aria-label','Full-screen breakout room editor');
  const canvas=el('div','gcc268-canvas');
  const dock=el('div','gcc268-room-dock'),dockGrid=el('div','gcc268-dock-grid'),dockHeader=el('div','gcc268-dock-head');
  const dockInfo=el('span','gcc268-dock-info');
  dockHeader.append(el('strong','','Room navigator · drop or tap a room'),dockInfo);dock.append(dockHeader,dockGrid);
  const localStatus=el('p','gcc268-board-status');localStatus.hidden=true;localStatus.setAttribute('role','status');
  const roomButtons=new Map();
  const currentScroller=()=>fullscreen.open?canvas:p.closest('.gcc255-stage-content')||document.scrollingElement;
  const warning=el('p','gcc248-warning');warning.hidden=true;
  const legend=el('div','gcc258-chart-legend');legend.append(el('span','','🟢 Facilitator'),el('span','','🔵 Student'),el('span','','🔗 Fixed pair'));
  const controls=el('div','gcc258-chart-controls'),progress=el('p','gcc262-placement-status');
  const choices=Array.from({length:count},(_,i)=>[i+1,'Room '+(i+1)]);
  const pageSize=innerWidth<=650?1:innerWidth<1050?(innerHeight>=900?6:4):innerHeight<740?5:10;
  const ranges=[];for(let start=1;start<=count;start+=pageSize){const end=Math.min(count,start+pageSize-1);ranges.push(['range:'+start+':'+end,'Rooms '+start+'–'+end]);}
  let viewFilter=edit?roomFilter:'all';
  const filter=select([['all','All rooms'],...(ranges.length>1&&pageSize>1?ranges:[]),...choices],viewFilter);
  if(!filter.value){viewFilter=edit?'all':count>pageSize?(pageSize===1?'1':ranges[0][0]):'all';filter.value=viewFilter;}
  controls.append(label('View room',filter));
  let selected=null,dragged=null;
  const changeNote=el('p','gcc258-change-note');changeNote.setAttribute('aria-live','polite');
  const moveNote=el('div','gcc266-move-note');moveNote.hidden=true;
  const moveLabel=el('strong'),cancelSelection=button('Cancel move',()=>{selected=null;paintSelection();});
  moveNote.append(moveLabel,cancelSelection);
  const tray=el('div','gcc266-unassigned');
  const move=(person,to)=>{
   if(!edit||busy||!person)return false;
   const from=person.role==='student'?draft.get(person.id):board.rooms.get(person.id);
   if(from===to)return false;
   const moved=person.role==='student'?moveRoomDraftV258(draft,pairMap,person.id,to,count):moveFacilitatorV266(board,person.id,to,count);
   if(!moved)return false;
   selected=null;dragged=null;dirty=true;
   changeNote.textContent=person.name+(person.role==='student'&&draft.has(pairMap.get(person.id))?' and fixed partner':'')+' → Room '+to+' · Unsaved';
   paintRooms();return true;
  };
  const clearDrop=()=>{for(const box of p.querySelectorAll('.gcc266-drop-over'))box.classList.remove('gcc266-drop-over');};
  const bindDrop=(target,room)=>{
   target.ondragover=event=>{if(!dragged||busy)return;event.preventDefault();event.dataTransfer.dropEffect='move';clearDrop();target.classList.add('gcc266-drop-over');};
   target.ondragleave=event=>{if(!target.contains(event.relatedTarget))target.classList.remove('gcc266-drop-over');};
   target.ondrop=event=>{if(!dragged||busy)return;event.preventDefault();event.stopPropagation();const person=dragged;dragged=null;clearDrop();move(person,room);};
  };
  const jumpToRoom=room=>{
   let target=grid.querySelector('[data-room="'+room+'"]');
   if(!target||target.hidden){viewFilter='all';if(edit)roomFilter=viewFilter;filter.value='all';paintRooms();target=grid.querySelector('[data-room="'+room+'"]');}
   if(target){target.scrollIntoView({block:'start',behavior:'auto'});target.querySelector('.gcc266-room-title')?.focus({preventScroll:true});}
  };
  for(let room=1;room<=count;room++){
   const b=el('button','gcc268-room-shortcut'),roomNum=el('strong','','Room '+room),roomStats=el('small','');
   b.type='button';b.dataset.room=String(room);b.append(roomNum,roomStats);
   b.onclick=()=>{if(busy)return;if(selected)move(selected,room);else jumpToRoom(room);};
   bindDrop(b,room);dockGrid.append(b);roomButtons.set(room,{button:b,counts:roomStats});
  }
  const paintSelection=()=>{
   moveNote.hidden=!selected;moveLabel.textContent=selected?'Move '+selected.name+' — tap a room number above.':'';
   for(const badge of p.querySelectorAll('[data-move-id]'))badge.classList.toggle('gcc266-selected',!!selected&&badge.dataset.moveId===selected.id&&badge.dataset.moveRole===selected.role);
   grid.classList.toggle('gcc266-choosing',!!selected);dock.classList.toggle('gcc268-choosing',!!selected);
  };
  const selectPerson=person=>{if(busy)return;selected=selected?.role===person.role&&selected?.id===person.id?null:person;paintSelection();};
  const bindDrag=(badge,person)=>{
   badge.draggable=true;badge.tabIndex=0;badge.setAttribute('role','button');badge.setAttribute('aria-label','Move '+person.name);badge.dataset.moveId=person.id;badge.dataset.moveRole=person.role;badge.classList.add('gcc266-draggable');
   badge.onclick=()=>selectPerson(person);
   badge.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectPerson(person);}};
   const grip=el('span','gcc266-grip','⠿');grip.onclick=event=>{if(event.pointerType&&event.pointerType!=='mouse')event.stopPropagation();};grip.title='Drag to another room';grip.setAttribute('aria-hidden','true');badge.prepend(grip);
   // Native desktop drag carries no student names or external data.
   badge.ondragstart=event=>{if(busy){event.preventDefault();return;}dragged=person;selected=null;paintSelection();event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain','gcc-room-person');badge.classList.add('gcc266-dragging');};
   badge.ondragend=()=>{dragged=null;clearDrop();badge.classList.remove('gcc266-dragging');};
   // Touch/stylus drag uses the grip only, so the room list still scrolls normally.
   grip.onpointerdown=event=>{
    if(event.pointerType==='mouse'||busy)return;
    event.preventDefault();event.stopPropagation();grip.setPointerCapture(event.pointerId);
    const pointer=event.pointerId,startX=event.clientX,startY=event.clientY;let moved=false,lastX=startX,lastY=startY,frame=0,target=null;
    const scroller=currentScroller();
    const locate=()=>{
     clearDrop();target=document.elementFromPoint(lastX,lastY)?.closest(roomDropSelectorV268);
     if(target&&p.contains(target)&&!target.hidden)target.classList.add('gcc266-drop-over');else target=null;
    };
    const tick=()=>{if(!moved)return;const rect=scroller===document.scrollingElement?{top:0,bottom:innerHeight}:scroller.getBoundingClientRect();const edge=52;if(lastY>=rect.top&&lastY<=rect.bottom){if(lastY>rect.bottom-edge)scroller.scrollTop+=12;else if(lastY<rect.top+edge)scroller.scrollTop-=12;}locate();frame=requestAnimationFrame(tick);};
    const cleanup=()=>{cancelAnimationFrame(frame);clearDrop();badge.classList.remove('gcc266-dragging');grip.onpointermove=grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=null;};
    grip.onpointermove=e=>{if(e.pointerId!==pointer)return;lastX=e.clientX;lastY=e.clientY;if(!moved&&Math.hypot(lastX-startX,lastY-startY)>7){moved=true;badge.classList.add('gcc266-dragging');frame=requestAnimationFrame(tick);}if(moved)locate();};
    grip.onpointerup=e=>{if(e.pointerId!==pointer)return;lastX=e.clientX;lastY=e.clientY;if(moved)locate();const to=target?Number(target.dataset.room):0;cleanup();if(moved&&to)move(person,to);else if(!moved)selectPerson(person);};
    grip.onpointercancel=grip.onlostpointercapture=cleanup;
   };
   return badge;
  };
  const personRow=(role,person,from)=>{
   const name=person.name||person.teacher||'',id=role==='student'?person.student_id:person.teacher_id||person.id;
   const row=el('div','gcc248-person gcc266-person-row '+(role==='student'?'gcc258-student-row ':'')+role);
   const badge=personBadge(role,name+(role==='student'&&person.grade?' · '+person.grade:''),person.school,person.country);
   if(role==='facilitator')photoURLs().then(urls=>{if(badge.isConnected)setFacilitatorPhotoV267(badge.querySelector('.gcc258-avatar'),urls.get(id));});
   const data={role,id,name};
   if(edit)bindDrag(badge,data);
   row.append(badge);
   if(role==='student'&&pairMap.has(id)){const pair=el('span','gcc249-state gcc266-fixed-pair','🔗 Fixed pair');pair.title='Fixed pair — moved together';row.append(pair);}
   if(edit){
    const picker=select([...(from?[]:[['','Room']]),...choices.map(([n])=>[n,String(n)])],from||'');
    picker.setAttribute('aria-label','Room for '+name);picker.dataset.movePicker=id;picker.dataset.moveRole=role;picker.title='Move '+name+' to another room';
    picker.onchange=()=>{const to=Number(picker.value);if(!to||!move(data,to))return;const next=[...p.querySelectorAll('[data-move-picker]')].find(n=>n.dataset.movePicker===id&&n.dataset.moveRole===role&&!n.closest('[hidden]'));(next||filter).focus({preventScroll:true});};
    row.append(picker);
   }
   return row;
  };
  const paintRooms=()=>{
   grid.replaceChildren();grid.classList.toggle('gcc260-room-focused',/^\d+$/.test(viewFilter));
   const roomCounts=roomCountsV268(count,draft,board.rooms),sizes=roomCounts.map(r=>r.students);
   const uncovered=roomCounts.filter(r=>!r.facilitators).length;
   dockInfo.textContent=uncovered?uncovered+' without facilitator':'All rooms covered';dockInfo.classList.toggle('needs-facilitator',!!uncovered);
   for(const r of roomCounts){const item=roomButtons.get(r.room);item.counts.textContent=r.facilitators+' F · '+r.students+' S';item.button.classList.toggle('needs-facilitator',!r.facilitators);item.button.setAttribute('aria-label','Room '+r.room+', '+r.facilitators+' facilitators, '+r.students+' students'+(!r.facilitators?', no facilitator':''));item.button.title=item.button.getAttribute('aria-label')+' — drop here or click';}
   warning.hidden=!sizes.length||Math.max(...sizes)-Math.min(...sizes)<=1;
   warning.textContent='Uneven room sizes. Check fixed pairs and room balance.';
   const covered=new Set(board.rooms.values());
   progress.textContent=board.rooms.size+'/'+board.people.size+' facilitators placed · '+draft.size+'/'+status.studentCount+' students placed · '+covered.size+'/'+count+' rooms covered';
   tray.replaceChildren();
   const unplaced=[...board.people].filter(([id])=>!board.rooms.has(id));
   if(edit&&unplaced.length){tray.append(el('strong','','Unassigned facilitators ('+unplaced.length+')'));const people=el('div','gcc266-tray-grid');for(const [,person] of unplaced)people.append(personRow('facilitator',person,0));tray.append(people);}
   tray.hidden=!edit||!unplaced.length;
   for(let room=1;room<=count;room++){
    const students=assignments.filter(st=>Number(draft.get(st.student_id))===room),fac=[...board.people].filter(([id])=>board.rooms.get(id)===room).map(([,person])=>person);
    const box=el('section','gcc248-room gcc258-room gcc266-room-target');box.dataset.room=String(room);
    const head=el('header','gcc258-room-head');
    if(edit){const target=el('button','gcc266-room-title','Room '+room);target.type='button';target.title='Move selected person to Room '+room;target.onclick=()=>{if(selected)move(selected,room);};head.append(target);
     bindDrop(box,room);
    }else head.append(el('h4','','Room '+room));
    head.append(el('span','gcc258-room-count',fac.length+' F · '+students.length+' S'));box.append(head);
    for(const f of fac)box.append(personRow('facilitator',f,room));
    if(!fac.length){box.classList.add('gcc268-no-teacher');box.append(el('span','gcc258-no-facilitator','No facilitator'));}
    for(const st of students)box.append(personRow('student',st,room));
    if(!students.length)box.append(el('p','gcc248-meta gcc268-no-students','No students'));
    const range=viewFilter.split(':');box.hidden=viewFilter!=='all'&&(range[0]==='range'?(room<Number(range[1])||room>Number(range[2])):viewFilter!==String(room));grid.append(box);
   }
   paintSelection();
  };
  if(edit)controls.append(button('Save rooms',async()=>{
   if(!confirm('Save student and facilitator assignments? Fixed pairs will remain together.'+(s.published?' The published chart will update.':'')))return;
   await mutate('save_room_board',{plan:roomPlanV258(draft),facilitators:facilitatorPlanV266(board)},'Student and facilitator assignments saved.');
  },true));
  filter.onchange=()=>{viewFilter=filter.value;if(edit)roomFilter=viewFilter;paintRooms();};
  if(edit)p.ondragover=event=>{if(!dragged||event.target.closest?.('.gcc268-room-dock'))return;const scroller=currentScroller();if(!scroller)return;const rect=scroller===document.scrollingElement?{top:0,bottom:innerHeight}:scroller.getBoundingClientRect();if(event.clientY>=rect.top&&event.clientY<=rect.bottom){if(event.clientY>rect.bottom-44)scroller.scrollTop+=12;else if(event.clientY<rect.top+44)scroller.scrollTop-=12;}};
  const toolbar=el('div','gcc260-chart-toolbar gcc266-board-toolbar');toolbar.append(controls,legend);
  if(!edit){p.append(toolbar,stateLine,grid);paintRooms();return p;}
  // Reparent the same live board, rather than copying or reloading its draft.
  // The native dialog works even inside the existing host workspace dialog.
  const modeButton=el('button','gct-secondary gcc268-expand','⛶ Full screen');modeButton.type='button';
  const densityButton=el('button','gct-secondary gcc268-density','Compact view');densityButton.type='button';
  const facButton=el('button','gct-secondary gcc268-fac-toggle','Facilitators only');facButton.type='button';
  const fullTitle=el('div','gcc268-full-title');fullTitle.append(el('strong','','Breakout room editor'),el('span','',s.title||''));
  const controlsRow=el('div','gcc268-display-tools');controlsRow.append(facButton,densityButton,modeButton);toolbar.insertBefore(fullTitle,controls);toolbar.insertBefore(controlsRow,legend);
  const applyView=()=>{
   p.classList.toggle('gcc268-expanded',fullscreen.open);p.classList.toggle('gcc268-compact',boardCompact);p.classList.toggle('gcc268-fac-only',boardFacOnly);
   densityButton.setAttribute('aria-pressed',String(boardCompact));densityButton.textContent=boardCompact?'Detailed view':'Compact view';
   facButton.setAttribute('aria-pressed',String(boardFacOnly));facButton.textContent=boardFacOnly?'Show everyone':'Facilitators only';
   modeButton.textContent=fullscreen.open?'⛶ Exit full screen':'⛶ Full screen';
   modeButton.setAttribute('aria-pressed',String(fullscreen.open));
  };
  const enterFull=(restoring=false)=>{
   if(fullscreen.open||!wrapper.isConnected)return;
   boardExpanded=true;
   if(!restoring){boardCompact=true;viewFilter='all';if(edit)roomFilter=viewFilter;filter.value='all';paintRooms();}
   fullscreen.append(p);fullscreen.showModal();applyView();
   canvas.scrollTop=restoring?boardScroll:0;modeButton.focus({preventScroll:true});
  };
  const exitFull=()=>{
   if(!fullscreen.open||busy)return;
   boardExpanded=false;boardScroll=0;
   fullscreen.close();wrapper.insertBefore(p,fullscreen);applyView();modeButton.focus({preventScroll:true});
  };
  modeButton.onclick=()=>{if(!busy)(fullscreen.open?exitFull():enterFull());};
  fullscreen.addEventListener('cancel',event=>{event.preventDefault();event.stopPropagation();exitFull();});
  densityButton.onclick=()=>{if(!busy){boardCompact=!boardCompact;applyView();}};
  facButton.onclick=()=>{if(!busy){boardFacOnly=!boardFacOnly;if(boardFacOnly&&selected?.role==='student'){selected=null;paintSelection();}applyView();}};
  toolbar.append(el('p','gcc266-board-hint','Drag a person to any room number, or select a person then tap a room.'),dock,moveNote,changeNote,localStatus);
  p.append(toolbar,stateLine,progress,warning,canvas);canvas.append(tray,grid);
  wrapper.append(p,fullscreen);paintRooms();applyView();
  if(boardExpanded)queueMicrotask(()=>enterFull(true));
  return wrapper;
 }
 function chooseSharePane(key){
  if(key===sharePane||!discard())return;
  dirty=false;sharePane=key;say('');render();
  const content=body.querySelector('.gcc255-stage-content');if(content)content.scrollTop=0;
  body.querySelector('.gcc270-preview-back,.gcc270-heading button')?.focus({preventScroll:true});
 }
 function publication(s,host){
  if(host)return renderShareWorkspaceV270({state:s,placement:placementStatusV262(s),link:linkFor(),button,
   onPreview:()=>chooseSharePane('chart'),
   onPublish:async()=>{if(dirty)throw Error('Save your changes first.');if(!confirm(s.ready?'Publish the grouped room overview, name lookup and Zoom join link to anyone with the session link? Full rosters remain limited to approved registrations.':'Some classes have not finished registration. Publish the current chart and Zoom join link to anyone with the session link, and include later registrations automatically?'))return;await mutate('publish',{allow_partial:!s.ready},'Published. The existing share link is unchanged.');},
   onSaveZoom:zoom_url=>mutate('save_zoom',{zoom_url},'Zoom link saved.'),onDirty:value=>{dirty=value;}});
  const p=panel('Meeting link');p.classList.add('gcc260-publication');
  const ticket=el('article','gcc257-ticket');const member=(s.members||[])[0];ticket.append(el('span','gcc257-ticket-status approved','✓ Approved'),el('h3','',s.title),el('p','gcc248-meta',localDateV257(s.starts_at)+' · Your local time'));if(member)ticket.append(el('p','',member.teacher+' · '+modeLabelV256(member.participation_mode)+' · '+member.students.length+' students'));ticket.append(button('Print ticket',()=>window.print()));p.append(ticket);
  const url=s.published&&validZoomLinkV270(s.zoom_url);
  if(url){const a=el('a','gct-primary','Join Zoom meeting');a.href=url;a.target='_blank';a.rel='noopener noreferrer';p.append(a);}
  else p.append(el('p','','The host has not published the meeting link yet.'));
  return p;
 }
 function shareChartPreview(s){
  const wrap=el('section','gcc270-share-preview'),head=el('header','gcc270-preview-head'),back=button('Back to share',()=>chooseSharePane('publish'));back.className='gcc270-control outline gcc270-preview-back';back.prepend(shareIconV270('back'));
  const title=el('div');title.append(el('h2','','Room chart preview'),el('p','',s.published?'Published plan · read-only preview':'Draft plan · only visible to the host'));
  head.append(back,title);const board=chart(s,false);board.querySelector('h3')?.remove();board.querySelector('.gcc260-chart-state')?.remove();wrap.append(head,board);return wrap;
 }
 function render(){
  const priorContent=body.querySelector('.gcc255-stage-content'),priorScroll=priorContent?.scrollTop||0,priorStage=body.dataset.stage;
  if(boardExpanded)boardScroll=body.querySelector('.gcc268-fullscreen[open] .gcc268-canvas')?.scrollTop||0;
  body.replaceChildren();const s=state,host=s.role==='host';body.dataset.stage=String(stage);
  if(!host||stage!==2||roomsPane!=='chart')boardExpanded=false;
  body.classList.toggle('gcc258-host',host);root.classList.toggle('gcc258-host-root',host);
  const header=el('header','gcc249-header');header.append(el('span','gcc249-kicker',host?(s.admin_only?'ADMIN WORKSPACE':'HOST WORKSPACE'):'TEACHER MODE'),el('h2','gcc248-title',s.title||'International exchange'));
  const date=el('p','gcc248-meta');try{date.textContent=new Intl.DateTimeFormat('en-GB',{dateStyle:'full',timeStyle:'short',timeZone:s.timezone}).format(new Date(s.starts_at))+' · '+s.timezone;}catch{date.textContent='Check session date and time';}
  const refresh=button('Refresh',async()=>{if(!discard())return;dirty=false;await load();});
  refresh.classList.add('gcc258-refresh');header.append(date);
  if(host){
   const totals=registrationTotalsV265(placementStatusV262(s),s),metrics=el('div','gcc265-header-totals');
   for(const [value,caption,style] of [[totals.total,'Total registered','total'],[totals.facilitators,'Facilitators','facilitator'],[totals.students,'Students','student'],[totals.missing,'Names missing','missing'],[totals.pending,'Pending requests','missing']]){
    const item=el('div','gcc265-header-metric '+style);item.append(el('strong','',String(value)),el('small','',caption));metrics.append(item);
   }
   header.append(metrics);
  }
  header.append(refresh);body.append(header);
  if(s.role==='applicant'){
   const p=panel('Request participation');
   p.append(el('p','',s.request_status==='none'?'Choose your participation type. Once approved, reopen this same link to update your registration.':'Request status: '+s.request_status+(s.participation_mode?' · '+modeLabelV256(s.participation_mode):'')+'. Return after acceptance and schedule confirmation.'));
   if(s.can_apply){
    let mode='';const count=number(0,0,500),min=number('',3,99),max=number('',3,99),message=el('textarea');min.required=max.required=false;message.maxLength=500;message.rows=2;
    const fields=el('div','gcc248-fields');fields.hidden=true;fields.append(label('Estimated students (0 if undecided)',count),label('Youngest age (optional)',min),label('Oldest age (optional)',max));
    const picker=rolePicker(mode,key=>{mode=key;fields.hidden=!hasStudentsV259(mode);dirty=true;});
    p.append(picker,fields,label('Message to host (optional)',message),button('Send join request',async()=>{
     const data=requestFieldsV256(mode,hasStudentsV259(mode)?integer(count):0,min.value===''?null:integer(min),max.value===''?null:integer(max));
     prepareSuccessChime();await apply(params.id,message.value.trim(),data.students,data.minAge,data.maxAge,mode);dirty=false;await load();say('Request sent.');showSuccessCelebration({title:'Request sent!',detail:'The host can now review your request.'});},true));
   }
   body.append(p);
   if(s.request_status==='pending'&&rpc===teacherOperationsV248){
    const overview=el('section','gcc260-overview');body.append(overview);
    participantOverviewV260(invitationHashV257(params.id).split('/').pop()).then(data=>{if(overview.isConnected)renderSessionOverviewV260(overview,data);}).catch(()=>{});
   }return;
  }
  const mainNav=navigation(s);
  body.append(mainNav);
  if(host){
   const stats=el('div','gcc249-stats');
   for(const [v,t] of [[(s.requests||[]).filter(r=>r.status==='pending').length,'Pending requests'],[(s.facilitator_pool||(s.members||[]).filter(m=>m.is_host||m.participation_mode!=='students_only')).length,'Facilitators'],[(s.members||[]).reduce((n,m)=>n+m.students.length,0),'Registered students'],[s.room_count||0,'Rooms']]){
    const card=el('div','gcc249-stat');card.append(el('strong','',String(v)),el('span','',t));stats.append(card);}
   const rosterActive=stage===1&&(registrationPane==='roster'||(registrationPane==='auto'&&!(s.requests||[]).some(r=>r.status==='pending'))||(s.admin_only&&registrationPane==='messages'));
   if(!rosterActive&&stage<2)body.append(stats);body.append(el('div','gcc249-stage-heading','STEP '+(stage+1)+' OF '+stages.length+' · '+stages[stage][0]));
   const content=el('div','gcc255-stage-content');
   if(stage===0){const p=panel('Invite teachers');p.append(el('p','','Share this registration link. Share this short link with teachers and students. Teachers may use a GCC account or register as a guest, and students can register themselves without an account. No account is required to view the session overview; GCC teachers can reuse previous student lists.'),share('Registration form','register'));content.append(p);}
   if(stage===1){
    const pending=(s.requests||[]).filter(r=>r.status==='pending').length;
    const pane=registrationPane==='auto'?(pending?'requests':'roster'):registrationPane;
    const active=s.admin_only&&pane==='messages'?'roster':pane;
    const options=[['requests','Requests ('+pending+')'],['roster','Student lists'],...(!s.admin_only?[['messages','Messages']]:[])];
    body.append(subnav(options,active,key=>registrationPane=key));
    if(active==='requests')content.append(requests(s));
    else if(active==='messages')content.append(threads(s,true));
    else content.append(rosters(s,true));
   }
   if(stage===2){
    body.append(subnav([['setup','Set up'],['pairs','Fixed pairs'],['facilitators','Facilitators'],['chart','Room chart']],roomsPane,key=>roomsPane=key));
    if(roomsPane==='setup')content.append(roomSetup(s));
    else if(roomsPane==='pairs')content.append(fixedPairs(s));
    else if(roomsPane==='facilitators')content.append(facilitators(s));
    else content.append(chart(s,true));
   }
   if(stage===3){
    content.classList.add('gcc270-stage');content.append(sharePane==='chart'?shareChartPreview(s):publication(s,true));
   }
   body.append(content);
   if(priorStage===String(stage))content.scrollTop=priorScroll;
  }else if(participantStage==='roster')body.append(rosters(s,false));
  else if(participantStage==='messages')body.append(threads(s,false));
  else {
   const overview=el('section','gcc260-overview');body.append(overview);
   const ticketControls=el('div','gcc248-actions');ticketControls.append(el('span','gcc257-ticket-status approved','✓ Approved'),button('Print overview',()=>window.print()));body.append(ticketControls);
   if(rpc===teacherOperationsV248){overview.append(el('p','','Loading session overview…'));participantOverviewV260(invitationHashV257(params.id).split('/').pop()).then(data=>{if(overview.isConnected)renderSessionOverviewV260(overview,{...s,...data},{ownId:s.teacher_id});}).catch(()=>{if(overview.isConnected){overview.replaceChildren(publication(s,false),chart(s,false));}});}
   else {overview.append(publication(s,false),chart(s,false));}
  }
 }
 try{say('Loading your session…');await load();say('');}catch(e){say(e.code==='PGRST202'?'Session operations are not enabled on this server yet.':e.message||'Unable to load session.',true);}
 return {canClose:()=>!busy&&discard()};
}



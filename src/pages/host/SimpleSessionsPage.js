import {adminCalendarEntriesV255,adminCalendarSummaryV255,officialRegistrationOverviewV255} from '../../lib/adminCalendarV255.js';
import '../../styles/adminCalendarV255.css';
import {hostFlagV255} from '../../lib/hostFlagV255.js';
import {HOST_WORKFLOW_V254,hostWorkflowNavV254} from '../../lib/hostWorkflowV254.js';
import '../../styles/hostWorkflowV254.css';
import {mountTeacherOperationsV248} from '../teacher/TeacherOperationsV248.js';
import {validOfferV248} from '../../lib/teacherOperationsV248.js';
import '../../styles/sessionDialogV167.css';
import {mountSessionCalendarV166} from '../../lib/sessionCalendarV166.js';
import {mountHostSessionDirectoryV233} from '../../components/HostSessionDirectoryV233.js';
import '../../styles/simpleSessionsV8.css';
import '../../styles/hostBentoV130.css';
import '../../styles/registrationRemovalV221.css';
import '../../styles/sessionTitleV164.css';
import '../../styles/privacyV103.css';
import '../../styles/sharePlanV104.css';
import {prepareSuccessChime,showSuccessCelebration} from '../../lib/successCelebrationV142.js';
import {mountRoomPlannerV9} from '../../components/RoomPlannerV9.js';
import {getEvents,addEvent,updateEvent} from '../../services/eventService.js';
import {fetchRoomDraft} from '../../services/roomDraftV91.js';
import {getRoomShareStatus,publishRoomShare,getSharedCodeStatus,issueSharedCode,disableSharedCode,getHostInvitation,issueHostInvitation} from '../../services/sharePlanV102.js';
import {makeSlot,toUtc} from '../../lib/matching.js';
import {mountPlanFieldsV203,readPlanV203} from '../../lib/sessionPlannerV203.js';
import {createFieldGuideV204} from '../../lib/sessionFieldGuideV204.js';
import '../../styles/sessionUxV204.css';
import {mountHostPlanEditorV203} from '../../lib/hostPlanEditorV203.js';
import {populateHostCountriesV208,selectedHostCountryV208} from '../../lib/sessionDiscoveryV208.js';
import {uploadSessionFlyerV203,saveHostPlanV203} from '../../services/sessionPlanServiceV203.js';
import '../../styles/sessionPlannerV203.css';
import {timePartsV112,timeRangeV112} from '../../lib/sessionTimeV112.js';
import '../../styles/sessionTimeV112.css';
import {getSessionSettings,saveSessionSettings} from '../../services/simpleSessionService.js';
import {listSessionSignups,reviewSessionSignup,removeSessionSignup,removeSessionStudent} from '../../services/sessionRosterService.js';
import {updateRegistrationNames} from '../../services/sessionManagerService.js';
import {englishName} from '../../lib/simpleRoster.js';
import {rosterOverviewV130,sessionScheduleV130,planFreshnessV130} from '../../lib/hostOverviewV130.js';
import {countryFlagAssetV131,unknownFlagAssetV131} from '../../lib/countryFlagAssetsV131.js';
function schoolFlagImageV131(signup){
 const countryCode=String(signup.country_code||'').trim().toUpperCase();
 const countryName=String(signup.country_name||countryCode||'Unknown country');
 const container=el('span','gcc-v130-school-flag');
 const image=document.createElement('img');
 image.className='gcc-v131-flag-img';
 image.alt='Flag of '+countryName;
 image.width=60;
 image.height=40;
 image.loading='lazy';
 image.decoding='async';
 image.referrerPolicy='no-referrer';
 image.onerror=()=>{image.onerror=null;image.src=unknownFlagAssetV131;};
 image.src=countryFlagAssetV131(countryName,countryCode);
 container.append(image);
 return container;
}
import {mountHostRoomAuditV106} from '../../lib/hostRoomAuditV106.js';
import {canRemoveSessionV105} from '../../lib/sessionDeletionV105.js';
import {deleteFinishedSessionV105} from '../../services/sessionDeletionV105.js';
const $=id=>document.getElementById(id);
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=String(text);return n;};
const fmt=(iso,zone='Asia/Tokyo')=>{try{return new Intl.DateTimeFormat('en',{timeZone:zone,dateStyle:'medium',timeStyle:'short'}).format(new Date(iso));}catch{return 'Date not set';}};
const defaultSettings=()=>({breakout_rooms:10,max_students:150,facilitators_per_room:1});
let activeEventId='';let activeStage=0;
export function SimpleSessionsPage(){return `
<section class="gcc-v8 gcc-v8-host" aria-label="Manage Global Classroom sessions">
  <header class="gcc-v8-top"><div><span class="gcc-v8-small">SESSION MANAGEMENT</span><p>Choose a session from the calendar to review registrations and manage rooms.</p></div><button type="button" id="gcc-v8-new" class="gcc-v8-secondary gcc-v166-new">+ New session</button></header>
  <div id="gcc-v8-create-wrap" class="gcc-v8-new-form" hidden>
    <h2>Create a session</h2>
    <form id="gcc-v8-create">
      <div class="gcc-v8-fields">
        <label>Session title * <input name="title" required maxlength="140" placeholder="e.g. Global Friends — Food & Culture" /></label>
        <label>Date * <input name="date" required type="date" /></label>
        <label>Start time * <input name="time" required type="time" /></label>
        <label>End time * <input name="endTime" required type="time" /></label>
        <label>Host country * <select name="host-country" required><option value="JP">🇯🇵 Japan</option><option value="PH">🇵🇭 Philippines</option><option value="EG">🇪🇬 Egypt</option></select></label><label>Time zone <select name="timezone"><option value="Asia/Tokyo">Japan (JST)</option><option value="Asia/Manila">Philippines</option><option value="Asia/Ho_Chi_Minh">Vietnam</option><option value="Asia/Jakarta">Indonesia</option><option value="Asia/Kuala_Lumpur">Malaysia</option><option value="Asia/Colombo">Sri Lanka</option><option value="Europe/London">United Kingdom</option><option value="America/New_York">USA Eastern</option></select></label>
        <label>Breakout rooms <input type="number" name="rooms" min="1" max="60" value="10" required /></label>
        <label>Maximum total participants (including the host school) *<input type="number" name="capacity" min="1" max="2000" value="150" required /></label>
        <label>Facilitators per room <select name="facs"><option value="1">1 person</option><option value="2">2 people</option><option value="0">No facilitator required</option></select></label>
      </div>
      <div id="gcc-v8-create-plan"></div>
      <div class="gcc-v8-actions"><button type="button" id="gcc-v8-cancel-new" class="gcc-v8-secondary">Cancel</button><button type="submit" class="gcc-v8-primary">Create session →</button></div>
    </form>
  </div>
  <div class="gcc255-view-bar"><div class="gcc255-view-switch" role="group" aria-label="Session display"><button type="button" id="gcc255-calendar-view" aria-pressed="true">Calendar</button><button type="button" id="gcc255-list-view" aria-pressed="false">List</button></div><button type="button" id="gcc255-calendar-refresh" class="gcc-v8-secondary">Refresh</button></div>
  <section id="gcc255-calendar-panel" aria-label="Admin session calendar"><p id="gcc255-calendar-status" class="gcc255-calendar-status" role="status">Loading sessions…</p><div class="gcc-v166-host-wrap gcc255-calendar" id="gcc-v166-host-calendar"></div></section>
  <div id="gcc-v233-directory" hidden></div>
  <div id="gcc-v167-workspace" class="gcc-v167-workspace" hidden>
  <section class="gcc-v8-current"><label>YOUR SESSION <select id="gcc-v8-host-select"><option value="">Loading…</option></select></label><div id="gcc-v8-current-title"></div></section>
  <section class="gcc-v8-focus" id="gcc-v8-focus">
    <div class="gcc-v8-focus-head"><span id="gcc-v8-stage-counter" class="gcc-v8-small">STEP 1 OF 4</span><div id="gcc-v8-stage-progress" class="gcc-v8-progress"></div></div>
    <h2 id="gcc-v8-stage-title">Get ready</h2>
    <p id="gcc-v8-stage-explain" class="gcc-v8-desc"></p>
    <div id="gcc-v8-host-panel"></div>
    <footer class="gcc-v8-footer"><button id="gcc-v8-host-back" type="button" class="gcc-v8-secondary" hidden>← Back</button><button id="gcc-v8-host-next" type="button" class="gcc-v8-primary">Next: Registrations →</button></footer>
  </section>
  </div>
  <p id="gcc-v8-host-message" class="gcc-v8-error" role="status" aria-live="polite"></p>
  <div id="gcc-v8-edit-wrap" class="gcc-v8-modal-cover" hidden>
    <div class="gcc-v8-modal" role="dialog" aria-modal="true" aria-labelledby="gcc-v8-edit-heading">
      <h3 id="gcc-v8-edit-heading">Edit names</h3>
      <p class="gcc-v8-help">English A–Z letters only. Approved students are updated in the Participant Pool.</p>
      <form id="gcc-v8-edit-form"><label>Teacher name <input id="gcc-v8-edit-teacher" maxlength="120" required /></label><div id="gcc-v8-edit-rows" class="gcc-v8-edit-rows"></div><p role="alert" id="gcc-v8-edit-error" class="gcc-v8-error"></p><div class="gcc-v8-actions"><button type="button" class="gcc-v8-secondary" id="gcc-v8-edit-cancel">Cancel</button><button type="submit" class="gcc-v8-primary">Save changes</button></div></form>
    </div>
  </div>
  <!-- GCC_V105_SESSION_DELETE: host-only confirmed deletion of finished sessions -->
  <div id="gcc-v105-delete-wrap" class="gcc-v8-modal-cover" hidden>
    <div class="gcc-v8-modal gcc-v105-delete-modal" role="dialog" aria-modal="true" aria-labelledby="gcc-v105-delete-heading">
      <h3 id="gcc-v105-delete-heading">Delete this session?</h3>
      <p id="gcc-v105-delete-summary" class="gcc-v8-help"></p>
      <p class="gcc-v105-delete-warning">The session, its signups, breakout room arrangements and sharing links will disappear. Global school and teacher profiles will remain. A private recovery snapshot will be kept by the administrator.</p>
      <form id="gcc-v105-delete-form">
        <label>Type the exact session title to confirm <input id="gcc-v105-delete-title" type="text" maxlength="140" autocomplete="off" required /></label>
        <p id="gcc-v105-delete-error" class="gcc-v8-error" role="alert" aria-live="polite"></p>
        <div class="gcc-v8-actions"><button type="button" class="gcc-v8-secondary" id="gcc-v105-delete-cancel">Cancel</button><button type="submit" class="gcc-v105-delete-confirm" id="gcc-v105-delete-confirm">Delete session permanently</button></div>
      </form>
    </div>
  </div>
</section>`;}
export function bindSimpleSessionsPage(){
 const root=document.querySelector('.gcc-v8-host');if(!root)return;
 const manageId=new URLSearchParams(location.hash.split('?')[1]||'').get('manage');
 if(validOfferV248(manageId)){
  const back=el('a','gcc-v8-secondary','← All sessions');back.href='#/sessions';
  const workspace=el('div','gct-portal gcc253-admin-workspace');root.replaceChildren(back,workspace);
  mountTeacherOperationsV248(workspace,{id:manageId,tab:'registrations',admin:true});
  return;
 }

 let events=[],settings=[],signups=[],edit=null;
 let calendarV166=null;
 let directoryV233=null;
 let calendarRecords=[],calendarOfficialReady=false,calendarOfficialError=false;
 let teacherDialog=null;
 let dialogV167=null;
 let shareToken='',shareEvent='';
 let deletingSessionV105=null;
 mountPlanFieldsV203($('gcc-v8-create-plan'),'gcc-v8');
 const createGuide=createFieldGuideV204(root,$('gcc-v8-create'));
 const current=()=>events.find(x=>x.id===activeEventId);
 const conf=()=>settings.find(s=>s.event_id===activeEventId)||defaultSettings();
 const party=()=>signups.filter(s=>s.event_id===activeEventId);
 const notify=(text,bad=false)=>{for(const id of ['gcc-v8-host-message','gcc255-official-message']){const node=$(id);if(node){node.textContent=text;node.classList.toggle('bad',bad);}}};
 const btn=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};
 const link=()=>`${location.origin}${location.pathname}#/session-register`;
 function sessionOverviewV167(e){return officialRegistrationOverviewV255(e.id,signups);}
 function openTeacherCalendarWorkspaceV255(entry){
   if(!entry){notify('This session is unavailable.',true);return;}if(teacherDialog?.open)return;
   const dialog=el('dialog','gcc-v167-dialog gcc255-teacher-dialog');dialog.setAttribute('aria-label',entry.title);
   teacherDialog=dialog;const top=el('div','gcc-v167-dialog-top');top.append(el('h2','gcc-v167-dialog-heading','Session workspace'));
   let controller=null;
   const close=btn('✕ Close','gcc-v167-close',()=>{if(!controller||controller.canClose())dialog.close();});
   top.append(close);const workspace=el('div','gct-portal gcc253-admin-workspace gcc255-teacher-content');dialog.append(top,workspace);root.append(dialog);
   dialog.addEventListener('cancel',event=>{event.preventDefault();if(!controller||controller.canClose())dialog.close();});
   dialog.addEventListener('close',()=>{dialog.remove();teacherDialog=null;calendarV166?.focusSelected();directoryV233?.refresh();});
   dialog.showModal();
   // A historic offer remains visible in the calendar, but the operations RPC deliberately rejects ended sessions.
   if(Date.parse(entry.ends_at)<=Date.now()){
    workspace.append(el('h3','',entry.title),el('p','','This session has ended. Registration and room changes are closed.'),
     el('p','',entry.stats.schools+' approved classes · '+entry.stats.pending+' pending requests · '+entry.stats.reserved+' requested seats'));
    const list=btn('Open session list','gcc-v8-secondary',()=>{dialog.close();showView('list');});workspace.append(list);
    return;
   }
   mountTeacherOperationsV248(workspace,{id:entry.sourceId,tab:'registrations',admin:true},{requestCountries:entry.record?.requestCountries||{}}).then(result=>{controller=result;}).catch(err=>{
    workspace.append(el('p','gcc-v8-error',err.message||'Could not load session'));
   });
 }
 function openWorkspaceV167(e,stage=0){
   activeEventId=e.id;activeStage=stage;shareToken='';shareEvent='';paint();notify('');
   if(!dialogV167){
     dialogV167=el('dialog','gcc-v167-dialog');dialogV167.id='gcc-v167-dialog';
     const top=el('div','gcc-v167-dialog-top');
     const heading=el('h2','gcc-v167-dialog-heading','Session workspace');
     const close=btn('✕ Close','gcc-v167-close',()=>dialogV167.close());close.setAttribute('aria-label','Close session workspace');
     top.append(heading,close);
     const overview=el('div','gcc-v167-overview');overview.id='gcc-v167-overview';
     const content=el('div','gcc-v167-dialog-content');
     const status=el('p','gcc255-official-message');status.id='gcc255-official-message';status.setAttribute('role','status');dialogV167.append(top,overview,status,content);
     root.append(dialogV167);
     // Editing a roster uses overlays; keep them inside the native dialog's top layer.
     for(const id of ['gcc-v8-edit-wrap','gcc-v105-delete-wrap'])dialogV167.append($(id));
     const workspace=$('gcc-v167-workspace');workspace.hidden=false;content.append(workspace);
     dialogV167.addEventListener('cancel',event=>{const inner=['gcc-v8-edit-wrap','gcc-v105-delete-wrap'].find(id=>!$(id).hidden);if(inner){event.preventDefault();$(inner).hidden=true;}});
     dialogV167.addEventListener('close',()=>{
       calendarV166?.focusSelected();
     });
   }
   const overview=$('gcc-v167-overview');overview.replaceChildren();
   const info=sessionOverviewV167(e);
   const schedule=sessionScheduleV130(e);
   const top=el('div','gcc-v167-overview-head');
   const title=el('h3','',e.title);
   const badge=el('span','gcc-v167-status',e.status==='published'?'● Published':e.status==='draft'?'● Draft':e.status||'Unknown');
   top.append(title,badge);
   const date=el('p','gcc-v167-schedule','🕒 '+schedule.date+' · '+schedule.start+'–'+schedule.end+' '+schedule.zone);
   const stats=el('div','gcc-v167-stats');
   for(const [label,value] of [['Students',info.students],['Schools',info.schools],['Countries',info.countries.length],['Pending',info.pending]]){
     const card=el('div','gcc-v167-stat');card.append(el('strong','',value),el('span','',label));stats.append(card);
   }
   const nations=el('div','gcc-v167-countries gcc255-countries');
   if(info.countries.length)for(const country of info.countries){const badge=el('span','gcc255-flagged');badge.append(hostFlagV255(country),el('span','',country));nations.append(badge);}else nations.textContent='No approved countries yet';
   const tabs=hostWorkflowNavV254(stage,n=>{activeStage=n;paint();openWorkspaceV167(current(),n);});
   overview.append(top,date,stats,nations,tabs);
   if(!dialogV167.open)dialogV167.showModal();
 }
 function openCalendarSessionV166(entry){
   if(entry.source==='teacher'){openTeacherCalendarWorkspaceV255(entry);return;}
   const event=events.find(e=>e.id===entry.sourceId);
   if(event)openWorkspaceV167(event,1);
 }
 function showView(view){
   const calendar=view==='calendar';$('gcc255-calendar-panel').hidden=!calendar;$('gcc-v233-directory').hidden=calendar;
   $('gcc255-calendar-view').setAttribute('aria-pressed',String(calendar));$('gcc255-list-view').setAttribute('aria-pressed',String(!calendar));
   $('gcc255-calendar-refresh').hidden=!calendar;
 }
 $('gcc255-calendar-view').addEventListener('click',()=>showView('calendar'));
 $('gcc255-list-view').addEventListener('click',()=>showView('list'));
 $('gcc255-calendar-refresh').addEventListener('click',async()=>{const b=$('gcc255-calendar-refresh');b.disabled=true;try{await reload(false);}finally{b.disabled=false;}});
 function updateCalendarV166(){
   const entries=adminCalendarEntriesV255(events,calendarRecords,signups);
   if(!calendarV166){
     const mount=$('gcc-v166-host-calendar');
     calendarV166=mountSessionCalendarV166(mount,{events:entries,heading:'Session calendar · JST',zone:'Asia/Tokyo',
       cardSummary:adminCalendarSummaryV255,cardIcon:e=>e.country?hostFlagV255(e.country):null,onSelect:openCalendarSessionV166});
   }else calendarV166.setEvents(entries);
 }
 function currentLabel(){const p=$('gcc-v8-host-select');p.replaceChildren();$('gcc-v8-current-title').replaceChildren();if(!events.length){const o=el('option','','No sessions yet');o.value='';p.append(o);p.disabled=true;return;}
   p.disabled=false;for(const e of events){const o=el('option','',e.title);o.value=e.id;p.append(o);}p.value=activeEventId;
   const x=$('gcc-v8-current-title');x.replaceChildren();const e=current();if(e){
     const schedule=sessionScheduleV130(e);
     const display=el('div','gcc-v130-session-date');
     const clock=el('div','gcc-v130-clock');clock.setAttribute('aria-hidden','true');
     for(const [txt,cls] of [['12','top'],['3','right'],['6','bottom'],['9','left']])clock.append(el('span','gcc-v130-clock-number gcc-v130-clock-'+cls,txt));
     const hour=el('span','gcc-v130-clock-hand gcc-v130-clock-hour');hour.style.transform=`translateX(-50%) rotate(${schedule.hourAngle}deg)`;
     const minute=el('span','gcc-v130-clock-hand gcc-v130-clock-minute');minute.style.transform=`translateX(-50%) rotate(${schedule.minuteAngle}deg)`;
     clock.append(hour,minute,el('span','gcc-v130-clock-pin'));
     const info=el('div','gcc-v130-session-when');info.append(el('span','gcc-v130-session-day',schedule.date));
     const range=el('strong','gcc-v130-session-range',`${schedule.start}–${schedule.end}`);
     const timezone=el('span','gcc-v130-session-zone',schedule.zone);
     info.append(range,timezone);
     display.append(clock,info);
     x.append(display,el('span','gcc-v130-session-status gcc-v130-status-'+String(e.status||'draft').replace(/[^a-z]/gi,''),e.status||'draft'));
     if(canRemoveSessionV105(e))x.append(btn('Delete finished session…','gcc-v105-delete-open',()=>openRemoveSessionV105(e)));
   }
 }
 function formRow(label,value){const row=el('div','gcc-v8-information');row.append(el('span','',label),el('strong','',value));return row;}
 async function updateSettings(p){await saveSessionSettings({eventId:activeEventId,...p});await reload(false);notify('Session settings saved.');}
  function sessionTitleEditorV164(panel,e){
   const box=el('section','gcc-v164-title-editor');
   const heading=el('h3','','Session name');box.append(heading);
   const form=el('form','gcc-v164-title-form');
   const label=el('label','','Edit session name');
   const input=el('input');input.type='text';input.name='title';input.required=true;input.maxLength=140;input.value=e.title||'';
   input.autocomplete='off';label.append(input);
   const save=el('button','gcc-v8-secondary','Save session name');save.type='submit';
   const status=el('p','gcc-v164-title-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
   form.append(label,save,status);
   form.addEventListener('submit',async event=>{
     event.preventDefault();
     const title=input.value.trim();
     if(!title||title.length>140){status.textContent='Enter a session name (1–140 characters).';return;}
     if(title===e.title){status.textContent='The session name is already up to date.';return;}
     save.disabled=true;status.textContent='Saving session name…';
     try{await updateEvent(e.id,{title});await reload(false);notify('Session name updated. Existing registration and room chart links are unchanged.');}
     catch(error){status.textContent=error.message||'Could not update the session name.';notify(status.textContent,true);}
     finally{save.disabled=false;}
   });
   box.append(form);panel.append(box);
 }
 function scheduleEditorV112(panel,e){
   const box=el('section','gcc-v112-schedule-editor');box.append(el('h3','','Session schedule · start and end'));
   const f=el('form');const fields=el('div','gcc-v112-schedule-fields');
   let local=null;try{local=timePartsV112(e.starts_at,e.timezone||'Asia/Tokyo');}catch{}
   const inputs={};
   for(const [name,label,type,value] of [['date','Date','date',local?.date||''],['start','Start time','time',local?.time||''],['end','End time','time',e.ends_at?timePartsV112(e.ends_at,e.timezone||'Asia/Tokyo').time:'']]){
     const wrap=el('label','',label),inp=el('input');inp.type=type;inp.name=name;inp.value=value;inp.required=true;
     wrap.append(inp);fields.append(wrap);inputs[name]=inp;
   }
   f.append(fields);f.append(el('small','','Times use the session host’s time zone ('+(e.timezone||'Asia/Tokyo')+'). End time can be after midnight.'));
   const save=el('button','gcc-v8-secondary','Save session schedule');save.type='submit';f.append(save);
   f.addEventListener('submit',async event=>{event.preventDefault();
     const result=makeSlot({date:inputs.date.value,startTime:inputs.start.value,endTime:inputs.end.value,timezone:e.timezone||'Asia/Tokyo'});
     if(result.error){notify(result.error,true);return;}
     save.disabled=true;
     try{await updateEvent(e.id,{startsAt:result.startsAt,endsAt:result.endsAt});await reload(false);notify('Start and end times saved. Every country clock uses the updated schedule.');}
     catch(error){notify(error.message||'Could not save times',true);}finally{save.disabled=false;}
   });
   box.append(f);panel.append(box);
 }
 function stagePrepare(panel,e){
    sessionTitleEditorV164(panel,e);
    scheduleEditorV112(panel,e);
   if(e.status==='draft'){
     panel.append(el('p','gcc-v8-info-box','This session is a draft. Publish it when the details are ready.'));
     panel.append(btn('Publish session →','gcc-v8-primary',async()=>{if(Date.parse(e.starts_at)<=Date.now()){notify('Choose a future date first.',true);return;}
       try{if(!Array.isArray(e.session_details?.flow)||e.session_details.flow.length<2)throw Error('Save a complete session plan before publishing. Open the Registrations tab to enter it.');prepareSuccessChime();await updateEvent(e.id,{status:'published'});await reload(false);notify('Published. You can now share the registration link.');showSuccessCelebration({title:'Session published!',detail:'Teachers can now use the registration link.'});}catch(err){notify(err.message,true);}}));
   }else if(e.status==='published'){
     panel.append(el('h3','','Share one link with all teachers'));
     const url=el('input','gcc-v8-url');url.value=link();url.readOnly=true;url.setAttribute('aria-label','Teacher registration link');panel.append(url);
     panel.append(btn('Copy link','gcc-v8-primary',async()=>{try{await navigator.clipboard.writeText(link());notify(location.hostname==='localhost'?'Copied for local testing. Use your deployed website address for teachers.':'Link copied. Send it to participating teachers.');}catch{url.focus();url.select();notify('Select and copy the link above.',true);}}));
     panel.append(el('p','gcc-v8-help','Teachers choose a session and submit their own school and student names. No invitation codes.'));
   }else panel.append(el('p','gcc-v8-info-box','This session is not open for new registrations.'));
   const c=conf();const section=el('details','gcc-v8-config');section.append(el('summary','','Edit room settings'));
   const f=el('form','gcc-v8-config-form');
   for(const [name,label,val,min,max] of [['rooms','Breakout rooms',c.breakout_rooms,1,60],['capacity','Maximum students',c.max_students,1,2000]]){
     const l=el('label','',label),inp=el('input');inp.name=name;inp.type='number';inp.min=min;inp.max=max;inp.required=true;inp.value=val;l.append(inp);f.append(l);
   }
   const l=el('label','','Facilitators per room'),sel=el('select');sel.name='facs';for(const n of [0,1,2]){const o=el('option','',`${n}`);o.value=n;sel.append(o);}sel.value=c.facilitators_per_room;l.append(sel);f.append(l);
   const save=el('button','gcc-v8-secondary','Save settings');save.type='submit';f.append(save);
   const roomInput=f.querySelector('[name="rooms"]'),facSelect=f.querySelector('[name="facs"]');
   const roomHint=el('p','gcc-v8-help','Checking saved room chart…');
   f.append(roomHint);save.disabled=true;
   fetchRoomDraft(e.id).then(saved=>{
     if(saved?.draft?.rooms?.length){
       roomInput.value=String(saved.draft.rooms.length);roomInput.disabled=true;
       facSelect.value=String(saved.draft.prefs?.facilitatorsPerRoom??c.facilitators_per_room);
       facSelect.disabled=true;
       roomHint.textContent='A room chart is saved. To change the room count after issuing the permanent link or code, choose Rooms → Change room count. The same invitation remains valid.';
       f.append(btn('Change room count in Rooms →','gcc-v8-secondary',()=>{
         activeStage=2;paint();if(dialogV167?.open&&current())openWorkspaceV167(current(),2);
       }));
     }else roomHint.textContent='You can edit these initial room settings until the first room plan is saved.';
     save.disabled=false;
   }).catch(err=>{
     roomHint.textContent='Saved room plan could not be checked: '+err.message+'. Refresh before editing settings.';
     notify(roomHint.textContent,true);
   });
   f.addEventListener('submit',async evt=>{evt.preventDefault();const data=new FormData(f);save.disabled=true;
     try{await updateSettings({rooms:Number(roomInput.value),maxStudents:Number(data.get('capacity')),facilitatorsPerRoom:Number(facSelect.value)});}
     catch(err){notify(err.message,true);}finally{save.disabled=false;}});
   section.append(f);panel.append(section);
 }
 function stageRosters(panel,e){
   const list=[...party()].sort((a,b)=>Number(b.status==='pending')-Number(a.status==='pending'));const overview=rosterOverviewV130(list);
   const summary=el('div','gcc-v130-roster-summary');
   for(const [number,label] of [[overview.approved,'approved schools'],[overview.waiting,'waiting'],[overview.countries,'countries'],[overview.students,'students']]){
     const stat=el('div','gcc-v130-roster-stat');stat.append(el('strong','',number),el('span','',label));summary.append(stat);
   }
   panel.append(summary);
   const planDetails=el('details','gcc255-session-plan');planDetails.append(el('summary','','Session details & flyer'));panel.append(planDetails);
   mountHostPlanEditorV203(planDetails,{...e,max_students:(settings.find(s=>s.event_id===e.id)?.max_students||150)},async()=>{await reload(false);notify('Session details updated.');},err=>notify(err.message,true));
   const refresh=btn('↻ Refresh','gcc-v8-secondary gcc-v130-refresh',async()=>{refresh.disabled=true;try{await reload(false);}finally{refresh.disabled=false;}});
   panel.append(refresh);
   const sync=el('div','gcc-v130-plan-sync','Checking saved room plan…');sync.setAttribute('role','status');panel.append(sync);
   Promise.all([fetchRoomDraft(e.id),getRoomShareStatus(e.id)]).then(([draft,pub])=>{
     if(!sync.isConnected||activeEventId!==e.id)return;
     const state=planFreshnessV130({signups:list,savedDraft:draft,publication:pub});
     sync.replaceChildren();
     if(!state.revision)sync.append(el('span','','No saved room plan yet. Arrange rooms in Step 3.'));
     else {
       sync.append(el('strong','',`Saved rooms: ${state.savedStudents}/${state.approvedStudents} approved students`));
       if(state.allIncluded)sync.append(el('span','','✓ All approved students are in the saved room plan.'));
       else sync.append(el('span','',`⚠ ${state.missing} approved student(s) are not yet placed. Continue the saved arrangement in Step 3.`));
       if(state.publicationBehind){
         sync.classList.add('gcc-v130-sync-warning');
         sync.append(el('span','',`⚠ Published chart is older (revision ${state.published}; saved revision ${state.revision}). Participants cannot see the newest arrangement until you publish it again.`));
         sync.append(btn('Go to Share final plan →','gcc-v8-secondary',()=>{activeStage=3;paint();}));
       }
     }
   }).catch(err=>{if(sync.isConnected)sync.textContent='Could not check saved room status: '+err.message;});
   if(!list.length){panel.append(el('p','gcc-v8-info-box','No schools have registered yet. Share the link from the previous step.'));return;}
   const grid=el('div','gcc-v130-school-grid');
   for(const s of list){
     const card=el('article','gcc-v8-school-card gcc-v130-school-card');const n=(s.students||[]).length;
     const top=el('div','gcc-v130-school-top');
     const flag=schoolFlagImageV131(s);
     const names=el('div','gcc-v130-school-titles');
     names.append(el('span','gcc-v130-country',s.country_name||s.country_code||'Country'),el('h3','',s.school_name));
     top.append(flag,names);
     card.append(top);
     const meta=el('div','gcc-v130-school-meta');
     meta.append(el('span','gcc-v130-school-count',`${n} students`),el('span','gcc-v130-school-state gcc-v130-school-'+String(s.status||'pending').replace(/[^a-z]/gi,''),s.status||'pending'));
     card.append(meta);
     card.append(el('p','gcc-v130-teacher',`Teacher: ${s.teacher_name}`));
     const details=el('details','gcc-v130-roster-details');details.append(el('summary','',`View student names (${n})`));
     const roster=el('div','gcc-v130-student-list');
     for(const [i,st] of (s.students||[]).entries()){
       const line=el('div','gcc-v8-name gcc-v221-student-row');
       line.append(el('span','',`${i+1}. ${st.name}${st.grade?' · '+st.grade:''}`));
       if(s.status==='approved'){
         const remove=btn('Remove','gcc-v8-secondary gcc-v221-danger gcc-v221-student-remove',()=>removeRegistration(s,st));
         remove.setAttribute('aria-label',`Remove ${st.name} from ${s.school_name} and breakout rooms`);
         line.append(remove);
       }
       roster.append(line);
     }
     roster.append(el('p','gcc-v8-help',`Facilitators: ${(s.facilitators||[]).join(', ')||'None'}`));
     details.append(roster);card.append(details);
     const actions=el('div','gcc-v8-actions gcc-v130-school-actions');
     if(s.status!=='declined')actions.append(btn('Edit names','gcc-v8-secondary',()=>openEdit(s)));
     if(s.status==='pending')actions.append(btn('Decline','gcc-v8-secondary',()=>review(s,false)),btn('Approve','gcc-v8-primary',()=>review(s,true)));
     if(s.status==='approved')actions.append(btn('Remove school','gcc-v8-secondary gcc-v221-danger',()=>removeRegistration(s)));
     card.append(actions);grid.append(card);
   }
   panel.append(grid,planDetails);
 }
 function stageRooms(panel,e){
   const mount=el('div','gcc-v9-mount');panel.append(mount);
   mountRoomPlannerV9({root:mount,event:e,settings:conf(),signups:party()});
 }
 function stageShare(panel){
   const session=current();const eventId=session?.id;
   const wrap=el('section','gcc-v104-host');panel.append(wrap);
   mountHostRoomAuditV106(panel,eventId);
   const heading=el('div','gcc-v104-host-intro');heading.append(el('h3','','One session. One code. All rooms.'));
   heading.append(el('p','','Publish once, then give everyone the same link and 6-digit code. Later registrations and room updates use the same invitation.'));
   wrap.append(heading);
   const body=el('div','gcc-v104-host-body');wrap.append(body);
   let liveToken=shareEvent===eventId?shareToken:'';
   let liveCode='';let busy=false;
   const alertMsg=(text,bad=false)=>notify(text,bad);
   const buildInvite=(code,token)=>`${session?.title||'Global Classroom'}\nBreakout room chart: ${location.origin}${location.pathname}#/room-plan?key=${token}\nSession code: ${code}\nKeep this invitation within the participating schools.`;
   const copy=async(value,what)=>{try{await navigator.clipboard.writeText(value);alertMsg(`${what} copied.`);}
      catch{alertMsg('Clipboard not available. Please select and copy the information.',true);}};
   async function refresh(){
     body.replaceChildren(el('p','gcc-v104-loading','Checking your published room chart…'));
     try{
       const [draft,pub,gate,invite]=await Promise.all([fetchRoomDraft(eventId),getRoomShareStatus(eventId),getSharedCodeStatus(eventId).catch(()=>({needsDatabase:true,ready:false})),getHostInvitation(eventId)]);
       if(!body.isConnected||current()?.id!==eventId)return;
       body.replaceChildren();
       const revision=Number(draft?.revision||0);
       if(!revision){body.append(el('p','gcc-v104-note','No saved rooms yet. Go back to Step 3 to arrange and save them.'));return;}
       const upToDate=pub?.is_active===true && pub.up_to_date===true;
       const alreadyIssued=gate?.issued===true;
       const ready=upToDate && gate?.ready===true;
       const sectionOne=el('section','gcc-v104-host-card');
       const oneHead=el('div','gcc-v104-card-title');oneHead.append(el('span','gcc-v104-number','1'),el('h4','','Publish your rooms'));
       sectionOne.append(oneHead);
       if(upToDate){
         sectionOne.append(el('p','gcc-v104-good','✓ Current room arrangement is published.'));
         sectionOne.append(el('p','gcc-v104-meta',`Saved revision ${revision} · Zoom link connected`));
         const details=el('details','gcc-v104-secondary-details');
         details.append(el('summary','','Update the Zoom link (keep the same invitation)'));
         addPublishForm(details,pub,revision);sectionOne.append(details);
       }else{
         if(pub?.is_active) sectionOne.append(el('p','gcc-v130-publish-warning',`⚠ Your saved room plan is revision ${revision}, but the published version is ${pub?.revision||'older'}. New participants will not appear in the shared chart until the current plan is published again. The original invitation link and access code remain unchanged when you publish the updated arrangement.`));
         sectionOne.append(el('p','gcc-v104-note',pub?.is_active?'Rooms have changed. Publish the current arrangement.':'A saved room chart is ready to publish.'));
         addPublishForm(sectionOne,pub,revision);
       }
       body.append(sectionOne);
       const sectionTwo=el('section','gcc-v104-host-card');
       const twoHead=el('div','gcc-v104-card-title');twoHead.append(el('span','gcc-v104-number','2'),el('h4','','Share one invitation'));
       sectionTwo.append(twoHead);
       if(gate?.needsDatabase){
         sectionTwo.append(el('p','gcc-v104-note','The session database update is not installed. Contact the administrator.'));
       }else if(!upToDate){
         sectionTwo.append(el('p','gcc-v104-muted','Publish the latest room arrangement in Step 1. Your invitation will stay unchanged.'));
       }else if(invite?.saved){
         sectionTwo.append(el('p',invite.ready?'gcc-v104-good':'gcc-v104-note',
           invite.ready?'✓ Permanent invitation is active. You can reopen and copy this same invitation at any time.':
             invite.disabled?'The session code is disabled.':'The code expired or the room plan needs updating.'));
         if(invite.expires_at){
           const until=new Date(invite.expires_at);
           sectionTwo.append(el('p','gcc-v104-meta',`Valid until ${Number.isNaN(until.getTime())?'the scheduled expiry':until.toLocaleString()}`));
         }
         const summary=el('div','gcc-v104-invitation');
         summary.append(el('p','gcc-v104-meta','PERMANENT ROOM CHART LINK'));
         const url=`${location.origin}${location.pathname}#/room-plan?key=${invite.token}`;
         const linkInput=el('input','gcc-v197-invite-link');
         linkInput.type='text';linkInput.value=url;linkInput.readOnly=true;
         linkInput.setAttribute('aria-label','Permanent room chart invitation URL');
         linkInput.style.width='100%';linkInput.style.boxSizing='border-box';
         linkInput.style.padding='10px';linkInput.style.border='1px solid #bfd9d6';
         linkInput.style.borderRadius='9px';linkInput.style.fontSize='14px';
         linkInput.addEventListener('focus',()=>linkInput.select());
         summary.append(linkInput);
         summary.append(el('p','gcc-v104-meta','6-DIGIT SESSION CODE'));
         summary.append(el('strong','gcc-v104-bigcode',invite.code));
         const actions=el('div','gcc-v104-small-actions');
         actions.append(
           btn('Copy invitation (link + code)','gcc-v104-primary',()=>copy(buildInvite(invite.code,invite.token),'Invitation')),
           btn('Copy link','gcc-v8-secondary',()=>copy(url,'Room link')),
           btn('Copy code','gcc-v8-secondary',()=>copy(invite.code,'6-digit code'))
         );
         summary.append(actions);sectionTwo.append(summary);
       }else if(invite?.needs_replacement){
         sectionTwo.append(el('p','gcc-v104-note','The old link and code were issued before secure re-display was available. They cannot be recovered. Since you have not shared them, replace them once; the new invitation will remain available here.'));
         sectionTwo.append(btn('Replace lost invitation once →','gcc-v104-primary',async()=>{
           if(!confirm('Replace the previously issued invitation? The old link and code will stop working. Only continue if they have not been shared.'))return;
           await createCode(true);
         }));
       }else if(invite?.can_issue){
         sectionTwo.append(el('p','gcc-v104-muted','Create the permanent session invitation. You can return later and copy the same link and code.'));
         sectionTwo.append(btn('Create permanent invitation →','gcc-v104-primary',async()=>{await createCode(false);}));
       }else{
         sectionTwo.append(el('p','gcc-v104-note',invite?.expired?'The previous code expired. Contact an administrator.':invite?.disabled?'Session access was disabled. Contact an administrator.':'Invitation is not available yet. Check the saved room plan.'));
       }
       if(upToDate && alreadyIssued){
         const extra=el('details','gcc-v104-secondary-details');extra.append(el('summary','','Emergency access control'));
         const buttons=el('div','gcc-v104-small-actions');
         buttons.append(btn('Emergency disable session code','gcc-v8-secondary',async()=>{
           if(!confirm('Stop participants from opening this session chart?'))return;
           try{await disableSharedCode(eventId);liveCode='';alertMsg('Session code disabled.');refresh();}
           catch(err){alertMsg(err.message,true);}
         }));
         extra.append(buttons);sectionTwo.append(extra);
       }
       body.append(sectionTwo);
       function addPublishForm(parent,pub,rev){
         const form=el('form','gcc-v104-publish-form');const label=el('label','','Zoom meeting link');
         const input=el('input');input.type='url';input.required=true;input.value=pub?.zoom_url||'';
         input.placeholder='https://zoom.us/j/123456789';input.maxLength=2000;label.append(input);form.append(label);
         const action=el('button','gcc-v104-primary',pub?.is_active?'Update published rooms / Zoom (keep same link)':'Publish rooms and create invitation →');action.type='submit';form.append(action);
         form.addEventListener('submit',async e=>{
           e.preventDefault();if(busy)return;
           let u;try{u=new URL(input.value.trim());}catch{alertMsg('Enter a valid Zoom link.',true);return;}
           if(u.protocol!=='https:' || !(u.hostname==='zoom.us'||u.hostname.endsWith('.zoom.us'))){alertMsg('Only HTTPS zoom.us links are accepted.',true);return;}
           if(!confirm(pub?.is_active?'Update the published room chart while keeping the existing invitation link and six-digit code?':'Publish the current room chart and create its permanent invitation link?'))return;
           busy=true;action.disabled=true;
           try{prepareSuccessChime();const saved=await publishRoomShare(eventId,rev,input.value.trim());
             if(saved.token){shareToken=saved.token;shareEvent=eventId;liveToken=saved.token;liveCode='';}
             alertMsg(saved.existing_link?'Published rooms updated. Original invitation link and six-digit code are unchanged.':'Published. Next, create the only shared 6-digit code.');await refresh();showSuccessCelebration({title:'Room chart published!',detail:saved.existing_link?'Your invitation stays the same.':'Save your invitation after issuing its code.'});}
           catch(err){alertMsg(`Could not publish: ${err.message}`,true);action.disabled=false;}
           finally{busy=false;}
         });parent.append(form);
       }
       async function createCode(replaceLost=false){
         if(busy)return;
         busy=true;
         try{
           const r=await issueHostInvitation(eventId,replaceLost);
           if(!r?.saved || !r?.ready || !/^[0-9]{6}$/.test(r.code||'') || !/^[a-f0-9]{64}$/.test(r.token||'')){
             throw Error('The server did not return a usable permanent invitation.');
           }
           alertMsg('Permanent invitation ready. The same link and code will appear whenever you reopen this page.');
           await refresh();
         }catch(err){
           alertMsg(`Could not create invitation: ${err.message}`,true);
         }finally{busy=false;}
       }
     }catch(err){if(body.isConnected){body.replaceChildren(el('p','gcc-v104-note',`Could not load sharing status: ${err.message}. Check the V10.4 SQL setup.`));}}
   }
   refresh();
 }
 function paint(){const e=current(),panel=$('gcc-v8-host-panel');panel.replaceChildren();currentLabel();root.dataset.popStep=String(activeStage);
   $('gcc-v8-focus').hidden=!e;if(!e)return;
   const titles=HOST_WORKFLOW_V254.map(step=>step[0]);
   const details=['Publish your session, then copy one registration link.','Check each school and approve its student list.','Mix students and prepare your breakout rooms.','Publish your finished room chart and Zoom link.'];
   $('gcc-v8-stage-counter').textContent=`STEP ${activeStage+1} OF 4`;
   $('gcc-v8-stage-title').textContent=titles[activeStage];$('gcc-v8-stage-explain').textContent=details[activeStage];
   $('gcc-v8-stage-progress').replaceChildren(...[0,1,2,3].map(n=>el('span',n<=activeStage?'active':'')));
   $('gcc-v8-host-back').hidden=activeStage===0;
   $('gcc-v8-host-next').hidden=activeStage===3;
   $('gcc-v8-host-next').textContent=['Next →','Next →','Next →'][activeStage]||'';
   if(activeStage===0)stagePrepare(panel,e);if(activeStage===1)stageRosters(panel,e);
   if(activeStage===2)stageRooms(panel,e);if(activeStage===3)stageShare(panel);
 }
 async function reload(resetStage){try{const [e,s,c]=await Promise.all([getEvents(),listSessionSignups(),getSessionSettings()]);events=e||[];settings=c||[];signups=s||[];calendarOfficialReady=true;calendarOfficialError=false;
   if(!events.some(x=>x.id===activeEventId))activeEventId=events.find(x=>x.status==='published')?.id||events[0]?.id||'';
   if(resetStage)activeStage=0;updateCalendarV166();paint();if(dialogV167?.open&&current())openWorkspaceV167(current(),activeStage);await directoryV233?.refresh();
 }catch(err){calendarOfficialError=true;$('gcc255-calendar-status').textContent='Official session registrations could not be loaded. Refresh to retry.';notify('Could not load sessions: '+err.message,true);}}
 async function removeRegistration(s,student=null){
   const schoolOnly=!student;
   const scope=schoolOnly
     ? `the school "${s.school_name}" and all ${(s.students||[]).length} of its registered students`
     : `student "${student.name}" from school "${s.school_name}"`;
   const eventName=current()?.title||'this session';
   if(!window.confirm(`Remove ${scope} from session "${eventName}"?\n\nThey will also be removed from the saved breakout rooms, and rooms will be rebalanced if needed. Existing shared room-chart links and six-digit codes will NOT be changed. This removal cannot be undone.`))return;
   try{
     const outcome=schoolOnly?await removeSessionSignup(s.id):await removeSessionStudent(s.id,student.id);
     await reload(false);
     const moved=Number(outcome?.reassigned_students||0);
     const removed=Number(outcome?.removed_students||0);
     if(outcome?.manual_balance_review){
       notify(`Removed ${removed} student(s). The room chart and existing access link are up to date, but locked pairs prevent perfect balance. Please review the rooms.`,true);
     }else{
       notify(`Removed ${removed} student(s) and updated breakout rooms. ${moved} remaining student(s) repositioned. Existing permanent link and access code are unchanged.`);
     }
   }catch(error){
     notify(`Removal failed; no partial changes were saved: ${error?.message||'Unknown error'}`,true);
   }
 }
 async function review(s,yes){if(!confirm(`${yes?'Approve':'Decline'} the registration from ${s.school_name}?`))return;
   try{
     if(yes)prepareSuccessChime();
     const outcome=await reviewSessionSignup(s.id,yes);
     await reload(false);
     const auto=outcome?.auto_assigned===true;
     const extra=Number(outcome?.added_students||0);
     const message=yes
       ? (auto
         ? `Approved! ${extra} student(s) automatically placed in the existing rooms. Published chart and six-digit access code remain valid.`
         : 'Approved! No saved arrangement exists yet. Create and publish the room plan before sharing.')
       : 'Registration declined.';
     notify(message);
     if(yes)showSuccessCelebration({title:'Registration approved!',detail:auto
       ? `${extra} new students seated. Existing classmates stayed in their assigned rooms.`
       : 'Students approved. Arrange rooms in Step 3.'});
    }catch(err){notify(err.message,true);}}
 function openEdit(s){edit=s;$('gcc-v8-edit-teacher').value=s.teacher_name;$('gcc-v8-edit-error').textContent='';const rows=$('gcc-v8-edit-rows');rows.replaceChildren();
   for(const [i,student] of (s.students||[]).entries()){const row=el('div','gcc-v8-edit-row');row.dataset.studentId=student.id;row.append(el('span','',`${i+1}.`));
     const input=el('input');input.value=student.name;input.maxLength=120;input.required=true;input.setAttribute('aria-label',`Student ${i+1} name`);input.name='student_name';row.append(input);
     const grade=el('input');grade.value=student.grade||'';grade.maxLength=40;grade.name='student_grade';grade.setAttribute('aria-label',`Student ${i+1} grade`);row.append(grade);rows.append(row);
   }$('gcc-v8-edit-wrap').hidden=false;$('gcc-v8-edit-teacher').focus();}
 function closeEdit(){edit=null;$('gcc-v8-edit-wrap').hidden=true;}
 $('gcc-v8-edit-cancel').addEventListener('click',closeEdit);
 $('gcc-v8-edit-form').addEventListener('submit',async evt=>{evt.preventDefault();if(!edit)return;
   const teacher=$('gcc-v8-edit-teacher').value.trim();const students=[...root.querySelectorAll('.gcc-v8-edit-row')].map(x=>({id:x.dataset.studentId,name:x.querySelector('[name=student_name]').value.trim(),grade:x.querySelector('[name=student_grade]').value.trim()}));
   if(!englishName(teacher)||students.some(s=>!englishName(s.name))){$('gcc-v8-edit-error').textContent='Use English A–Z spelling for every name.';return;}
   const submit=evt.currentTarget.querySelector('[type=submit]');submit.disabled=true;
   try{await updateRegistrationNames(edit.id,teacher,students);closeEdit();await reload(false);notify('Names saved.');}
   catch(err){$('gcc-v8-edit-error').textContent=err.message;}finally{submit.disabled=false;}
 });
 function openRemoveSessionV105(e){
   if(!canRemoveSessionV105(e)){notify('Only drafts and finished sessions may be deleted.',true);return;}
   deletingSessionV105={id:e.id,title:e.title};
   $('gcc-v105-delete-summary').textContent=`Session: ${e.title}`;
   $('gcc-v105-delete-title').value='';
   $('gcc-v105-delete-error').textContent='';
   $('gcc-v105-delete-wrap').hidden=false;
   $('gcc-v105-delete-title').focus();
 }
 function closeRemoveSessionV105(){deletingSessionV105=null;$('gcc-v105-delete-wrap').hidden=true;}
 $('gcc-v105-delete-cancel').addEventListener('click',closeRemoveSessionV105);
 $('gcc-v105-delete-form').addEventListener('submit',async event=>{
   event.preventDefault();
   const selected=deletingSessionV105;
   if(!selected)return;
   const typed=$('gcc-v105-delete-title').value.trim();
   if(typed!==selected.title){$('gcc-v105-delete-error').textContent='Type the exact session title to confirm.';return;}
   const submit=$('gcc-v105-delete-confirm');submit.disabled=true;
   $('gcc-v105-delete-error').textContent='Deleting session…';
   try{
     await deleteFinishedSessionV105(selected.id,selected.title);
     closeRemoveSessionV105();
     shareToken='';shareEvent='';activeEventId='';activeStage=0;
     await reload(true);
     notify('Session deleted. Its private recovery snapshot was saved.');
   }catch(error){$('gcc-v105-delete-error').textContent=error.message||'Could not delete session.';}
   finally{submit.disabled=false;}
 });
 $('gcc-v8-new').addEventListener('click',()=>{createGuide.clear();$('gcc-v8-create-wrap').hidden=false;$('gcc-v8-create').querySelector('[name=title]').focus();});
 $('gcc-v8-cancel-new').addEventListener('click',()=>{createGuide.clear();$('gcc-v8-create-wrap').hidden=true;});
 $('gcc-v8-create').addEventListener('submit',async evt=>{evt.preventDefault();createGuide.clear();const f=evt.currentTarget;const d=new FormData(f);
   const invalid=[...f.querySelectorAll('input,select,textarea')].find(x=>x.required&&!x.checkValidity());
   if(invalid){const msg='Complete or correct this required field.';notify(msg,true);createGuide.show(msg,0,'gcc-v8');return;}
   const date=String(d.get('date')||''),time=String(d.get('time')||''),endTime=String(d.get('endTime')||''),timezone=String(d.get('timezone')||'Asia/Tokyo'),title=String(d.get('title')||'').trim();
   const stamp=makeSlot({date,startTime:time,endTime,timezone});if(stamp.error){notify(stamp.error,true);createGuide.show(stamp.error,0,'gcc-v8');return;}if(Date.parse(stamp.startsAt)<=Date.now()){notify('Choose a future time.',true);createGuide.show('future date',0,'gcc-v8');return;}
   let plan;
   try{
    const local=$('gcc-v8-deadline').value;
    if(!local||local.length!==16)throw Error('Choose a registration deadline.');
    const deadline=toUtc(local.slice(0,10),local.slice(11),timezone);
    if(deadline.error)throw Error(deadline.error);
    plan=readPlanV203(root,'gcc-v8',{...stamp,startTime:time,endTime},deadline.iso,Number(d.get('capacity')));
   const host=selectedHostCountryV208(f.querySelector('[name="host-country"]'));
   plan.host_country_code=host.code;
   plan.host_country_name=host.name;
   }catch(err){notify(err.message,true);createGuide.show(err.message,0,'gcc-v8');return;}
   const button=f.querySelector('[type=submit]');button.disabled=true;
   try{
    prepareSuccessChime();
    const flyer=$('gcc-v8-flyerfile').files?.[0];if(flyer)plan.flyer_url=await uploadSessionFlyerV203(flyer);
    const created=await addEvent({title,startsAt:stamp.startsAt,endsAt:stamp.endsAt,timezone,status:'draft'});activeEventId=created.id;activeStage=0;
     await saveHostPlanV203(created.id,plan);
     await saveSessionSettings({eventId:created.id,rooms:Number(d.get('rooms')),maxStudents:Number(d.get('capacity')),facilitatorsPerRoom:Number(d.get('facs'))});
     $('gcc-v8-create-wrap').hidden=true;f.reset();await reload(false);notify('Session created. Publish it when ready.');showSuccessCelebration({title:'Session created!',detail:'Your session is saved as a draft. Publish it when ready.'});}
   catch(err){await reload(false);notify('Could not finish creating session: '+err.message,true);createGuide.show(err.message,0,'gcc-v8');}finally{button.disabled=false;}
 });
 $('gcc-v8-host-select').addEventListener('change',event=>{activeEventId=event.target.value;shareToken='';shareEvent='';activeStage=0;paint();const chosen=current();if(chosen)openCalendarSessionV166(chosen);notify('');});
 $('gcc-v8-host-back').addEventListener('click',()=>{activeStage=Math.max(0,activeStage-1);paint();if(dialogV167?.open&&current())openWorkspaceV167(current(),activeStage);notify('');});
 $('gcc-v8-host-next').addEventListener('click',async()=>{const next=Math.min(3,activeStage+1);activeStage=next;if(dialogV167?.open&&current())openWorkspaceV167(current(),next);if(next===2){$('gcc-v8-host-next').disabled=true;try{await reload(false);}finally{$('gcc-v8-host-next').disabled=false;}}else paint();notify('');});
 directoryV233=mountHostSessionDirectoryV233(root.querySelector('#gcc-v233-directory'),{
   onSelectEvent:async id=>{
     if(!events.some(e=>e.id===id))await reload(false);
     const entry=events.find(e=>e.id===id);
     if(entry)openWorkspaceV167(entry,1);
     else notify('This session could not be loaded. Refresh and try again.',true);
   },
   onSelectTeacher:record=>openTeacherCalendarWorkspaceV255(adminCalendarEntriesV255([],[record],[])[0]),
   onChange:()=>reload(false),
   onRecords:records=>{calendarRecords=records;$('gcc255-calendar-status').textContent=calendarOfficialError?'Official session registrations could not be loaded. Refresh to retry.':calendarOfficialReady?'':'Loading official session registrations…';updateCalendarV166();},
   onError:()=>{$('gcc255-calendar-status').textContent='Some sessions could not be loaded. Refresh to retry.';}
 });
 reload(true);
}

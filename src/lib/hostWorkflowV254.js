// One shared host workflow: official events and teacher-hosted exchanges use
// the same presentation, but retain their own authenticated services.
export const HOST_WORKFLOW_V254=[
 ['Invite teachers','Share the registration form'],
 ['Review registrations','Requests and student lists'],
 ['Arrange rooms','Breakout rooms and facilitators'],
 ['Share final plan','Zoom and permanent room chart']
];
export function hostWorkflowNavV254(active,onChoose){
 const nav=document.createElement('nav');nav.className='gcc254-host-steps';nav.setAttribute('aria-label','Session steps');
 for(const [i,[title,desc]] of HOST_WORKFLOW_V254.entries()){
  const b=document.createElement('button');b.type='button';b.className='gcc249-step';b.setAttribute('aria-current',i===active?'step':'false');
  const heading=document.createElement('strong');heading.textContent=['Invite','Registrations','Rooms','Share'][i];
  b.setAttribute('aria-label',title);b.title=desc;
  b.append(heading);b.addEventListener('click',()=>onChoose(i));nav.append(b);
 }
 return nav;
}
// The single, inline form is never cloned: draft fields retain their IDs,
// and publishing still validates every section in TeacherPortalPage.
export function mountHostCreateFormV254(root,{canOpen,onClose}){
 const $=id=>root.querySelector('#'+id),wrap=$('gcc254-create-wrap'),launch=$('gcc254-create-launch'),openButton=$('gcc254-create-open'),publish=$('gctp-publish');
 function refresh(){
  const enabled=canOpen();openButton.disabled=!enabled;publish.disabled=!enabled;
  $('gcc254-create-loading').textContent=enabled?'Create a session or resume your private draft.':'Waiting for your verified teacher profile and time zone.';
 }
 function open(){refresh();if(!canOpen())return;wrap.hidden=false;launch.hidden=true;}
 function close(){wrap.hidden=true;launch.hidden=false;refresh();}
 openButton.addEventListener('click',open);
 $('gcc254-create-close').addEventListener('click',async()=>{if(!canOpen())return;const button=$('gcc254-create-close');button.disabled=true;try{if(await onClose())close();}finally{button.disabled=false;}});
 return {open,close,refresh,isOpen:()=>!wrap.hidden};
}

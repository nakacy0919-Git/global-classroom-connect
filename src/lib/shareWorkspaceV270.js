// Final hand-off surface: user-facing link, publication status, and private host Zoom tools.
export function validZoomLinkV270(value){
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname==='zoom.us'||u.hostname.endsWith('.zoom.us'))?u.href:null;}catch{return null;}
}
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;};
const paths={
 link:'M10 13a4 4 0 0 0 6 .4l4-4a4 4 0 0 0-5.7-5.7l-2.3 2.3 M14 11a4 4 0 0 0-6-.4l-4 4a4 4 0 0 0 5.7 5.7l2.3-2.3',
 copy:'M8 8h12v13H8z M4 16H3V3h12v1',
 external:'M14 3h7v7 M21 3l-10 10 M10 4H3v17h17v-7',
 chart:'M4 20V12 M9 20V5 M14 20V9 M19 20V3 M2 20h20',
 check:'M5 12l4 4L19 6',
 search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M15 15l6 6',
 video:'M3 6h13v12H3z M16 10l5-4v12l-5-4',
 registration:'M8 5H4v16h16V5h-4 M8 3h8v4H8z M8 14l3 3 5-6',
 back:'M19 12H5 M11 5l-7 7 7 7'
};
export function shareIconV270(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.classList.add('gcc270-icon');
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',paths[name]);svg.append(p);return svg;
}
const decorate=(node,name)=>{node.prepend(shareIconV270(name));return node;};
const pill=(str,live)=>{const p=el('span','gcc270-pill '+(live?'live':'draft'),str);if(live)p.prepend(shareIconV270('check'));return p;};
const anchor=(caption,url,style,icon)=>{const a=el('a','gcc270-control '+style,caption);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return decorate(a,icon);};
const control=(button,caption,action,style,icon)=>{const b=button(caption,action);b.className='gcc270-control '+style;return icon?decorate(b,icon):b;};
export function renderShareWorkspaceV270({state:s,placement,link,button,onPreview,onPublish,onSaveZoom,onDirty}){
 const section=el('section','gcc270-share');
 const published=Boolean(s.published),chartReady=Array.isArray(s.chart)&&!s.plan_stale,zoomSaved=validZoomLinkV270(s.zoom_url);
 const heading=el('header','gcc270-heading'),title=el('div');
 title.append(el('h2','','Share session'),el('p','','Share the final plan with participants.'));
 const preview=control(button,'Preview chart',onPreview,'outline','chart');preview.disabled=!chartReady;heading.append(title,preview);section.append(heading);
 const layout=el('div','gcc270-layout');
 const linkCard=el('section','gcc270-card gcc270-link-card');
 const head=el('header','gcc270-card-head'),linkIdentity=el('div','gcc270-identity'),linkIcon=el('span','gcc270-large-icon'),intro=el('div');
 linkIcon.append(shareIconV270('link'));intro.append(el('h3','','Registration & Overview'),el('p','','One link for all participants'));linkIdentity.append(linkIcon,intro);
 head.append(linkIdentity,pill(published&&zoomSaved?'Ready to share':'Registration link ready',true));linkCard.append(head);
 const linkBox=el('div','gcc270-link-field gcc248-share'),input=el('input');input.type='text';input.readOnly=true;input.value=link;input.setAttribute('aria-label','Registration & Overview link');linkBox.append(input);
 const actions=el('div','gcc270-actions');
 const feedback=el('span','gcc270-copy-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 const copy=control(button,'Copy link',async()=>{try{await navigator.clipboard.writeText(input.value);feedback.textContent='Link copied.';}catch{input.focus();input.select();feedback.textContent='Select and copy the link manually.';}},'primary','copy');
 actions.append(copy,anchor('Open link',link,'outline','external'),feedback);linkBox.append(actions);linkCard.append(linkBox);
 const features=el('div','gcc270-features');
 for(const [symbol,caption] of [['search','Find my room'],['video','Join Zoom'],['registration','Registration']]){const item=el('div','gcc270-feature'),icon=el('span','gcc270-feature-icon');icon.append(shareIconV270(symbol));item.append(icon,el('strong','',caption));features.append(item);}linkCard.append(features);
 const roomCard=el('section','gcc270-card gcc270-room-card'),roomHead=el('header','gcc270-card-head gcc270-room-head');
 roomHead.append(el('h3','','Room chart'),pill(published?'Published':'Not published',published));roomCard.append(roomHead);
 const metrics=el('div','gcc270-metrics');
 for(const [value,caption] of [[placement.studentPlaced+' / '+placement.studentCount,'Students placed'],[placement.covered+' / '+placement.roomCount,'Rooms covered']]){const item=el('div','gcc270-metric');item.append(el('strong','',value),el('small','',caption));metrics.append(item);}roomCard.append(metrics);
 const note=el('div','gcc270-note '+(published&&chartReady?'live':'draft'));
 if(published&&chartReady){note.append(shareIconV270('check'),el('span','','Saved room changes are shared automatically.'));}
 else if(!chartReady){note.append(el('span','','Arrange the room chart in Rooms before publishing.'));}
 else if(!zoomSaved){note.append(el('span','','Save the Zoom link before publishing.'));}
 else {note.append(el('span','',s.ready?'Publish the room chart to make it available to participants.':'Some registrations are incomplete. You can publish the current chart.'));}
 roomCard.append(note);
 if(!published){const publish=control(button,'Publish room chart',onPublish,'primary','check');publish.disabled=!chartReady||!zoomSaved;roomCard.append(publish);}
 const zoomCard=el('section','gcc270-card gcc270-zoom-card'),zoomHead=el('header','gcc270-zoom-head'),zoomIcon=el('span','gcc270-zoom-icon');
 zoomIcon.append(shareIconV270('video'));zoomHead.append(zoomIcon,el('h3','','Zoom meeting'),pill('Approved participants only',true));zoomCard.append(zoomHead);
 const zoomRow=el('div','gcc270-zoom-row'),zoom=el('input');zoom.type='url';zoom.maxLength=2000;zoom.value=s.zoom_url||'';zoom.placeholder='https://zoom.us/j/…';zoom.setAttribute('aria-label','Zoom meeting link');
 const save=control(button,'Save',async()=>{const value=zoom.value.trim();if(!validZoomLinkV270(value))throw Error('Enter a valid HTTPS Zoom meeting link.');await onSaveZoom(value);},'outline');save.setAttribute('aria-label','Save Zoom link');
 const zoomActions=el('div','gcc270-actions gcc270-zoom-actions');zoomActions.append(save);
 const join=published&&zoomSaved?anchor('Join Zoom',zoomSaved,'blue','video'):null;if(join)zoomActions.append(join);
 const help=el('p','gcc270-zoom-help','');help.hidden=true;
 zoom.oninput=()=>{const changed=zoom.value.trim()!==(s.zoom_url||'');onDirty(changed);help.hidden=!changed;help.textContent=changed?'Save the new link before opening Zoom.':'';if(join){if(changed){join.removeAttribute('href');join.setAttribute('aria-disabled','true');join.tabIndex=-1;}else{join.href=zoomSaved;join.removeAttribute('aria-disabled');join.tabIndex=0;}}};
 zoomRow.append(zoom,zoomActions);zoomCard.append(zoomRow,help);
 layout.append(linkCard,roomCard,zoomCard);section.append(layout);return section;
}

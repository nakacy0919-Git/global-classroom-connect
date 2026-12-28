import {profileCountryMarkup} from '../../lib/publicProfileCountries.js';
import {updateTeacher,uploadTeacherPhoto,getTeacherPhotoUrl} from '../../services/teacherService.js';
import {supabase} from '../../services/supabase.js';
import {compressTeacherPhotoV116} from '../../lib/teacherWebpV116.js';
import {cropRectangle} from '../../lib/teacherPhotoCrop.js';
import {defaultPublicationPhotoMode,registeredPhotoMime} from '../../lib/teacherPublicationPhoto.js';
import {publicTeachers,publicTeacherEdit,publicTeacherPresentation,safeProfileUrl,loadPublicTeacherEdits,publicTeacherVisible} from '../public/OfficialTeacherProfiles.js';
import '../../styles/registeredTeacherDirectory.css';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials=n=>String(n||'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const links=[['website_url','Website'],['instagram_url','Instagram'],['facebook_url','Facebook'],['other_social_url','Other website']];
const filters={search:'',country:'',state:'active',scroll:0};
let records=[],schoolRecords=[];
const label=(name,caption,type='text',max=200)=>'<label>'+caption+'<input name="'+name+'" type="'+type+'" maxlength="'+max+'"></label>';
const readDataUrl=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
const rpc=async(name,args)=>{const {data,error}=await supabase.rpc(name,args);if(error)throw error;return data;};
export function registeredTeacherDirectory(teachers,schools){
 records=teachers;schoolRecords=schools;
 const countries=[...new Map(teachers.map(t=>[t.schools?.country_code,t.schools?.country_name]).filter(([c,n])=>c&&n))].sort((a,b)=>a[1].localeCompare(b[1]));
 return `<section class="gcc-directory" data-teacher-directory>
 <div class="gcc-directory-toolbar"><input type="search" id="teacher-search" placeholder="Search name, school, country…" aria-label="Search teachers"><select data-directory-country aria-label="Filter country"><option value="">All countries</option>${countries.map(([c,n])=>'<option value="'+e(c)+'">'+e(n)+'</option>').join('')}</select><select data-directory-state aria-label="Registration status"><option value="active">Active teachers</option><option value="published">Published on website</option><option value="archived">Archived / deleted</option><option value="all">All registrations</option></select><span data-directory-count role="status"></span></div>
 <div class="gcc-directory-grid" data-directory-grid></div>
 <dialog class="gcc-directory-dialog" data-teacher-dialog aria-labelledby="gcc-directory-title"><form data-registered-teacher-edit novalidate>
 <header><div><h2 id="gcc-directory-title"></h2><span data-directory-subtitle></span></div><button type="button" data-directory-close aria-label="Close">×</button></header>
 <nav class="gcc-directory-tabs" aria-label="Editor sections"><button type="button" data-directory-tab="profile" aria-pressed="true">Profile / プロフィール</button><button type="button" data-directory-tab="public" aria-pressed="false">Public website / 公開設定</button></nav>
 <div class="gcc-directory-body">
 <section data-directory-pane="profile" class="gcc-directory-profile">
 <aside class="gcc-directory-photo-column"><div class="gcc-directory-photo-preview"><canvas width="300" height="300" hidden></canvas><img alt="Current profile photo" hidden><span data-crop-initials></span></div><label class="gcc-directory-file">Replace photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label><button type="button" data-crop-existing>Edit / crop current photo</button><div data-crop-controls hidden><label>Zoom <input type="range" name="zoom" min="1" max="3" step=".05" value="1"></label><label>Horizontal position <input type="range" name="crop_x" min="-100" max="100" value="0"></label><label>Vertical position <input type="range" name="crop_y" min="-100" max="100" value="0"></label><button type="button" data-crop-reset>Reset crop</button></div><button type="button" data-photo-remove>Remove photo</button></aside>
 <div class="gcc-directory-fields"><div class="gcc-directory-field-grid">${label('display_name','Name', 'text',120)}${label('job_title','Position')}<label>School<select name="school_id"></select></label>${label('languages','Languages (comma-separated)')}</div><label>Biography<textarea name="bio" rows="5" maxlength="12000"></textarea></label><div class="gcc-directory-field-grid">${links.map(([n,c])=>label(n,c,'url',2048)).join('')}</div><div class="gcc-directory-checks"><label><input type="checkbox" name="can_facilitate"> Facilitator</label><label><input type="checkbox" name="is_main_coordinator"> Coordinator</label></div></div>
 </section>
 <section data-directory-pane="public" hidden class="gcc-directory-publish"><div class="gcc-directory-publish-top"><div><h3>Regular global educators</h3><p data-publication-status></p></div><button type="button" data-publication-unpublish>Unpublish</button></div>
 <p>Review the fields below. Only these details will be shared on the public website. Registered account information is never published by this action.</p><label data-archive-selection>Existing archive profile (optional — select only the same person)<select name="archive_key"><option value="">Create a new regular educator</option></select></label>
 <div class="gcc-directory-photo-review"><div class="gcc-directory-public-photo"><span data-public-photo-initials></span><img data-public-photo-preview alt="Photo to publish" hidden><canvas data-public-photo-canvas width="300" height="300" hidden></canvas></div><div><label>Photo to publish / 掲載写真<select name="public_photo"><option value="registered">Use registered photo / 登録写真を掲載</option><option value="keep">Keep existing public photo / 現在の公開写真</option><option value="none">No public photo / 写真なし</option></select></label><p data-public-photo-status role="status"></p><button type="button" data-public-photo-edit>Replace or crop registered photo / 写真編集</button></div></div>
 <div class="gcc-directory-field-grid">${label('public_name','Public name','text',120)}${label('public_qualification','Public school / position','text',500)}${label('public_website','Public website','url',2048)}</div><label>Public biography<textarea name="public_bio" rows="5" maxlength="12000"></textarea></label><label class="gcc-directory-consent"><input type="checkbox" name="consent"> I confirm the teacher has consented to publication of these details and the selected photo.</label><button type="button" class="primary-button" data-publication-publish>Publish to website</button></section>
 </div>
 <footer><button type="button" class="gcc-directory-danger" data-directory-delete>Delete teacher</button><span data-directory-status role="status" aria-live="polite"></span><button type="button" data-directory-close>Cancel</button><button type="submit" class="primary-button" data-directory-save>Save profile</button></footer>
 </form></dialog></section>`;
}
export function bindRegisteredTeacherEditors(onSaved,root=document){
 const panel=root.querySelector('[data-teacher-directory]');if(!panel||panel.dataset.bound)return;panel.dataset.bound='1';
 const grid=panel.querySelector('[data-directory-grid]'),dialog=panel.querySelector('dialog'),form=dialog.querySelector('form'),f=n=>form.elements.namedItem(n),q=s=>dialog.querySelector(s);
 const search=panel.querySelector('#teacher-search'),country=panel.querySelector('[data-directory-country]'),state=panel.querySelector('[data-directory-state]');
 search.value=filters.search;country.value=filters.country;state.value=filters.state;
 let current=null,source=null,photoRemoved=false,photoChanged=false,photoVersion=0,busy=false,publicationReady=false,publicationError=false,activeTab='profile',selectedPublicPerson=null,publicPreviewVersion=0;
 const canvas=q('[data-directory-pane=profile] canvas'),image=q('.gcc-directory-photo-preview img'),empty=q('[data-crop-initials]'),status=q('[data-directory-status]');
 const say=(msg,error=false)=>{status.textContent=msg;status.dataset.error=String(error);};
 const isPublished=t=>!!t.gcc_public_profile_key&&publicTeacherVisible(t.gcc_public_profile_key);
 const missingPublicPhoto=t=>{const key=t.gcc_public_profile_key,row=publicTeacherEdit(key),person=publicTeachers.find(p=>p.name===key);return row?.photo_data===''||!(row?.photo_data||person?.image||person?.photoPath);};
 const render=()=>{
  filters.search=search.value;filters.country=country.value;filters.state=state.value;
  const query=search.value.trim().toLowerCase();
  const shown=records.filter(t=>(state.value==='all'||(state.value==='archived'?!t.is_active:state.value==='published'?t.is_active&&isPublished(t):t.is_active))&&(!country.value||country.value===t.schools?.country_code)&&[t.display_name,t.schools?.name,t.schools?.country_name].join(' ').toLowerCase().includes(query));
  panel.querySelector('[data-directory-count]').textContent=shown.length+' / '+records.length+' teachers';
  grid.innerHTML=shown.length?shown.map(t=>`<button type="button" class="gcc-directory-card" data-directory-id="${e(t.id)}" aria-haspopup="dialog"><span class="gcc-directory-avatar"><span>${e(initials(t.display_name))}</span>${t.photoUrl?'<img src="'+e(t.photoUrl)+'" alt="" loading="lazy">':''}</span><span class="gcc-directory-card-text"><strong>${e(t.display_name)}</strong><small>${profileCountryMarkup(t.schools?.country_name||'No country','en',t.schools?.country_code)}</small>${!t.is_active?'<small class="gcc-directory-archived">Archived</small>':publicationReady&&isPublished(t)?(missingPublicPhoto(t)?'<small class="gcc-directory-photo-missing">● Published · no photo</small>':'<small class="gcc-directory-published">● Published</small>'):''}</span><span aria-hidden="true" class="gcc-directory-chevron">›</span></button>`).join(''):'<p class="muted">No teachers match these filters.</p>';
 };
 [search,country,state].forEach(el=>el.addEventListener(el===search?'input':'change',()=>{filters.scroll=0;render();grid.scrollTop=0;}));
 grid.addEventListener('scroll',()=>{filters.scroll=grid.scrollTop;});
 render();grid.scrollTop=filters.scroll;
 loadPublicTeacherEdits(supabase).then(()=>{publicationReady=true;if(panel.isConnected){const scroll=grid.scrollTop;render();grid.scrollTop=scroll;if(current&&dialog.open){loadPublicFields(linkedPerson());showPublication();}}}).catch(()=>{publicationError=true;if(current&&dialog.open)showPublication();});
 function tab(name){activeTab=name;dialog.querySelectorAll('[data-directory-pane]').forEach(el=>el.hidden=el.dataset.directoryPane!==name);dialog.querySelectorAll('[data-directory-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.directoryTab===name)));q('[data-directory-save]').hidden=name!=='profile';if(name==='public')void refreshPublicPhoto();}
 function showPublication(){
  const linked=current.gcc_public_profile_key;
  q('[data-publication-status]').textContent=publicationError?'Could not load publication settings. Close and reload this page.':!publicationReady?'Loading publication status…':linked?(isPublished(current)?'Published on the official website':'Linked profile · not published'):'Not linked to a public profile';
  q('[data-publication-unpublish]').hidden=!publicationReady||!linked||!isPublished(current);
  q('[data-publication-publish]').disabled=!publicationReady||!current.is_active||busy;
  q('[data-directory-tab=public]').disabled=(!publicationReady&&!publicationError)||busy;if(publicationError)say('Could not load public profiles. Please reload the page.',true);
 }
 function linkedPerson(){
  const key=current?.gcc_public_profile_key;
  return publicTeachers.find(p=>p.name===key)||(key&&publicTeacherEdit(key)?{name:key,country:current.schools?.country_code,role:'regularEducator'}:null);
 }
 function hasRegisteredPhoto(){return !photoRemoved&&!!(source||current?.photo_path||current?.photoUrl);}
 function loadPublicFields(person){
  selectedPublicPerson=person;const t=current,p=person?publicTeacherPresentation(person,'en'):null,row=person?publicTeacherEdit(person.name):null;
  f('public_name').value=p?.name||t.display_name||'';f('public_qualification').value=p?.sourceQualification||[t.job_title,t.schools?.name].filter(Boolean).join(' · ');f('public_bio').value=p?.sourceBio??t.bio??'';f('public_website').value=p?.link??t.website_url??'';
  f('public_photo').value=defaultPublicationPhotoMode({hasPublicPhoto:!!(p?.image||p?.photoPath),explicitlyHidden:row?.photo_data==='',hasRegisteredPhoto:hasRegisteredPhoto()});f('consent').checked=false;
  void refreshPublicPhoto();
 }
 async function refreshPublicPhoto(){
  const version=++publicPreviewVersion;if(!current)return;
  const previewImage=q('[data-public-photo-preview]'),previewCanvas=q('[data-public-photo-canvas]'),fallback=q('[data-public-photo-initials]'),caption=q('[data-public-photo-status]');
  const mode=f('public_photo').value,p=selectedPublicPerson?publicTeacherPresentation(selectedPublicPerson,'en'):null;
  const row=selectedPublicPerson?publicTeacherEdit(selectedPublicPerson.name):null;
  fallback.textContent=initials(f('public_name').value||current.display_name);fallback.hidden=false;previewImage.hidden=true;previewImage.removeAttribute('src');previewCanvas.hidden=true;
  let url='';
  if(mode==='none'){caption.textContent='No photo will appear. / 写真は掲載されません。';return;}
  if(mode==='registered'){
   if(!hasRegisteredPhoto()){caption.textContent='No registered photo. Upload a photo in Profile or choose No public photo.';return;}
   caption.textContent='This registered photo will be published when you confirm. / この登録写真を掲載します。';
   if(source){const ctx=previewCanvas.getContext('2d');if(ctx){ctx.clearRect(0,0,300,300);ctx.drawImage(canvas,0,0,300,300);previewCanvas.hidden=false;fallback.hidden=true;}return;}
   url=current.photoUrl;if(!url&&current.photo_path){caption.textContent='Loading registered photo…';url=await getTeacherPhotoUrl(current.photo_path);if(version===publicPreviewVersion&&url)caption.textContent='This registered photo will be published when you confirm. / この登録写真を掲載します。';}
  }else{
   if(row?.photo_data===''){caption.textContent='Current public photo is hidden.';return;}
   caption.textContent='Keep the current public photo. / 現在の掲載写真を保持します。';
   url=p?.image;if(!url&&p?.photoPath)url=await getTeacherPhotoUrl(p.photoPath);
  }
  if(version!==publicPreviewVersion||!current)return;
  if(url){previewImage.onload=()=>{if(version===publicPreviewVersion){previewImage.hidden=false;fallback.hidden=true;}};previewImage.onerror=()=>{if(version===publicPreviewVersion){caption.textContent='Photo preview unavailable. Reload or choose another photo.';}};previewImage.src=url;}
  else caption.textContent=mode==='registered'?'Registered photo preview unavailable. Reload or upload a new photo.':'No existing public photo. Choose Use registered photo to display one.';
 }
 function resetCrop(){f('zoom').value=1;f('crop_x').value=0;f('crop_y').value=0;draw();}
 function draw(){if(!source)return;const r=cropRectangle(source.naturalWidth,source.naturalHeight,f('zoom').value,f('crop_x').value,f('crop_y').value),ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,300,300);ctx.drawImage(source,r.x,r.y,r.size,r.size,0,0,300,300);}
 function preview(){canvas.hidden=!source;image.hidden=!!source||photoRemoved||!current?.photoUrl;empty.hidden=!canvas.hidden||!image.hidden;q('[data-crop-controls]').hidden=!source;q('[data-crop-existing]').hidden=!current?.photoUrl||!!source||photoRemoved;}
 async function openSource(url){
  const version=++photoVersion,img=new Image();img.crossOrigin='anonymous';
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Could not load photo for cropping. Try uploading a new image.'));img.src=url;});
  if(version!==photoVersion||!dialog.open)return;source=img;photoChanged=true;photoRemoved=false;resetCrop();preview();f('consent').checked=false;const p=selectedPublicPerson?publicTeacherPresentation(selectedPublicPerson,'en'):null;const row=selectedPublicPerson?publicTeacherEdit(selectedPublicPerson.name):null;if(!p?.image&&!p?.photoPath&&row?.photo_data!=='')f('public_photo').value='registered';
 }
 function open(t){
  current=t;source=null;photoRemoved=false;photoChanged=false;photoVersion++;form.reset();say('');
  q('h2').textContent=t.display_name;q('[data-directory-subtitle]').innerHTML=profileCountryMarkup(t.schools?.country_name||'','en',t.schools?.country_code)+(t.schools?.name?' · '+e(t.schools.name):'');
  for(const k of ['display_name','job_title','bio',...links.map(x=>x[0])])f(k).value=t[k]||'';
  f('display_name').required=true;f('languages').value=(t.languages||[]).join(', ');f('can_facilitate').checked=!!t.can_facilitate;f('is_main_coordinator').checked=!!t.is_main_coordinator;
  f('school_id').innerHTML='<option value="">No school</option>'+schoolRecords.map(s=>'<option value="'+e(s.id)+'">'+e(s.name)+' · '+e(s.country_name)+'</option>').join('');f('school_id').value=t.school_id||'';
  empty.textContent=initials(t.display_name);if(t.photoUrl)image.src=t.photoUrl;else image.removeAttribute('src');preview();
  const key=t.gcc_public_profile_key,matching=publicTeachers.filter(p=>p.country===t.schools?.country_code).sort((a,b)=>Number(b.name.toLowerCase()===t.display_name.toLowerCase())-Number(a.name.toLowerCase()===t.display_name.toLowerCase()));
  f('archive_key').innerHTML='<option value="">Create a new regular educator</option>'+matching.map(p=>'<option value="'+e(p.name)+'">Link existing: '+e(p.name)+'</option>').join('');
  q('[data-archive-selection]').hidden=!!key;
  // Suggest an archive link only for one exact name-and-country match.
  // The publish confirmation still requires the administrator to verify the identity.
  const normalizedName=value=>String(value||'').normalize('NFKC').trim().toLowerCase();
  const exact=matching.filter(p=>normalizedName(p.name)===normalizedName(t.display_name));
  const suggested=!key&&exact.length===1?exact[0]:null;
  if(suggested)f('archive_key').value=suggested.name;
  loadPublicFields(linkedPerson()||suggested);showPublication();
  q('[data-directory-delete]').textContent=t.is_active?'Delete teacher':'Restore teacher';tab('profile');dialog.showModal();
 }
 grid.addEventListener('click',ev=>{const card=ev.target.closest('[data-directory-id]');if(card){const t=records.find(x=>x.id===card.dataset.directoryId);if(t)open(t);}});
 dialog.querySelectorAll('[data-directory-tab]').forEach(el=>el.addEventListener('click',()=>tab(el.dataset.directoryTab)));
 dialog.querySelectorAll('[data-directory-close]').forEach(el=>el.addEventListener('click',()=>{if(!busy)dialog.close();}));
 dialog.addEventListener('cancel',ev=>{if(busy)ev.preventDefault();});
 dialog.addEventListener('close',()=>{photoVersion++;publicPreviewVersion++;source=null;current=null;selectedPublicPerson=null;});
 f('archive_key').addEventListener('change',()=>loadPublicFields(publicTeachers.find(p=>p.name===f('archive_key').value)));
 f('public_photo').addEventListener('change',()=>{f('consent').checked=false;void refreshPublicPhoto();});
 q('[data-public-photo-edit]').addEventListener('click',()=>{f('public_photo').value='registered';f('consent').checked=false;tab('profile');if(current.photoUrl&&!source&&!photoRemoved)q('[data-crop-existing]').click();});
 f('photo').addEventListener('change',async()=>{const file=f('photo').files[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){say('Choose a JPEG, PNG or WebP photo under 5 MB.',true);return;}const url=URL.createObjectURL(file);try{await openSource(url);say('Crop preview ready. Save profile to apply.');}catch(err){say(err.message,true);}finally{URL.revokeObjectURL(url);}});
 q('[data-crop-existing]').addEventListener('click',async()=>{try{await openSource(current.photoUrl);say('Adjust the crop, then save.');}catch(err){say(err.message,true);}});
 q('[data-crop-reset]').addEventListener('click',()=>{resetCrop();f('consent').checked=false;});['zoom','crop_x','crop_y'].forEach(k=>f(k).addEventListener('input',()=>{draw();f('consent').checked=false;}));
 q('[data-photo-remove]').addEventListener('click',()=>{photoVersion++;source=null;photoRemoved=true;photoChanged=true;f('photo').value='';f('consent').checked=false;preview();say('Photo will be removed when you save.');});
 const checkedUrl=v=>{const value=v.trim();if(value&&!safeProfileUrl(value))throw Error('Enter a valid http:// or https:// website.');return safeProfileUrl(value)||null;};
 async function cropFile(){if(!source)throw Error('Choose a photo first.');const r=cropRectangle(source.naturalWidth,source.naturalHeight,f('zoom').value,f('crop_x').value,f('crop_y').value),c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);ctx.drawImage(source,r.x,r.y,r.size,r.size,0,0,512,512);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.9));if(!blob)throw Error('Could not export crop.');return new File([blob],'portrait.jpg',{type:'image/jpeg'});}
 function setBusy(value){busy=value;form.querySelectorAll('input,select,textarea,button').forEach(x=>x.disabled=value);if(!value&&current)showPublication();}
 async function action(fn){if(busy||!current)return;setBusy(true);say('Saving…');try{await fn();say('Saved.');dialog.close();await onSaved?.();}catch(err){say(err.message||'Could not save.',true);}finally{setBusy(false);}}
 form.addEventListener('submit',ev=>{ev.preventDefault();if(activeTab!=='profile')return;void action(async()=>{
 const update={display_name:f('display_name').value.trim(),job_title:f('job_title').value.trim(),bio:f('bio').value.trim(),school_id:f('school_id').value||null,languages:f('languages').value.split(',').map(x=>x.trim()).filter(Boolean),can_facilitate:f('can_facilitate').checked,is_main_coordinator:f('is_main_coordinator').checked};
 if(!update.display_name)throw Error('Enter a name.');for(const [k] of links)update[k]=checkedUrl(f(k).value);
 if(photoChanged)update.photo_path=photoRemoved?null:await uploadTeacherPhoto(current.id,await cropFile());
 await updateTeacher(current.id,update);
 });});
 q('[data-directory-delete]').addEventListener('click',()=>{const active=current.is_active;if(!window.confirm(active?'Archive '+current.display_name+'? The active directory and linked public profile will be removed. Past session records are preserved.'+(!current.gcc_public_profile_key&&publicTeachers.some(p=>p.name.toLowerCase()===current.display_name.toLowerCase())?' An unlinked existing archive profile must be managed separately.':''):'Restore '+current.display_name+' to the active directory? Public publication is not restored automatically.'))return;void action(()=>rpc('gcc_admin_teacher_set_active',{p_teacher_id:current.id,p_active:!active}));});
 q('[data-publication-unpublish]').addEventListener('click',()=>{if(window.confirm('Remove this linked profile from the public website?'))void action(()=>rpc('gcc_admin_teacher_unpublish',{p_teacher_id:current.id}));});
 q('[data-publication-publish]').addEventListener('click',()=>void action(async()=>{
  if(!publicationReady||!f('consent').checked)throw Error('Confirm the teacher’s permission to publish.');
  const name=f('public_name').value.trim();if(!name)throw Error('Enter a public name.');
  const selectedMode=f('public_photo').value;
  if(selectedMode==='keep'&&hasRegisteredPhoto()){const p=selectedPublicPerson?publicTeacherPresentation(selectedPublicPerson,'en'):null;const row=selectedPublicPerson?publicTeacherEdit(selectedPublicPerson.name):null;if(!p?.image&&!p?.photoPath&&row?.photo_data!=='')throw Error('No existing public photo. Choose Use registered photo or No public photo.');}
  let photo=null;if(selectedMode==='none')photo='';else if(f('public_photo').value==='registered'){
   if(photoRemoved)throw Error('The selected photo has been removed. Choose another photo or No public photo.');
   let file;if(source)file=await cropFile();else if(current.photo_path){const {data:blob,error}=await supabase.storage.from('teacher-photos').download(current.photo_path);if(error||!blob)throw Error('Registered photo could not be downloaded. Please try again or replace the photo.');const type=registeredPhotoMime(blob.type,current.photo_path);if(!type)throw Error('Unsupported registered photo format. Replace the photo with JPEG, PNG or WebP.');file=new File([blob],'portrait',{type});}else throw Error('No registered photo is available.');
   photo=await readDataUrl(await compressTeacherPhotoV116(file,{maxEdge:640,maxBytes:165000}));
  }
  const archive=f('archive_key').value;if(archive&&!current.gcc_public_profile_key&&!window.confirm('Link this registration to existing public profile '+archive+'? Confirm that both records are the same person.'))throw Error('Link cancelled.');if(!current.gcc_public_profile_key&&!archive&&publicTeachers.some(p=>p.name.toLowerCase()===name.toLowerCase())&&!window.confirm('A public teacher with this name already exists. Create a separate profile?'))throw Error('Choose the matching existing public profile instead.');
  await rpc('gcc_admin_teacher_publish',{p_teacher_id:current.id,p_archive_key:archive||null,p_payload:{display_name:name,qualification:f('public_qualification').value.trim(),bio:f('public_bio').value.trim(),website_url:checkedUrl(f('public_website').value)||'',country_code:current.schools?.country_code||null,photo_data:photo},p_consent:true});
 }));
}

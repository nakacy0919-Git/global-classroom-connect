import {supabase} from '../../services/supabase.js';
import {compressTeacherPhotoV116} from '../../lib/teacherWebpV116.js';
import {t,locales,languageFlag} from './OfficialHomeLocales.js';
import {community} from './OfficialCommunityLocales.js';
import {voiceAuthor,voiceHeading} from './OfficialVoiceProfile.js';
const TABLE='gcc_public_student_voices';
const fields='id,display_name,country,affiliation,title,story,language,photo_webp,status,created_at';
const e=(x='')=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=(locale,en,ja)=>locale==='ja'?ja:en;
const safePhoto=x=>typeof x==='string'&&/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(x)?x:'';
const photo=(p,cls='')=>safePhoto(p.photo_webp)?'<img class="'+cls+'" src="'+e(safePhoto(p.photo_webp))+'" alt="" loading="lazy">':'<span class="gc-voice-avatar">'+e((p.display_name||'?').slice(0,1))+'</span>';
export function publicVoiceCard(p,locale){
 return '<button class="gc-student gc-person-open" type="button" aria-haspopup="dialog" data-gc-public-voice="'+e(p.id)+'"><div class="gc-student-photo">'+photo(p)+'</div><div class="gc-student-content"><h3>'+e(p.display_name)+'</h3><p class="gc-student-school">'+e([p.country,p.affiliation].filter(Boolean).join(' · '))+'</p><p>'+e(p.title)+'</p><span class="gc-detail-link">'+e(t(locale,'read'))+'</span></div></button>';
}
export function studentVoiceCallout(locale){
 return '<div class="gc-voice-callout"><div><h3>'+e(t(locale,'shareVoice'))+'</h3><strong class="gc-voice-question">'+e(community(locale,2))+'</strong><p>'+e(t(locale,'voiceIntro'))+'</p></div><button type="button" class="gc-button gc-primary" data-gc-voice-submit>'+e(t(locale,'shareVoice'))+'</button></div><dialog class="gc-voice-dialog gc-detail-dialog" aria-labelledby="gc-voice-title"><div data-gc-voice-frame></div></dialog>';
}
const client=()=>{if(!supabase)throw Error('GCC database is unavailable.');return supabase;};
const closeButton=locale=>'<button type="button" class="gc-dialog-close" data-voice-close aria-label="'+e(t(locale,'close'))+'">×</button>';
const head=(locale,title,sub='')=>'<header class="gc-dialog-head"><div><h2 id="gc-voice-title">'+e(title)+'</h2>'+(sub?'<p>'+e(sub)+'</p>':'')+'</div>'+closeButton(locale)+'</header>';
async function getApproved(){
 const {data,error}=await client().from(TABLE).select(fields).eq('status','approved').order('created_at',{ascending:false}).limit(40);
 if(error)throw error;return data||[];
}
const readDataUrl=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
async function webp(file){
 if(!file)return null;
 const compressed=await compressTeacherPhotoV116(file,{maxEdge:768,maxBytes:190000});
 if(compressed.type!=='image/webp')throw Error('Your browser cannot encode WebP. Please use a current browser, or submit without a photo.');
 return await readDataUrl(compressed);
}
function formMarkup(locale){
 const w=(en,ja)=>e(words(locale,en,ja));
 const options=locales.map(([code,name])=>'<option value="'+e(code)+'" '+(code===locale?'selected':'')+'>'+e(languageFlag(code)+' '+name)+'</option>').join('');
 return head(locale,t(locale,'shareVoice'),words(locale,'For approved teachers • review required before publication','承認済み教師向け・管理者の承認後に公開'))+
 '<form class="gc-voice-form" data-gc-voice-form><div class="gc-voice-fields"><label>'+w('Public name or nickname','公開する名前・ニックネーム')+'<input name="display_name" required maxlength="80" autocomplete="off"></label><label>'+w('Country / region','国・地域')+'<input name="country" required maxlength="80"></label><label>'+w('School or affiliation (optional)','学校・所属（任意）')+'<input name="affiliation" maxlength="120"></label><label>'+w('Story language','体験談の言語')+'<select name="language">'+options+'</select></label></div><label>'+w('Story title','体験談のタイトル')+'<input name="title" required maxlength="160"></label><label>'+w('What did you learn or experience?','学んだこと・体験したこと')+'<textarea name="story" required minlength="20" maxlength="5000" rows="7"></textarea></label><label>'+w('Photo (optional; converted to WebP)','写真（任意・WebPに圧縮）')+'<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"><small>'+w('JPEG / PNG / WebP, up to 5 MB. Do not include other people without their permission.','JPEG・PNG・WebP、5MBまで。他の人の写真は本人の許可がない限り掲載しないでください。')+'</small></label><img class="gc-voice-preview" alt="" hidden><p class="gc-voice-note">'+w('Use a nickname if preferred. Do not include email, phone, address, private school details, or other identifying information. The photo and story will be public only after review.','ニックネームでの投稿も可能です。メール・電話・住所などの個人情報や、非公開の学校情報は書かないでください。写真・体験談は審査後にのみ公開されます。')+'</p><label class="gc-voice-consent"><input type="checkbox" name="consent" required><span>'+w('I confirm that the student agrees to public publication, and that a parent/guardian has given permission where required. I have permission for the photo and text.','生徒本人が一般公開に同意し、必要な場合は保護者の同意も取得しました。写真・文章の掲載許可があります。')+'</span></label><button type="submit" class="gc-button gc-primary">'+w('Send for approval','承認申請を送る')+'</button><p data-gc-voice-status role="status" aria-live="polite"></p></form>';
}
export async function bindStudentVoices(root,locale){
 const dialog=root.querySelector('.gc-voice-dialog'),frame=dialog?.querySelector('[data-gc-voice-frame]'),grid=root.querySelector('[data-gc-student-grid]');
 if(!dialog||!grid)return;let voices=[],trigger=null;
 const show=(html,button,article=false)=>{trigger=button;dialog.classList.toggle('gc-voice-article-dialog',article);frame.innerHTML=html;dialog.scrollTop=0;if(!dialog.open)dialog.showModal();};
 const hide=()=>{if(dialog.open)dialog.close();};
 dialog.addEventListener('click',ev=>{if(ev.target===dialog||ev.target.closest('[data-voice-close]'))hide();});
 dialog.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
 async function openForm(button){
   show(head(locale,t(locale,'shareVoice'))+'<div class="gc-voice-form"><p>'+e(words(locale,'Checking your teacher account…','教師アカウントを確認しています…'))+'</p></div>',button);
   try{
     const {data:{session}}=await client().auth.getSession();
     if(!session)throw Error('login');
     const {error}=await client().rpc('gcc_teacher_identity');if(error)throw error;
     if(!dialog.open)return;
     frame.innerHTML=formMarkup(locale);
   }catch(err){
     if(!dialog.open)return;
     frame.innerHTML=head(locale,t(locale,'shareVoice'))+'<div class="gc-voice-form"><p>'+e(words(locale,'Please ask your approved GCC teacher to submit your story. Teachers can sign in and upload a consented story and optional photo.','承認済みGCC教師を通して投稿してください。先生はログイン後、同意済みの体験談・写真を送信できます。'))+'</p><a class="gc-button gc-primary" href="#/teacher-access?next=student-voice">'+e(t(locale,'teacher'))+'</a></div>';
   }
 }
 root.addEventListener('click',ev=>{
   const btn=ev.target.closest('[data-gc-voice-submit]');if(btn){openForm(btn);return;}
   const card=ev.target.closest('[data-gc-public-voice]');if(!card)return;
   const p=voices.find(x=>x.id===card.dataset.gcPublicVoice);if(!p)return;
   const heading=voiceHeading({id:'gc-voice-title',title:p.title,locale,closeHtml:closeButton(locale)});
   const author=voiceAuthor({name:p.display_name,school:p.affiliation,country:p.country,photoHtml:photo(p)});
   show(heading+'<div class="gc-voice-article">'+author+'<div class="gc-dialog-text gc-voice-story" lang="'+e(p.language)+'" dir="auto"><p>'+e(p.story)+'</p><p class="gc-dialog-note">'+e(t(locale,'original'))+'</p></div></div>',card,true);
 });
 frame.addEventListener('change',async ev=>{
   if(ev.target.name!=='photo')return;const form=ev.target.form,preview=form.querySelector('.gc-voice-preview'),status=form.querySelector('[data-gc-voice-status]');preview.hidden=true;status.textContent='';
   if(!ev.target.files?.[0])return;
   try{const url=await webp(ev.target.files[0]);if(!form.isConnected)return;preview.src=url;preview.hidden=false;status.textContent=words(locale,'Photo ready (WebP).','写真をWebPに圧縮しました。');}catch(error){ev.target.value='';status.textContent=error.message;}
 });
 frame.addEventListener('submit',async ev=>{
   const form=ev.target.closest('[data-gc-voice-form]');if(!form)return;ev.preventDefault();if(!form.reportValidity())return;
   const status=form.querySelector('[data-gc-voice-status]'),button=form.querySelector('[type=submit]'),fd=new FormData(form);button.disabled=true;status.textContent=words(locale,'Sending…','送信中…');
   try{
     const file=fd.get('photo'),photo_webp=file?.size?await webp(file):null;
     const payload={display_name:fd.get('display_name').trim(),country:fd.get('country').trim(),affiliation:fd.get('affiliation').trim(),title:fd.get('title').trim(),story:fd.get('story').trim(),language:fd.get('language'),photo_webp,consent:fd.get('consent')==='on'};
     const {error}=await client().from(TABLE).insert(payload);if(error)throw error;
     frame.innerHTML=head(locale,words(locale,'Thank you for sharing!','ご投稿ありがとうございます！'))+'<div class="gc-voice-form"><p>'+e(words(locale,'Your story is awaiting approval. It is not publicly visible yet.','承認待ちです。管理者が承認するまでは一般公開されません。'))+'</p><button type="button" class="gc-button gc-outline" data-voice-close>'+e(t(locale,'close'))+'</button></div>';
   }catch(error){status.textContent=words(locale,'Could not submit: ','投稿できませんでした：')+error.message;button.disabled=false;}
 });
 try{voices=await getApproved();if(root.isConnected)grid.insertAdjacentHTML('beforeend',voices.map(p=>publicVoiceCard(p,locale)).join(''));}catch(error){console.warn('Student Voice public feed unavailable',error.message);}
 if(new URLSearchParams(location.hash.split('?')[1]||'').get('voice')==='1'&&root.isConnected)openForm(root.querySelector('[data-gc-voice-submit]'));
}
export function StudentVoicesAdmin(){
 return '<section class="panel gc-review-panel"><h2>Student Voice Review / 生徒の声 承認</h2><p class="muted">Review submitted stories and photos. Approve only if publication consent is confirmed. Pending and rejected stories are private. / 承認するまで非公開です。</p><div class="gc-review-tabs"><button data-voice-status="pending" type="button">Pending / 承認待ち</button><button data-voice-status="approved" type="button">Published / 公開済み</button><button data-voice-status="rejected" type="button">Rejected / 非公開</button></div><p data-voice-admin-message role="status"></p><div data-voice-admin-list></div></section>';
}
export function bindStudentVoicesAdmin(){
 const root=document.querySelector('.gc-review-panel');if(!root)return;const list=root.querySelector('[data-voice-admin-list]'),message=root.querySelector('[data-voice-admin-message]');let state='pending',generation=0;
 async function load(){
   const g=++generation;message.textContent='Loading…';list.replaceChildren();root.querySelectorAll('[data-voice-status]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.voiceStatus===state)));
   try{
     const {data,error}=await client().from(TABLE).select(fields).eq('status',state).order('created_at',{ascending:false}).limit(100);if(error)throw error;if(g!==generation)return;
     message.textContent=(data||[]).length+' stories';
     list.innerHTML=(data||[]).map(p=>'<article class="gc-review-story"><div class="gc-review-photo">'+photo(p)+'</div><div><h3>'+e(p.title)+'</h3><p class="muted">'+e([p.display_name,p.country,p.affiliation,p.language,new Date(p.created_at).toLocaleDateString()].filter(Boolean).join(' · '))+'</p><p class="gc-review-text">'+e(p.story)+'</p><div class="gc-review-actions">'+(state!=='approved'?'<button type="button" data-review-id="'+e(p.id)+'" data-review-set="approved">Approve & publish / 公開する</button>':'')+(state!=='rejected'?'<button type="button" data-review-id="'+e(p.id)+'" data-review-set="rejected">'+(state==='approved'?'Unpublish / 公開停止':'Reject / 非承認')+'</button>':'')+'</div></div></article>').join('')||'<p>No stories in this status. / 該当する投稿はありません。</p>';
   }catch(error){message.textContent='Could not load stories: '+error.message;}
 }
 root.addEventListener('click',async ev=>{
   const tab=ev.target.closest('[data-voice-status]');if(tab){state=tab.dataset.voiceStatus;load();return;}
   const btn=ev.target.closest('[data-review-id]');if(!btn)return;
   if(!confirm(btn.dataset.reviewSet==='approved'?'Publish this student’s consented story and photo publicly? / この投稿を一般公開しますか？':'Hide this story from the public website? / 非公開にしますか？'))return;
   btn.disabled=true;try{const {data,error}=await client().from(TABLE).update({status:btn.dataset.reviewSet}).eq('id',btn.dataset.reviewId).select('id,status');if(error)throw error;if(!data?.length)throw Error('No row updated; check host permissions.');await load();}catch(error){message.textContent=error.message;btn.disabled=false;}
 });
 load();
}

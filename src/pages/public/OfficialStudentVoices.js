import '../../styles/studentVoiceEditor.css';
import {students} from './OfficialHomeData.js';
import {archiveVoiceTable,archiveVoiceEdit,archiveVoiceSource,archiveVoicePayload,loadArchiveVoiceEdits} from './OfficialStudentVoiceProfiles.js';
import {cropRectangle} from '../../lib/teacherPhotoCrop.js';
import {supabase} from '../../services/supabase.js';
import {compressTeacherPhotoV116} from '../../lib/teacherWebpV116.js';
import {t,locales,languageFlag} from './OfficialHomeLocales.js';
import {community} from './OfficialCommunityLocales.js';
import {voiceAuthor,voiceHeading} from './OfficialVoiceProfile.js';
import {publicVoicePresentation,validVoiceTranslations,voiceTranslationBundle,voiceSourceChanged,voiceStoryParagraphs,normalizeVoiceLocale} from './OfficialVoiceTranslations.js';
import {profileCountryMarkup,publicCountryOptions} from '../../lib/publicProfileCountries.js';
const TABLE='gcc_public_student_voices';
const fields='id,display_name,country,affiliation,title,story,language,photo_webp,status,created_at,translations';
const e=(x='')=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=(locale,en,ja)=>locale==='ja'?ja:en;
const openSubmissionCopy={
 en:'Share your experience directly. No login is needed; stories are published only after review.',
 ja:'ログイン不要で体験談を直接投稿できます。管理者が確認・承認した後に公開されます。',
 ko:'로그인 없이 직접 경험을 공유하세요. 관리자 검토 후 게시됩니다.',
 vi:'Chia sẻ trải nghiệm trực tiếp, không cần đăng nhập. Bài viết chỉ được đăng sau khi duyệt.',
 id:'Bagikan pengalaman langsung tanpa masuk akun. Cerita diterbitkan setelah ditinjau.',
 es:'Comparte tu experiencia sin iniciar sesión. Se publicará solo después de la revisión.',
 pt:'Compartilhe sua experiência sem fazer login. A publicação ocorre somente após avaliação.',
 zh:'无需登录即可直接分享体验，审核通过后才会公开。',
 'zh-TW':'無需登入即可直接分享經驗，審核通過後才會公開。',
 my:'အကောင့်ဝင်ရန် မလိုဘဲ အတွေ့အကြုံကို တိုက်ရိုက်မျှဝေပါ။ စစ်ဆေးအတည်ပြုပြီးမှ ထုတ်ဝေပါမည်။',
 th:'แบ่งปันประสบการณ์ได้โดยไม่ต้องเข้าสู่ระบบ เผยแพร่หลังจากตรวจสอบแล้วเท่านั้น',
 ne:'लगइन नगरी अनुभव सिधै साझा गर्नुहोस्। समीक्षा भएपछि मात्र प्रकाशित हुन्छ।',
 ru:'Расскажите о своём опыте без входа в аккаунт. Публикация — только после проверки.',
 ta:'உள்நுழையாமல் உங்கள் அனுபவத்தை நேரடியாகப் பகிருங்கள். மதிப்பாய்வுக்குப் பின்னரே வெளியிடப்படும்.',
 hi:'बिना लॉगिन किए अपना अनुभव सीधे साझा करें। समीक्षा के बाद ही प्रकाशित होगा।',
 ar:'شارك تجربتك مباشرة دون تسجيل الدخول. لن تُنشر إلا بعد المراجعة.',
 hy:'Կիսվեք ձեր փորձով առանց մուտք գործելու։ Հրապարակումը՝ միայն ստուգումից հետո։',
 el:'Μοιραστείτε την εμπειρία σας χωρίς σύνδεση. Δημοσίευση μόνο μετά από έλεγχο.',
 tr:'Giriş yapmadan deneyiminizi paylaşın. Yalnızca inceleme sonrasında yayımlanır.',
 fil:'Ibahagi ang iyong karanasan nang hindi nagla-log in. Ilalathala lamang matapos suriin.',
 ms:'Kongsi pengalaman tanpa log masuk. Cerita diterbitkan selepas semakan.',
 fr:'Partagez votre expérience sans connexion. Publication uniquement après validation.'
};
export const studentVoiceSubmissionCopy=locale=>openSubmissionCopy[locale]||openSubmissionCopy.en;
const safePhoto=x=>typeof x==='string'&&/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(x)?x:'';
const photo=(p,cls='')=>safePhoto(p.photo_webp)?'<img class="'+cls+'" src="'+e(safePhoto(p.photo_webp))+'" alt="" loading="lazy">':'<span class="gc-voice-avatar">'+e((p.display_name||'?').slice(0,1))+'</span>';
export function publicVoiceCard(p,locale){
 const view=publicVoicePresentation(p,locale);
 return '<button class="gc-student gc-person-open" type="button" aria-haspopup="dialog" data-gc-public-voice="'+e(p.id)+'"><div class="gc-student-photo">'+photo(p)+'</div><div class="gc-student-content"><h3>'+e(p.display_name)+'</h3><p class="gc-student-country">'+profileCountryMarkup(p.country,locale)+'</p>'+(p.affiliation?'<p class="gc-student-school">'+e(p.affiliation)+'</p>':'')+'<p lang="'+e(view.language)+'" dir="auto">'+e(view.title)+'</p><span class="gc-detail-link">'+e(t(locale,'read'))+'</span></div></button>';
}
export function studentVoiceCallout(locale){
 return '<div class="gc-voice-callout"><div><h3>'+e(t(locale,'shareVoice'))+'</h3><strong class="gc-voice-question">'+e(community(locale,2))+'</strong><p>'+e(studentVoiceSubmissionCopy(locale))+'</p></div><button type="button" class="gc-button gc-primary" data-gc-voice-submit>'+e(t(locale,'shareVoice'))+'</button></div><dialog class="gc-voice-dialog gc-detail-dialog" aria-labelledby="gc-voice-title"><div data-gc-voice-frame></div></dialog>';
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
 return head(locale,t(locale,'shareVoice'),studentVoiceSubmissionCopy(locale))+
 '<form class="gc-voice-form" data-gc-voice-form><div class="gc-voice-fields"><label>'+w('Public name or nickname','公開する名前・ニックネーム')+'<input name="display_name" required maxlength="80" autocomplete="off"></label><label>'+w('Country / region','国・地域')+'<select name="country" required><option value="">—</option>'+publicCountryOptions(locale)+'</select></label><label>'+w('School or affiliation (optional)','学校・所属（任意）')+'<input name="affiliation" maxlength="120"></label><label>'+w('Story language','体験談の言語')+'<select name="language">'+options+'</select></label></div><label>'+w('Story title','体験談のタイトル')+'<input name="title" required maxlength="160"></label><label>'+w('What did you learn or experience?','学んだこと・体験したこと')+'<textarea name="story" required minlength="20" maxlength="5000" rows="7"></textarea></label><label>'+w('Photo (optional; converted to WebP)','写真（任意・WebPに圧縮）')+'<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"><small>'+w('JPEG / PNG / WebP, up to 5 MB. Do not include other people without their permission.','JPEG・PNG・WebP、5MBまで。他の人の写真は本人の許可がない限り掲載しないでください。')+'</small></label><img class="gc-voice-preview" alt="" hidden><p class="gc-voice-note">'+w('Use a nickname if preferred. Do not include email, phone, address, private school details, or other identifying information. The photo and story will be public only after review.','ニックネームでの投稿も可能です。メール・電話・住所などの個人情報や、非公開の学校情報は書かないでください。写真・体験談は審査後にのみ公開されます。')+'</p><label class="gc-voice-consent"><input type="checkbox" name="consent" required><span>'+w('I agree to public publication of this story (or have the student’s permission if submitting on their behalf). A parent/guardian has given permission where required. I have permission for the photo and text.','私（代理投稿の場合は生徒本人）は一般公開に同意し、必要な場合は保護者の同意も取得しました。写真・文章の掲載許可があります。')+'</span></label><button type="submit" class="gc-button gc-primary">'+w('Send for approval','承認申請を送る')+'</button><p data-gc-voice-status role="status" aria-live="polite"></p></form>';
}
const originalNotice={
 en:'Translation not available yet. Showing the original story.',ja:'翻訳はまだ準備中です。原文を表示しています。',ko:'아직 번역이 준비되지 않아 원문을 표시합니다.',vi:'Bản dịch chưa có. Đang hiển thị nội dung gốc.',id:'Terjemahan belum tersedia. Menampilkan cerita asli.',es:'La traducción aún no está disponible. Se muestra el relato original.',pt:'A tradução ainda não está disponível. A mostrar o texto original.',zh:'翻译尚未完成，正在显示原文。','zh-TW':'翻譯尚未完成，正在顯示原文。',my:'ဘာသာပြန်ဆိုချက် မရရှိသေး၍ မူရင်းစာကို ပြသထားပါသည်။',th:'ยังไม่มีคำแปล กำลังแสดงต้นฉบับ',ne:'अनुवाद अझै उपलब्ध छैन। मूल कथा देखाइएको छ।',ru:'Перевод пока недоступен. Показан оригинальный текст.',ta:'மொழிபெயர்ப்பு இன்னும் கிடைக்கவில்லை. மூல உரை காட்டப்படுகிறது.',hi:'अनुवाद अभी उपलब्ध नहीं है। मूल कहानी दिखाई जा रही है।',ar:'الترجمة غير متاحة بعد. يُعرض النص الأصلي.',hy:'Թարգմանությունը դեռ հասանելի չէ։ Ցուցադրվում է բնօրինակը։',el:'Η μετάφραση δεν είναι ακόμη διαθέσιμη. Εμφανίζεται το πρωτότυπο.',tr:'Çeviri henüz mevcut değil. Özgün metin gösteriliyor.',fil:'Wala pang salin. Ipinapakita ang orihinal na kuwento.',ms:'Terjemahan belum tersedia. Cerita asal dipaparkan.',fr:'La traduction n’est pas encore disponible. Le récit original est affiché.'
};
function submissionLanguages(post,selected){
 const original=normalizeVoiceLocale(post.language),valid=validVoiceTranslations(post);
 const options=[...locales];if(!options.some(([code])=>code===original))options.unshift([original,original]);
 return '<div class="gc-dialog-languages gc-dialog-select"><label><span aria-hidden="true">🌐</span><select data-gc-voice-language aria-label="Story language">'+options.map(([code,label])=>'<option value="'+e(code)+'" '+(code===selected?'selected ':'')+(code!==original&&!valid[code]&&code!==selected?'disabled ':'')+'>'+e(label+(code===original?' · '+t(code,'original'):''))+'</option>').join('')+'</select></label></div>';
}
export function submissionVoiceMarkup(p,locale,closeHtml){
 const view=publicVoicePresentation(p,locale);
 const heading=voiceHeading({id:'gc-voice-title',title:view.title,locale,closeHtml});
 const author=voiceAuthor({name:p.display_name,school:p.affiliation,country:p.country,locale,photoHtml:photo(p)});
 return heading+'<div class="gc-voice-article">'+author+submissionLanguages(p,locale)+'<div class="gc-dialog-text gc-voice-story" lang="'+e(view.language)+'" dir="'+(view.language==='ar'?'rtl':'auto')+'">'+voiceStoryParagraphs(view.story).map(paragraph=>'<p>'+e(paragraph)+'</p>').join('')+(view.fallback?'<p class="gc-dialog-note" lang="'+e(locale)+'" dir="auto">'+e(originalNotice[locale]||originalNotice.en)+'</p>':view.original?'<p class="gc-dialog-note">'+e(t(locale,'original'))+'</p>':'')+'</div></div>';
}
export async function bindStudentVoices(root,locale){
 const dialog=root.querySelector('.gc-voice-dialog'),frame=dialog?.querySelector('[data-gc-voice-frame]'),grid=root.querySelector('[data-gc-student-grid]');
 if(!dialog||!grid)return;let voices=[],trigger=null,activeStory=null;
 const show=(html,button,article=false)=>{trigger=button;dialog.classList.toggle('gc-voice-article-dialog',article);frame.innerHTML=html;dialog.scrollTop=0;if(!dialog.open)dialog.showModal();};
 const hide=()=>{if(dialog.open)dialog.close();};
 dialog.addEventListener('click',ev=>{if(ev.target===dialog||ev.target.closest('[data-voice-close]'))hide();});
 dialog.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
 function openForm(button){
   activeStory=null;show(formMarkup(locale),button);
 }
 function openStory(p,selected,button,refocus=false){
   activeStory=p;show(submissionVoiceMarkup(p,selected,closeButton(selected)),button,true);
   const heading=frame.querySelector('#gc-voice-title');heading.lang=publicVoicePresentation(p,selected).language;heading.dir='auto';
   if(refocus)frame.querySelector('[data-gc-voice-language]')?.focus({preventScroll:true});
 }

 root.addEventListener('click',ev=>{
   const btn=ev.target.closest('[data-gc-voice-submit]');if(btn){openForm(btn);return;}
   const card=ev.target.closest('[data-gc-public-voice]');if(!card)return;
   const p=voices.find(x=>x.id===card.dataset.gcPublicVoice);if(!p)return;
   openStory(p,locale,card);
 });
 frame.addEventListener('change',async ev=>{
   if(ev.target.matches('[data-gc-voice-language]')){if(activeStory)openStory(activeStory,ev.target.value,trigger,true);return;}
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
     const {error}=await client().rpc('gcc_submit_student_voice',{p_payload:payload});if(error)throw error;
     frame.innerHTML=head(locale,words(locale,'Thank you for sharing!','ご投稿ありがとうございます！'))+'<div class="gc-voice-form"><p>'+e(words(locale,'Your story is awaiting approval. It is not publicly visible yet.','承認待ちです。管理者が承認するまでは一般公開されません。'))+'</p><button type="button" class="gc-button gc-outline" data-voice-close>'+e(t(locale,'close'))+'</button></div>';
   }catch(error){status.textContent=words(locale,'Could not submit: ','投稿できませんでした：')+error.message;button.disabled=false;}
 });
 try{voices=await getApproved();if(root.isConnected)grid.insertAdjacentHTML('beforeend',voices.map(p=>publicVoiceCard(p,locale)).join(''));}catch(error){console.warn('Student Voice public feed unavailable',error.message);}
 if(new URLSearchParams(location.hash.split('?')[1]||'').get('voice')==='1'&&root.isConnected)openForm(root.querySelector('[data-gc-voice-submit]'));
}
export function StudentVoicesAdmin(){
 return '<section class="panel gc-review-panel"><h2>Student Voice Review &amp; Editor / 生徒の声 管理</h2><p class="muted">Edit public profiles, stories and photos, or review new submissions. / 体験談・写真の編集と新規投稿の承認ができます。</p><div class="gc-review-tabs"><button data-voice-status="approved" type="button">Published / 公開済み</button><button data-voice-status="pending" type="button">Pending / 承認待ち</button><button data-voice-status="rejected" type="button">Rejected / 非公開</button><button data-voice-refresh type="button">↻ Refresh / 更新</button></div><p data-voice-admin-message role="status"></p><div data-voice-admin-list></div><dialog class="gc-voice-edit-dialog" aria-labelledby="gc-voice-edit-title"><div data-voice-edit-frame></div></dialog></section>';
}
const label=(name,title,value,max,required=true)=>'<label>'+e(title)+'<input name="'+name+'" value="'+e(value)+'" maxlength="'+max+'" '+(required?'required':'')+'></label>';
const textarea=(name,title,value,max,min)=>'<label>'+e(title)+'<textarea name="'+name+'" rows="'+(name==='story'?8:3)+'" required maxlength="'+max+'" minlength="'+min+'">'+e(value)+'</textarea></label>';
const adminPhoto=p=>p.photo?'<img alt="" src="'+e(p.photo)+'">':'<span class="gc-voice-avatar">'+e(p.display_name.slice(0,1))+'</span>';
function translationEditorMarkup(source){
 const original=normalizeVoiceLocale(source.language),count=Object.keys(validVoiceTranslations(source)).length;
 const options=locales.filter(([code])=>code!==original);
 return '<details class="gc-translation-editor"><summary>Translations / 多言語翻訳 <span data-translation-count>'+count+' / '+options.length+'</span></summary><p>Choose a language and enter the reviewed title and full story. / 翻訳先の言語を選び、校正済みのタイトルと全文を入力してください。<br>Changing the original title, story or language invalidates translations. Save the original first, then review translations. / 原文・タイトル・原文言語を変更した場合、翻訳を再確認する必要があります。先に原文を保存してください。</p><label>Translation language / 翻訳先<select data-translation-lang>'+options.map(([code,label])=>'<option value="'+e(code)+'">'+e(label)+'</option>').join('')+'</select></label><label>Translated title / 翻訳タイトル<input data-translation-title maxlength="300" dir="auto"></label><label>Translated story / 翻訳本文<textarea data-translation-story rows="7" maxlength="12000" dir="auto"></textarea></label><button type="button" data-translation-clear>Remove this translation / この翻訳を削除</button></details>';
}
function editorMarkup(source,archive,status){
 const languageOptions=[...new Set([source.language,...locales.map(x=>x[0])])].map(code=>'<option value="'+e(code)+'" '+(code===source.language?'selected':'')+'>'+e(locales.find(x=>x[0]===code)?.[1]||code)+'</option>').join('');
 return '<header class="gc-voice-edit-head"><h2 id="gc-voice-edit-title">Edit Student Voice / 生徒の声を編集</h2><button type="button" data-edit-close aria-label="Close">×</button></header><form data-voice-edit-form><div class="gc-voice-edit-grid"><aside><div class="gc-voice-edit-preview"><img alt="Photo preview / 写真プレビュー" data-edit-photo hidden><canvas width="512" height="512" data-edit-canvas hidden></canvas><span data-edit-placeholder>No photo / 写真なし</span></div><label>Replace photo / 写真を変更<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label><div class="gc-voice-edit-photo-buttons"><button type="button" data-edit-photo-action="crop">Crop / トリミング</button><button type="button" data-edit-photo-action="hide">Hide photo / 非表示</button><button type="button" data-edit-photo-action="keep">Keep current / 現在の写真</button>'+(archive?'<button type="button" data-edit-photo-action="original">Original photo / 元の写真</button>':'')+'</div><div data-edit-crop-controls hidden><label>Zoom / 拡大<input name="zoom" type="range" min="1" max="3" step="0.05" value="1"></label><label>Horizontal / 左右<input name="x" type="range" min="-100" max="100" value="0"></label><label>Vertical / 上下<input name="y" type="range" min="-100" max="100" value="0"></label></div></aside><div class="gc-voice-edit-fields"><div class="gc-voice-edit-pair">'+label('display_name','Public name / 公開名',source.display_name,80)+label('country','Country / 国・地域',source.country,80)+'</div>'+label('affiliation','School or affiliation / 学校・所属',source.affiliation,120,false)+'<label>Language / 言語<select name="language">'+languageOptions+'</select></label>'+label('title','Title / タイトル',source.title,160)+(archive?textarea('summary','Card summary / カードの紹介文',source.summary,500,1):'')+textarea('story','Comment / 体験談',source.story,5000,20)+(archive?'':translationEditorMarkup(source))+'</div></div><p class="gc-voice-edit-notice">'+(status==='approved'?'Changes will appear on the public website after saving. / 保存すると公開ページに反映されます。':'Editing will not change approval status. / 編集しても公開ステータスは変わりません。')+(archive?' Edited stories are displayed in their original language until new translations are available. / 修正した本文は原文で表示されます。':'')+'</p><label class="gc-edit-consent"><input type="checkbox" name="consent" required><span>I confirm the student’s permission and guardian consent where required for the updated text and photo. / 本人および必要な場合の保護者の掲載同意を確認しました。</span></label><div class="gc-voice-edit-footer">'+(archive?'<button type="button" data-edit-reset>Reset to archive / 元に戻す</button>':'')+'<button type="button" data-edit-close>Cancel / キャンセル</button><button type="submit" class="gc-edit-save">Save changes / 保存</button></div><p data-edit-message role="status" aria-live="polite"></p></form>';
}
function bindEditor(dialog,{source,archive,originalPhoto,status,save,reset,onDone}){
 const frame=dialog.querySelector('[data-voice-edit-frame]');frame.innerHTML=editorMarkup(source,archive,status);
 const form=frame.querySelector('form'),f=name=>form.elements.namedItem(name),preview=form.querySelector('[data-edit-photo]'),canvas=form.querySelector('[data-edit-canvas]'),placeholder=form.querySelector('[data-edit-placeholder]'),controls=form.querySelector('[data-edit-crop-controls]'),message=form.querySelector('[data-edit-message]');
 let mode='keep',currentUrl=source.photo,bitmap=null,version=0,busy=false,loading=false;
 const translationDraft=Object.fromEntries(Object.entries(validVoiceTranslations(source)).map(([code,entry])=>[code,{...entry}]));
 const translationSelect=form.querySelector('[data-translation-lang]'),translationTitle=form.querySelector('[data-translation-title]'),translationStory=form.querySelector('[data-translation-story]');
 let translationLocale=translationSelect?.value;
 const translationCount=()=>{if(!translationSelect)return;form.querySelector('[data-translation-count]').textContent=Object.values(translationDraft).filter(entry=>entry.title?.trim()&&entry.story?.trim()).length+' / '+translationSelect.options.length;};
 const rememberTranslation=()=>{if(!translationLocale)return;const title=translationTitle.value.trim(),story=translationStory.value.trim();if(title||story)translationDraft[translationLocale]={title,story};else delete translationDraft[translationLocale];translationCount();};
 const loadTranslation=()=>{if(!translationSelect)return;translationLocale=translationSelect.value;translationTitle.value=translationDraft[translationLocale]?.title||'';translationStory.value=translationDraft[translationLocale]?.story||'';translationTitle.lang=translationLocale;translationStory.lang=translationLocale;translationCount();};
 if(translationSelect){loadTranslation();translationSelect.addEventListener('change',()=>{rememberTranslation();loadTranslation();});translationTitle.addEventListener('input',rememberTranslation);translationStory.addEventListener('input',rememberTranslation);form.querySelector('[data-translation-clear]').addEventListener('click',()=>{delete translationDraft[translationLocale];loadTranslation();});}
 const say=s=>{message.textContent=s;};
 const buttons=()=>{form.querySelector('[type=submit]').disabled=busy||loading;form.querySelectorAll('input,textarea,select,button').forEach(el=>{if(el.type!=='submit')el.disabled=busy;});};
 const showPhoto=url=>{currentUrl=url;preview.hidden=!url;if(url)preview.src=url;else preview.removeAttribute('src');canvas.hidden=true;placeholder.hidden=!!url;controls.hidden=true;};
 const setMode=next=>{version++;loading=false;mode=next;bitmap=null;f('photo').value='';showPhoto(next==='original'?originalPhoto:next==='hide'?'':source.photo);buttons();say('');};
 showPhoto(source.photo);if(!dialog.open)dialog.showModal();
 const draw=()=>{if(!bitmap)return;const r=cropRectangle(bitmap.naturalWidth,bitmap.naturalHeight,f('zoom').value,f('x').value,f('y').value);const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,512,512);ctx.drawImage(bitmap,r.x,r.y,r.size,r.size,0,0,512,512);preview.hidden=true;placeholder.hidden=true;canvas.hidden=false;controls.hidden=false;};
 async function startCrop(url,objectUrl=false){
  const id=++version;loading=true;buttons();say('Preparing photo… / 写真を準備中');
  try{
   const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Invalid photo'));img.src=url;});if(id!==version||!form.isConnected)return;
   bitmap=img;mode='crop';f('zoom').value='1';f('x').value='0';f('y').value='0';draw();say('Adjust crop and save. / 位置を調整して保存してください。');
  }catch(error){if(id===version){say('Could not open photo / 写真を開けませんでした: '+error.message);}}
  finally{if(objectUrl)URL.revokeObjectURL(url);if(id===version){loading=false;buttons();}}
 }
 form.addEventListener('change',ev=>{if(ev.target!==f('photo'))return;const file=f('photo').files[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){say('Select JPEG, PNG or WebP up to 5 MB.');f('photo').value='';return;}startCrop(URL.createObjectURL(file),true);});
 controls.addEventListener('input',draw);
 frame.onclick=async ev=>{
  if(busy)return;
  if(ev.target.closest('[data-edit-close]')){version++;dialog.close();return;}
  const action=ev.target.closest('[data-edit-photo-action]')?.dataset.editPhotoAction;
  if(action==='crop'){if(mode==='crop')return;if(currentUrl)startCrop(currentUrl);else say('Select a photo first. / 写真を選択してください。');return;}
  if(action){setMode(action);return;}
  if(ev.target.closest('[data-edit-reset]')&&confirm('Restore the original published archive text and photo? / 元の文章・写真に戻しますか？')){
   if(!f('consent').checked){say('Confirm publication consent first. / 公開同意を確認してください。');return;}
   busy=true;buttons();try{await reset();version++;dialog.close();await onDone();}catch(error){say(error.message);busy=false;buttons();}
  }
 };
 dialog.oncancel=ev=>{if(busy)ev.preventDefault();else version++;};
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(busy||loading||!form.reportValidity())return;
  const values={};for(const name of ['display_name','country','affiliation','language','title','story',...(archive?['summary']:[])])values[name]=f(name).value.trim();
  if(!values.display_name||!values.country||!values.title||values.story.length<20||(archive&&!values.summary)){say('Complete all required fields / 必須項目を入力してください。');return;}
  let translations;
  if(!archive){
   rememberTranslation();
   if(voiceSourceChanged(source,values)){
    if(Object.keys(translationDraft).length&&!confirm('The original changed. Existing translations will be cleared to prevent displaying outdated content. Save the new original? / 原文が変わったため既存の翻訳を解除します。保存しますか？'))return;
    translations={};
   }else{
    if(Object.values(translationDraft).some(entry=>!entry.title?.trim()||!entry.story?.trim())){say('Each translation needs both a title and story. / 翻訳タイトルと本文の両方を入力してください。');return;}
    translations=voiceTranslationBundle(values,translationDraft);
   }
  }
  busy=true;buttons();say('Saving… / 保存中');
  try{
   let photoValue=mode==='hide'?(archive?'':null):mode==='original'?null:archive?(archiveVoiceEdit(source.archive_key)?.photo_webp??null):source.photo_webp??null;
   if(mode==='crop'){
    let cropped='';for(const quality of [.82,.7,.55,.4,.3]){const url=canvas.toDataURL('image/webp',quality);if(safePhoto(url)&&url.length<=253336){cropped=url;break;}}
    if(cropped)photoValue=cropped;else{
     const blob=await new Promise((resolve,reject)=>canvas.toBlob(x=>x?resolve(x):reject(Error('Could not crop photo')),'image/png'));photoValue=await webp(new File([blob],'cropped.png',{type:'image/png'}));
    }
   }
   await save(values,photoValue,translations);version++;dialog.close();await onDone();
  }catch(error){say('Could not save / 保存できませんでした: '+error.message);busy=false;buttons();}
 });
}
export function bindStudentVoicesAdmin(root=document.querySelector('.gc-review-panel'),db=client()){
 if(!root)return;const list=root.querySelector('[data-voice-admin-list]'),message=root.querySelector('[data-voice-admin-message]'),dialog=root.querySelector('.gc-voice-edit-dialog');let state='approved',generation=0,rows=[];
 async function load(){
   const g=++generation,requestedState=state;message.textContent='Loading…';list.replaceChildren();root.querySelectorAll('[data-voice-status]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.voiceStatus===state)));
   try{
     const {data,error}=await db.from(TABLE).select(fields).eq('status',requestedState).order('created_at',{ascending:false}).limit(100);if(error)throw error;
     if(g!==generation)return;if(requestedState==='approved')await loadArchiveVoiceEdits(db);if(g!==generation)return;
     rows=data||[];
     const article=(p,archive=false)=>'<article class="gc-review-story"><div class="gc-review-photo">'+(archive?adminPhoto(p):photo(p))+'</div><div><h3>'+e(p.title)+'</h3><p class="muted">'+e([p.display_name,p.affiliation,p.language,archive?'Archive / 既存掲載':new Date(p.created_at).toLocaleDateString()].filter(Boolean).join(' · '))+'</p><p class="muted">'+profileCountryMarkup(p.country,'en')+'</p><p class="gc-review-text">'+e(p.story)+'</p><div class="gc-review-actions"><button type="button" data-voice-edit-kind="'+(archive?'archive':'submission')+'" data-voice-edit-key="'+e(archive?p.archive_key:p.id)+'">Edit / 編集</button>'+(!archive&&state!=='approved'?'<button type="button" data-review-id="'+e(p.id)+'" data-review-set="approved">Approve &amp; publish / 公開する</button>':'')+(!archive&&state!=='rejected'?'<button type="button" data-review-id="'+e(p.id)+'" data-review-set="rejected">'+(state==='approved'?'Unpublish / 公開停止':'Reject / 非承認')+'</button>':'')+'</div></div></article>';
     const archived=state==='approved'?students.map(s=>archiveVoiceSource(s)):[];
     message.textContent=(rows.length+archived.length)+' stories';
     list.innerHTML=[...archived.map(p=>article(p,true)),...rows.map(p=>article(p))].join('')||'<p>No stories in this status. / 該当する投稿はありません。</p>';
   }catch(error){if(g===generation)message.textContent='Could not load stories: '+error.message;}
 }
 const checked=async query=>{const {data,error}=await query;if(error)throw error;if(!data?.length)throw Error('No row updated; check host permissions. / 管理権限を確認してください。');};
 const saved=async()=>{await load();message.textContent='Saved / 保存しました。 '+message.textContent;};
 root.addEventListener('click',async ev=>{
   if(ev.target.closest('[data-voice-refresh]')){load();return;}
   const tab=ev.target.closest('[data-voice-status]');if(tab){state=tab.dataset.voiceStatus;load();return;}
   const edit=ev.target.closest('[data-voice-edit-key]');
   if(edit){
    const key=edit.dataset.voiceEditKey;
    if(edit.dataset.voiceEditKind==='archive'){
     const s=students.find(x=>x.summary===key);if(!s)return;
     bindEditor(dialog,{source:archiveVoiceSource(s),archive:true,originalPhoto:s.photo,status:'approved',save:(values,image)=>checked(db.from(archiveVoiceTable).upsert(archiveVoicePayload(s,values,image),{onConflict:'archive_key'}).select('archive_key')),reset:()=>archiveVoiceEdit(key)?checked(db.from(archiveVoiceTable).delete().eq('archive_key',key).select('archive_key')):Promise.resolve(),onDone:saved});
    }else{
     const p=rows.find(x=>x.id===key);if(!p)return;
     bindEditor(dialog,{source:{...p,photo:safePhoto(p.photo_webp)},archive:false,status:p.status,save:(values,image,translations)=>checked(db.from(TABLE).update({...values,photo_webp:image,translations}).eq('id',p.id).eq('status',p.status).eq('title',p.title).eq('story',p.story).eq('language',p.language).select('id,status')),onDone:saved});
    }
    return;
   }
   const btn=ev.target.closest('[data-review-id]');if(!btn)return;
   if(!confirm(btn.dataset.reviewSet==='approved'?'Publish this student’s consented story and photo publicly? / この投稿を一般公開しますか？':'Hide this story from the public website? / 非公開にしますか？'))return;
   btn.disabled=true;try{await checked(db.from(TABLE).update({status:btn.dataset.reviewSet}).eq('id',btn.dataset.reviewId).select('id,status'));await load();}catch(error){message.textContent=error.message;btn.disabled=false;}
 });
 return load();
}

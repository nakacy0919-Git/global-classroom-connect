import {supabase} from '../../services/supabase.js';
import {getTeacherPhotoUrl} from '../../services/teacherService.js';
import {compressTeacherPhotoV116} from '../../lib/teacherWebpV116.js';
import {locales,languageFlag} from '../public/OfficialHomeLocales.js';
import {publicTeachers,allPublicTeacherRecords,publicTeacherTable,loadPublicTeacherEdits,publicTeacherEdit,publicTeacherPresentation,originalTeacherDetails,safeProfileUrl} from '../public/OfficialTeacherProfiles.js';
import '../../styles/publicTeacherEditor.css';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const readDataUrl=blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
export function publicTeacherEditorMarkup(){
 return `<button type="button" class="gcc-archive-editor-open" data-public-editor-open>Public profiles &amp; translations / 公開プロフィール・翻訳</button><dialog class="gcc-public-editor gcc-public-editor-dialog" data-public-teacher-editor aria-labelledby="gcc-public-edit-heading"><header><strong id="gcc-public-edit-heading">Public teacher profiles / 公開プロフィール管理</strong><button type="button" data-public-editor-close aria-label="Close">×</button></header>
 <form data-public-edit-form hidden>
 <div class="gcc-public-editor-grid">
  <aside><label>Teacher / 先生<select name="profile_key">${publicTeachers.map(p=>'<option value="'+e(p.name)+'">'+e(p.name)+' · '+e(p.country)+'</option>').join('')}</select></label>
  <div class="gcc-public-edit-photo"><img alt="Profile photograph" hidden><span>Photo not provided</span></div>
  <label>Replace public photo / 写真を変更<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
  <label>Photo setting / 写真の表示<select name="photo_mode"><option value="keep">Keep current photo</option><option value="original">Use original archive photo</option><option value="none">Hide photo</option></select></label></aside>
  <div class="gcc-public-editor-fields">
  <label>Display name / 表示名<input name="display_name" maxlength="120" required></label>
  <label>School &amp; position / 学校・役職<input name="qualification" maxlength="500"></label>
  <label>Biography (English original) / 紹介文（英語原文）<textarea name="bio" maxlength="12000" rows="7"></textarea></label>
  <label>Personal website or portfolio / 個人サイト<input name="website_url" type="url" maxlength="2048" placeholder="https://example.com"></label>
  <details class="gcc-public-edit-translations"><summary>Translations / 他言語の紹介文（21言語）</summary><p>Existing archive summaries remain available if the original is unchanged. After updating the English original, add translated text here; otherwise visitors see the English original identified as such.</p>
  <label>Language<select name="translation_language">${locales.filter(([c])=>c!=='en').map(([c,n])=>'<option value="'+e(c)+'">'+e(languageFlag(c)+' '+n)+'</option>').join('')}</select></label>
  <label>Translated school &amp; position<input name="translated_qualification" maxlength="500"></label>
  <label>Translated biography<textarea name="translated_bio" rows="5" maxlength="12000"></textarea></label>
  </details>
  <label class="gcc-public-edit-consent"><input type="checkbox" name="consent" required> I confirm that the teacher has agreed to publish these details and the selected photo. / 公開の同意を確認しました。</label>
  <div class="gcc-public-editor-actions"><button type="submit" class="primary-button">Save public profile / 公開内容を保存</button><button type="button" data-public-edit-reset>Restore archive / 元の掲載内容に戻す</button></div>
  </div></div></form><p data-public-edit-status role="status" aria-live="polite">Open to manage public profiles.</p></dialog>`;
}

export function bindPublicTeacherEditor(root=document){
 const panel=root.querySelector('[data-public-teacher-editor]');if(!panel||panel.dataset.bound)return;
 panel.dataset.bound='1';
 const form=panel.querySelector('form'),f=name=>form.elements.namedItem(name);
 const status=panel.querySelector('[data-public-edit-status]'),image=panel.querySelector('img'),empty=image.nextElementSibling;
 const say=(message,error=false)=>{status.textContent=message;status.dataset.error=String(error);};
 let initialized=false,loading=false,selection=0,current=null,translations={},lang='ja';
 const setPhoto=url=>{if(url){image.src=url;image.hidden=false;empty.hidden=true;}else{image.removeAttribute('src');image.hidden=true;empty.hidden=false;}};
 const captureTranslation=()=>{const q=f('translated_qualification').value.trim(),b=f('translated_bio').value.trim();if(q||b)translations[lang]={qualification:q,bio:b};else delete translations[lang];};
 const showTranslation=()=>{lang=f('translation_language').value;f('translated_qualification').value=translations[lang]?.qualification||'';f('translated_bio').value=translations[lang]?.bio||'';};
 async function populate(){
  const version=++selection;
  const person=allPublicTeacherRecords().find(p=>p.name===f('profile_key').value);if(!person)return;
  current=person;panel.querySelector('[data-public-edit-reset]').hidden=person.name.startsWith('registered:');const row=publicTeacherEdit(person.name),p=publicTeacherPresentation(person,'en',row);
  f('display_name').value=p.name;f('qualification').value=p.sourceQualification;f('bio').value=p.sourceBio;
  f('website_url').value=p.link||'';f('photo').value='';f('photo_mode').value='keep';f('consent').checked=false;
  translations=structuredClone(row?.translations||{});showTranslation();
  setPhoto(p.image);say(row?'Saved public profile loaded.':'Original archive profile loaded.');
  if(!p.image&&person.photoPath&&row?.photo_data!==''){
   const url=await getTeacherPhotoUrl(person.photoPath);
   if(version===selection&&!f('photo').files.length&&f('photo_mode').value==='keep')setPhoto(url);
  }
 }
 root.querySelector('[data-public-editor-open]')?.addEventListener('click',async()=>{
  if(!panel.open)panel.showModal();
  if(initialized||loading)return;
  loading=true;say('Loading public profiles…');
  try{await loadPublicTeacherEdits(supabase);f("profile_key").innerHTML=allPublicTeacherRecords().map(p=>'<option value="'+e(p.name)+'">'+e(publicTeacherPresentation(p).name)+' · '+e(p.country)+'</option>').join("");initialized=true;form.hidden=false;await populate();}
  catch(error){say('Could not load profiles: '+error.message,true);}
  finally{loading=false;}
 });
 panel.querySelector('[data-public-editor-close]').addEventListener('click',()=>panel.close());
 f('profile_key').addEventListener('change',()=>void populate());
 f('translation_language').addEventListener('change',()=>{captureTranslation();showTranslation();});
 f('photo').addEventListener('change',async()=>{
  const version=++selection,file=f('photo').files[0];if(!file)return;
  try{const blob=await compressTeacherPhotoV116(file,{maxEdge:640,maxBytes:170000});const url=await readDataUrl(blob);if(version!==selection)return;setPhoto(url);f('photo_mode').value='keep';say('Photo ready. Save to publish.');}
  catch(error){f('photo').value='';say(error.message,true);}
 });
 f('photo_mode').addEventListener('change',async()=>{
  const version=++selection;f('photo').value='';
  if(f('photo_mode').value==='none'){setPhoto('');return;}
  const p=f('photo_mode').value==='original'?current:publicTeacherPresentation(current);
  const row=publicTeacherEdit(current.name);
  if(p.image){setPhoto(p.image);return;}
  setPhoto('');if(current.photoPath&&(f('photo_mode').value==='original'||row?.photo_data!=='')){const url=await getTeacherPhotoUrl(current.photoPath);if(version===selection)setPhoto(url);}
 });
 function busy(value){form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=value);}
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();if(!current||!f('consent').checked)return;
  captureTranslation();const person=current,row=publicTeacherEdit(person.name),original=originalTeacherDetails(person.name);
  const bio=f('bio').value.trim(),qualification=f('qualification').value.trim(),link=f('website_url').value.trim();
  if(link&&!safeProfileUrl(link)){say('Enter a valid http:// or https:// website.',true);return;}
  const old=publicTeacherPresentation(person,'en',row),oldTranslations=row?.translations||{};
  // Never display stale translations for a revised original. Explicit new translations survive.
  for(const [code,value] of Object.entries(translations)){
   if(bio!==old.sourceBio&&value.bio===oldTranslations[code]?.bio)delete value.bio;
   if(qualification!==old.sourceQualification&&value.qualification===oldTranslations[code]?.qualification)delete value.qualification;
   if(!value.bio&&!value.qualification)delete translations[code];
  }
  const data={profile_key:person.name,country_code:row?.country_code||person.country||null,display_name:f('display_name').value.trim(),qualification:qualification===(original.qualification?.en||'')?null:qualification,bio:bio===(original.en||[]).join('\n\n')?null:bio,translations,website_url:link===safeProfileUrl(person.link)?null:link,photo_data:row?.photo_data??null,updated_at:new Date().toISOString()};
  const file=f('photo').files[0],mode=f('photo_mode').value;busy(true);say('Saving public profile…');
  try{
   if(mode==='none')data.photo_data='';else if(mode==='original')data.photo_data=null;else if(file)data.photo_data=await readDataUrl(await compressTeacherPhotoV116(file,{maxEdge:640,maxBytes:170000}));
   const {error}=await supabase.from(publicTeacherTable).upsert(data,{onConflict:'profile_key'});if(error)throw error;
   await loadPublicTeacherEdits(supabase);await populate();say('Public profile saved. Changes appear on the official website.');
  }catch(error){say('Could not save: '+error.message,true);}finally{busy(false);}
 });
 panel.querySelector('[data-public-edit-reset]').addEventListener('click',async()=>{
  if(!current||current.name.startsWith("registered:")||!window.confirm('Restore the original published archive profile? This removes only the public overrides.'))return;
  busy(true);try{const {error}=await supabase.from(publicTeacherTable).delete().eq('profile_key',current.name);if(error)throw error;await loadPublicTeacherEdits(supabase);await populate();say('Original archive profile restored.');}catch(error){say(error.message,true);}finally{busy(false);}
 });
}

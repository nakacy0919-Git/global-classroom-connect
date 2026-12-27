import {updateTeacher,uploadTeacherPhoto} from '../../services/teacherService.js';
import {safeProfileUrl} from '../public/OfficialTeacherProfiles.js';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function registeredTeacherEditor(teacher){
 return `<details class="gcc-public-editor gcc-registered-editor">
 <summary><strong>Edit registered profile / 登録プロフィール編集</strong><span class="gcc-public-edit-chevron">›</span></summary>
 <form data-registered-teacher-edit="${e(teacher.id)}">
 <label>Display name<input name="display_name" maxlength="120" value="${e(teacher.display_name)}" required></label>
 <label>Position<input name="job_title" maxlength="200" value="${e(teacher.job_title)}"></label>
 <label>Biography<textarea name="bio" rows="5" maxlength="12000">${e(teacher.bio)}</textarea></label>
 ${[['website_url','Website'],['instagram_url','Instagram'],['facebook_url','Facebook'],['other_social_url','Other website']].map(([k,l])=>'<label>'+l+'<input name="'+k+'" type="url" maxlength="2048" value="'+e(teacher[k])+'" placeholder="https://"></label>').join('')}
 <label>Replace profile photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
 <p class="muted">This updates the registered teacher directory, not the public archive. Public profiles are managed separately above.</p>
 <button type="submit" class="primary-button">Save registered profile</button><p data-registered-edit-status role="status"></p>
 </form></details>`;
}
export function bindRegisteredTeacherEditors(onSaved,root=document){
 for(const form of root.querySelectorAll('[data-registered-teacher-edit]')){
  if(form.dataset.bound)continue;form.dataset.bound='1';
  form.addEventListener('submit',async event=>{
   event.preventDefault();const id=form.dataset.registeredTeacherEdit,fd=new FormData(form),status=form.querySelector('[data-registered-edit-status]');
   const update={display_name:String(fd.get('display_name')||'').trim(),job_title:String(fd.get('job_title')||'').trim(),bio:String(fd.get('bio')||'').trim()};
   if(!update.display_name){status.textContent='Enter a display name.';return;}
   for(const k of ['website_url','instagram_url','facebook_url','other_social_url']){
     const value=String(fd.get(k)||'').trim();if(value&&!safeProfileUrl(value)){status.textContent='Enter a valid http:// or https:// link.';return;}update[k]=safeProfileUrl(value)||null;
   }
   const file=fd.get('photo');const controls=[...form.querySelectorAll('input,textarea,button')];controls.forEach(x=>x.disabled=true);
   status.textContent='Saving…';
   try{
    if(file?.size)update.photo_path=await uploadTeacherPhoto(id,file);
    await updateTeacher(id,update);status.textContent='Saved.';await onSaved?.();
   }catch(error){status.textContent='Could not save: '+error.message;}
   finally{controls.forEach(x=>x.disabled=false);}
  });
 }
}

import {founders,members} from './OfficialHomeData.js';
import {teacherDetails} from './OfficialLegacyContent.js';
import {consentedTeacherDetails} from './OfficialConsentedEducators.js';
import {teacherSummary,teacherSummaryLabel,teacherQualification} from './OfficialTeacherLocales.js';
export const publicTeachers=[...founders,...members];
export const publicTeacherTable='gcc_public_teacher_edits';
export const publicTeacherColumns='profile_key,display_name,qualification,bio,translations,website_url,photo_data,country_code';
let edits=new Map(),visibility=new Map();
export const publicTeacherVisible=key=>visibility.get(key)!==false&&(!key.startsWith("registered:")||visibility.get(key)===true);
export function allPublicTeacherRecords(){return [...publicTeachers,...[...edits.values()].filter(r=>r.profile_key.startsWith("registered:")).map(r=>({name:r.profile_key,country:r.country_code||"",role:"regularEducator"}))];}
export const visiblePublicFounders=()=>founders.filter(p=>publicTeacherVisible(p.name));
export const visiblePublicMembers=()=>[...members,...allPublicTeacherRecords().filter(p=>p.name.startsWith("registered:"))].filter(p=>publicTeacherVisible(p.name));
export const visiblePublicTeacher=key=>allPublicTeacherRecords().find(p=>p.name===key&&publicTeacherVisible(key));
export const safeProfileUrl=url=>{try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}};
export const safeProfilePhoto=url=>/^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(url||'')?url:'';
const paragraphs=value=>String(value||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
export const originalTeacherDetails=name=>consentedTeacherDetails[name]||teacherDetails[name]||{};
export async function loadPublicTeacherEdits(client){
 if(!client)return edits;
 const [result,vis]=await Promise.all([client.from(publicTeacherTable).select(publicTeacherColumns),client.from('gcc_public_teacher_visibility').select('profile_key,published')]);
 const {data,error}=result;if(error)throw error;if(vis.error)throw vis.error;
 visibility=new Map((vis.data||[]).map(row=>[row.profile_key,row.published]));
 const known=new Set(publicTeachers.map(p=>p.name));
 edits=new Map((data||[]).filter(row=>known.has(row.profile_key)||row.profile_key.startsWith("registered:")).map(row=>[row.profile_key,row]));
 return edits;
}
export function publicTeacherEdit(name){return edits.get(name);}
export function publicTeacherPresentation(person,locale='en',row=edits.get(person.name)){
 const d=originalTeacherDetails(person.name);
 const originalBio=(d.en||[]).join('\n\n'), originalQualification=d.qualification?.en||'';
 const sourceBio=row?.bio??originalBio,sourceQualification=row?.qualification??originalQualification;
 const customBio=sourceBio!==originalBio,customQualification=sourceQualification!==originalQualification;
 const translated=row?.translations?.[locale];
 let bio=locale==='en'?paragraphs(sourceBio):translated?.bio?paragraphs(translated.bio):locale==='ja'&&!customBio?(d.ja||[]):!customBio&&teacherSummary(person.name,locale)?[teacherSummary(person.name,locale)]:paragraphs(sourceBio);
 const summary=locale!=='en'&&locale!=='ja'&&!translated?.bio&&!customBio&&!!teacherSummary(person.name,locale);
 const fallback=locale!=='en'&&!translated?.bio&&!!sourceBio&&!summary&&(customBio||locale!=='ja'||!(d.ja||[]).length);
 const qual=translated?.qualification||(locale==='ja'&&!customQualification?d.qualification?.ja:undefined)||teacherQualification(sourceQualification,locale);
 return {...person,country:row?.country_code||person.country,name:row?.display_name||person.name,profileKey:person.name,
  image:row?.photo_data===''?'':safeProfilePhoto(row?.photo_data)||person.image||'',
  link:row?.website_url===null||row?.website_url===undefined?safeProfileUrl(person.link):safeProfileUrl(row.website_url),
  qualification:qual,bio,summary,fallback,sourceBio,sourceQualification};
}
export function publicTeacherSummaryLabel(locale){return teacherSummaryLabel(locale);}

import {students} from './OfficialHomeData.js';
import {voiceDetails} from './OfficialLegacyContent.js';
import {t} from './OfficialHomeLocales.js';
export const archiveVoiceTable='gcc_public_student_voice_edits';
export const archiveVoiceFields='archive_key,display_name,country,affiliation,title,summary,story,language,photo_webp';
let edits=new Map();
export const validVoicePhoto=x=>typeof x==='string'&&/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(x)&&x.length<=262168?x:'';
export async function loadArchiveVoiceEdits(client){
 const {data,error}=await client.from(archiveVoiceTable).select(archiveVoiceFields);
 if(error)throw error;
 edits=new Map((data||[]).filter(row=>students.some(s=>s.summary===row.archive_key)).map(row=>[row.archive_key,row]));
}
export const archiveVoiceEdit=key=>edits.get(key);
export function archiveVoiceSource(s,row=archiveVoiceEdit(s.summary)){
 const d=voiceDetails[s.name],loc=d.originalLang==='zh-Hant'?'zh-TW':d.originalLang;
 const title=row?.title??d.title[loc]??d.title.en;
 return {archive_key:s.summary,display_name:row?.display_name??s.name,country:row?.country??s.country,affiliation:row?.affiliation??d.school[loc]??d.school.en,title,summary:row?.summary??(row?.story!=null?title:t(loc,s.summary)),story:row?.story??d.original.join('\n\n'),language:row?.language??d.originalLang,photo:row?.photo_webp===''?'':validVoicePhoto(row?.photo_webp)||s.photo};
}
export function archiveVoicePresentation(s,locale,row=archiveVoiceEdit(s.summary)){
 const p=archiveVoiceSource(s,row),d=voiceDetails[s.name],customStory=row?.story!=null||row?.language!=null;
 return {...p,cardSchool:row?.affiliation??s.school,affiliation:row?.affiliation??(locale==='ja'?d.school.ja:d.school.en),title:row?.title??(locale==='ja'?d.title.ja:d.title.en),summary:row?.summary??(customStory?p.title:t(locale,s.summary)),customStory,customSummary:row?.summary!=null,customTitle:row?.title!=null};
}
// Only persist changed fields; the archive retains its existing translations and original photo otherwise.
export function archiveVoicePayload(s,values,photo){
 const original=archiveVoiceSource(s,null),result={archive_key:s.summary};
 for(const field of ['display_name','country','affiliation','title','summary','story','language']){
  result[field]=values[field]===original[field]?null:values[field];
 }
 // Never keep displaying an old summary after changing the underlying story.
 if(result.story!==null&&values.summary===original.summary)result.summary=null;
 result.photo_webp=photo;
 return result;
}

// Translations are tied to the exact reviewed source, never an outdated edit.
export const normalizeVoiceLocale=locale=>({'zh-Hant':'zh-TW','zh-Hans':'zh','zh-CN':'zh','zh-HK':'zh-TW'}[locale]||locale||'en');
const sameSource=(a,b)=>!!a&&a.title===b.title&&a.story===b.story&&a.language===b.language;
const validEntry=x=>!!x&&typeof x.title==='string'&&x.title.trim().length>0&&typeof x.story==='string'&&x.story.trim().length>0;
export function validVoiceTranslations(post){
 const bundle=post?.translations;
 if(!sameSource(bundle?.source,post)||!bundle?.locales||typeof bundle.locales!=='object')return {};
 return Object.fromEntries(Object.entries(bundle.locales).filter(([code,entry])=>normalizeVoiceLocale(code)!==normalizeVoiceLocale(post.language)&&validEntry(entry)));
}
export function publicVoicePresentation(post,requested){
 const original=normalizeVoiceLocale(post.language),wanted=normalizeVoiceLocale(requested);
 const entry=validVoiceTranslations(post)[wanted];
 if(wanted!==original&&entry)return {title:entry.title,story:entry.story,language:wanted,original:false,fallback:false};
 return {title:post.title,story:post.story,language:original,original:true,fallback:wanted!==original};
}
export function voiceTranslationBundle(source,entries){
 const clean=Object.fromEntries(Object.entries(entries||{}).filter(([code,entry])=>normalizeVoiceLocale(code)!==normalizeVoiceLocale(source.language)&&validEntry(entry)).map(([code,entry])=>[code,{title:entry.title.trim(),story:entry.story.trim()}]));
 return {source:{title:source.title,story:source.story,language:source.language},locales:clean};
}
export const voiceSourceChanged=(before,after)=>!sameSource(before,after);
export const voiceStoryParagraphs=story=>String(story||'').split(/\n\s*\n|\n/).map(p=>p.trim()).filter(Boolean);

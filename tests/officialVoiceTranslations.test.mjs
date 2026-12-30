import test from 'node:test';
import assert from 'node:assert/strict';
import {publicVoicePresentation,validVoiceTranslations,voiceTranslationBundle,voiceSourceChanged,voiceStoryParagraphs,normalizeVoiceLocale} from '../src/pages/public/OfficialVoiceTranslations.js';

const source={title:'My story',story:'First paragraph.\n\nSecond paragraph.',language:'en'};
const langs=['ja','ko','vi','id','es','pt','zh','zh-TW','my','th','ne','ru','ta','hi','ar','hy','el','tr','fil','ms','fr'];
const translations=voiceTranslationBundle(source,Object.fromEntries(langs.map(l=>[l,{title:'Title '+l,story:'Story '+l}])));
const post={...source,translations};
test('all official languages use a full reviewed translation, including title',()=>{
 for(const locale of langs){const view=publicVoicePresentation(post,locale);assert.equal(view.language,locale);assert.equal(view.title,'Title '+locale);assert.equal(view.story,'Story '+locale);assert.equal(view.original,false);assert.equal(view.fallback,false)}
 assert.equal(publicVoicePresentation(post,'en').story,source.story);
 assert.equal(publicVoicePresentation(post,'zh-Hant').language,'zh-TW');
 assert.equal(normalizeVoiceLocale('zh-CN'),'zh');
});
test('missing translations display original and explicitly flag fallback',()=>{
 const p=publicVoicePresentation(source,'ja');assert.equal(p.language,'en');assert.equal(p.story,source.story);assert.equal(p.fallback,true);
});
test('editing any original text field invalidates old translations',()=>{
 for(const modified of [{title:'Changed'},{story:'New story'},{language:'ja'}]){const p={...post,...modified};assert.deepEqual(validVoiceTranslations(p),{});assert.equal(voiceSourceChanged(post,p),true)}
 assert.equal(voiceSourceChanged(post,{...post,display_name:'New name'}),false);
});
test('incomplete entries are ignored and original is never replaced',()=>{
 const bundle=voiceTranslationBundle(source,{ja:{title:' ',story:'未入力'},en:{title:'Other',story:'Other'},fr:{title:'Titre',story:'Texte'}});assert.deepEqual(Object.keys(bundle.locales),['fr']);
});
test('paragraphs retain their structure',()=>assert.deepEqual(voiceStoryParagraphs(source.story),['First paragraph.','Second paragraph.']));

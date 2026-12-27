// Practice owns its locale and never sends learner profile details or speech to a translation service.
// All locale dictionaries are generated at build time from authored, public lesson content.
const STATIC_OVERRIDES={
 '🎯 プロフィールを入力しましょう':'🎯 Enter your profile details',
 '✓ 保存して音読へ':'✓ Save and start reading',
 '日本語':'Translation',
 'STEP 1 / 3':'Step 1 / 3','STEP 2 / 3':'Step 2 / 3',
 'LEVEL 01':'Level 01','LEVEL 02':'Level 02','LEVEL 03':'Level 03',
 'YOUR ZOOM CONVERSATION TOOLKIT':'Your Zoom conversation toolkit',
 'MODEL PHRASES':'Model phrases','REAL-LIFE MISSION':'Real-life mission',
 '🎯 REAL-LIFE MISSION':'🎯 Real-life mission','📍 SITUATION':'📍 Situation',
 '📣 READ THIS ALOUD':'📣 Read this aloud','READING MISSION 1 / 5':'Reading mission 1 / 5',
 'YOUR SPEECH':'Your speech','ACCURACY':'Accuracy','STANDARD':'Standard',
 'Best: —':'Best score: —'
};
export function staticPracticeSource(value){
 const trimmed=value.trim();if(!trimmed||!/[A-Za-z\u3040-\u30ff\u3400-\u9fff]/.test(trimmed))return '';
 const source=trimmed.replace(/\s*\/\s*[^/]*[\u3040-\u30ff\u3400-\u9fff].*$/u,'').trim();
 return STATIC_OVERRIDES[source]||source;
}
export function capturePracticeStatic(root, collect=()=>{}){
 const entries=[];
 const walker=root.ownerDocument.createTreeWalker(root,4);
 let node;
 while((node=walker.nextNode())){
  if(!node.nodeValue.trim())continue;
  const parent=node.parentElement;
  if(parent.closest('select,option,script,style'))continue;
  if(parent.closest('[lang="ja"]')){parent.hidden=true;continue;}
  const source=staticPracticeSource(node.nodeValue);
  if(source){collect(source);entries.push({node,source});}
 }
 for(const element of [root,...root.querySelectorAll('[aria-label],[title],[alt]')]){
  for(const attribute of ['aria-label','title','alt']){
   if(!element.hasAttribute(attribute))continue;
   const source=staticPracticeSource(element.getAttribute(attribute));
   if(source){collect(source);entries.push({element,attribute,source});}
  }
 }
 return translate=>{
  for(const e of entries){
   const value=translate(e.source);
   if(e.node){if(e.node.isConnected)e.node.nodeValue=value;}
   else e.element.setAttribute(e.attribute,value);
  }
 };
}
export function createPracticeTranslator(fetcher=(path)=>fetch(path)){
 let current='en',dictionary={};
 const cache=new Map();
 return {
  async load(code){
   if(code==='en'){current=code;dictionary={};return true;}
   try{
    if(!cache.has(code)){
     const response=await fetcher('/practice-locales/'+encodeURIComponent(code)+'.json');
     if(!response.ok)throw Error('Locale unavailable');
     const loaded=await response.json();
     if(!loaded||typeof loaded!=='object'||!loaded['Choose a Stage'])throw Error('Invalid locale');
     cache.set(code,loaded);
    }
    dictionary=cache.get(code);current=code;return true;
   }catch{return false;}
  },
  translate(source,values={}){
   if(!source)return '';
   const localized=current==='en'?source:dictionary[source]||source;
   const resolved=localized.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g,(match,key)=>Object.hasOwn(values,key)?String(values[key]):match);
   // Arabic text is RTL but fractions and percentages are read left-to-right.
   return current==='ar'?resolved.replace(/[%٪]\s*([0-9٠-٩۰-۹]+)/g,'$1%').replace(/[0-9٠-٩۰-۹]+(?:\s*\/\s*[0-9٠-٩۰-۹]+|\s*[%٪])/g,n=>'\u2066'+n+'\u2069'):resolved;
  }
 };
}

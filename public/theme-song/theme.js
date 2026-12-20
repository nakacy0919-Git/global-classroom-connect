import {verses,meanings} from './lyrics.js';
import {languagesFor} from './countries.js';
import {createWorldAnimation} from './globe.js';
import {createSkyEffects} from './sky.js';
import {lyricLines,cues,lyricAt,centeredScrollTarget,edgeSpacerHeight} from './sync.js';
const $=id=>document.getElementById(id);
const nameOf=(code, locale=code)=>{try{return new Intl.DisplayNames([locale],{type:'language'}).of(code)}catch{return code}};
const autonyms={en:'English',ja:'日本語',es:'Español',fr:'Français',pt:'Português',ar:'العربية',zh:'简体中文','zh-Hant':'繁體中文',ko:'한국어',hi:'हिन्दी',bn:'বাংলা',ur:'اردو',ne:'नेपाली',id:'Bahasa Indonesia',ms:'Bahasa Melayu',vi:'Tiếng Việt',th:'ไทย',fil:'Filipino',de:'Deutsch',it:'Italiano',ru:'Русский',uk:'Українська',tr:'Türkçe',fa:'فارسی / دری',sw:'Kiswahili',nl:'Nederlands',pl:'Polski',ro:'Română',el:'Ελληνικά',he:'עברית',sv:'Svenska',da:'Dansk',no:'Norsk',fi:'Suomi',is:'Íslenska',cs:'Čeština',sk:'Slovenčina',hu:'Magyar',bg:'Български',sr:'Српски',hr:'Hrvatski',sl:'Slovenščina',mk:'Македонски',sq:'Shqip',lt:'Lietuvių',lv:'Latviešu',et:'Eesti',hy:'Հայերեն',ka:'ქართული',az:'Azərbaycanca',kk:'Қазақша',uz:'Oʻzbekcha',mn:'Монгол',my:'မြန်မာ',km:'ខ្មែរ',lo:'ລາວ',am:'አማርኛ',so:'Soomaali',si:'සිංහල',ta:'தமிழ்',ca:'Català',ht:'Kreyòl ayisyen',af:'Afrikaans',be:'Беларуская',ky:'Кыргызча',tg:'Тоҷикӣ',tk:'Türkmençe',ps:'پښتو',mt:'Malti',rw:'Ikinyarwanda',mg:'Malagasy',ga:'Gaeilge',lb:'Lëtzebuergesch',sm:'Gagana Sāmoa',to:'Lea faka-Tonga'};
const labelOf=code=>autonyms[code]||nameOf(code);
const flag=code=>code&&code.length===2?String.fromCodePoint(...[...code.toUpperCase()].map(c=>127397+c.charCodeAt(0))):'🌐';
const langs=Object.keys(meanings).sort((a,b)=>nameOf(a,'en').localeCompare(nameOf(b,'en')));
const rtl=new Set(['ar','fa','he','ur','ps']);
let countryError=false;let countries=[], selected='ja', country='JP', originalOnly=false, mode='country', expanded='';
try{const saved=JSON.parse(localStorage.getItem('gcc-theme-language')||'null');if(saved&&Object.hasOwn(meanings,saved.lang)){selected=saved.lang;country=saved.country||''}}catch{}
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el};
const root=$('lyrics'),audio=$('song'),seek=$('seek');
let activeIndex=-2, instantCenter=true, frame=0,lastFrame=-Infinity, expandedLyrics=false;
const jaLines=['心を開いて','愛の光を届かせよう','このグローバルクラスルームで','私もあなたも、みんな一つ','違う色、違う顔','違う土地を歩いてきても','一緒に世界を築ける','みんなが自分の居場所と呼べる世界を','東から西へ','北から南へ','壁を取り払おう','疑いや不安をなくそう','お互いから学び','物語を分かち合い、夢を分かち合う','このグローバルクラスルームで','見かけだけがすべてではない','さあ、この輪に加わろう','あなたの声を届けよう','このグローバルクラスルームで','言葉だけでなく愛を広げよう','友情の架け橋を築こう','文化や時を越えて','このグローバルクラスルームで','結束の光が輝く'];
const sectionTranslations=[];
const rows=cues.map((cue,i)=>{
 const item=lyricLines[cue.line],row=make('button','karaoke-row');
 row.type='button';row.dataset.cue=String(i);row.setAttribute('aria-label',item.text);
 if(i===0||lyricLines[cues[i-1].line].section!==item.section){row.classList.add('new-stanza');row.append(make('span','stanza-label',verses[item.section].title))}
 const text=make('span','karaoke-text',item.text);text.lang='en';
 const lineMeaning=make('span','line-ja',jaLines[cue.line]);lineMeaning.lang='ja';
 row.append(text,lineMeaning);row.addEventListener('click',()=>jumpTo(cue.start));root.append(row);
 if(i===cues.length-1||lyricLines[cues[i+1].line].section!==item.section){
  const translation=make('p','inline-section-translation');translation.hidden=true;translation.dataset.section=String(item.section);root.append(translation);sectionTranslations.push(translation);
 }
 return row;
});
const spacer=make('div','karaoke-spacer');spacer.setAttribute('aria-hidden','true');root.append(spacer);
function centerLine(index,animate){
 const focus=Math.max(0,Math.min(index,rows.length-1)),row=rows[focus];if(!row)return;
 const height=root.clientHeight;if(height<=0)return;
 spacer.style.height=edgeSpacerHeight(height,rows.at(-1).offsetHeight)+'px';
 const r=row.getBoundingClientRect(),p=root.getBoundingClientRect();
 const target=focus===0?0:centeredScrollTarget(root.scrollTop,r.top-p.top-root.clientTop,r.height,height,root.scrollHeight);
 if(Math.abs(root.scrollTop-target)>.5)root.scrollTo({top:target,behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}
function renderMeaning(){
 // Japanese uses the existing line translations; other explanatory translations
 // follow their stanza in the same lyric flow, rather than in a fixed box.
 for(const row of rows)row.classList.toggle('has-ja',selected==='ja'&&!originalOnly);
 for(const translation of sectionTranslations){
  const section=Number(translation.dataset.section);
  translation.hidden=originalOnly||selected==='ja';
  translation.textContent=meanings[selected][section];translation.lang=selected;translation.dir=rtl.has(selected)?'rtl':'auto';
  translation.setAttribute('aria-label',verses[section].title+' — '+labelOf(selected)+' meaning');
 }
}
function renderLyrics(){
 $('current-flag').textContent=flag(country);$('current-language').textContent=labelOf(selected);
 $('country-button').setAttribute('aria-label','Choose meaning language, current: '+labelOf(selected));
 $('display-toggle').textContent=originalOnly?'Show meaning':'Original only';$('display-toggle').setAttribute('aria-pressed',String(originalOnly));
 const focus=Math.max(0,Math.min(activeIndex,rows.length-1));renderMeaning();
 requestAnimationFrame(()=>centerLine(focus,false));
}
function updateKaraoke(){
 const {index,progress}=lyricAt(audio.currentTime);
 if(index!==activeIndex){
  const before=activeIndex;activeIndex=index;
  for(let i=0;i<rows.length;i++){const row=rows[i],current=i===index;row.classList.toggle('is-current',current);row.classList.toggle('is-past',i<index);row.style.setProperty('--lyric-fill',i<index?'100%':'0%');if(current)row.setAttribute('aria-current','true');else row.removeAttribute('aria-current')}
  const item=lyricLines[cues[Math.max(0,Math.min(index,rows.length-1))].line];
  $('current-section').textContent=verses[item.section].title;
  $('cue-position').textContent=index<0?'Intro':index>=cues.length?'Song complete':(index+1)+' / '+cues.length;
  centerLine(index,!audio.paused&&index>=before&&!instantCenter);
 }
 if(rows[index])rows[index].style.setProperty('--lyric-fill',(progress*100).toFixed(2)+'%');
 instantCenter=false;
}
function jumpTo(time){instantCenter=true;if(Number.isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(time,audio.duration));updateAudio()}
function selectLanguage(lang,code=''){
 if(!Object.hasOwn(meanings,lang))return;
 selected=lang;country=code;originalOnly=false;
 try{localStorage.setItem('gcc-theme-language',JSON.stringify({lang,country:code}))}catch{}
 renderLyrics();closePicker(true);
}
$('display-toggle').onclick=()=>{originalOnly=!originalOnly;renderLyrics()};
$('coverage').textContent='197 countries · '+langs.length+' languages';
function option(title,details,emoji,action,active=false,suffix='›'){
 const el=make('button','option');el.type='button';el.setAttribute('aria-pressed',String(active));
 const t=make('span');t.append(make('strong','',title),make('small','',details));el.append(make('span','flag',emoji),t,make('span','arrow',suffix));el.onclick=action;return el;
}
function renderPicker(){
 const q=$('search').value.trim().toLocaleLowerCase(),list=$('picker-list');list.replaceChildren();
 $('tab-country').setAttribute('aria-pressed',String(mode==='country'));$('tab-language').setAttribute('aria-pressed',String(mode==='language'));
 if(mode==='language'){
  const items=langs.filter(code=>[code,labelOf(code),nameOf(code,'en')].join(' ').toLowerCase().includes(q));
  $('picker-status').textContent=items.length+' languages';
  for(const lang of items)list.append(option(labelOf(lang),nameOf(lang,'en'),'◎',()=>selectLanguage(lang),selected===lang,'✓'));
 }else if(expanded){
  const c=countries.find(c=>c.code===expanded);if(!c){expanded='';return renderPicker()}
  $('picker-status').textContent=flag(c.code)+' '+c.name+' — select a language';
  list.append(option('All countries','Return to country list','←',()=>{expanded='';renderPicker()},false,''));
  const choices=[...new Set([...languagesFor(c.code),'en'])];
  for(const lang of choices)list.append(option(labelOf(lang),nameOf(lang,'en'),flag(c.code),()=>selectLanguage(lang,c.code),country===c.code&&selected===lang,'✓'));
 }else{
  const items=countries.filter(c=>[c.name,c.nameJa,c.code,...languagesFor(c.code).flatMap(l=>[labelOf(l),nameOf(l,'en')])].join(' ').toLowerCase().includes(q));
  $('picker-status').textContent=countries.length?items.length+' countries':countryError?'Country list unavailable. Select All languages instead.':'Loading countries… You can also choose All languages.';
  for(const c of items)list.append(option(c.name,c.nameJa+' · '+languagesFor(c.code).map(labelOf).join(' / '),flag(c.code),()=>{const options=languagesFor(c.code);if(options.length===1){selectLanguage(options[0],c.code)}else{expanded=c.code;$('search').value='';renderPicker()}},country===c.code));
 }
 if(!list.children.length&&q) $('picker-status').textContent='No matching result. Try another country or language.';
 if(!picker.hidden)requestAnimationFrame(fitPicker);
}
const picker=$('picker'),countryButton=$('country-button');
function fitPicker(){
 if(picker.hidden)return;
 const viewport=window.visualViewport;
 const panel=document.querySelector('.lyric-panel').getBoundingClientRect(),anchor=countryButton.getBoundingClientRect();
 const visibleTop=viewport?.offsetTop||0,visibleBottom=visibleTop+(viewport?.height||innerHeight);
 const below=Math.min(panel.bottom,visibleBottom)-anchor.bottom-16;
 const above=anchor.top-visibleTop-16;
 const upward=below<200&&above>below;
 const max=Math.max(100,Math.min(360,upward?above:below));
 const width=Math.min(355,panel.width-18);
 picker.style.width=width+'px';picker.style.maxHeight=max+'px';
 picker.style.left=Math.max(8,anchor.right-width)+'px';
 picker.style.top=(upward?Math.max(visibleTop+6,anchor.top-picker.offsetHeight-7):anchor.bottom+7)+'px';
}
function closePicker(returnFocus=false){
 if(picker.hidden)return;
 picker.hidden=true;countryButton.setAttribute('aria-expanded','false');
 if(returnFocus)countryButton.focus({preventScroll:true});
}
countryButton.onclick=event=>{
 if(!picker.hidden){closePicker();return}
 mode='country';expanded='';$('search').value='';renderPicker();picker.hidden=false;
 countryButton.setAttribute('aria-expanded','true');fitPicker();
 // Do not summon the mobile keyboard when opening the inline list.
 if(event.detail===0)$('search').focus({preventScroll:true});
};
document.addEventListener('pointerdown',event=>{if(!picker.hidden&&!picker.contains(event.target)&&!countryButton.contains(event.target))closePicker()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!picker.hidden){event.preventDefault();event.stopImmediatePropagation();closePicker(true)}},true);
document.addEventListener('focusin',event=>{if(!picker.hidden&&!picker.contains(event.target)&&!countryButton.contains(event.target))closePicker()});
window.addEventListener('resize',fitPicker);window.visualViewport?.addEventListener('resize',fitPicker);window.visualViewport?.addEventListener('scroll',fitPicker);
$('tab-country').onclick=()=>{mode='country';expanded='';$('search').value='';renderPicker()};
$('tab-language').onclick=()=>{mode='language';expanded='';$('search').value='';renderPicker()};
$('search').oninput=()=>{expanded='';renderPicker();fitPicker()};
renderLyrics();

const format=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
function updateAudio(){
 const playing=!audio.paused&&!audio.ended;
 document.body.classList.toggle('playing',playing);$('play').textContent=playing?'❚❚':'▶';$('play').setAttribute('aria-label',playing?'Pause song':'Play song');$('mini-play').textContent=playing?'❚❚ Pause':'▶ Play';$('mini-play').setAttribute('aria-label',playing?'Pause song':'Play song');
 $('elapsed').textContent=format(audio.currentTime);
 if(Number.isFinite(audio.duration)){seek.max=audio.duration;$('duration').textContent=format(audio.duration)}
 seek.value=audio.currentTime;seek.setAttribute('aria-valuetext',format(audio.currentTime)+' of '+format(audio.duration));updateKaraoke();
}
async function play(){try{$('audio-status').textContent='';await audio.play()}catch{$('audio-status').textContent='Could not play the song. Please try again.'}}
$('play').onclick=$('mini-play').onclick=()=>audio.paused||audio.ended?play():audio.pause();
$('restart').onclick=()=>{jumpTo(0);play()};
$('repeat').onclick=()=>{audio.loop=!audio.loop;$('repeat').setAttribute('aria-pressed',String(audio.loop))};
$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'🔇':'🔊';$('mute').setAttribute('aria-pressed',String(audio.muted));$('mute').setAttribute('aria-label',audio.muted?'Unmute audio':'Mute audio')};
seek.oninput=()=>jumpTo(Number(seek.value));
audio.volume=.8;audio.loop=true;$('repeat').setAttribute('aria-pressed','true');
$('volume').oninput=()=>{audio.volume=Number($('volume').value)};
for(const button of document.querySelectorAll('[data-speed]'))button.onclick=()=>{audio.playbackRate=Number(button.dataset.speed);for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(b===button))};
function tick(now){if(audio.paused||audio.ended||document.hidden)return;if(now-lastFrame>=32){lastFrame=now;updateAudio()}frame=requestAnimationFrame(tick)}
function startFrame(){cancelAnimationFrame(frame);if(!audio.paused&&!audio.ended&&!document.hidden)frame=requestAnimationFrame(tick)}
audio.addEventListener('play',startFrame);audio.addEventListener('pause',()=>cancelAnimationFrame(frame));audio.addEventListener('ended',()=>cancelAnimationFrame(frame));
audio.addEventListener('seeking',()=>{instantCenter=true;updateAudio();centerLine(activeIndex,false)});
document.addEventListener('visibilitychange',()=>{updateAudio();startFrame()});
const resizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>centerLine(activeIndex,false));resizeObserver?.observe(root);
$('expand-lyrics').onclick=()=>{expandedLyrics=!expandedLyrics;document.body.classList.toggle('lyrics-expanded',expandedLyrics);$('mini-play').hidden=!expandedLyrics;$('expand-lyrics').setAttribute('aria-pressed',String(expandedLyrics));$('expand-lyrics').textContent=expandedLyrics?'↙ Restore':'⛶ Expand';requestAnimationFrame(()=>centerLine(activeIndex,false))};
const syncFullscreen=()=>{const full=Boolean(document.fullscreenElement||document.body.classList.contains('presentation-mode'));$('fullscreen').setAttribute('aria-pressed',String(full));$('fullscreen').setAttribute('aria-label',full?'Exit fullscreen':'Enter fullscreen');$('fullscreen').querySelector('span').textContent=full?'Exit fullscreen':'Fullscreen'};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.body.classList.contains('presentation-mode'))document.body.classList.remove('presentation-mode');else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else document.body.classList.add('presentation-mode')}catch{document.body.classList.toggle('presentation-mode')}syncFullscreen()};
document.addEventListener('fullscreenchange',syncFullscreen);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(expandedLyrics)$('expand-lyrics').click();document.body.classList.remove('presentation-mode');syncFullscreen()}});

for(const event of ['loadedmetadata','durationchange','timeupdate','play','pause','ended','seeked'])audio.addEventListener(event,updateAudio);
audio.addEventListener('error',()=>{$('audio-status').textContent='Audio could not be loaded. Refresh or check your connection.'});
audio.controls=false;audio.hidden=true;document.querySelector('.custom-player').hidden=false;updateAudio();
window.addEventListener('pagehide',()=>audio.pause());

// Local visualization — the country master and world borders are already hosted by GCC.
createSkyEffects($('sky-effects'));
const globe=createWorldAnimation($('globe'),$('planet'));
fetch('../country-master.json').then(r=>{if(!r.ok)throw Error('Country master unavailable');return r.json()}).then(d=>{countries=d.countries.slice().sort((a,b)=>a.name.localeCompare(b.name));globe.setCountries(countries);if(!picker.hidden)renderPicker()}).catch(()=>{countryError=true;if(!picker.hidden)renderPicker()});
fetch('../world.geojson').then(r=>r.ok?r.json():null).then(d=>globe.setGeography(d)).catch(()=>{});

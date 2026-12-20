import {verses,lyricLanguages,languageByCode} from './lyrics.js';
import {countryPoints} from './points.js';
import {createWorldAnimation} from './globe.js';
import {createSkyEffects} from './sky.js';
import {lyricLines,cues,lyricAt,centeredScrollTarget,edgeSpacerHeight} from './sync.js';
const $=id=>document.getElementById(id);
// One local raster sprite avoids platform-dependent emoji and 20 image requests.
const flagOrder=['JP','CN','TW','TH','NP','IN','ID','PH','FR','ES','MY','AM','GR','SA','TR','RU','MM','VN','IT','KR'];
function setFlag(el,code){
 const n=flagOrder.indexOf(code);
 if(n<0)return;
 el.classList.add('flag-image');el.dataset.flag=code;el.setAttribute('aria-hidden','true');el.textContent='';
 el.style.setProperty('--flag-x',(n%5)*25+'%');
 el.style.setProperty('--flag-y',Math.floor(n/5)*100/3+'%');
 return el;
}

let selected='ja',originalOnly=false;
try{const saved=JSON.parse(localStorage.getItem('gcc-theme-language')||'null');if(saved&&Object.hasOwn(languageByCode,saved.lang))selected=saved.lang}catch{}
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el};
const root=$('lyrics'),audio=$('song'),seek=$('seek');
let activeIndex=-2, instantCenter=true, frame=0,lastFrame=-Infinity, expandedLyrics=false;
const rows=cues.map((cue,i)=>{
 const item=lyricLines[cue.line],row=make('button','karaoke-row');
 row.type='button';row.dataset.cue=String(i);row.setAttribute('aria-label',item.text);
 if(i===0||lyricLines[cues[i-1].line].section!==item.section){row.classList.add('new-stanza');row.append(make('span','stanza-label',verses[item.section].title))}
 const text=make('span','karaoke-text',item.text);text.lang='en';
 const lineMeaning=make('span','line-translation','');
 row.append(text,lineMeaning);row.addEventListener('click',()=>jumpTo(cue.start));root.append(row);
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
 const language=languageByCode[selected];
 for(let i=0;i<rows.length;i++){
  const translation=rows[i].querySelector('.line-translation');
  translation.textContent=language.lines[cues[i].line];
  translation.lang=language.code;translation.dir=language.code==='ar'?'rtl':'auto';
  translation.hidden=originalOnly;
 }
}
function renderLyrics(){
 const language=languageByCode[selected];
 setFlag($('current-flag'),language.flag);$('current-language').textContent=language.name;
 $('country-button').setAttribute('aria-label','Choose meaning language, current: '+language.name);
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
function selectLanguage(lang){
 if(!Object.hasOwn(languageByCode,lang))return;
 selected=lang;originalOnly=false;
 try{localStorage.setItem('gcc-theme-language',JSON.stringify({lang}))}catch{}
 renderLyrics();closePicker(true);
}
$('display-toggle').onclick=()=>{originalOnly=!originalOnly;renderLyrics()};
$('coverage').textContent=lyricLanguages.length+' languages';$('picker-status').textContent=lyricLanguages.length+' languages';
function renderPicker(){
 const list=$('picker-list');list.replaceChildren();
 for(const language of lyricLanguages){
  const el=make('button','option');el.type='button';el.dataset.lang=language.code;
  el.setAttribute('aria-pressed',String(language.code===selected));
  const label=make('span','language-label');label.append(make('strong','',language.name),make('small','',language.english));
  el.append(setFlag(make('span','flag'),language.flag),label);
  if(language.code===selected)el.append(make('span','arrow','✓'));
  el.onclick=()=>selectLanguage(language.code);list.append(el);
 }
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
 const max=Math.max(100,Math.min(440,upward?above:below));
 const width=Math.min(440,panel.width-18);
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
 renderPicker();picker.hidden=false;
 countryButton.setAttribute('aria-expanded','true');fitPicker();
 // Do not summon the mobile keyboard when opening the inline list.
 if(event.detail===0)$('picker-list').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
};
document.addEventListener('pointerdown',event=>{if(!picker.hidden&&!picker.contains(event.target)&&!countryButton.contains(event.target))closePicker()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!picker.hidden){event.preventDefault();event.stopImmediatePropagation();closePicker(true)}},true);
document.addEventListener('focusin',event=>{if(!picker.hidden&&!picker.contains(event.target)&&!countryButton.contains(event.target))closePicker()});
window.addEventListener('resize',fitPicker);window.visualViewport?.addEventListener('resize',fitPicker);window.visualViewport?.addEventListener('scroll',fitPicker);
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

// Compact static coordinates, no full country master or world-boundary request.
createSkyEffects($('sky-effects'));
const globe=createWorldAnimation($('globe'),$('planet'));
globe.setCountries(countryPoints);

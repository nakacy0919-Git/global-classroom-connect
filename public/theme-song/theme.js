import {verses,meanings} from './lyrics.js';
import {languagesFor} from './countries.js';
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
function renderLyrics(){
  const root=$('lyrics'),oldScroll=root.scrollTop;
  root.replaceChildren();
  verses.forEach((verse,i)=>{
    const card=make('article','verse'),h=make('h3','',verse.title),cols=make('div','verse-columns'),original=make('p','original'),translation=make('p','meaning',meanings[selected][i]);
    original.lang='en';for(let j=0;j<verse.lines.length;j+=2){const pair=make('span','lyric-pair');pair.append(make('span','lyric-line',verse.lines[j]));if(verse.lines[j+1]){pair.append(make('span','lyric-separator',' / '),make('span','lyric-line',verse.lines[j+1]))}original.append(pair)}
    translation.lang=selected;translation.dir=rtl.has(selected)?'rtl':'auto';
    cols.append(original,translation);card.append(h,cols);root.append(card);
  });
  root.classList.toggle('only-original',originalOnly);root.scrollTop=oldScroll;
  $('current-flag').textContent=flag(country);$('current-language').textContent=labelOf(selected);
  $('country-button').setAttribute('aria-label','Choose meaning language, current: '+labelOf(selected));
  $('display-toggle').textContent=originalOnly?'Show meaning':'Original only';$('display-toggle').setAttribute('aria-pressed',String(originalOnly));
  for(const button of $('quick-languages').children)button.setAttribute('aria-pressed',String(button.dataset.lang===selected));
}
function selectLanguage(lang,code=''){
 if(!Object.hasOwn(meanings,lang))return;
 selected=lang;country=code;originalOnly=false;
 try{localStorage.setItem('gcc-theme-language',JSON.stringify({lang,country:code}))}catch{}
 renderLyrics();if($('picker').open)$('picker').close();
}
for(const [code,cc] of [['ja','JP'],['en','GB'],['es','ES'],['fr','FR'],['ar',''],['zh','CN']]){
 const button=make('button','',labelOf(code));button.type='button';button.dataset.lang=code;button.onclick=()=>selectLanguage(code,cc);$('quick-languages').append(button);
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
}
$('country-button').onclick=()=>{mode='country';expanded='';$('search').value='';renderPicker();$('picker').showModal();$('search').focus()};
$('close-picker').onclick=()=>$('picker').close();
$('picker').addEventListener('click',e=>{if(e.target===$('picker')){const r=$('picker').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('picker').close()}});
$('picker').addEventListener('close',()=>$('country-button').focus());
$('tab-country').onclick=()=>{mode='country';expanded='';$('search').value='';renderPicker()};
$('tab-language').onclick=()=>{mode='language';expanded='';$('search').value='';renderPicker()};
$('search').oninput=()=>{expanded='';renderPicker()};
renderLyrics();

const audio=$('song'),seek=$('seek');
const format=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
function updateAudio(){
 const playing=!audio.paused&&!audio.ended;
 document.body.classList.toggle('playing',playing);$('play').textContent=playing?'❚❚':'▶';$('play').setAttribute('aria-label',playing?'Pause song':'Play song');
 $('elapsed').textContent=format(audio.currentTime);
 if(Number.isFinite(audio.duration)){seek.max=audio.duration;$('duration').textContent=format(audio.duration)}
 seek.value=audio.currentTime;seek.setAttribute('aria-valuetext',format(audio.currentTime)+' of '+format(audio.duration));
}
async function play(){try{$('audio-status').textContent='';await audio.play()}catch{$('audio-status').textContent='Could not play the song. Please try again.'}}
$('play').onclick=()=>audio.paused||audio.ended?play():audio.pause();
$('restart').onclick=()=>{audio.currentTime=0;play()};
$('repeat').onclick=()=>{audio.loop=!audio.loop;$('repeat').setAttribute('aria-pressed',String(audio.loop))};
$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').textContent=audio.muted?'🔇':'🔊';$('mute').setAttribute('aria-pressed',String(audio.muted));$('mute').setAttribute('aria-label',audio.muted?'Unmute audio':'Mute audio')};
seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(seek.value)};
for(const event of ['loadedmetadata','durationchange','timeupdate','play','pause','ended','seeked'])audio.addEventListener(event,updateAudio);
audio.addEventListener('error',()=>{$('audio-status').textContent='Audio could not be loaded. Refresh or check your connection.'});
audio.controls=false;audio.hidden=true;document.querySelector('.custom-player').hidden=false;updateAudio();
window.addEventListener('pagehide',()=>audio.pause());

// Orthographic globe, built from the existing GCC geography file. No third-party
// tiles, scripts, font or mapping service are requested.
const canvas=$('globe'),ctx=canvas.getContext('2d');
let geo=null;
function drawGlobe(){
 if(!ctx)return;const w=500,r=233,c=250,rad=Math.PI/180,lat0=16*rad,lon0=60*rad;
 const project=(lon,lat)=>{const p=lat*rad,l=lon*rad-lon0,z=Math.sin(lat0)*Math.sin(p)+Math.cos(lat0)*Math.cos(p)*Math.cos(l);return [c+r*Math.cos(p)*Math.sin(l),c-r*(Math.cos(lat0)*Math.sin(p)-Math.sin(lat0)*Math.cos(p)*Math.cos(l)),z]};
 ctx.clearRect(0,0,w,w);ctx.save();ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.clip();
 const bg=ctx.createRadialGradient(180,140,10,c,c,340);bg.addColorStop(0,'#3b9cb3');bg.addColorStop(.42,'#146182');bg.addColorStop(.85,'#072b4c');bg.addColorStop(1,'#061528');ctx.fillStyle=bg;ctx.fillRect(0,0,w,w);
 function line(coords){ctx.beginPath();let on=false;for(const [lon,lat] of coords){let [x,y,z]=project(lon,lat);if(z<0){on=false;continue}if(on)ctx.lineTo(x,y);else ctx.moveTo(x,y);on=true}ctx.stroke()}
 ctx.strokeStyle='#b4e5ef38';ctx.lineWidth=.8;
 for(let lat=-75;lat<=75;lat+=15)line(Array.from({length:181},(_,i)=>[-180+i*2,lat]));
 for(let lon=-180;lon<180;lon+=20)line(Array.from({length:91},(_,i)=>[lon,-90+i*2]));
 if(geo?.features){ctx.strokeStyle='#b9e8d2ac';ctx.lineWidth=1.3;for(const f of geo.features){const g=f.geometry;if(!g)continue;if(g.type==='Polygon')g.coordinates.forEach(line);if(g.type==='MultiPolygon')g.coordinates.forEach(p=>p.forEach(line))}}
 for(const country of countries){const [x,y,z]=project(country.lon,country.lat);if(z<=.05)continue;ctx.fillStyle=z>.6?'#ffde93':'#73e2eea0';ctx.shadowColor='#f8cf84';ctx.shadowBlur=8;ctx.beginPath();ctx.arc(x,y,z>.6?2.2:1.6,0,2*Math.PI);ctx.fill()}
 ctx.shadowBlur=0;ctx.restore();ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle='#80c8e5b0';ctx.stroke();
}
drawGlobe();
fetch('../country-master.json').then(r=>{if(!r.ok)throw Error('Country master unavailable');return r.json()}).then(d=>{countries=d.countries.slice().sort((a,b)=>a.name.localeCompare(b.name));drawGlobe();if($('picker').open)renderPicker()}).catch(()=>{$('picker-status').textContent='Country list unavailable. Select All languages instead.'});
fetch('../world.geojson').then(r=>r.ok?r.json():null).then(d=>{geo=d;drawGlobe()}).catch(()=>{});

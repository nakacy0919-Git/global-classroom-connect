import {PRACTICE_STAGES,fillPracticePhrase,scorePracticePhrase} from '../../lib/practiceDataV169.js';
import {PRACTICE_MISSION_STEPS,missionStep,requiredAccuracy,isMissionComplete,maskMissionPhrase,advanceMission} from '../../lib/practiceMissionV190.js';
import {getPracticeItemsV174 as getPracticeItems,PRACTICE_SCENES_V174} from '../../lib/practiceCurriculumV174.js';
import {getPracticeItemsV171} from '../../lib/practiceCurriculumV171.js';
import '../../styles/practiceStudioV170.css';
import '../../styles/practiceStudioV171.css';
import '../../styles/practiceExplorerV173.css';
import '../../styles/practiceSituationsV174.css';
import '../../styles/practicePopupV175.css';
import '../../styles/practiceSidebarV177.css';
import '../../styles/practiceGuidedV178.css';
import '../../styles/practiceAcademicV179.css';
import '../../styles/practiceFlowV180.css';
import '../../styles/practiceFullscreenV181.css';
import '../../styles/practiceContrastV182.css';
import '../../styles/practiceRoleArtworkV185.css';
import '../../styles/practiceLevelArtworkV187.css';
import '../../styles/practiceHostLevelArtworkV188.css';
import '../../styles/practiceMissionV190.css';
import '../../styles/practiceMissionV191.css';
import '../../styles/practiceMissionV192.css';
import '../../styles/practiceMissionV193.css';
import '../../styles/practiceMissionV194.css';
import '../../styles/practiceProfileGuideV195.css';
import {missingPracticeProfileFields,practiceProfileFieldInfo} from '../../lib/practiceProfileGuideV195.js';
import {createLevelTransitionController} from '../../lib/practiceMissionV194.js';
import {missionDisplayScore,newlyUnlockedLevel} from '../../lib/practiceMissionV193.js';
import {locales,languageFlag,getOfficialLanguage,setOfficialLanguage} from './OfficialHomeLocales.js';
import {createPracticeTranslator,capturePracticeStatic} from '../../lib/practiceLocalesV270.js';
import '../../styles/practiceLocalesV270.css';
import {retryLabels,speakControlState} from '../../lib/practiceSpeakControl.js';
import '../../styles/practiceSpeakControl.css';
const KEY='gcc-practice-v170-local';
const el=(tag,cls='',text='')=>{const x=document.createElement(tag);if(cls)x.className=cls;x.textContent=text;return x;};
const read=()=>{try{
 const stored=localStorage.getItem(KEY);
 if(stored){const x=JSON.parse(stored);return {profile:x.profile||{},scores:x.scores||{}};}
 // Preserve existing V16.9 student/facilitator scores when moving to the new studio.
 const previous=JSON.parse(localStorage.getItem('gcc-practice-v1-local')||'{}');
 const scores={};
 for(const role of ['student','facilitator'])for(const stage of PRACTICE_STAGES[role])for(let i=0;i<stage.lines.length;i++){
  const old=previous.scores?.[role]?.[stage.id]?.[i];if(old&&typeof old.best==='number')
   scores[role+'|standard|'+stage.id+'|'+i]={best:old.best,last:old.last??old.best,transcript:old.transcript||'',attempts:old.attempts||1};
 }
 return {profile:previous.profile||{},scores};
}catch{return {profile:{},scores:{}};}};
const write=s=>{try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}};
const levelName={standard:'Standard',advanced:'Advanced',challenge:'Final Challenge'};
const stageArt=(role,index)=>'/practice-stages/stage-'+String(role==='student'?index+1:[3,1,4,6,7,8,2,8][index]).padStart(2,'0')+'.webp';
export function PracticePageV170(){return `
<main id="gcc170" class="gcc170" data-i18n-skip>
 <header class="gcc170-top gcc180-minimal-top"><a href="#/welcome" class="gcc179-back-home">← Back to Home</a><span class="gcc269-language gcc270-practice-language"><select class="gcc270-practice-select" aria-label="Select interface language"></select></span></header>
 <p id="gcc270-locale-error" class="gcc270-locale-error" role="status" hidden></p><section id="gcc178-setup" class="gcc178-setup" aria-label="Practice setup">
  <div id="gcc178-role-step" class="gcc178-step">
   <span class="gcc178-step-label">STEP 1 / 3</span><h1>How would you like to practice?</h1><p>Choose your role for a real international Zoom exchange.<span lang="ja">オンライン国際交流での役割を選びましょう。</span></p>
   <div class="gcc178-choice-row gcc185-role-row" role="group" aria-label="Choose your role">
      <button data-role="student" class="gcc185-role-card" type="button">
        <span class="gcc185-role-art" aria-hidden="true"><img src="/assets/practice-role-student.webp" alt="" width="520" height="387" decoding="async" /></span>
        <span class="gcc185-role-copy"><strong>Student</strong><small>Practice as a student / 生徒として練習</small></span>
      </button>
      <button data-role="facilitator" class="gcc185-role-card" type="button">
        <span class="gcc185-role-art" aria-hidden="true"><img src="/assets/practice-role-facilitator.webp" alt="" width="520" height="410" decoding="async" /></span>
        <span class="gcc185-role-copy"><strong>Host / Facilitator</strong><small>Guide an exchange / 進行役として練習</small></span>
      </button>
    </div>
  </div>
  <div id="gcc178-level-step" class="gcc178-step" hidden>
   <span class="gcc178-step-label">STEP 2 / 3</span><h1>Choose your practice level</h1><p>Pick the challenge that is right for you.<span lang="ja">練習するレベルを選びましょう。</span></p>
   <div class="gcc178-choice-row gcc178-level-row gcc187-level-row" role="group" aria-label="Practice difficulty">
    <button data-level="standard" class="gcc187-level-card" type="button">
      <span class="gcc187-level-art" aria-hidden="true"><img src="/assets/practice-student-standard-hq.webp" data-student-src="/assets/practice-student-standard-hq.webp" data-host-src="/assets/practice-host-standard-hq.webp" data-student-height="580" data-host-height="576" alt="" width="580" height="580" decoding="async" /></span>
      <span class="gcc187-level-copy"><span class="gcc187-level-tag">LEVEL 01</span><strong>Standard</strong><small>Useful everyday phrases / 基本表現</small></span>
    </button>
    <button data-level="advanced" class="gcc187-level-card" type="button">
      <span class="gcc187-level-art" aria-hidden="true"><img src="/assets/practice-student-advanced-hq.webp" data-student-src="/assets/practice-student-advanced-hq.webp" data-host-src="/assets/practice-host-advanced-hq.webp" data-student-height="580" data-host-height="531" alt="" width="580" height="580" decoding="async" /></span>
      <span class="gcc187-level-copy"><span class="gcc187-level-tag">LEVEL 02</span><strong>Advanced</strong><small>Deeper conversation / 発展表現</small></span>
    </button>
    <button data-level="challenge" class="gcc187-level-card" type="button">
      <span class="gcc187-level-art" aria-hidden="true"><img src="/assets/practice-student-challenge-hq.webp" data-student-src="/assets/practice-student-challenge-hq.webp" data-host-src="/assets/practice-host-challenge-hq.webp" data-student-height="580" data-host-height="569" alt="" width="580" height="580" decoding="async" /></span>
      <span class="gcc187-level-copy"><span class="gcc187-level-tag">LEVEL 03</span><strong>Challenge</strong><small>Real-world missions / 実践課題</small></span>
    </button>
   </div>
   <button id="gcc178-role-back" class="gcc178-back" type="button">← Back to roles / 役割を選び直す</button>
  </div>
 </section>
 <div id="gcc178-practice-content" class="gcc178-practice-content" hidden>
 <section class="gcc170-choose"><div class="gcc179-stage-heading"><button class="gcc179-change-role" id="gcc178-change" type="button" hidden>← Change role / level</button><span class="gcc170-kicker">YOUR ZOOM CONVERSATION TOOLKIT</span><h1>Choose a Stage <span id="gcc170-stage-total">8 stages</span></h1></div><div class="gcc180-practice-actions"><button class="gcc170-profile-button gcc179-profile-access" id="gcc170-profile-open" type="button" hidden>⚙ My Profile</button><button id="gcc180-sound-toggle" type="button" aria-pressed="true" aria-label="Toggle practice sounds" title="Toggle practice sounds">♪ Sound On</button></div></section>
 <section id="gcc173-explorer" class="gcc173-explorer" aria-label="Speaking stages and practice phrase list">
   <nav id="gcc170-stages" class="gcc170-stages" aria-label="Practice stages"></nav>
   <section id="gcc173-preview" class="gcc173-preview gcc177-phrase-panel" aria-labelledby="gcc173-preview-title">
    <header class="gcc173-preview-header"><span class="gcc173-preview-badge">MODEL PHRASES / モデルフレーズ</span><span class="gcc177-preview-guide">Choose a stage on the left / 左のステージを選択</span></header>
    <div class="gcc173-preview-intro"><span id="gcc173-preview-icon" aria-hidden="true"></span><div class="gcc178-scene-copy"><h2 id="gcc173-preview-title"></h2><p id="gcc173-preview-ja" lang="ja"></p><p id="gcc173-preview-goal"></p><small id="gcc173-preview-goal-ja" lang="ja"></small></div><img id="gcc178-stage-image" class="gcc178-stage-image" src="/practice-stages/stage-01.webp" alt="Zoom situation illustration"></div>
    <div class="gcc174-mission gcc180-mission">
  <div class="gcc180-mission-heading"><span>🎯 REAL-LIFE MISSION / 実践ミッション</span><div class="gcc180-mission-controls" role="group" aria-label="Mission language"><button type="button" data-mission-lang="en" aria-pressed="true">EN</button><button type="button" data-mission-lang="local" aria-pressed="false">日本語</button><button id="gcc180-mission-more" type="button" aria-expanded="false">More ↓</button></div></div>
  <strong id="gcc174-mission-en" lang="en"></strong><small id="gcc174-mission-ja" lang="ja" hidden></small>
 </div>
    <div id="gcc173-phrase-list" class="gcc173-phrase-list"></div>
    <p class="gcc173-preview-hint">Select a model phrase to open Read This Aloud. / モデルフレーズを選ぶと音読画面が開きます。</p>
   </section>
 </section>
 <footer class="gcc170-foot">🔒 Your practice scores are stored on this device only. · Speech-to-text accuracy is not a direct assessment of pronunciation.</footer>
 </div>
 <dialog id="gcc170-profile-dialog" class="gcc170-dialog gcc170-profile-dialog" aria-label="Personalize your practice">
  <div class="gcc170-dialog-top"><strong>⚙ My Profile / マイプロフィール</strong><span class="gcc270-dialog-language"><select class="gcc270-practice-select" aria-label="Select interface language"></select></span><button type="button" id="gcc170-profile-close">✕ Close</button></div>
  <div class="gcc170-profile-fields"><p id="gcc171-profile-guide">Welcome! Please enter your basic information before practicing. You can change it anytime in My Profile.<br><small>Enter your profile details in English. Personal details are not scored.</small></p><label>Your name / 名前<input id="gcc170-name" maxlength="70" autocomplete="off" placeholder="${practiceProfileFieldInfo('name').example}"></label><label>School / 学校名<input id="gcc170-school" maxlength="120" autocomplete="off" placeholder="${practiceProfileFieldInfo('school').example}"></label><label>Hobby / 趣味<input id="gcc170-hobby" maxlength="80" autocomplete="off" placeholder="${practiceProfileFieldInfo('hobby').example}"></label><label>Hometown / 出身地<input id="gcc170-hometown" maxlength="100" autocomplete="off" placeholder="${practiceProfileFieldInfo('hometown').example}"></label><label>About your school (optional) / 学校の特徴（任意）<textarea id="gcc170-schoolDescription" maxlength="220" rows="2" placeholder="${practiceProfileFieldInfo('schoolDescription').example}"></textarea></label></div><footer class="gcc180-profile-footer"><div class="gcc178-profile-actions"><button id="gcc178-profile-back" type="button">← Back / 戻る</button><button id="gcc178-profile-skip" type="button">Skip / スキップ</button><button id="gcc171-profile-save" type="button">✓ Save & Start Practice / 保存して練習へ</button></div><button id="gcc170-reset" class="gcc180-reset-button" type="button">Reset all practice scores / 成績をリセット</button></footer>
 </dialog>
 <dialog id="gcc170-stage-dialog" class="gcc170-dialog gcc170-stage-dialog" aria-label="Speaking practice">
  <div class="gcc170-dialog-top"><strong id="gcc170-dialog-heading">Practice</strong><span class="gcc270-dialog-language"><select class="gcc270-practice-select" aria-label="Select interface language"></select></span><button id="gcc170-dialog-close" type="button">✕ Close</button></div>
  <div class="gcc170-dialog-scroll">
   <div class="gcc170-scene"><div class="gcc170-scene-icon" id="gcc170-scene-icon">🎧</div><div><span id="gcc170-scene-level" class="gcc170-scene-level">STANDARD</span><h2 id="gcc170-scene-title"></h2><p id="gcc170-scene-hint"></p></div><img id="gcc178-dialog-image" src="/practice-stages/stage-01.webp" alt="Zoom practice situation"></div>
   <div class="gcc170-phrase-nav"><button type="button" id="gcc170-prev">← Previous</button><span id="gcc170-counter">1 / 3</span><button type="button" id="gcc170-next" disabled>Next →</button></div>
    <section id="gcc190-mission" class="gcc190-mission" aria-label="Five-level reading mission" data-completed="false"><div class="gcc190-mission-head"><strong id="gcc190-mission-heading">READING MISSION 1 / 5</strong><span id="gcc190-mission-target">Target: 80%</span></div><div id="gcc190-mission-steps" class="gcc190-mission-steps" aria-label="Mission progress"></div><p id="gcc190-mission-note" class="gcc190-mission-note">Read aloud to unlock the next level.</p></section>
   <div class="gcc174-dialog-cue" id="gcc174-dialog-cue" hidden><span>📍 SITUATION / 場面</span><strong id="gcc174-dialog-cue-en"></strong><small id="gcc174-dialog-cue-ja" lang="ja"></small></div>
   <section id="gcc195-profile-guide" class="gcc195-profile-guide" hidden aria-label="Complete your profile before speaking">
    <div><strong id="gcc195-profile-title" class="gcc195-profile-guide-title">🎯 プロフィールを入力しましょう</strong><p id="gcc195-profile-desc" class="gcc195-profile-guide-desc">This phrase needs one detail from your profile. / この英文に必要な項目を入力してください。</p></div>
    <div class="gcc195-profile-guide-controls"><label id="gcc195-profile-label" for="gcc195-profile-input">Profile / プロフィール</label><input id="gcc195-profile-input" type="text" autocomplete="off" maxlength="120"/><button id="gcc195-profile-save" type="button">✓ 保存して音読へ</button></div>
    <small id="gcc195-profile-feedback" class="gcc195-profile-guide-feedback" role="status"></small>
   </section>
   <div class="gcc170-phrase"><div class="gcc171-phrase-top"><span class="gcc175-read-label">📣 READ THIS ALOUD <small lang="ja">ここを声に出して読もう</small></span><button id="gcc170-listen" class="gcc171-listen-icon" type="button" aria-label="Listen to the model phrase" title="Listen / お手本を聞く">🔊</button></div><p id="gcc170-prompt" lang="en" dir="ltr"></p><p id="gcc170-japanese" lang="ja"></p></div>
   <div class="gcc170-mic-actions"><button id="gcc170-start" type="button">🎙️ Start Speaking</button></div>
   <p id="gcc170-status" class="gcc170-status" role="status"></p>
   <div class="gcc171-results"><div class="gcc170-transcript"><span>YOUR SPEECH / 文字起こし</span><p id="gcc170-transcript" dir="auto">Your words will appear here…</p></div><div class="gcc170-score-panel"><div class="gcc170-score-heading"><span>ACCURACY</span><span id="gcc170-best">Best: —</span></div><div class="gcc171-gauge" role="meter" aria-label="Accuracy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><svg viewBox="0 0 200 112" aria-hidden="true"><path class="gcc171-gauge-base" d="M 18 100 A 82 82 0 0 1 182 100" pathLength="100"/><path id="gcc170-score-fill" class="gcc171-gauge-fill" d="M 18 100 A 82 82 0 0 1 182 100" pathLength="100"/></svg><div class="gcc170-score-value" id="gcc170-score-value">—%</div></div><p id="gcc170-score-message">Aim for 80%! 🎯</p></div></div>
   
  </div>
  <div class="gcc170-confetti" id="gcc170-confetti" aria-hidden="true"></div>
 </dialog>
</main>`;}
export function bindPracticePageV170(){
 const root=document.getElementById('gcc170');if(!root)return;
 const $=id=>document.getElementById('gcc170-'+id);
 const state=read();let role='student',level='standard',stageIndex=0,itemIndex=0,recording=false,recognition=null,token=0,segments=[],interim='',ending=false,scoreTimer=null,setupStep='role',profileFromSetup=false,missionLanguage='local',missionExpanded=false;
 let language=getOfficialLanguage(),appliedLanguage='en';
 const translator=createPracticeTranslator();
 const t=(source,values)=>translator.translate(source,values);
 const staticText=capturePracticeStatic(root);
 const languageSelects=[...root.querySelectorAll('.gcc270-practice-select')];
 for(const select of languageSelects){
  for(const [code,label] of locales){const option=el('option','',languageFlag(code)+' '+label);option.value=code;select.append(option);}
  select.value=language;
 }
 const local=(english,japanese='')=>language==='ja'&&japanese?japanese:t(english);
 const fieldLabel=field=>t(({name:'Your name',school:'School',hobby:'Hobby',hometown:'Hometown',schoolDescription:'About your school (optional)'})[field]||'Profile');
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 const stages=()=>PRACTICE_STAGES[role],stage=()=>stages()[stageIndex],items=()=>getPracticeItems(role,stage().id,level);
 const profileDialog=$('profile-dialog'),stageDialog=$('stage-dialog');
 const save=()=>{if(!write(state))$('status').textContent=t('This browser could not save scores.');};
 const key=(r,l,s,i)=>r+'|'+l+'|'+s+'|'+i;
 const scoreFor=(r,l,s,i)=>{const saved=state.scores[key(r,l,s,i)];if(!saved)return null;const currentText=getPracticeItems(r,s,l)[i]?.text;if(saved.template)return saved.template===currentText?saved:null;const previousText=getPracticeItemsV171(r,s,l)[i]?.text;return currentText===previousText?saved:null;};
 function updateStageCount(){
  $('stage-total').textContent=t('{n} stages',{n:stages().length});
 }
 function paintStages(){
  const list=$('stages');list.replaceChildren();
  stages().forEach((s,i)=>{
   const done=getPracticeItems(role,s.id,level).filter((_,n)=>isMissionComplete(scoreFor(role,level,s.id,n))).length;
   const b=el('button','gcc170-stage'+(stageIndex===i?' gcc173-selected':''));
   b.type='button';b.setAttribute('aria-pressed',String(stageIndex===i));b.append(el('span','gcc170-stage-icon',s.icon));
   const text=el('span','gcc170-stage-text');text.append(el('strong','',String(i+1).padStart(2,'0')+' · '+t(s.title)),el('small','',local(s.scene,PRACTICE_SCENES_V174[role][s.id].ja)));b.append(text);
   const right=el('span','gcc170-stage-right');right.append(el('strong','',done+'/'+getPracticeItems(role,s.id,level).length),el('small','',done===getPracticeItems(role,s.id,level).length?t('✓ Completed'):t('See phrases →')));b.append(right);
   b.addEventListener('click',()=>selectStage(i));list.append(b);
  });
 }
 function paintScore(value,best,threshold=80){
  $('score-value').textContent=value==null?'—%':value+'%';
  $('score-fill').style.strokeDasharray=(value??0)+' 100';$('score-fill').closest('.gcc171-gauge').setAttribute('aria-valuenow',String(value??0));
  $('score-fill').classList.toggle('success',value!=null&&value>=threshold);
  $('score-value').classList.toggle('success',value!=null&&value>=threshold);
  $('best').textContent=t('Best score: {score}',{score:best==null?'—':best+'%'});
  $('score-message').textContent=value==null?t('Target: {n}% to advance 🎯',{n:threshold}):value>=threshold?t('✅ Target {n}% reached!',{n:threshold}):t('Aim for {n}% or higher. Try again!',{n:threshold});
 }
 function renderMissionBlanks(model,n){
  const prompt=$('prompt');
  const fragments=maskMissionPhrase(model,n).split('_____');
  const result=document.createDocumentFragment();
  // Preserve one separate gray box per hidden word, never reveal spelling length.
  fragments.forEach((part,index)=>{
   if(index){
    const block=document.createElement('span');
    block.className='gcc192-mask-block';
    block.setAttribute('aria-hidden','true');
    result.append(block);
   }
   if(part)result.append(document.createTextNode(part));
  });
  prompt.replaceChildren(result);
  prompt.setAttribute('aria-label',n===1?model:t(language==='en'?'English words are hidden one by one. Recall the sentence.':'English words are hidden one by one. Recall the sentence using the translation.'));
 }
 function showMissionClearConfetti(){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return;
  stageDialog.querySelector('.gcc191-luxury-confetti')?.remove();
  const overlay=document.createElement('div');
  overlay.className='gcc191-luxury-confetti';overlay.setAttribute('aria-hidden','true');
  const palette=['#fff5b0','#ffd84d','#eeb647','#ffffff','#70d9ff','#007ce0','#9768ff','#ff7498','#5be3ad'];
  const count=window.innerWidth<700?180:270;
  const fragment=document.createDocumentFragment();
  for(let i=0;i<count;i++){
   const piece=document.createElement('i');
   piece.className='gcc191-confetti-particle'+(i%7===0?' is-circle':i%5===0?' is-streamer':'');
   piece.style.setProperty('--x',(Math.random()*100).toFixed(2)+'%');
   piece.style.setProperty('--y',(-5-Math.random()*65).toFixed(2)+'%');
   piece.style.setProperty('--dx',((Math.random()-.5)*320).toFixed(0)+'px');
   piece.style.setProperty('--turn',((Math.random()-.5)*1900).toFixed(0)+'deg');
   piece.style.setProperty('--duration',(3000+Math.random()*2200).toFixed(0)+'ms');
   piece.style.setProperty('--delay',(Math.random()*650).toFixed(0)+'ms');
   piece.style.setProperty('--size',(3+Math.random()*7).toFixed(1)+'px');
   piece.style.setProperty('--color',palette[i%palette.length]);
   fragment.append(piece);
  }
  overlay.append(fragment);
  stageDialog.append(overlay); // Inside the modal's top layer, never behind the dialog.
  setTimeout(()=>overlay.remove(),6400);
 }
 const levelTransition=createLevelTransitionController();
 function cancelLevelTransition(){
  levelTransition.cancel();
  stageDialog.querySelector('.gcc193-level-transition')?.remove();
 }
 let retrySpeaking=false;
 function paintSpeakControl(){
  const button=$('start'), mode=speakControlState({recording,ending,retry:retrySpeaking});
  button.dataset.speakState=mode;
  button.textContent=mode==='scoring'?t('Scoring your complete answer…'):mode==='recording'?t('■ End & Score'):mode==='retry'?(retryLabels[language]||retryLabels.en):t('🎙️ Start Speaking');
  button.disabled=ending||!SpeechRecognition;
 }
 function scheduleMissionTransition(item,saved,k,progress){
  const startingRole=role,startingLevel=level,startingStage=stage().id,startingIndex=itemIndex;
  // Prevent speaking, clicking another phrase, or restarting while a score is being reviewed.
  $('start').disabled=true;
  $('prev').disabled=true;
  $('next').disabled=true;
  levelTransition.schedule({
   isActive:()=>stageDialog.open&&role===startingRole&&level===startingLevel&&stage().id===startingStage&&itemIndex===startingIndex&&state.scores[k]===saved,
   onBanner:()=>{tone('next');showMissionLevelStart(progress.step);},
   onAdvance:()=>{
    stageDialog.querySelector('.gcc193-level-transition')?.remove();
    renderMission(item,saved);
    const nextLevelView=missionDisplayScore(missionViewScore(saved));
    paintScore(0,nextLevelView.best,nextLevelView.threshold);
    $('best').textContent=t('Level {level} best: {score}%',{level:nextLevelView.step,score:nextLevelView.best});
    $('transcript').textContent=t('Your words will appear here…');
    $('status').textContent=t('Level {level} starts! Target: {n}%',{level:nextLevelView.step,n:nextLevelView.threshold});
    retrySpeaking=false;paintSpeakControl();
    $('prev').disabled=itemIndex===0;
   },
  });
 }
 function showMissionLevelStart(step){
  const old=stageDialog.querySelector('.gcc193-level-transition');
  if(old)old.remove();
  const panel=document.createElement('div');
  panel.className='gcc193-level-transition';
  panel.setAttribute('role','status');
  panel.setAttribute('aria-live','polite');
  panel.setAttribute('aria-atomic','true');
  const card=document.createElement('div');card.className='gcc193-level-start-card';
  const kicker=document.createElement('span');kicker.className='gcc193-level-small';kicker.textContent=t('Reading mission');
  const heading=document.createElement('strong');heading.textContent=t('Level {level} starts!',{level:step});
  const subtitle=document.createElement('span');subtitle.className='gcc193-level-ja';
  subtitle.textContent=t('Target: {n}% · Next challenge!',{n:requiredAccuracy(step)});
  card.append(kicker,heading,subtitle);panel.append(card);
  stageDialog.append(panel);
  setTimeout(()=>panel.remove(),1450);
 }
 function missionViewScore(saved){
  if(saved?.missionReplay?.active)return {...saved,mission:saved.missionReplay};
  return saved;
 }
 function toggleMissionReplay(){
  const s=stage(),current=scoreFor(role,level,s.id,itemIndex);
  if(!current||!isMissionComplete(current))return;
  stopRecognition();
  const k=key(role,level,s.id,itemIndex),active=Boolean(current.missionReplay?.active);
  state.scores[k]={...current,missionReplay:active?null:{step:1,completed:false,active:true,bestByStep:[0,0,0,0,0],lastByStep:[null,null,null,null,null]}};
  save();paintItem();paintStages();paintPreview();
  $('status').textContent=active?t('Returned to your completed record.'):t('↻ Replay started! Read aloud from level 1.');
 }
 function renderMission(item,saved){
  const view=missionViewScore(saved),replaying=Boolean(saved?.missionReplay?.active);
  const n=replaying?missionStep(view):missionStep(saved),done=isMissionComplete(view),model=fillPracticePhrase(item.text,state.profile);
  renderMissionBlanks(model,n);
  const panel=document.getElementById('gcc190-mission');
  panel.dataset.completed=String(done);
  let retry=document.getElementById('gcc192-mission-retry');
  if(!retry){
   retry=document.createElement('button');retry.id='gcc192-mission-retry';retry.type='button';
   retry.className='gcc192-retry-mission';retry.addEventListener('click',toggleMissionReplay);
   panel.append(retry);
  }
  retry.hidden=!isMissionComplete(saved);
  retry.textContent=replaying?t('↩ Return to completed record'):t('↻ Try again from level 1');
  document.getElementById('gcc190-mission-heading').textContent=done?t('🏆 Phrase mission complete!'):t(replaying?'↻ Replay mission {n} / 5':'Reading mission {n} / 5',{n});
  document.getElementById('gcc190-mission-target').textContent=done?t('100% complete'):t('Target: {n}%',{n:requiredAccuracy(n)});
  document.getElementById('gcc190-mission-note').textContent=done?t('5/5 complete! You can move to the next phrase.'):t(PRACTICE_MISSION_STEPS[n-1].label.split(' / ')[0])+(language==='en'?'':' · '+t('The translation remains visible.'));
  const track=document.getElementById('gcc190-mission-steps');track.replaceChildren();
  for(const rule of PRACTICE_MISSION_STEPS){
   const passed=done||rule.step<n,active=!done&&rule.step===n;
   const block=el('span','gcc190-mission-step'+(passed?' is-done':'')+(active?' is-current':''),(passed?'✓ ':'')+'L'+rule.step+' · '+rule.accuracy+'%');
   block.setAttribute('aria-label',t('Level {level}, {n}% required',{level:rule.step,n:rule.accuracy})+(passed?', '+t('Passed'):active?', '+t('Current'):''));
   track.append(block);
  }
  const last=itemIndex===items().length-1;
  const stageDone=items().every((_,i)=>isMissionComplete(scoreFor(role,level,stage().id,i)));
  $('next').disabled=!done||(last&&!stageDone);
  $('next').title=done?(last&&!stageDone?t('Clear every phrase in this stage first'):t('Go to next phrase')):t('Clear all five levels first');
 }
  function syncPracticeProfileGuide(){
  const item=items()[itemIndex];
  const missing=missingPracticeProfileFields(item?.text,state.profile);
  const field=missing[0];
  const guide=document.getElementById('gcc195-profile-guide');
  const input=document.getElementById('gcc195-profile-input');
  guide.hidden=!field;
  $('listen').disabled=Boolean(field);
  $('prompt').classList.toggle('gcc195-waiting-prompt',Boolean(field));
  if(!field){delete guide.dataset.field;return;}
  const info=practiceProfileFieldInfo(field);
  guide.dataset.field=field;
  document.getElementById('gcc195-profile-title').textContent=t('🎯 Enter your profile details');
  document.getElementById('gcc195-profile-desc').textContent=t('Before reading, enter the required profile detail. The phrase will then appear.');
  document.getElementById('gcc195-profile-label').textContent=fieldLabel(field);
  document.getElementById('gcc195-profile-feedback').textContent='';
  input.value='';input.placeholder=info.example;input.maxLength=info.maxLength;
  $('prompt').textContent=t('📝 Enter your profile detail to reveal the English phrase.');
  $('prompt').setAttribute('aria-label',t('Enter your profile detail before reading aloud.'));
  $('start').disabled=true;
  $('status').textContent=t('Complete your profile to start speaking.');
 }
 function savePracticeProfileGuide(){
  const guide=document.getElementById('gcc195-profile-guide');
  const field=guide.dataset.field;
  const info=practiceProfileFieldInfo(field);
  if(!info)return;
  const input=document.getElementById('gcc195-profile-input');
  const value=input.value.trim();
  if(!value){
   document.getElementById('gcc195-profile-feedback').textContent=t('Please enter a value.');
   input.focus();return;
  }
  state.profile[field]=value;
  const profileInput=$(field);
  if(profileInput)profileInput.value=value;
  save();paintItem();paintPreview();
  if(missingPracticeProfileFields(items()[itemIndex].text,state.profile).length){
    document.getElementById('gcc195-profile-input').focus();
  }else{
    $('status').textContent=t('✅ Saved! Start reading aloud.');
    if(!$('start').disabled)$('start').focus();
  }
 }
 function paintItem(){cancelLevelTransition();
  const s=stage(),arr=items(),item=arr[itemIndex],saved=scoreFor(role,level,s.id,itemIndex);
  $('dialog-heading').textContent=s.icon+' '+t(s.title);
  $('scene-icon').textContent=s.icon;$('scene-title').textContent=local(s.scene,PRACTICE_SCENES_V174[role][s.id].ja);$('scene-hint').textContent=t(s.hint);document.getElementById('gcc178-dialog-image').src=stageArt(role,stageIndex);
  $('scene-level').textContent=t(levelName[level]);
  $('counter').textContent=(itemIndex+1)+' / '+arr.length;
  $('prev').disabled=itemIndex===0;$('next').textContent=itemIndex===arr.length-1?t('Next stage →'):t('Next phrase →');
  const cue=document.getElementById('gcc174-dialog-cue');
  cue.hidden=!(item.cue||item.context);
  document.getElementById('gcc174-dialog-cue-en').textContent=local(item.cue||item.context||'',item.cueJa||item.contextJa||'');document.getElementById('gcc174-dialog-cue-en').lang=language;
  document.getElementById('gcc174-dialog-cue-ja').textContent='';document.getElementById('gcc174-dialog-cue-ja').hidden=true;
   renderMission(item,saved);
  $('japanese').textContent=fillPracticePhrase(local(item.text,item.ja),state.profile);$('japanese').lang=language;$('japanese').hidden=language==='en';
  $('transcript').textContent=saved?.transcript||t('Your words will appear here…');
  const view=missionViewScore(saved),currentLevel=missionDisplayScore(view);
  paintScore(currentLevel.score,currentLevel.best,currentLevel.threshold);
  $('best').textContent=t('Level {level} best: {score}%',{level:currentLevel.step,score:currentLevel.best});
  $('status').textContent=SpeechRecognition?'':t('Speech recognition unavailable. Try Chrome or Safari.');
  retrySpeaking=false;paintSpeakControl();
  syncPracticeProfileGuide();
  $('confetti').replaceChildren();
 }
 function stopRecognition(){cancelLevelTransition();token++;recording=false;ending=false;stageDialog.querySelector('.gcc270-practice-select').disabled=false;clearTimeout(scoreTimer);if(recognition){const r=recognition;recognition=null;try{r.abort();}catch{}}retrySpeaking=false;paintSpeakControl();root.classList.remove('gcc170-recording');}
 function paintPreview(){
  const s=stage(),scene=PRACTICE_SCENES_V174[role][s.id];
  document.getElementById('gcc173-preview-icon').textContent=s.icon;
  document.getElementById('gcc173-preview-title').textContent=t(s.title);
  document.getElementById('gcc173-preview-ja').textContent='';document.getElementById('gcc173-preview-ja').hidden=true;
  document.getElementById('gcc173-preview-goal').textContent=local(scene.goal,scene.goalJa);
  document.getElementById('gcc173-preview-goal-ja').textContent='';document.getElementById('gcc173-preview-goal-ja').hidden=true;
  const art=document.getElementById('gcc178-stage-image');art.src=stageArt(role,stageIndex);art.alt=t('Zoom scenario: {title}',{title:t(s.title)});
  document.getElementById('gcc174-mission-en').textContent=scene.scenario+' — '+scene.mission;
  document.getElementById('gcc174-mission-ja').textContent=local(scene.scenario,scene.scenarioJa)+' — '+local(scene.mission,scene.missionJa);
  applyMissionLanguage();
  const list=document.getElementById('gcc173-phrase-list');list.replaceChildren();
  items().forEach((item,i)=>{
    const score=scoreFor(role,level,s.id,i);
    const button=el('button','gcc173-phrase-row');button.type='button';
    const number=el('span','gcc173-phrase-number',String(i+1).padStart(2,'0'));
    const body=el('span','gcc173-phrase-body');
    if(item.cue||item.context)body.append(el('span','gcc174-cue',local(item.cue||item.context,item.cueJa||item.contextJa)));
    const missingProfile=missingPracticeProfileFields(item.text,state.profile);
    const previewText=missingProfile.length?t('📝 Enter profile detail: {field}',{field:fieldLabel(missingProfile[0])}):fillPracticePhrase(item.text,state.profile);
    const phrase=el('strong','',previewText);if(!missingProfile.length){phrase.lang='en';phrase.dir='ltr';}body.append(phrase);if(language!=='en'||missingProfile.length){const hint=el('small','',missingProfile.length?t('Enter the detail to practice this English phrase.'):fillPracticePhrase(local(item.text,item.ja),state.profile));hint.lang=language;body.append(hint);}
    const metrics=el('span','gcc178-phrase-metrics');
  const attempts=el('small','gcc178-attempts',t('{n} attempts',{n:score?.attempts||0}));
  const accuracy=el('strong','gcc178-accuracy',score?score.best+'%':'—%');
  const bar=el('span','gcc178-accuracy-bar');
  bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',t('Best accuracy'));
  bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');
  const value=Math.max(0,Math.min(100,Number(score?.best)||0));
  bar.setAttribute('aria-valuenow',String(value));
  const fill=el('span','gcc178-accuracy-fill');fill.style.width=value+'%';
  bar.append(fill);metrics.append(attempts,accuracy,bar);
  const result=el('span','gcc173-phrase-result',isMissionComplete(score)?t('✓ Complete'):score?.mission?'L'+missionStep(score)+'/5 ↗':t('Start 1/5 ↗'));
  if(isMissionComplete(score))result.classList.add('gcc173-phrase-passed');
  metrics.append(result);button.append(number,body,metrics);
  button.addEventListener('click',()=>openStage(stageIndex,i));
    list.append(button);
  });
 }
 function selectStage(i){
  tone();stopRecognition();stageIndex=i;itemIndex=0;
  paintStages();paintPreview();
  document.getElementById('gcc173-phrase-list').scrollTop=0;
 }
 function openStage(i,index=0){
  tone('next');stopRecognition();stageIndex=i;itemIndex=index;
  paintItem();stageDialog.showModal();
 }
 function syncRoleLevelArtwork(){
  const host=role==='facilitator';
  const step=document.getElementById('gcc178-level-step');
  step.classList.toggle('gcc188-host-level-mode',host);
  step.classList.toggle('gcc189-student-level-mode',!host);
  step.querySelectorAll('.gcc187-level-art img').forEach(img=>{
    const src=host?img.dataset.hostSrc:img.dataset.studentSrc;
    if(src&&img.getAttribute('src')!==src)img.setAttribute('src',src);
    img.width=580;
    img.height=Number(host?img.dataset.hostHeight:img.dataset.studentHeight);
  });
 }
 function switchRole(r){stopRecognition();role=r;stageIndex=0;root.querySelectorAll('[data-role]').forEach(b=>{const on=b.dataset.role===r;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});syncRoleLevelArtwork();updateStageCount();paintStages();paintPreview();}
 function switchLevel(l){stopRecognition();level=l;root.querySelectorAll('[data-level]').forEach(b=>{const on=b.dataset.level===l;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});updateStageCount();paintStages();paintPreview();}
 const setup=document.getElementById('gcc178-setup'),practice=document.getElementById('gcc178-practice-content');
 const roleStep=document.getElementById('gcc178-role-step'),levelStep=document.getElementById('gcc178-level-step');
 const changeButton=document.getElementById('gcc178-change'),profileButton=$('profile-open');
 const profileSkip=document.getElementById('gcc178-profile-skip'),profileBack=document.getElementById('gcc178-profile-back');
 const missionEn=document.getElementById('gcc174-mission-en'),missionJa=document.getElementById('gcc174-mission-ja');
 const missionMore=document.getElementById('gcc180-mission-more'),missionPanel=root.querySelector('.gcc180-mission');
 const soundToggle=document.getElementById('gcc180-sound-toggle');
 let soundEnabled=true,audioContext=null,confettiTimer=null;
 try{soundEnabled=localStorage.getItem('gcc-practice-sounds')!=='off';}catch{}
 function tone(kind='tap'){
  if(!soundEnabled)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   if(!audioContext)audioContext=new Audio();
   if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
   const notes=kind==='100'?[523,659,784,1046,1318]:kind==='90'?[493,659,880]:kind==='80'?[440,554,659]:kind==='retry'?[392,440]:kind==='next'?[587,784]:[523,659];
   const gain=kind==='100'?.049:kind==='tap'?.025:.032;
   notes.forEach((hz,i)=>{
    const t=audioContext.currentTime+i*(kind==='tap'?.055:.093),osc=audioContext.createOscillator(),vol=audioContext.createGain();
    osc.type='sine';osc.frequency.value=hz;
    vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(gain,t+.017);
    vol.gain.exponentialRampToValueAtTime(.0001,t+(kind==='tap'?.13:.22));
    osc.connect(vol);vol.connect(audioContext.destination);osc.start(t);osc.stop(t+.24);
   });
  }catch{/* Sound is an enhancement; it must never interrupt the activity. */}
 }
 function applyMissionLanguage(){
  const localButton=root.querySelector('[data-mission-lang="local"]');
  localButton.hidden=language==='en';localButton.textContent=languageFlag(language)+' '+(locales.find(x=>x[0]===language)?.[1]||'English');
  missionEn.hidden=missionLanguage!=='en'&&language!=='en';missionJa.hidden=missionLanguage!=='local'||language==='en';
  missionJa.lang=language;
  missionPanel.classList.toggle('gcc180-mission-expanded',missionExpanded);
  missionEn.title=missionEn.textContent;missionJa.title=missionJa.textContent;
  missionMore.textContent=missionExpanded?t('Less ↑'):t('More ↓');missionMore.setAttribute('aria-expanded',String(missionExpanded));
  root.querySelectorAll('[data-mission-lang]').forEach(b=>{
   const on=b.dataset.missionLang===missionLanguage;b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on);
  });
 }
 root.querySelectorAll('[data-mission-lang]').forEach(b=>b.addEventListener('click',()=>{missionLanguage=b.dataset.missionLang;missionExpanded=false;applyMissionLanguage();tone();}));
 missionMore.addEventListener('click',()=>{missionExpanded=!missionExpanded;applyMissionLanguage();tone();});
 soundToggle.addEventListener('click',()=>{
  soundEnabled=!soundEnabled;soundToggle.textContent=soundEnabled?t('♪ Sound on'):t('♪ Sound off');
  soundToggle.setAttribute('aria-pressed',String(soundEnabled));
  try{localStorage.setItem('gcc-practice-sounds',soundEnabled?'on':'off');}catch{}
  if(soundEnabled)tone();
 });
 soundToggle.textContent=soundEnabled?t('♪ Sound on'):t('♪ Sound off');soundToggle.setAttribute('aria-pressed',String(soundEnabled));
 function showSetup(step){
  setupStep=step;setup.hidden=false;practice.hidden=true;
  roleStep.hidden=step!=='role';levelStep.hidden=step!=='level';
  changeButton.hidden=true;profileButton.hidden=true;
 }
 function showPractice(){
  setupStep='practice';setup.hidden=true;practice.hidden=false;
  changeButton.hidden=false;profileButton.hidden=false;
  updateStageCount();paintStages();paintPreview();
 }
 function showProfile(fromSetup){
  profileFromSetup=fromSetup;
  profileBack.hidden=!fromSetup;profileSkip.hidden=!fromSetup;
  document.getElementById('gcc171-profile-guide').hidden=!fromSetup;
  profileDialog.showModal();
 }
 root.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>{tone('next');switchRole(b.dataset.role);showSetup('level');}));
 root.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>{tone('next');switchLevel(b.dataset.level);showProfile(true);}));
 document.getElementById('gcc178-role-back').addEventListener('click',()=>{tone();showSetup('role');});
 changeButton.addEventListener('click',()=>{tone();showSetup('role');});
 profileButton.addEventListener('click',()=>{tone();showProfile(false);});
 $('profile-close').addEventListener('click',()=>{tone();profileDialog.close();if(profileFromSetup)showSetup('level');});
 profileBack.addEventListener('click',()=>{tone();profileDialog.close();showSetup('level');});
 profileSkip.addEventListener('click',()=>{tone('next');profileDialog.close();showPractice();});
 for(const field of ['name','school','hobby','hometown','schoolDescription']){$(field).value=state.profile[field]||'';$(field).addEventListener('input',()=>{state.profile[field]=$(field).value.trim();save();if(stageDialog.open&&!recording)paintItem();paintPreview();});}
 document.getElementById('gcc171-profile-save').addEventListener('click',()=>{tone('next');state.profile.onboarded=true;save();profileDialog.close();if(profileFromSetup)showPractice();});
 $('reset').addEventListener('click',()=>{if(!confirm(t('Reset all practice scores on this device?')))return;state.scores={};save();updateStageCount();paintStages();paintPreview();if(stageDialog.open)paintItem();});
 $('dialog-close').addEventListener('click',()=>stageDialog.close());
 stageDialog.addEventListener('close',()=>{
  stopRecognition();
  // Keep the selected sidebar stage and its phrase list visible after speaking.
  if(root.isConnected){paintStages();paintPreview();}
 });
 stageDialog.addEventListener('cancel',()=>stopRecognition());
 $('prev').addEventListener('click',()=>{tone();stopRecognition();itemIndex=Math.max(0,itemIndex-1);paintItem();});
 $('next').addEventListener('click',()=>{if($('next').disabled)return;tone();stopRecognition();if(itemIndex<items().length-1)itemIndex++;else{stageIndex=(stageIndex+1)%stages().length;itemIndex=0;}paintItem();});
 $('listen').addEventListener('click',()=>{if(!window.speechSynthesis){$('status').textContent=t('Text-to-speech unavailable.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(fillPracticePhrase(items()[itemIndex].text,state.profile));u.lang='en-US';u.rate=.88;speechSynthesis.speak(u);});
 function playSuccess(accuracy){tone(accuracy===100?'100':accuracy>=90?'90':'80');}
 function celebrate(accuracy){
  const area=$('confetti');area.replaceChildren();clearTimeout(confettiTimer);
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const amount=accuracy===100?130:accuracy>=90?70:28;
  if(!reduced){
   for(let i=0;i<amount;i++){
    const piece=el('i');piece.style.left=(Math.random()*100)+'%';
    piece.style.animationDelay=(Math.random()*.65)+'s';
    piece.style.background=['#d6b257','#2c89ba','#75c2a1','#b7a5dc','#f2c780'][i%5];
    piece.style.transform='rotate('+(Math.random()*360)+'deg)';
    if(accuracy===100)piece.style.width='11px';
    area.append(piece);
   }
   confettiTimer=setTimeout(()=>area.replaceChildren(),3200);
  }
  playSuccess(accuracy);
 }
 function updateLive(){
  $('transcript').textContent=(segments.join(' ')+' '+interim).trim()||t('Listening…');
 }
 function begin(){
  if(missingPracticeProfileFields(items()[itemIndex]?.text,state.profile).length){
    syncPracticeProfileGuide();
    document.getElementById('gcc195-profile-input').focus();
    return;
  }
  if(!SpeechRecognition||recording)return;
  tone('tap');
  window.speechSynthesis?.cancel();stopRecognition();recording=true;ending=false;stageDialog.querySelector('.gcc270-practice-select').disabled=true;segments=[];interim='';const myToken=token;
  paintSpeakControl();$('status').textContent=t('🔴 Listening… Press End & Score when you finish.');
  $('transcript').textContent=t('Listening…');root.classList.add('gcc170-recording');
  // Browser speech APIs can auto-end after a pause. Restart recognition while Start is active;
  // only the learner's explicit End button triggers scoring.
  const listen=()=>{
   if(!recording||ending||token!==myToken||!stageDialog.open)return;
   let rec;try{rec=new SpeechRecognition();recognition=rec;rec.lang='en-US';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;}catch(e){$('status').textContent=t('Microphone unavailable: {error}',{error:e.message});stopRecognition();return;}
   rec.onresult=ev=>{if(token!==myToken||!recording)return;let latest='';for(let i=ev.resultIndex;i<ev.results.length;i++){const result=ev.results[i];if(result.isFinal){segments.push(result[0].transcript.trim());}else latest+=result[0].transcript+' ';}interim=latest.trim();updateLive();};
   rec.onerror=ev=>{if(token!==myToken)return;if(['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(ev.error)){stopRecognition();retrySpeaking=true;paintSpeakControl();$('status').textContent=t('Microphone error: {error}. Please check permission and settings.',{error:ev.error});}else if(ev.error!=='no-speech'&&ev.error!=='aborted')$('status').textContent=t('Recognition interrupted ({error}). Reconnecting…',{error:ev.error});};
   rec.onend=()=>{if(token!==myToken)return;recognition=null;if(recording&&!ending){setTimeout(listen,250);}else if(ending)finish();};
   try{rec.start();}catch(e){stopRecognition();retrySpeaking=true;paintSpeakControl();$('status').textContent=t('Could not start microphone: {error}',{error:e.message});}
  };
  listen();
 }
 function finish(){
  if(!ending)return;
  clearTimeout(scoreTimer);
  ending=false;recording=false;stageDialog.querySelector('.gcc270-practice-select').disabled=false;root.classList.remove('gcc170-recording');retrySpeaking=false;paintSpeakControl();
  const text=(segments.join(' ')+' '+interim).trim();$('transcript').textContent=text||t('No speech was recognized.');
  if(!text){retrySpeaking=true;paintSpeakControl();$('status').textContent=t('No speech recognized. Please try again.');tone('retry');return;}
  const s=stage(),item=items()[itemIndex],result=scorePracticePhrase(item.text,text,state.profile),k=key(role,level,s.id,itemIndex),prev=scoreFor(role,level,s.id,itemIndex);
  const replaying=Boolean(prev?.missionReplay?.active);
  const current=missionViewScore(prev),attemptedStep=missionStep(current),threshold=requiredAccuracy(attemptedStep);
  const progress=advanceMission(current?.mission,result.accuracy);
  const best=Math.max(prev?.best||0,result.accuracy);
  const saved={...prev,best,last:result.accuracy,transcript:text,template:item.text,attempts:(prev?.attempts||0)+1,
   mission:replaying?prev.mission:progress,
   missionReplay:replaying?{...progress,active:!progress.completed}:prev?.missionReplay};
  state.scores[k]=saved;
  const nextLevelUnlocked=newlyUnlockedLevel(attemptedStep,progress,result.accuracy);
  save();
  if(nextLevelUnlocked){
   // Keep the JUST EARNED accuracy visible for two seconds (before Level 2..5 appears).
   // Persist progress now, but do not change the phrase, transcript or gauge yet.
   paintScore(result.accuracy,progress.bestByStep[attemptedStep-1],threshold);
   $('best').textContent=t('Level {level} best: {score}%',{level:attemptedStep,score:progress.bestByStep[attemptedStep-1]});
   scheduleMissionTransition(item,saved,k,progress);
  }else{
   renderMission(item,saved);
   paintScore(result.accuracy,progress.bestByStep[attemptedStep-1],threshold);
   $('best').textContent=t('Level {level} best: {score}%',{level:attemptedStep,score:progress.bestByStep[attemptedStep-1]});
  }
  updateStageCount();paintStages();paintPreview();
  const phraseDone=progress.completed,stageDone=items().every((_,i)=>isMissionComplete(scoreFor(role,level,s.id,i)));
  const passed=result.accuracy>=threshold;
  if(!nextLevelUnlocked){retrySpeaking=!passed;paintSpeakControl();}
  $('status').textContent=!passed?t('🔄 {score}%. Level {level} needs {n}%. Try again!',{score:result.accuracy,level:attemptedStep,n:threshold}):
   stageDone&&!replaying&&phraseDone?t('🏆 Stage mission complete! All phrases cleared.'):
   phraseDone?(replaying?t('🏆 Replay complete! All five levels cleared.'):t('🎉 Phrase complete! Level 5: 100%! Move to the next phrase.')):
   t('✅ Level {level} passed ({score}%)! Next: Level {next}',{level:attemptedStep,score:result.accuracy,next:progress.step});
  if(nextLevelUnlocked){
   $('status').textContent=t('✅ Level {level} passed! Accuracy: {score}%. Level {next} starts in 2 seconds.',{level:attemptedStep,score:result.accuracy,next:progress.step});
   tone(result.accuracy===100?'100':result.accuracy>=90?'90':'80');
  }else if(passed){if(phraseDone&&!isMissionComplete(prev)){tone('100');showMissionClearConfetti();}else if(phraseDone&&replaying){tone('100');showMissionClearConfetti();}else celebrate(result.accuracy);}else tone('retry');
 }
 document.getElementById('gcc195-profile-save').addEventListener('click',savePracticeProfileGuide);
 document.getElementById('gcc195-profile-input').addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.isComposing){event.preventDefault();savePracticeProfileGuide();}
 });
 $('start').addEventListener('click',()=>{
  if(ending)return;
  if(!recording){begin();return;}
  tone('tap');ending=true;paintSpeakControl();$('status').textContent=t('Scoring your complete answer…');
  if(recognition){try{recognition.stop();}catch{finish();}scoreTimer=setTimeout(finish,1600);}else finish();
 });
 window.addEventListener('hashchange',stopRecognition,{once:true});
 let languageRequest=0;
 async function changeLanguage(code){
  const request=++languageRequest;root.dataset.localeLoading='true';
  for(const select of languageSelects){select.value=code;select.disabled=true;}
  const success=await translator.load(code);
  if(request!==languageRequest||!root.isConnected)return;
  language=success?code:appliedLanguage;
  if(success){appliedLanguage=language;setOfficialLanguage(language);}
  root.lang=language;root.dir=language==='ar'?'rtl':'ltr';
  for(const select of languageSelects){select.value=language;select.disabled=false;select.setAttribute('aria-label',t('Select interface language'));}
  staticText(t);
  missionLanguage=language==='en'?'en':'local';
  soundToggle.textContent=soundEnabled?t('♪ Sound on'):t('♪ Sound off');
  updateStageCount();paintStages();paintPreview();
  if(stageDialog.open&&!recording&&!ending){const guideValue=document.getElementById('gcc195-profile-input').value,wasRetry=retrySpeaking;paintItem();if(wasRetry&&!missingPracticeProfileFields(items()[itemIndex].text,state.profile).length){retrySpeaking=true;paintSpeakControl();}document.getElementById('gcc195-profile-input').value=guideValue;}
  const error=document.getElementById('gcc270-locale-error');error.hidden=success;error.textContent=success?'':t('Translations could not be loaded. Please select your language again.');
  delete root.dataset.localeLoading;
 }
 for(const select of languageSelects)select.addEventListener('change',()=>changeLanguage(select.value));
 switchRole('student');switchLevel('standard');showSetup('role');void changeLanguage(language);
}

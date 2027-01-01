import globalClassroomLogo from '../../assets/gcc-logo-256.webp';
import '../../styles/welcomeV117.css';
import hostIllustration from '../../assets/landing-v118/host-session.webp';
import findIllustration from '../../assets/landing-v118/find-session.webp';
import volunteerIllustration from '../../assets/landing-v118/facilitator-host.webp';
import practiceEnglishArtwork from '../../assets/landing-v118/practice-english.avif';
import '../../styles/welcomeArtV118.css';
import gccOfficialBadgeV119 from '../../assets/gcc-v119-official.webp';
import '../../styles/welcomeBrandV119.css';
import '../../styles/welcomeSignupV120.css';
import '../../styles/welcomeControlsV124.css';
import '../../styles/welcomePracticeV169.css';

const icon=(type)=>({
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 15h3M14 15h3"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 10.5h5M10.5 8v5"/>',
 people:'<circle cx="8" cy="8" r="3"/><path d="M2.5 20v-2a5.5 5.5 0 0 1 11 0v2zM17 5a3 3 0 0 1 0 6M16 14a5 5 0 0 1 5.5 5"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 shield:'<path d="M12 3 4 6v6c0 4.5 3.5 7.5 8 9 4.5-1.5 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/>'
}[type]||'');
const svg=(name,cls='')=>`<svg class="${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon(name)}</svg>`;

export function WelcomeV117(){return `<section class="gcc117-welcome" aria-labelledby="gcc117-heading">
 <div class="gcc117-world" aria-hidden="true"><div class="gcc117-globe"></div><i class="gcc117-orbit gcc117-orbit-a"></i><i class="gcc117-orbit gcc117-orbit-b"></i><i class="gcc117-dot gcc117-dot-a"></i><i class="gcc117-dot gcc117-dot-b"></i><i class="gcc117-dot gcc117-dot-c"></i></div>
 <header class="gcc117-topbar"><a href="#/welcome" class="gcc117-logo gcc119-brand" aria-label="Global Classroom Connect home"><img class="gcc119-logo-image" src="${gccOfficialBadgeV119}" width="420" height="420" alt=""/><span class="gcc119-brand-words"><small>GLOBAL CLASSROOM</small><strong>CONNECT</strong></span></a><nav aria-label="Account and management" class="gcc124-actions">
 <select class="gcc184-language-select" data-lang-select aria-label="Select interface language"><option value="en">English</option><option value="ja">日本語</option></select>
 <a class="gcc245-login gcc245-teacher-login" data-gcc245-teacher href="#/teacher-access">${svg('people')}<span>Teacher Login</span></a>
 <a class="gcc245-login gcc245-admin-login" data-gcc245-admin href="#/login">${svg('shield')}<span>Admin Login</span></a>
 <div class="gcc184-guest-actions"><a href="#/signup" class="gcc120-signup-top">Join us ${svg('arrow')}</a></div>
 <details class="gcc124-account-menu gcc184-user-menu" hidden><summary aria-label="My GCC Account">${svg('profile')}<span aria-hidden="true">▾</span></summary><div class="gcc124-account-popup">
 <p class="gcc184-account-heading">My GCC Account</p>
 <a data-gcc-teacher-mode href="#/teacher-portal?view=find" hidden>${svg('people')} Teacher Mode</a>
 <a data-gcc-admin-mode href="#/sessions" hidden>${svg('profile')} Admin Mode</a>
 <a data-gcc-profile href="#/teacher-portal?view=profile" hidden>${svg('profile')} My profile</a>
 <p class="gcc184-teacher-note" hidden>Teacher access requires an approved profile.</p>
 <button class="gcc184-signout" data-gcc-signout type="button">Sign out</button><p class="gcc184-account-status" role="status" aria-live="polite"></p>
 </div></details>
 <a class="gcc-theme-link" href="./theme-song/index.html" aria-label="Listen to Unity Will Shine, Global Classroom theme song"><span class="gcc-theme-note" aria-hidden="true">♫</span><span class="gcc-theme-title"><small>THEME SONG</small><strong>Unity Will Shine</strong></span></a>
 </nav></header>
 <div class="gcc117-intro"><span class="gcc117-kicker"><span class="gcc117-live-dot"></span> YOUR NEXT GLOBAL CLASSROOM STARTS HERE</span>
   <h1 id="gcc117-heading">One classroom.<br/><em>A world of connections.</em></h1>
   <p>Meet teachers around the globe, bring young people together, and make every exchange a new story.</p>
 </div>
 <div class="gcc117-choices" aria-label="Choose your next step">
   <a class="gcc117-choice gcc117-choice-create" href="#/teacher-portal?view=create" aria-label="Host a Session — Create and share" title="Host a Session — Create and share"><img class="gcc118-choice-image" src="${hostIllustration}" alt="" aria-hidden="true" width="900" height="900" decoding="async" /><span class="gcc156-choice-label"><strong>Host a Session</strong><small>Create and share <span aria-hidden="true">→</span></small></span></a>
   <a class="gcc117-choice gcc117-choice-find" href="#/teacher-portal?view=find" aria-label="Find a Session — Search and join" title="Find a Session — Search and join"><img class="gcc118-choice-image" src="${findIllustration}" alt="" aria-hidden="true" width="900" height="900" decoding="async" /><span class="gcc156-choice-label"><strong>Find a Session</strong><small>Search and join <span aria-hidden="true">→</span></small></span></a>
   <a class="gcc117-choice gcc117-choice-join" href="#/teacher-portal?view=volunteer" aria-label="Be a Facilitator or GC Host — Support and connect" title="Be a Facilitator or GC Host — Support and connect"><img class="gcc118-choice-image" src="${volunteerIllustration}" alt="" aria-hidden="true" width="900" height="900" decoding="async" /><span class="gcc156-choice-label"><strong>Facilitator / GC Host</strong><small>Support and connect <span aria-hidden="true">→</span></small></span></a>
   <a class="gcc117-choice gcc117-choice-practice" href="#/practice" aria-label="Practice English — Speak. Practice. Be Ready!" title="Practice English — Speak. Practice. Be Ready!"><img class="gcc118-choice-image gcc172-practice-artwork" src="${practiceEnglishArtwork}" alt="" aria-hidden="true" width="900" height="900" decoding="async" /><span class="gcc156-choice-label"><strong>Practice English</strong><small>Speak · Practice · Be Ready! <span aria-hidden="true">→</span></small></span></a>
 </div>
 <div class="gcc117-bottom gcc119-footer"><a href="#/certificates" class="gcc245-login">Certificates</a><span class="gcc119-hosted"><img src="${globalClassroomLogo}" alt="" width="26" height="26"/>Hosted by Global Classroom</span></div>
 </section>`;}

/** Ensure broken/blocked image requests never leave invisible gateway actions. */
export function bindWelcomeArtV173(){
 const root=document.querySelector('.gcc117-welcome');if(!root)return;
 for(const card of root.querySelectorAll('.gcc117-choices > .gcc117-choice')){
  card.removeAttribute('hidden');
  card.style.setProperty('visibility','visible');
  card.style.setProperty('opacity','1');
  const img=card.querySelector('img.gcc118-choice-image');
  if(!img)continue;
  const fail=()=>card.classList.add('gcc173-art-failed');
  const ok=()=>card.classList.remove('gcc173-art-failed');
  img.addEventListener('error',fail,{once:true});
  img.addEventListener('load',ok,{once:true});
  if(img.complete){if(img.naturalWidth)ok();else fail();}
 }
}

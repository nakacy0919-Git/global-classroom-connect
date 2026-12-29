import {publicTeacherPresentation,publicTeacherSummaryLabel,visiblePublicTeacher,visiblePublicFounders,visiblePublicMembers} from './OfficialTeacherProfiles.js';
import {consentedTeacherDetails} from './OfficialConsentedEducators.js';
import {founders,members,students,media,facebook} from './OfficialHomeData.js';
import {teacherDetails,voiceDetails,articles,archivePhotos,communityPost,legacyResource} from './OfficialLegacyContent.js';
import {t,locales,languageFlag} from './OfficialHomeLocales.js';
import {community,storySummaries} from './OfficialCommunityLocales.js';
import {archiveVoicePresentation} from './OfficialStudentVoiceProfiles.js';
import {voiceAuthor,voiceHeading} from './OfficialVoiceProfile.js';
import {profileCountryMarkup,publicCountryCode} from '../../lib/publicProfileCountries.js';
const e=(x='')=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words={
 read:['Read more','詳しく読む','자세히 읽기','Đọc thêm','Baca selengkapnya','Leer más','Leia mais','阅读更多'],
 close:['Close','閉じる','닫기','Đóng','Tutup','Cerrar','Fechar','关闭'],
 gallery:['Our classroom in pictures','写真で見る交流の歩み','사진으로 보는 교류','Lớp học qua hình ảnh','Kelas dalam foto','Nuestra aula en imágenes','Nossa sala em imagens','课堂照片'],
 galleryLead:['Moments from our published activity archive.','これまでの実際の国際交流の記録です。','공개 활동 기록','Khoảnh khắc từ kho lưu trữ','Momen dari arsip kegiatan','Momentos de nuestro archivo','Momentos do nosso arquivo','公开活动记录'],
 historical:['Published archive profile','公開当時のプロフィール','공개 당시 프로필','Hồ sơ đã công bố','Profil arsip','Perfil publicado','Perfil publicado','历史公开简介'],
 archived:['Activity archive','活動アーカイブ','활동 기록','Kho lưu trữ','Arsip kegiatan','Archivo de actividades','Arquivo de atividades','活动档案'],
 teacherGallery:['Registered GCC facilitators','GCC登録済みファシリテーター','등록된 GCC 진행자','Điều phối viên GCC','Fasilitator GCC terdaftar','Facilitadores registrados','Facilitadores registados','已注册的GCC引导教师'],
 teacherGalleryLead:['Approved teachers can sign in to view registered facilitators’ profiles and register to facilitate.','承認済みの先生はログイン後、登録済みファシリテーターのプロフィール閲覧や登録ができます。','승인된 교사는 로그인하여 진행자 프로필을 볼 수 있습니다.','Giáo viên được phê duyệt có thể đăng nhập để xem hồ sơ.','Guru yang disetujui dapat masuk untuk melihat profil.','Los docentes aprobados pueden iniciar sesión para ver perfiles.','Professores aprovados podem entrar para ver perfis.','获批准的教师登录后可以查看注册引导教师的资料。'],
 original:['Original','原文','원문','Bản gốc','Asli','Original','Original','原文'],
 english:['English translation','英語訳','영어 번역','Bản dịch tiếng Anh','Terjemahan Inggris','Traducción al inglés','Tradução inglesa','英文译文'],
 japanese:['Japanese translation','日本語訳','일본어 번역','Bản dịch tiếng Nhật','Terjemahan Jepang','Traducción al japonés','Tradução japonesa','日文译文'],
 japaneseSummary:['Japanese summary','日本語要約','일본어 요약','Tóm tắt tiếng Nhật','Ringkasan Jepang','Resumen en japonés','Resumo em japonês','日文摘要'],
 aboutTitle:['Students are our future','生徒たちは私たちの未来','학생은 우리의 미래','Học sinh là tương lai','Siswa adalah masa depan','Los estudiantes son nuestro futuro','Os alunos são o nosso futuro','学生是我们的未来'],
 download:['Download PDF','PDFをダウンロード','PDF 다운로드','Tải PDF','Unduh PDF','Descargar PDF','Baixar PDF','下载PDF'],
 poster:['Vol. 146 · Session poster','第146回 セッションポスター','146회 세션 포스터','Áp phích buổi 146','Poster sesi 146','Cartel de la sesión 146','Cartaz da sessão 146','第146期活动海报'],
 resourceLead:['Past session materials, available directly here.','過去の交流教材をこちらから閲覧・保存できます。','지난 세션 자료','Tài liệu các buổi trước','Materi sesi sebelumnya','Materiales de sesiones anteriores','Materiais de sessões anteriores','历次活动资料'],
 discussionLead:['A preserved public discussion from our original community. For current exchange, visit our teacher portal or Facebook community.','公開されていた交流掲示板の記録です。現在の交流には教師ポータル・公式Facebookコミュニティをご利用ください。','공개 토론 기록입니다.','Bản lưu thảo luận công khai.','Arsip diskusi publik.','Debate público archivado.','Discussão pública arquivada.','公开讨论的历史记录。'],
 facebook:['Facebook community','Facebookコミュニティ','Facebook 커뮤니티','Cộng đồng Facebook','Komunitas Facebook','Comunidad de Facebook','Comunidade Facebook','Facebook 社群'],
 contactLead:['Questions, partnerships, or joining our community? We would love to hear from you.','参加、連携、活動についてのお問い合わせをお待ちしています。','참여 및 협업 문의를 환영합니다.','Hãy liên hệ về tham gia và hợp tác.','Hubungi kami untuk bergabung dan berkolaborasi.','Contáctanos para participar y colaborar.','Contacte-nos para participar e colaborar.','欢迎联系我们，咨询参与和合作事宜。'],
 email:['Email us','メールで問い合わせる','이메일 문의','Gửi email','Kirim email','Enviar correo','Enviar email','发送邮件'],
};
export const a=(locale,key)=>{const i=locales.findIndex(x=>x[0]===locale);return e(words[key]?.[Math.max(0,i)]||t(locale,key));};
const text=(locale,o)=>e(typeof o==='string'?o:(locale==='ja'?o?.ja:o?.en)||o?.en||'');
const img=(url,alt,extra='')=>'<img src="'+e(url)+'" alt="'+e(alt)+'" loading="lazy" decoding="async" '+extra+'>';
const button=(id,label,cls='gc-button gc-outline')=>'<button class="'+cls+'" data-gc-detail="'+e(id)+'" type="button" aria-haspopup="dialog">'+label+'</button>';
const paras=ps=>(ps||[]).map(p=>'<p>'+e(p)+'</p>').join('');
const arrow='';
const mission={
 en:['Global Classroom is an international online community created by volunteer educators from schools, universities and language institutions worldwide. Since July 2020, online events have brought students together for intercultural exchange, global issues and friendship-building activities.','The original programme was built around free online Saturday sessions, 21:00–22:00 Japan time. GCC now provides the tools for teachers to organise sessions, register participants, and connect with facilitators. Check the current schedule and registration instructions for each event.','Global Classroom facilitates educators and students to build global connections and friendships to raise awareness of the Sustainable Development Goals anywhere and anytime.','Our founder, co-founders and regular educators volunteer their time and expertise, helping students share cultures, discuss global issues, learn from diverse perspectives and form friendships that transcend borders.'],
 ja:['グローバルクラスルームは、世界中の学校や大学、語学学校で働くボランティアの教師たちによって作られた国際的なオンラインコミュニティです。2020年7月から、異文化交流、世界の課題についての議論、友達作りの活動を通して生徒たちを結んできました。','当初は土曜日の日本時間21〜22時を中心に、無料のオンライン交流を開催してきました。現在のGCCでは、先生がセッションを企画し、参加者を登録し、ファシリテーターとつながることができます。最新の実施日時と登録方法は、各セッションの案内をご確認ください。','「Empowering Global Connections for a Brighter Future」を掲げ、いつでもどこでも先生と生徒が世界のつながりと友情を育み、SDGsへの理解を深めることを目指しています。','創設者、共同創設者、レギュラーメンバーの先生たちは、世界中の生徒のために時間と専門性を提供し、異文化交流、多様な視点からの対話、国境を越えた友情を支えています。']
};
export function aboutButton(locale){return button('about',t(locale,'about')+arrow,'gc-button gc-outline');}
export function archiveGallery(locale){
 return '<section class="gc-wrap gc-section gc-archive-gallery" id="gc-archive-gallery"><div class="gc-section-head"><div><h2>'+a(locale,'gallery')+'</h2><p>'+a(locale,'galleryLead')+'</p></div></div><div class="gc-archive-photo-grid">'+archivePhotos.map(p=>button('photo|'+p.id,img(p.image,locale==='ja'?p.ja:p.en)+'<span>'+text(locale,p)+arrow+'</span>','gc-archive-tile')).join('')+'</div></section>';
}
export function teacherGallery(locale){
 return '<div class="gc-registered-teachers"><div><h3>'+a(locale,'teacherGallery')+'</h3><p>'+a(locale,'teacherGalleryLead')+'</p></div><a class="gc-button gc-primary" href="#/teacher-portal?view=volunteer">'+a(locale,'teacherGallery')+arrow+'</a></div>';
}
export function archiveSections(locale){
 return `<section class="gc-wrap gc-section" id="gc-contact"><div class="gc-contact-panel"><div><h2>${a(locale,'contact')}</h2><p>${a(locale,'contactLead')}</p><a class="gc-contact-email" href="mailto:globalclassroomwebsite@gmail.com">globalclassroomwebsite@gmail.com</a></div><a class="gc-button gc-primary" href="mailto:globalclassroomwebsite@gmail.com">${a(locale,'email')}${arrow}</a></div></section>`;
}
export const detailDialog=()=>'<dialog class="gc-detail-dialog" aria-labelledby="gc-detail-title" aria-modal="true"><div data-gc-dialog-frame></div></dialog>';
function aboutPeople(people,l){
 return '<div class="gc-about-people">'+people.map(person=>{const p=publicTeacherPresentation(person,l);return button('teacher|'+person.name,'<div class="gc-about-portrait"><span aria-hidden="true">'+e(p.name.split(' ').slice(0,2).map(n=>n[0]).join(''))+'</span>'+(p.image?img(p.image,p.name):p.photoPath?'<img data-gc-portrait="'+e(p.name)+'" alt="" hidden>':'')+'</div><strong>'+e(p.name)+'</strong><small>'+profileCountryMarkup(p.country,l)+'</small>','gc-about-person');}).join('')+'</div>';
}
function languageSelect(selected,d){
 return '<div class="gc-dialog-languages gc-dialog-select"><label><span aria-hidden="true">🌐</span><select data-gc-detail-lang-select aria-label="Language">'+locales.map(([code,name])=>'<option value="'+e(code)+'" '+(selected===code?'selected':'')+'>'+e(languageFlag(code)+' '+name+(d&&(code===d.originalLang||(code==='zh-TW'&&d.originalLang==='zh-Hant'))?' · '+t(code,'original') :''))+'</option>').join('')+'</select></label></div>';
}
function content(id,locale,lang){
 const [kind,key]=id.split('|'), preferred=locale==='ja'?'ja':'en';
 let title='',subtitle='',subtitleMarkup='',photo='',body='',available=[],selected=lang||((kind==='about'||kind==='student'||kind==='teacher')?locale:preferred),extra='',selector='',aboutLayout=false,studentProfile=null,studentStoryLang=selected;
 if(kind==='teacher'){
   const person=visiblePublicTeacher(key);if(!person)return;
   const p=publicTeacherPresentation(person,selected);
   title=p.name;subtitleMarkup='<span>'+e(t(selected,p.role))+'</span><span aria-hidden="true">·</span>'+profileCountryMarkup(p.country,selected);photo=p.image;
   selector=languageSelect(selected,{originalLang:'en'});
   body=(p.qualification?'<p class="gc-dialog-qualification">'+e(p.qualification)+'</p>':'')+
     (p.summary?'<h3>'+e(publicTeacherSummaryLabel(selected))+'</h3>':'')+
     '<div lang="'+e(p.fallback?'en':selected)+'" dir="auto">'+paras(p.bio)+'</div>'+
     (p.summary?'<p class="gc-dialog-note">'+e(publicTeacherSummaryLabel(selected))+' · English / 日本語</p>':p.fallback?'<p class="gc-dialog-note">'+e(t(selected,'original'))+' · English</p>':'');
   if(!body)body='<p class="gc-dialog-note">'+e(t(selected,'profile'))+'</p>';
   if(['Claire Wu','Kiki Xynta','Eko Nurcahyaningsih','Bryant Atencia','Hien Thu Nguyen','Fajarudin Akbar','Alesa Durgaryan','Kohei Nakashima','Ming-Yao Hsiung','Tiffany Pan','Uri Fah','Zinzinthin'].includes(person.name))extra='<a class="gc-button gc-outline" href="#/teacher-portal?view=volunteer" data-gc-linked-profile="'+e(person.name)+'">'+a(locale,'teacherGallery')+arrow+'</a>';
   if(p.link)extra+='<a class="gc-button gc-outline" href="'+e(p.link)+'" target="_blank" rel="noopener noreferrer">'+e(new URL(p.link).hostname.replace(/^www\./,''))+arrow+'</a>';
 } else if(kind==='student'){
   const s=students.find(x=>x.name===key),d=voiceDetails[key];if(!s||!d)return;
   const original=selected==='ja'&&d.originalLang==='ja'||selected==='zh-TW'&&d.originalLang==='zh-Hant';
   const full=original||selected==='ja'||selected==='en';
   studentProfile=archiveVoicePresentation(s,selected);
   title=studentProfile.title;subtitle=studentProfile.affiliation;photo=studentProfile.photo;
   if(studentProfile.customStory){
     studentStoryLang=studentProfile.language;
     body=paras(studentProfile.story.split(/\n\s*\n/))+'<p class="gc-dialog-note">'+e(t(selected,'original'))+' · '+e(studentProfile.language)+'</p>';
   }else{
     selector=languageSelect(selected,d);
     const ps=original?d.original:full?d[selected]:[studentProfile.customSummary?studentProfile.summary:storySummaries[selected]?.[students.indexOf(s)]||''];
     body=(!full?'<h3>'+e(community(selected,1))+'</h3>':'')+paras(ps)+'<p class="gc-dialog-note">'+e(full?(original?t(selected,'original'):t(selected,'students')):community(selected,1))+'</p>';
   }
 } else if(kind==='blog'){
   const b=articles.find(x=>x.id===key);if(!b)return;
   title=selected==='ja'?b.title.ja:b.title.en;subtitle=b.date;photo=b.image;
   available=[['en',a(locale,'original')+' · English'],['ja',a(locale,'japaneseSummary')]];
   body=paras(b[selected]);
 } else if(kind==='about'){
   aboutLayout=true;title=t(selected,'about');subtitle=t(selected,'hero1')+' '+t(selected,'hero2');selector=languageSelect(selected);
   body='<div class="gc-about-overview"><div class="gc-about-media"><div class="gc-about-hero-photo">'+img(media.classroom,'Global Classroom')+'</div><div class="gc-about-stats"><div><strong>150+</strong><span>'+e(t(selected,'milestone'))+'</span></div><div><strong>2020</strong><span>'+e(t(selected,'since'))+'</span></div><div><strong>'+String(visiblePublicFounders().length+visiblePublicMembers().length)+'</strong><span>'+e(t(selected,'team'))+'</span></div></div></div><div class="gc-about-intro"><h3>'+e(community(selected,0))+'</h3>'+paras(mission[selected]||[5,6,7].map(i=>community(selected,i)))+'</div></div><h3 class="gc-about-group-title">'+e(t(selected,'founderHeading'))+'</h3>'+aboutPeople(visiblePublicFounders(),selected)+'<h3 class="gc-about-group-title">'+e(t(selected,'memberHeading'))+'</h3>'+aboutPeople(visiblePublicMembers(),selected);
 } else if(kind==='sessions'){
   title=t(locale,'realSession');photo=media.session;
   body='<div class="gc-session-viewer"><figure>'+img('/gc-archive/activities/session-150.webp','Vol. 150 · 2026-12-26')+'<figcaption>Vol. 150 · 2026-12-26</figcaption></figure>'+archivePhotos.filter(p=>['session','sri-lanka','collage'].includes(p.id)).map(p=>'<figure>'+img(p.image,locale==='ja'?p.ja:p.en)+'<figcaption>'+e(locale==='ja'?p.ja:p.en)+'</figcaption></figure>').join('')+'</div>';
   photo='';
 } else if(kind==='photo'){
   const p=archivePhotos.find(x=>x.id===key);if(!p)return;title=locale==='ja'?p.ja:p.en;photo=p.image;
 } else if(kind==='poster'){
   title=words.poster[Math.max(0,locales.findIndex(x=>x[0]===locale))];photo=legacyResource.poster;
 } else if(kind==='discussion'){
   title=locale==='ja'?communityPost.title.ja:communityPost.title.en;photo=communityPost.image;subtitle=communityPost.date+' · '+communityPost.author;
 }
 if(!title)return;
 if(kind==='student'){
   const [school,...details]=subtitle.split(' · ');
   const student=studentProfile;
   const author=voiceAuthor({name:student.display_name,school:publicCountryCode(school)===publicCountryCode(student.country)?'':school,detail:details.join(' · '),country:student.country,locale:selected,photoHtml:photo?img(photo,student.display_name):''});
   const heading=voiceHeading({id:'gc-detail-title',title,locale:selected,closeHtml:'<button type="button" class="gc-dialog-close" data-gc-detail-close aria-label="'+e(t(selected,'close'))+'" autofocus>×</button>'});
   return heading+'<div class="gc-voice-article">'+author+selector+'<div class="gc-dialog-text gc-voice-story" dir="'+(selected==='ar'?'rtl':'auto')+'" lang="'+e(studentStoryLang)+'">'+body+'</div></div>';
 }
 const languages=selector||(available.length?'<div class="gc-dialog-languages" role="group" aria-label="Language">'+available.map(([k,l])=>'<button type="button" data-gc-detail-lang="'+k+'" aria-pressed="'+(selected===k)+'">'+l+'</button>').join('')+'</div>':'');
 return '<div class="gc-dialog-head"><div><h2 id="gc-detail-title">'+e(title)+'</h2>'+(subtitleMarkup?'<p class="gc-profile-subtitle">'+subtitleMarkup+'</p>':subtitle?'<p>'+e(subtitle)+'</p>':'')+'</div><button type="button" class="gc-dialog-close" data-gc-detail-close aria-label="'+e(t(selected,'close'))+'" autofocus>×</button></div>'+languages+'<div class="gc-dialog-body '+(aboutLayout?'gc-about-dialog-body':body?(kind==='sessions'?'gc-dialog-viewer':''):'gc-dialog-image-only')+'">'+(photo?'<div class="gc-dialog-photo '+(kind==='student'||kind==='teacher'?'gc-detail-portrait':'')+'">'+img(photo,title)+'</div>':'')+(body?'<div class="gc-dialog-text" dir="'+(selected==='ar'?'rtl':'auto')+'" lang="'+(selected==='original'?'zh-Hant':e(selected))+'">'+body+extra+'</div>':'')+'</div>';
}
export function bindArchiveDialogs(root,locale){
 const dialog=root.querySelector('dialog[aria-labelledby=gc-detail-title]');if(!dialog)return;
 const frame=dialog.querySelector('[data-gc-dialog-frame]');let active='',returnFocus=null,aboutLang=locale,fromAbout=false;
 const restoreFocus=()=>{
   // A photo may already be on the far side of the revolving planet.
   // Restore focus to a stable control in that case, without scrolling.
   const target=returnFocus?.classList.contains('gc-orbit-card')&&(returnFocus.tabIndex<0||getComputedStyle(returnFocus).visibility!=='visible')?root.querySelector('[data-gc-motion]'):returnFocus;
   target?.focus({preventScroll:true});
 };
 const close=()=>{if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');restoreFocus();}};
 function render(id,lang){
   const html=content(id,locale,lang);if(!html)return false;
   active=id;dialog.classList.toggle('gc-about-expanded',id==='about');dialog.classList.toggle('gc-voice-article-dialog',id.startsWith('student|'));frame.innerHTML=html;
   if(fromAbout&&id.startsWith('teacher|')){
     const back=document.createElement('button');back.type='button';back.className='gc-button gc-outline gc-dialog-back';back.dataset.gcDetail='about';back.textContent=t(aboutLang,'about');frame.querySelector('.gc-dialog-languages')?.prepend(back);
   }
   dialog.scrollTop=0;return true;
 }
 root.addEventListener('click',event=>{
   const linked=event.target.closest('[data-gc-linked-profile]');if(linked){try{sessionStorage.setItem('gcc-requested-gallery-profile',linked.dataset.gcLinkedProfile);}catch{}return;}
   const open=event.target.closest('[data-gc-detail]');
   if(open){
     const id=open.dataset.gcDetail;
     if(!dialog.open){returnFocus=open;fromAbout=false;aboutLang=locale;}
     else if(active==='about'&&id.startsWith('teacher|'))fromAbout=true;
     if(!render(id,id==='about'?aboutLang:undefined))return;
     if(!dialog.open&&typeof dialog.showModal==='function')dialog.showModal();else if(!dialog.open)dialog.setAttribute('open','');else frame.querySelector('[data-gc-detail-close]')?.focus({preventScroll:true});return;
   }
   if(event.target===dialog||event.target.closest('[data-gc-detail-close]')){close();return;}
   const l=event.target.closest('[data-gc-detail-lang]');if(l&&dialog.open){render(active,l.dataset.gcDetailLang);frame.querySelector('[data-gc-detail-lang="'+l.dataset.gcDetailLang+'"]')?.focus({preventScroll:true});}
 });
 frame.addEventListener('change',event=>{
   const select=event.target.closest('[data-gc-detail-lang-select]');if(!select||!dialog.open)return;
   if(active==='about')aboutLang=select.value;
   render(active,select.value);frame.querySelector('[data-gc-detail-lang-select]')?.focus({preventScroll:true});
 });
 dialog.addEventListener('close',()=>{fromAbout=false;restoreFocus();});
}

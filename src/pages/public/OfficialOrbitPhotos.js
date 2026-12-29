// Use only already-published GCC images and the corresponding existing dialogs.
import {archiveVoicePresentation} from './OfficialStudentVoiceProfiles.js';
import {publicTeacherVisible,publicTeacherPresentation} from './OfficialTeacherProfiles.js';
import {founders,members,students} from './OfficialHomeData.js';
import {archivePhotos,articles} from './OfficialLegacyContent.js';
import {albums,localAlbumCover} from './OfficialActivitiesData.js';

export function officialOrbitPhotos(){
 const educators=[...founders,...members].filter(p=>p.image?.startsWith('/gc-archive/')).map(p=>({id:'teacher|'+p.name,name:p.name,src:p.image}));
 const learners=students.map(p=>({id:'student|'+p.name,name:p.name,src:p.photo}));
 const scenes=[
  {id:'sessions',src:'/gc-archive/activities/session-150.webp'},
  ...archivePhotos.filter(p=>['session','sri-lanka','collage'].includes(p.id)).map(p=>({id:'photo|'+p.id,name:p.en,ja:p.ja,src:p.image})),
  ...articles.map(p=>({id:'blog|'+p.id,name:p.title.en,ja:p.title.ja,src:p.image})),
 ];
 const albumPhotos=albums.map(([id,date,en,ja])=>({id:'album|'+id,activity:true,name:en,ja,src:localAlbumCover(id)}));
 // Curate the three central rows as a real human portrait gallery. The
 // outer rows present memorable meetings and actual exchange snapshots.
 // All 64 published photographs remain unique.
 const people=[];
 while(educators.length||learners.length){
  for(let i=0;i<4&&educators.length;i++)people.push(educators.shift());
  if(learners.length)people.push(learners.shift());
 }
 const activity=[...scenes,...albumPhotos];
 const core=people.slice(0,34),outerPeople=people.slice(34);
 const outer=Array.from({length:30},(_,i)=>i===7||i===22?outerPeople.shift():activity.shift());
 return [...outer.slice(0,15),...core,...outer.slice(15)].map((slot,i)=>{
  if(slot?.id?.startsWith('student|')){
   const entry=students.find(p=>p.name===slot.id.slice(8)),p=archiveVoicePresentation(entry,'en');
   return p.photo?{...slot,name:p.display_name,src:p.photo}:scenes[i%scenes.length];
  }
  if(!slot?.id?.startsWith('teacher|'))return slot;
  const key=slot.id.slice(8),person=[...founders,...members].find(p=>p.name===key),p=publicTeacherPresentation(person);
  if(!publicTeacherVisible(key)||!p.image)return scenes[i%scenes.length];
  return {...slot,name:p.name,src:p.image};
 });
}

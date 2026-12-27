// Use only already-published GCC images and the corresponding existing dialogs.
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
 // Curate a portrait-rich foreground: the three central rows have 30
 // people and four memorable scenes. Secondary album moments orbit around
 // the upper and lower edges. All 64 original photographs remain unique.
 const people=[];
 while(educators.length||learners.length){
  for(let i=0;i<4&&educators.length;i++)people.push(educators.shift());
  if(learners.length)people.push(learners.shift());
 }
 const activity=[...scenes,...albumPhotos];
 const heroSceneIds=['sessions','photo|sri-lanka','album|5YsYHqvjSq625NYy7','album|sSVNhoD7nPtzSZJ86'];
 const featured=heroSceneIds.map(id=>activity.find(p=>p.id===id));
 const secondary=activity.filter(p=>!heroSceneIds.includes(p.id));
 const corePeople=people.slice(0,30),outerPeople=people.slice(30);
 const core=Array.from({length:34},(_,i)=>[5,13,21,29].includes(i)?featured.shift():corePeople.shift());
 const outer=Array.from({length:30},(_,i)=>i%5===2?outerPeople.shift():secondary.shift());
 return [...outer.slice(0,15),...core,...outer.slice(15)];
}

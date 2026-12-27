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
 // Mix faces and activity scenes around every latitude, rather than placing
 // all albums on one side of the shell.
 const others=[];
 while(learners.length||scenes.length||albumPhotos.length){
  if(learners.length)others.push(learners.shift());
  if(albumPhotos.length)others.push(albumPhotos.shift());
  if(scenes.length)others.push(scenes.shift());
  if(albumPhotos.length)others.push(albumPhotos.shift());
 }
 const result=[];
 while(educators.length||others.length){
  if(educators.length)result.push(educators.shift());
  if(others.length)result.push(others.shift());
 }
 return result;
}

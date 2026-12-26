import {validLookupRoomsV266} from './roomBoardV266.js';
const normalized=v=>String(v||'').trim().toLocaleLowerCase();
export function safeZoomV269(data){
 if(data?.approved!==true||data.published!==true||data.public_view===true)return null;
 try{const u=new URL(data.zoom_url);return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname==='zoom.us'||u.hostname.endsWith('.zoom.us'))?u.href:null;}catch{return null;}
}
export function visibleOverviewV269(snapshot){
 const p=snapshot?.privateData;
 return p?.approved===true&&p.published===true&&p.public_view!==true?p:snapshot?.publicData?.public_view===true?snapshot.publicData:null;
}
export function lookupSchoolsV269(data){
 return [...new Set([...(data?.public_view?data.student_groups||[]:data?.chart||[]),...(data?.facilitators||[])].map(p=>p.school).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
}
export function exactLocalRoomsV269(data,school,name){
 const people=[...(data?.facilitators||[]),...(!data?.public_view?data?.chart||[]:[])];
 return validLookupRoomsV266(people.filter(p=>normalized(p.school)===normalized(school)&&normalized(p.name||p.teacher)===normalized(name)).map(p=>p.room),data?.room_count||0);
}
export function roomStudentCountV269(room,publicView){
 return publicView?room.students.reduce((sum,p)=>sum+Math.max(0,Number(p.count)||0),0):room.students.length;
}

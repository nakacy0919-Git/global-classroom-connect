// A registration contact is not the same thing as a student seat.
const norm=v=>String(v||'').trim().toLocaleLowerCase();
export const contactStudentV262=m=>(m.students||[]).filter(st=>norm(st.name)===norm(m.teacher));
export function contactRoleV262(m){
 if(m.is_host)return 'with_students';
 if(m.registration_role==='student')return 'contact_only';
 if(m.participation_mode==='students_only')return contactStudentV262(m).length===1?'student':'contact_only';
 return m.participation_mode==='facilitator_only'?'facilitator_only':'with_students';
}
export const facilitatorRoleV262=role=>role==='with_students'||role==='facilitator_only';
export const registrationModeV262=role=>facilitatorRoleV262(role)?role:'students_only';
export const contactRoleLabelV262=role=>({with_students:'Facilitator + students',facilitator_only:'Facilitator only',student:'Student',contact_only:'Contact only'})[role]||'Contact only';
export function placementStatusV262(s){
 const count=Math.max(0,Number(s.room_count)||0),valid=r=>Number.isInteger(Number(r))&&Number(r)>=1&&Number(r)<=count;
 const members=s.members||[],pool=Array.isArray(s.facilitator_pool)?s.facilitator_pool:members.flatMap(m=>facilitatorRoleV262(contactRoleV262(m))?[{id:m.teacher_id,name:m.teacher},...(m.helpers||[])]:[]);
 const fm=new Map((s.facilitators||[]).filter(f=>valid(f.room)).map(f=>[f.teacher_id,Number(f.room)]));
 const sm=new Map((s.chart||[]).filter(st=>valid(st.room)).map(st=>[st.student_id,Number(st.room)]));
 const eligible=new Set(pool.map(f=>f.id)),covered=new Set(pool.flatMap(f=>fm.has(f.id)?[fm.get(f.id)]:[]));
 const byMember=new Map(members.map(m=>{
  const role=contactRoleV262(m),studentIds=(m.students||[]).map(st=>st.id),facIds=[m.teacher_id,...(m.helpers||[]).map(h=>h.id)].filter(id=>eligible.has(id));
  const missing=Math.max(0,Number(m.expected||0)-studentIds.length),namesPending=missing>0||(!studentIds.length&&role!=='facilitator_only'&&Number(m.expected||0)===0&&['with_students','students_only'].includes(m.participation_mode));
  const studentPlaced=studentIds.filter(id=>sm.has(id)).length,facPlaced=facIds.filter(id=>fm.has(id)).length;
  const contactRoom=facilitatorRoleV262(role)?fm.get(m.teacher_id):role==='student'?sm.get(contactStudentV262(m)[0]?.id):null;
  const roleUnconfirmed=!m.is_host&&!m.participation_mode;
  const duplicateContact=facilitatorRoleV262(role)&&(m.helpers||[]).some(h=>norm(h.name)===norm(m.teacher));
  return [m.teacher_id,{role,contactRoom,studentCount:studentIds.length,studentPlaced,facCount:facIds.length,facPlaced,missing,namesPending,duplicateContact,roleUnconfirmed,attention:roleUnconfirmed||namesPending||studentPlaced<studentIds.length||facPlaced<facIds.length||duplicateContact}];
 }));
 const students=members.flatMap(m=>m.students||[]),facPlaced=pool.filter(f=>fm.has(f.id)).length,studentPlaced=students.filter(st=>sm.has(st.id)).length;
 return {byMember,facRooms:fm,studentRooms:sm,pool,facCount:pool.length,facPlaced,studentCount:students.length,studentPlaced,roomCount:count,covered:covered.size,namesPending:[...byMember.values()].filter(x=>x.namesPending).length,missingNames:[...byMember.values()].reduce((n,m)=>n+m.missing,0),attention:[...byMember.values()].filter(x=>x.attention).length,unassignedFacilitators:pool.filter(f=>!fm.has(f.id))};
}

// Plain-language registration labels keep reservations distinct from roster and placement.
export function registrationNameSummaryV263(v){
 if(v.missing>0)return {text:v.studentCount+' of '+(v.studentCount+v.missing)+' names entered',detail:v.missing+' more '+(v.missing===1?'name':'names')+' to enter',warning:true};
 if(v.namesPending)return {text:'Student names not yet entered',detail:'No student count reserved',warning:true};
 if(!v.studentCount)return {text:'No students expected',detail:'',warning:false};
 return {text:v.studentCount+' '+(v.studentCount===1?'student name':'student names')+' entered',detail:'',warning:false};
}
export const roleReviewV263=(m,v)=>!m.is_host&&(v.roleUnconfirmed||(facilitatorRoleV262(v.role)&&!v.contactRoom));
export function studentPlacementSummaryV263(v){
 if(!v.studentCount)return '';
 if(v.studentPlaced===v.studentCount)return v.studentCount===1?'Student in room':'All '+v.studentCount+' students in rooms';
 return v.studentPlaced+' of '+v.studentCount+' students in rooms';
}

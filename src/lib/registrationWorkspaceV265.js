// Split a list deliberately selected by the host, retaining the first row's ID.
// A single shared grade is retained; ambiguous multi-grade fields stay blank.
export function splitRegistrationNamesV265(student){
 const names=String(student.name||'').split(/[,，、;；\n]+/).map(x=>x.trim()).filter(Boolean);
 if(names.length<2)return [student];
 const grades=String(student.grade||'').split(/[,，、;；\n]+/).map(x=>x.trim());
 return names.map((name,i)=>({...(i===0&&student.id?{id:student.id}:{}),name,grade:grades.length===1?grades[0]:''}));
}
export function registrationTotalsV265(status,state){
 const pending=(state.requests||[]).filter(r=>r.status==='pending').length;
 return {total:status.facCount+status.studentCount,facilitators:status.facCount,students:status.studentCount,missing:status.missingNames,pending};
}

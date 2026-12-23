// A local chart draft is the single source of truth; filtering never drops any assignment.
export function roomDraftV258(assignments) {
 return new Map(assignments.map(st=>[st.student_id,Number(st.room)]));
}
export function roomPairMapV258(pairs) {
 const map=new Map();
 for(const [a,b] of pairs){map.set(a,b);map.set(b,a);}
 return map;
}
export function moveRoomDraftV258(draft,pairs,id,to,count) {
 if(!draft.has(id)||!Number.isInteger(to)||to<1||to>count)return false;
 const partner=pairs.get(id);
 draft.set(id,to);
 if(draft.has(partner))draft.set(partner,to);
 return true;
}
export function roomPlanV258(draft) {
 return [...draft].map(([student_id,room])=>({student_id,room}));
}

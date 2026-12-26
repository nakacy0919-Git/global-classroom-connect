// Board drafts are independent of rendered/filtered room cards.
export function facilitatorBoardV266(pool,assigned,count){
 const people=new Map((pool||[]).map(p=>[p.id,{...p,teacher_id:p.id}]));
 if(!Array.isArray(pool))for(const f of assigned||[]){if(!people.has(f.teacher_id))people.set(f.teacher_id,{...f,id:f.teacher_id});}
 const rooms=new Map();
 for(const f of assigned||[]){const room=Number(f.room);if(people.has(f.teacher_id)&&Number.isInteger(room)&&room>=1&&room<=count)rooms.set(f.teacher_id,room);}
 return {people,rooms};
}
export function moveFacilitatorV266(board,id,to,count){
 if(!board.people.has(id)||!Number.isInteger(to)||to<1||to>count)return false;
 board.rooms.set(id,to);return true;
}
export const facilitatorPlanV266=board=>[...board.rooms].map(([teacher_id,room])=>({teacher_id,room}));
export const validLookupRoomsV266=(values,count)=>[...new Set((values||[]).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=count))].sort((a,b)=>a-b);

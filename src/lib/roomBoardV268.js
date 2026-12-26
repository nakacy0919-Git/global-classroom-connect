// A single summary of the in-memory draft powers the overview and the room dock.
// Student and facilitator identities remain in the original room board.
export function roomCountsV268(count,studentRooms,facilitatorRooms){
 const rooms=Array.from({length:Math.max(0,Number(count)||0)},(_,i)=>({room:i+1,students:0,facilitators:0}));
 for(const room of studentRooms.values()){const item=rooms[Number(room)-1];if(item)item.students++;}
 for(const room of facilitatorRooms.values()){const item=rooms[Number(room)-1];if(item)item.facilitators++;}
 return rooms;
}
export const roomDropSelectorV268='.gcc266-room-target,.gcc268-room-shortcut';

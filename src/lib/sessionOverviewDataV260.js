export function sessionZonesV260(countries,master){
 const codes=new Set((countries||[]).map(c=>String(c).toUpperCase()));
 return (master||[]).filter(c=>codes.has(c.code)).flatMap(c=>(c.zones||[]).map(zone=>({code:c.code,country:c.name,zone})));
}
export function overviewRoomsV260(data){
 return Array.from({length:Math.max(0,Number(data.room_count)||0)},(_,i)=>({
  room:i+1,students:(data.public_view?data.student_groups||[]:data.chart||[]).filter(x=>Number(x.room)===i+1),facilitators:(data.facilitators||[]).filter(x=>Number(x.room)===i+1)
 }));
}

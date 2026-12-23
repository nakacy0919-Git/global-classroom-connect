// Read-only calendar projection: official event rosters and teacher requests
// are distinct records, not interchangeable counts.
export function officialRegistrationOverviewV255(eventId,signups=[]){
 const entries=signups.filter(s=>s.event_id===eventId);
 const approved=entries.filter(s=>s.status==='approved');
 return {
  students:approved.reduce((sum,s)=>sum+(s.students||[]).length,0),
  schools:approved.length,
  pending:entries.filter(s=>s.status==='pending').length,
  countries:[...new Map(approved.map(s=>[s.country_code||s.country_name,s.country_name||s.country_code]).filter(([k])=>k)).values()]
 };
}
export function adminCalendarEntriesV255(events=[],records=[],signups=[]){
 const official=events.map(e=>({id:'host:'+e.id,source:'host',sourceId:e.id,title:e.title,status:e.status,starts_at:e.starts_at,ends_at:e.ends_at,timezone:e.timezone,country:e.session_details?.host_country_name||e.session_details?.host_country_code||'',
  stats:officialRegistrationOverviewV255(e.id,signups)}));
 const teachers=records.filter(r=>r.source==='teacher').map(r=>({id:'teacher:'+r.id,source:'teacher',sourceId:r.id,title:r.title,status:r.status,starts_at:r.start,ends_at:r.end,timezone:r.timezone,country:r.country,record:r,
  stats:{schools:r.requestStats.approved,pending:r.requestStats.pending,reserved:r.requestStats.approvedStudents}}));
 return [...official,...teachers].filter(e=>Number.isFinite(Date.parse(e.starts_at))).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));
}
export function adminCalendarSummaryV255(e){
 const s=e.stats;
 return (e.source==='host'?'GCC · ':'Teacher · ')+(e.source==='host'?s.schools+' schools · '+s.students+' students':s.schools+' approved')+
  ' · '+s.pending+' pending';
}

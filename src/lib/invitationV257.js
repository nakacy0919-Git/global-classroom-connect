import {validOfferV248} from './teacherOperationsV248.js';
export function invitationHashV257(id){
 if(!validOfferV248(id))throw Error('Invalid session link');
 return '#/j/'+id.replaceAll('-','').slice(0,12).toLowerCase();
}
export function invitationParamsV257(hash){
 const [path,query='']=String(hash||'').split('?');const match=/^#\/j\/([a-f0-9]{12})$/.exec(path);
 if(!match)return null;
 const token=new URLSearchParams(query).get('t');
 return {code:match[1],token:token&&/^[a-f0-9]{64}$/.test(token)?token:null,invalidToken:!!token&&!/^[a-f0-9]{64}$/.test(token)};
}
export function privateGuestHashV257(code,token){
 if(!/^[a-f0-9]{12}$/.test(code)||!/^[a-f0-9]{64}$/.test(token))throw Error('Invalid private registration link');
 return '#/j/'+code+'?t='+token;
}
export function guestTokenV257(cryptoProvider=globalThis.crypto){
 return [...cryptoProvider.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export function guestPayloadV257(mode,expected,students=[],helpers=[]){
 if(!['facilitator_only','with_students','students_only'].includes(mode))throw Error('Choose your participation type.');
 if(!Number.isInteger(expected)||expected<0||expected>500||students.length>500)throw Error('Enter 0–500 students.');
 if(mode==='facilitator_only'&&(expected!==0||students.length))throw Error('Choose a student participation type if you are registering students.');
 if(mode==='students_only'&&helpers.length)throw Error('Students only cannot include adult facilitators.');
 if(helpers.length>100)throw Error('At most 100 additional facilitators.');
 return {participation_mode:mode,expected:Math.max(expected,students.length),students,helpers};
}
export function localDateV257(date,zone=Intl.DateTimeFormat().resolvedOptions().timeZone){
 return new Intl.DateTimeFormat('en-GB',{dateStyle:'full',timeStyle:'short',timeZone:zone}).format(new Date(date));
}


/** One student, one seat, no adult facilitator or teacher account. */
export function studentPayloadV275({teacher,school,country,name,grade,id}){
 const clean=v=>typeof v==='string'?v.trim():'';
 teacher=clean(teacher);school=clean(school);country=clean(country).toUpperCase();name=clean(name);grade=clean(grade);
 if(!teacher||teacher.length>120||!school||school.length>160||!/^[A-Z]{2}$/.test(country)||!name||name.length>100||!grade||grade.length>30)throw Error('Enter your school, country, supervising teacher, student name and grade.');
 return {registration_role:'student',teacher,school,country,email:'',...guestPayloadV257('students_only',1,[{...(id?{id}:{}),name,grade}],[])};
}

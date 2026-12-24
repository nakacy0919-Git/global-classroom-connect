export const PARTICIPATION_V256=[
 ['facilitator_only','Facilitator only','I will facilitate a breakout room; no students.'],
 ['with_students','Teacher + students','A teacher will participate with their students. Names can be added later.'],
 ['students_only','Students only','Register students from your school without a participating adult facilitator.']
];
export const hasStudentsV259=mode=>mode==='with_students'||mode==='students_only';
export function modeLabelV256(mode){return PARTICIPATION_V256.find(x=>x[0]===mode)?.[1]||'Participation type not selected';}
export function initialModeV256(member){return member.participation_mode||(member.students?.length?'with_students':'');}
export function rosterStatusV256(member){
 if(member.is_host)return 'Host';
 if(member.participation_mode==='facilitator_only')return 'Facilitator only';
 if(member.participation_mode==='students_only')return member.students?.length?'Students only':'Students only · Names pending';
 if(member.students?.length)return 'Teacher + students';
 return member.participation_mode==='with_students'?'Student names pending':'Choose participation type';
}
export function requestFieldsV256(mode,students,minAge,maxAge){
 if(mode==='facilitator_only')return {students:0,minAge:null,maxAge:null};
 if(!hasStudentsV259(mode))throw Error('Choose how you will participate.');
 if(!Number.isInteger(students)||students<0||students>500)throw Error('Enter 0–500 students (0 if not decided yet).');
 if((minAge===null)!==(maxAge===null)||minAge!==null&&(!Number.isInteger(minAge)||!Number.isInteger(maxAge)||minAge<3||maxAge>99||minAge>maxAge))throw Error('Enter a valid age range or leave both blank.');
 return {students,minAge,maxAge};
}


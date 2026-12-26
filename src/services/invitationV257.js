import {supabase} from './supabase.js';
async function rpc(name,args){
 if(!supabase)throw Error('GCC is not configured.');
 const {data,error}=await supabase.rpc(name,args);
 if(error)throw error;return data;
}
export const publicInvitationV257=code=>rpc('gcc_v257_invitation',{p_code:code});
export const guestRegistrationV257=(code,token,action='read',data={})=>rpc('gcc_v257_guest_registration',{p_code:code,p_token:token,p_action:action,p_data:data});
export const previousRosterV257=id=>rpc('gcc_v257_previous_roster',{p_offer:id});
export const participantOverviewV260=(code,token=null)=>rpc('gcc_v260_participant_overview',{p_code:code,p_token:token});
export const publicOverviewV261=(code,school=null,name=null)=>rpc('gcc_v261_public_overview',{p_code:code,p_school:school,p_name:name});
export const joinZoomV273=code=>rpc('gcc_v273_join_zoom',{p_code:code});

import {supabase} from './supabase.js';
export async function teacherOperationsV248(offerId,action='read',data={}){
 if(!supabase)throw Error('Supabase is not configured.');
 const {data:result,error}=await supabase.rpc(action==='save_room_board'?'gcc_v266_room_board':['save_roster_and_place','auto_place','arrange_and_place'].includes(action)?'gcc_v262_registration_placement':'gcc_v249_session_operations',{p_offer_id:offerId,p_action:action,p_data:data});
 if(error)throw error;
 return result;
}

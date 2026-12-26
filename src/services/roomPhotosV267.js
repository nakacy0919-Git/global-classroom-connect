import {supabase} from './supabase.js';
// Signed URLs only for the existing private storage bucket / existing RLS permissions.
export async function signedRoomPhotosV267(paths){
 const unique=[...new Set(paths.filter(Boolean))];
 if(!unique.length||!supabase)return new Map();
 const {data,error}=await supabase.storage.from('teacher-photos').createSignedUrls(unique,600);
 if(error)throw error;
 return new Map((data||[]).filter(p=>p.signedUrl&&!p.error).map(p=>[p.path,p.signedUrl]));
}
export async function roomBoardPhotosV267(offerId,adminMode=false){
 if(!supabase)return new Map();
 const {data,error}=await supabase.rpc('gcc_v267_room_photos',{p_offer_id:offerId,p_admin_mode:adminMode});
 if(error)throw error;
 const entries=Object.entries(data||{}),urls=await signedRoomPhotosV267(entries.map(([,path])=>path));
 return new Map(entries.map(([id,path])=>[id,urls.get(path)]).filter(([,url])=>url));
}

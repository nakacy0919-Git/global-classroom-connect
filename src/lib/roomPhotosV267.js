const teacherIcon=new URL('../assets/room-avatars/teacher.svg',import.meta.url).href;
export function facilitatorAvatarV267(className=''){
 const img=document.createElement('img');img.className=className;img.src=teacherIcon;img.alt='';img.width=36;img.height=36;img.loading='lazy';img.decoding='async';img.draggable=false;
 return img;
}
export function setFacilitatorPhotoV267(img,url){
 if(!url)return;
 img.referrerPolicy='no-referrer';
 img.addEventListener('error',()=>{img.classList.remove('gcc267-profile-photo');img.src=teacherIcon;},{once:true});
 img.classList.add('gcc267-profile-photo');img.src=url;
}

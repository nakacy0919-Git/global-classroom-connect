// A missing photo is different from an explicit request to hide the photo.
export function defaultPublicationPhotoMode({hasPublicPhoto=false,explicitlyHidden=false,hasRegisteredPhoto=false}={}){
 if(explicitlyHidden)return 'none';
 if(hasPublicPhoto)return 'keep';
 return hasRegisteredPhoto?'registered':'none';
}
export function registeredPhotoMime(blobType,path=''){
 if(['image/jpeg','image/png','image/webp'].includes(blobType))return blobType;
 const extension=String(path).split('.').pop()?.toLowerCase();
 return ({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'})[extension]||'';
}

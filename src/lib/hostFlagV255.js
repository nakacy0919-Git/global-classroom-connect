import {countryFlagAssetV131} from './countryFlagAssetsV131.js';
// Use the bundled flag image (also on Windows/iPad), never an emoji or guessed country.
export function hostFlagV255(country='',code=''){
 const img=document.createElement('img');img.className='gcc255-flag';img.src=countryFlagAssetV131(country,code);
 img.alt=country||code||'Country not specified';img.width=34;img.height=23;img.loading='lazy';return img;
}

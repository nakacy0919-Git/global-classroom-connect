// Transform/opacity-only, locally drawn lights; no network or timers.
export function createSkyEffects(root){
 if(!root)return;
 for(let i=0;i<52;i++){
  const el=document.createElement('i');el.className='sky-star'+(i%8===0?' cross-star':'');
  const x=(i*37.137+4.7)%100,y=(i*23.719+5.3)%100;
  el.style.setProperty('--x',x+'%');el.style.setProperty('--y',y+'%');
  el.style.setProperty('--s',(i%8===0?11:2.2+i%4*1.2)+'px');
  el.style.setProperty('--d',(-i*.73)+'s');el.style.setProperty('--t',(2.8+i%6*.56)+'s');
  root.append(el);
 }
 for(let i=0;i<5;i++){
  const el=document.createElement('i');el.className='sky-meteor';
  el.style.setProperty('--x',(24+i*19)%94+'%');el.style.setProperty('--y',(4+i*11)%45+'%');
  el.style.setProperty('--d',(-i*2.27)+'s');el.style.setProperty('--t',(9+i*.82)+'s');root.append(el);
 }
}

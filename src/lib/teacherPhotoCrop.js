export function cropRectangle(width,height,zoom=1,x=0,y=0){
 if(!(width>0&&height>0))throw Error('Invalid photo dimensions.');
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||0));
 const size=Math.min(width,height)/clamp(zoom,1,3);
 return {x:(width-size)*(clamp(x,-100,100)+100)/200,y:(height-size)*(clamp(y,-100,100)+100)/200,size};
}

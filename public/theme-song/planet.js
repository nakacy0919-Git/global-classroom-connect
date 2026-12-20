// NASA Earth Observatory Blue Marble Next Generation, via basemap-data 2.0.0.
// The texture is projected from actual longitude/latitude; lighting is artistic.
const TAU=Math.PI*2;
export function createPlanetSurface(canvas,{size,radius,latitude,onReady=()=>{}}){
 if(!canvas)return {draw:()=>false};
 let render=null,loaded=false;
 const source=new Image();source.decoding='async';
 const mark=kind=>{canvas.dataset.renderer=kind;loaded=true;onReady()};
 function gpu(image){
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,depth:false,stencil:false,preserveDrawingBuffer:false});
  if(!gl)return false;
  const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};
  const vert=compile(gl.VERTEX_SHADER,'attribute vec2 position; varying vec2 uv; void main(){uv=position;gl_Position=vec4(position,0.,1.);}');
  const frag=compile(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D earth;
    uniform float longitude;
    uniform float radius;
    uniform float latitude;
    const float PI=3.141592653589793;
    void main(){
      vec2 p=uv/radius;
      float q=length(p);
      if(q>1.035){gl_FragColor=vec4(0.);return;}
      if(q>1.0){
        float halo=exp(-pow((q-1.0)*90.0,2.))*.83*(1.0-smoothstep(1.02,1.035,q));
        gl_FragColor=vec4(.35,.85,1.,halo);return;
      }
      float z=sqrt(max(0.,1.-dot(p,p)));
      float lat=asin(clamp(p.y*cos(latitude)+z*sin(latitude),-1.,1.));
      float front=z*cos(latitude)-p.y*sin(latitude);
      float lon=longitude+atan(p.x,front);
      vec2 coords=vec2(fract(.5+lon/(2.*PI)),clamp(.5-lat/PI,0.,1.));
      vec3 base=pow(texture2D(earth,coords).rgb,vec3(.77));
      vec3 normal=vec3(p,z);
      vec3 light=normalize(vec3(-.55,.57,.84));
      float day=max(0.,dot(normal,light));
      float ocean=smoothstep(.035,.19,base.b-max(base.r,base.g));
      base=mix(base,base+vec3(.018,.095,.19),ocean*.85);
      vec3 lit=base*(.32+.91*day)+vec3(.012,.028,.055);
      float spec=pow(max(0.,dot(normal,normalize(light+vec3(0.,0.,1.)))),24.)*ocean;
      lit+=vec3(.15,.34,.48)*spec;
      float atmosphere=pow(1.-z,3.3)*(.45+.55*day);
      lit=mix(lit,vec3(.20,.66,.99),atmosphere*.9);
      gl_FragColor=vec4(min(lit,vec3(1.)),1.);
    }`);
  const program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.uniform1i(gl.getUniformLocation(program,'earth'),0);
  gl.uniform1f(gl.getUniformLocation(program,'radius'),radius/(size/2));gl.uniform1f(gl.getUniformLocation(program,'latitude'),latitude);
  const lon=gl.getUniformLocation(program,'longitude');gl.viewport(0,0,canvas.width,canvas.height);
  render=value=>{gl.uniform1f(lon,value%TAU);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();loaded=false;try{replaceCanvas();cpu(image)}catch{}onReady()},{once:true});
  mark('webgl');return true;
 }
 function replaceCanvas(){const old=canvas;canvas=old.cloneNode(false);old.replaceWith(canvas)}
 function cpu(image){
  // Precompute the inverse projection and lighting once; only longitude changes.
  const ctx=canvas.getContext('2d');if(!ctx)return false;
  const texCanvas=document.createElement('canvas');texCanvas.width=image.width;texCanvas.height=image.height;
  const tex=texCanvas.getContext('2d',{willReadFrequently:true});tex.drawImage(image,0,0);
  const {width:w,height:h}=texCanvas,src=tex.getImageData(0,0,w,h).data,n=420,R=radius/size*n;
  const work=document.createElement('canvas');work.width=work.height=n;const wc=work.getContext('2d');
  const pixels=wc.createImageData(n,n),out=pixels.data;
  const offsets=[],uu=[],vv=[],shade=[],rim=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const px=(x+.5-n/2)/R,py=(n/2-y-.5)/R,q=px*px+py*py;if(q>1)continue;
   const z=Math.sqrt(1-q),lat=Math.asin(Math.max(-1,Math.min(1,py*Math.cos(latitude)+z*Math.sin(latitude)))),front=z*Math.cos(latitude)-py*Math.sin(latitude);
   offsets.push((y*n+x)*4);uu.push((.5+Math.atan2(px,front)/TAU)*w);vv.push(Math.min(h-1,Math.max(0,Math.floor((.5-lat/Math.PI)*h)))*w);
   const day=Math.max(0,px*-.48+py*.5+z*.71);shade.push(.38+.86*day);rim.push(Math.pow(1-z,3.3)*(.45+.55*day));
  }
  const light=Array.from({length:256},(_,v)=>Math.pow(v/255,.77)*255),idx=Uint32Array.from(offsets),u=Float32Array.from(uu),v=Uint32Array.from(vv),s=Float32Array.from(shade),r=Float32Array.from(rim);
  let previous=Infinity;
  render=lon=>{if(Math.abs(lon-previous)<.0075)return;previous=lon;const delta=((lon/TAU%1+1)%1)*w;
   for(let i=0;i<idx.length;i++){const j=(v[i]+((u[i]+delta|0)%w))*4,k=idx[i],m=r[i]*.9,water=Math.max(0,Math.min(1,(src[j+2]-Math.max(src[j],src[j+1])-8)/48));out[k]=((light[src[j]]+4*water)*s[i]+3)*(1-m)+51*m;out[k+1]=((light[src[j+1]]+20*water)*s[i]+7)*(1-m)+168*m;out[k+2]=((light[src[j+2]]+41*water)*s[i]+14)*(1-m)+252*m;out[k+3]=255}
   wc.putImageData(pixels,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(work,0,0,canvas.width,canvas.height)
  };
  mark('canvas');return true;
 }
 canvas.width=canvas.height=Math.round(size*1.35);
 source.onload=()=>{try{if(gpu(source))return}catch{replaceCanvas()}try{cpu(source)}catch{}};
 source.src=new URL('./earth-blue-marble.webp',import.meta.url).href;
 return {draw(lon){if(!loaded||!render)return false;render(lon);return true}};
}

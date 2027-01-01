// Browser-only certificate rendering, using native Canvas and a small PDF writer.
export const PAGE={width:1684,height:1191,pointsW:841.89,pointsH:595.28};
export const FIELDS=['name','title','held_on','certificate_id'];
export const DEFAULT_LAYOUT={
name:{x:50,y:47,size:6,color:'#173650',show:true},
title:{x:50,y:62,size:3,color:'#233e52',show:true},
held_on:{x:50,y:78,size:2.5,color:'#233e52',show:true},
certificate_id:{x:50,y:91,size:1.65,color:'#5b6570',show:true}};
export const freshLayout=()=>JSON.parse(JSON.stringify(DEFAULT_LAYOUT));
export const SAMPLE={name:'Alex Morgan',title:'Global Classroom · Session 151',held_on:'2027-01-09',certificate_id:'GC-2027-0123456789ABCD0123456789'};
const W=PAGE.width,H=PAGE.height;
function textAt(ctx,value,x,y,size,color,family='Georgia, serif',weight='normal',maxWidth=W*.88){
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;let px=size;ctx.font=weight+' '+px+'px '+family;
 while(ctx.measureText(value).width>maxWidth&&px>8){px*=.94;ctx.font=weight+' '+px+'px '+family;}
 ctx.fillText(value,x,y,maxWidth);
}
function base(ctx){
 ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#183e5a';ctx.lineWidth=18;ctx.strokeRect(37,37,W-74,H-74);
 ctx.strokeStyle='#c29d50';ctx.lineWidth=4;ctx.strokeRect(60,60,W-120,H-120);
 ctx.strokeStyle='#d6bd81';ctx.lineWidth=2;ctx.strokeRect(75,75,W-150,H-150);
 for(const [x,y] of [[93,93],[W-93,93],[93,H-93],[W-93,H-93]]){ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillStyle='#bd9451';ctx.fillRect(-11,-11,22,22);ctx.restore();}
 textAt(ctx,'G L O B A L   C L A S S R O O M',W/2,H*.135,W*.017,'#997232','Arial, sans-serif','bold');
 textAt(ctx,'Certificate of Participation',W/2,H*.235,W*.052,'#173650');
 textAt(ctx,'This certificate is proudly presented to',W/2,H*.355,W*.023,'#42576a');
 ctx.strokeStyle='#c29d50';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W*.24,H*.535);ctx.lineTo(W*.76,H*.535);ctx.stroke();
 textAt(ctx,'for actively participating in',W/2,H*.565,W*.020,'#42576a');
 textAt(ctx,'connecting with teachers and students around the world',W/2,H*.68,W*.019,'#42576a');
 textAt(ctx,'and sharing ideas across cultures.',W/2,H*.72,W*.019,'#42576a');
 textAt(ctx,'Kohei Nakashima  ·  Founder of Global Classroom',W/2,H*.84,W*.019,'#173650','Georgia, serif','bold');
}
export function drawCertificate(canvas,c,background=null){
 canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='white';ctx.fillRect(0,0,W,H);
 if(background)ctx.drawImage(background,0,0,W,H);else base(ctx);
 for(const field of FIELDS){const f=c.positions?.[field]||DEFAULT_LAYOUT[field];if(!f.show)continue;
  const x=W*f.x/100,y=H*f.y/100;const max=Math.max(40,2*Math.min(x,W-x)-24);
  textAt(ctx,String(c[field]||''),x,y,W*f.size/100,f.color,field==='name'?'Georgia, serif':'Arial, sans-serif',field==='name'?'bold':'normal',max);
 }return canvas;
}
export async function loadCertificateImage(url){
 if(!url)return null;return new Promise((resolve,reject)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Template image could not be loaded.'));im.src=url;});
}
export async function prepareTemplate(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>15*1024*1024)throw Error('Choose PNG, JPG or WebP under 15 MB.');
 const url=URL.createObjectURL(file);
 try{const im=await loadCertificateImage(url);if(im.naturalWidth/im.naturalHeight<1.2)throw Error('Choose a landscape image.');
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,W,H);
  const scale=Math.min(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h);
  return await new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(Error('Image conversion failed.')),'image/jpeg',.92));
 }finally{URL.revokeObjectURL(url);}
}
const encoder=new TextEncoder(),bytes=s=>encoder.encode(s);
export function buildPdf(jpegs){
 if(!jpegs.length||jpegs.length>50)throw Error('Select 1–50 certificates.');
 const chunks=[],offsets=[0];let length=0;
 const put=x=>{let b=typeof x==='string'?bytes(x):x;chunks.push(b);length+=b.byteLength;};
 const obj=(id,body)=>{offsets[id]=length;put(id+' 0 obj\n');for(const x of body)put(x);put('\nendobj\n');};
 put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));
 obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
 obj(2,['<< /Type /Pages /Count '+jpegs.length+' /Kids ['+jpegs.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);
 jpegs.forEach((jpeg,i)=>{const id=3+i*3,content='q\n'+PAGE.pointsW+' 0 0 '+PAGE.pointsH+' 0 0 cm\n/Im0 Do\nQ\n';
  obj(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PAGE.pointsW+' '+PAGE.pointsH+'] /Resources << /XObject << /Im0 '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>']);
  obj(id+1,['<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.byteLength+' >>\nstream\n',jpeg,'\nendstream']);
  obj(id+2,['<< /Length '+bytes(content).byteLength+' >>\nstream\n',content,'endstream']);
 });
 const xref=length;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
export async function certificatePdf(certs,templateUrl,progress=()=>{}){
 const cv=document.createElement('canvas'),images=[],cache=new Map();
 for(const [i,c] of certs.entries()){const key=c.template_path||'';if(!cache.has(key))cache.set(key,await loadCertificateImage(key?templateUrl(key):null));
  drawCertificate(cv,c,cache.get(key));let b=await new Promise((r,j)=>cv.toBlob(b=>b?r(b):j(Error('PDF render failed.')),'image/jpeg',.91));images.push(new Uint8Array(await b.arrayBuffer()));progress(i+1,certs.length);await new Promise(r=>setTimeout(r,0));}
 cv.width=1;cv.height=1;return buildPdf(images);
}
export function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}

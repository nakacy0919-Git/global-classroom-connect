// Only shared participant join URLs, not Zoom start or host URLs.
export function safeZoomJoinUrlV273(value){
 if(typeof value!=='string'||value.length>2000)return null;
 const link=value.trim(),base=link.split(/[?#]/,1)[0];
 if(!/^https:\/\/([a-z0-9-]+\.)*zoom\.us\/(?:j\/[0-9]+|my\/[a-z0-9._-]+|wc\/join\/[0-9]+)\/?$/i.test(base)
 ||/[?&](zak|tk|hostkey|host_key|start_url|token)=/i.test(link))return null;
 const match=link.match(/[?&]pwd=([a-zA-Z0-9%._~+/=-]+)(?:&|#|$)/);
 if(/[?&]pwd=/.test(link)&&!match)return null;
 try{const url=new URL(base);return url.href+(match?'?pwd='+match[1]:'');}catch{return null;}
}
export function safePublicZoomV273(data){return data?.available===true?safeZoomJoinUrlV273(data.zoom_url):null;}

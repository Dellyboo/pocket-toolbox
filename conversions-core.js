/* BOXA Toolbox — privacy-first conversion and network measurements. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BoxaConversions=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const mib=1024*1024;
function error(code){const e=new Error(code);e.code=code;return e;}
const code=v=>typeof v==='string'&&/^[A-Z]{3}$/.test(v);
function validateCurrency(amount,rate,from,to){
 if(!code(from)||!code(to)||!Number.isFinite(amount)||amount<0||!Number.isFinite(rate)||rate<=0)throw error('currencyInvalid');
 const total=amount*rate;if(!Number.isFinite(total))throw error('currencyInvalid');return total;
}
function readRate(data,from,to){
 if(!code(from)||!code(to)||!data||String(data.base).toUpperCase()!==from||String(data.quote).toUpperCase()!==to||!Number.isFinite(data.rate)||data.rate<=0||typeof data.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(data.date))throw error('currencyUnavailable');
 const parsedDate=new Date(data.date+'T00:00:00Z');if(!Number.isFinite(parsedDate.valueOf())||parsedDate.toISOString().slice(0,10)!==data.date)throw error('currencyUnavailable');
 return {rate:data.rate,date:data.date};
}
function wallParts(ms,zone){
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const parts=Object.fromEntries(fmt.formatToParts(ms).filter(p=>p.type!=='literal').map(p=>[p.type,+p.value]));
 return [parts.year,parts.month,parts.day,parts.hour,parts.minute,parts.second];
}
function partsEpoch(p){return Date.UTC(p[0],p[1]-1,p[2],p[3],p[4],p[5]||0);}
function localCandidates(input,zone){
 if(typeof input!=='string'||!/^(19\d{2}|20\d{2}|2100)-\d\d-\d\dT\d\d:\d\d$/.test(input))throw error('zoneInvalid');
 const p=input.split(/[-T:]/).map(Number);p.push(0);const target=partsEpoch(p);
 if(!Number.isFinite(target))throw error('zoneInvalid');
 const chk=new Date(target);if([chk.getUTCFullYear(),chk.getUTCMonth()+1,chk.getUTCDate(),chk.getUTCHours(),chk.getUTCMinutes()].some((v,i)=>v!==p[i]))throw error('zoneInvalid');
 // Offset samples cover the 36-hour window around the wall-clock guess;
 // collect distinct offsets before/after DST jumps, then verify each candidate.
 let offsets=new Set();
 try{
  for(let hour=-36;hour<=36;hour+=3){const ms=target+hour*3600e3;offsets.add(partsEpoch(wallParts(ms,zone))-ms);}
 }catch{throw error('zoneInvalid');}
 const result=[...offsets].map(off=>target-off).filter(ms=>wallParts(ms,zone).every((v,i)=>v===p[i]));
 return [...new Set(result)].sort((a,b)=>a-b);
}
function convertTime(input,from,to){
 let candidates;try{new Intl.DateTimeFormat('en',{timeZone:to});candidates=localCandidates(input,from);}catch(e){throw error(e.code||'zoneInvalid');}
 if(!candidates.length)throw error('zoneMissing');
 return candidates.map(ms=>({ms,utc:new Date(ms).toISOString(),destination:wallParts(ms,to)}));
}
const tracking=new Set(['gclid','dclid','fbclid','msclkid','ttclid','yclid','igshid','mc_cid','mc_eid','_hsenc','_hsmi','mkt_tok','vero_id','gbraid','wbraid']);
function cleanLink(input){
 if(typeof input!=='string'||input.length>16000)throw error('linkInvalid');
 const raw=input.trim();let u;
 try{u=new URL(raw);}catch{throw error('linkInvalid');}
 if(!/^https?:\/\//i.test(raw)||!['http:','https:'].includes(u.protocol)||!u.hostname||u.username||u.password||/\s/.test(raw))throw error('linkInvalid');
 const qm=raw.indexOf('?'),hash=raw.indexOf('#');if(qm<0||(hash>=0&&hash<qm))return {url:raw,removed:[]};
 const query=raw.slice(qm+1,hash<0?raw.length:hash);const segments=query.split('&');
 const key=s=>{try{return decodeURIComponent(s.split('=')[0].replace(/\+/g,' ')).toLowerCase();}catch{return '';}};
 const keys=segments.map(key);
 if(keys.some(k=>/(^|[-_])(?:sig|signature|token|auth|expires|credential|session|policy)(?:$|[-_])/.test(k)||/^x-(?:amz|goog)-/.test(k)||['key-pair-id','s','hmac'].includes(k)))throw error('linkSigned');
 const kept=[],removed=[];
 for(let i=0;i<segments.length;i++){const k=keys[i];if(k.startsWith('utm_')||tracking.has(k))removed.push(k);else kept.push(segments[i]);}
 if(!removed.length)return {url:raw,removed};
 const result=raw.slice(0,qm)+(kept.length?'?'+kept.join('&'):'')+(hash>=0?raw.slice(hash):'');
 return {url:result,removed};
}
function median(v){const a=v.slice().sort((x,y)=>x-y);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2:null;}
function mbps(samples){const b=samples.reduce((n,s)=>n+s.bytes,0),ms=samples.reduce((n,s)=>n+s.ms,0);return b>0&&ms>0?b*8/ms/1000:null;}
function nonce(){return Date.now().toString(36)+Math.random().toString(36).slice(2);}
async function request(url,options,signal,consumer,timeout=12000){
 const controller=new AbortController(),abort=()=>controller.abort();
 if(signal?.aborted)throw error('speedCancelled');
 signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,timeout);
 try{
  const start=performance.now();
  const response=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',...options,signal:controller.signal});
  if(!response.ok)throw error('unavailable');
  const headersAt=performance.now();
  const value=await consumer(response);
  return {value,ms:performance.now()-start,headerMs:headersAt-start};
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
async function download(size,signal){
 const result=await request('https://speed.cloudflare.com/__down?bytes='+size+'&id='+nonce(),{},signal,async r=>{
  if(!r.body)throw error('unavailable');
  const reader=r.body.getReader();let bytes=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>size){await reader.cancel();throw error('unavailable');}}}
  finally{reader.releaseLock();}
  if(bytes!==size)throw error('unavailable');return bytes;
 });
 return {bytes:result.value,ms:result.ms,headerMs:result.headerMs};
}
function makePayload(size){const data=new Uint8Array(size);for(let i=0;i<size;i+=65536)crypto.getRandomValues(data.subarray(i,Math.min(i+65536,size)));return data;}
async function upload(size,signal){
 const data=makePayload(size);
 const result=await request('https://speed.cloudflare.com/__up?'+nonce(),{method:'POST',headers:{'Content-Type':'text/plain'},body:data},signal,async r=>{
  // Require the provider's documented uploaded-byte count; never fake success.
  if(Number(r.headers.get('cf-meta-upload-bytes'))!==size)throw error('unavailable');
  if(r.body)await r.body.cancel();return size;
 });
 return {bytes:result.value,ms:result.ms};
}
async function measureSpeed(signal,progress=()=>{}){
 const lat=[],down=[],up=[],fail=[];
 const cancelled=()=>{if(signal?.aborted)throw error('speedCancelled');};
 async function series(kind,sizes,fn,arr){progress(kind);for(const size of sizes){
   cancelled();try{const v=await fn(size,signal);if(v.ms>0)arr.push(v);if(v.ms>2500)break;}catch(e){cancelled();fail.push(kind);break;}
 }}
 progress('speedLatency');
 // Warm-up connection excluded. The following four one-byte requests measure HTTP RTT.
 try{await download(1,signal);}catch(e){cancelled();}
 for(let i=0;i<4;i++){cancelled();try{const v=await download(1,signal);if(v.headerMs>0)lat.push(v.headerMs);}catch(e){cancelled();fail.push('speedLatency');break;}}
 await series('speedDownload',[mib,3*mib,4*mib],download,down);
 await series('speedUpload',[mib,2*mib,3*mib],upload,up);
 cancelled();return {latency:median(lat),download:mbps(down),upload:mbps(up),failure:fail,bytes:down.reduce((s,x)=>s+x.bytes,0)+up.reduce((s,x)=>s+x.bytes,0)};
}
async function getRate(from,to,signal){
 if(!code(from)||!code(to)||from===to)throw error('currencyInvalid');
 const result=await request('https://api.frankfurter.dev/v2/rate/'+from.toLowerCase()+'/'+to.toLowerCase(),{},signal,async r=>r.json());
 return readRate(result.value,from,to);
}
return {validateCurrency,readRate,convertTime,localCandidates,wallParts,cleanLink,median,mbps,measureSpeed,getRate};
});

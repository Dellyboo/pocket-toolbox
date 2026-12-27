/* BOXA Media Converter. All decoded data remains in this browser. */
(function(){
'use strict';
if(!document.getElementById('media')) return;
const root=document.getElementById('media'), $=id=>document.getElementById('boxaMedia'+id);
const script=document.currentScript, base=new URL('.',script?.src||document.baseURI), vendor=new URL('vendor/media/',base);
const limits=Object.freeze({bytes:50*1024*1024,audioSeconds:120,gifSeconds:12,gifSourceSeconds:600,maxSourcePixels:4096*4096});
const labels=window.BoxaMediaLabels;
let locale='en', statusKey='', statusArgs={}, active=null, resultURL=null, lamePromise=null, gifPromise=null;
function message(key,args={}){const m=labels[locale]?.[key]??labels.en[key]??key;return m.replace(/\{(\w+)\}/g,(_,n)=>String(args[n]??''));}
function setStatus(key,args={}){statusKey=key;statusArgs=args;$('Status').textContent=key?message(key,args):'';}
function setLocale(raw){locale=labels[raw]?raw:'en';root.querySelectorAll('[data-media-t]').forEach(e=>e.textContent=message(e.dataset.mediaT));root.querySelectorAll('[data-media-aria]').forEach(e=>e.setAttribute('aria-label',message(e.dataset.mediaAria)));setStatus(statusKey,statusArgs);}
function clearResult(){if(resultURL)URL.revokeObjectURL(resultURL);resultURL=null;$('Download').hidden=true;$('Download').removeAttribute('href');$('Download').removeAttribute('download');}
function render(){const busy=!!active, gif=$('Mode').value==='gif';$('GifOptions').hidden=!gif;$('Convert').disabled=busy||!$('File').files.length;$('Cancel').disabled=!busy;for(const n of ['File','Mode','Start','Length','Size','Fps'])$(n).disabled=busy;}
function fail(key){throw Object.assign(new Error(key),{key});}
function check(job){if(job.cancelled||active!==job)fail('cancelled');}
function yieldUI(){return new Promise(resolve=>setTimeout(resolve,0));}
function progress(job,value,key){check(job);$('Progress').hidden=false;$('Progress').value=Math.min(100,Math.max(0,Math.round(value)));if(key)setStatus(key,{n:$('Progress').value});}
function waitMedia(el,event,job,ms=15000){
 return new Promise((resolve,reject)=>{
  let done=false,timer=0;
  const clean=()=>{clearTimeout(timer);el.removeEventListener(event,success);el.removeEventListener('error',failure);job.abort.signal.removeEventListener('abort',cancel);};
  const settle=(error)=>{if(done)return;done=true;clean();error?reject(error):resolve();};
  const success=()=>settle(null),failure=()=>settle(Object.assign(new Error('unsupported'),{key:'unsupported'})),cancel=()=>settle(Object.assign(new Error('cancelled'),{key:'cancelled'}));
  el.addEventListener(event,success,{once:true});el.addEventListener('error',failure,{once:true});job.abort.signal.addEventListener('abort',cancel,{once:true});timer=setTimeout(failure,ms);
  if(job.cancelled)cancel();
 });
}
async function readMetadata(file,job){
 const video=document.createElement('video'); video.preload='auto';video.muted=true;video.playsInline=true;
 const url=URL.createObjectURL(file);
 job.video=video;job.sourceURL=url;
 const ready=waitMedia(video,'loadedmetadata',job);video.src=url;video.load();await ready;check(job);
 const duration=video.duration;if(!Number.isFinite(duration)||duration<=0)fail('unsupported');
 if(video.videoWidth*video.videoHeight>limits.maxSourcePixels)fail('dimensions');
 return video;
}
function cleanupSource(job){if(job.video){job.video.pause();job.video.removeAttribute('src');job.video.load();job.video=null;}if(job.sourceURL){URL.revokeObjectURL(job.sourceURL);job.sourceURL=null;}}
function loadLame(){
 if(window.lamejs?.Mp3Encoder)return Promise.resolve(window.lamejs);
 if(lamePromise)return lamePromise;
 lamePromise=new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=new URL('lame-1.2.1.min.js',vendor).href;
  el.onload=()=>window.lamejs?.Mp3Encoder?resolve(window.lamejs):reject(new Error('encoder'));
  el.onerror=()=>reject(new Error('encoder'));document.head.append(el);
 }).catch(e=>{lamePromise=null;throw Object.assign(e,{key:'encoder'});});
 return lamePromise;
}
function loadGif(){if(!gifPromise)gifPromise=import(new URL('gifenc-1.0.3.esm.js',vendor).href).catch(e=>{gifPromise=null;throw Object.assign(e,{key:'encoder'});});return gifPromise;}
async function getAudio(file,video,job){
 if(video.duration>limits.audioSeconds)fail('audioLimit');
 if(!window.OfflineAudioContext&&!window.webkitOfflineAudioContext)fail('unsupported');
 progress(job,4,'decoding');
 let audio;
 try{const bytes=await file.arrayBuffer();check(job);const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 audio=await new Offline(2,1,44100).decodeAudioData(bytes);}
 catch(e){check(job);fail('noAudio');}
 check(job); if(!audio||!audio.length||audio.duration>limits.audioSeconds+0.1)fail('audioLimit');
 if(audio.numberOfChannels<1||audio.numberOfChannels>2)fail('channels');
 return audio;
}
function sampleToPCM(n){const x=Math.max(-1,Math.min(1,Number.isFinite(n)?n:0));return x<0?Math.round(x*32768):Math.round(x*32767);}
function pcmChunk(channel,from,end){const a=new Int16Array(end-from);for(let i=from;i<end;i++)a[i-from]=sampleToPCM(channel[i]);return a;}
async function makeMP3(audio,job){
 const lame=await loadLame();check(job);
 const n=audio.numberOfChannels, rate=audio.sampleRate;
 if(rate!==44100)fail('unsupported');
 const enc=new lame.Mp3Encoder(n,rate,128),left=audio.getChannelData(0),right=n===2?audio.getChannelData(1):null,pieces=[],step=1152;
 for(let from=0,index=0;from<audio.length;from+=step,index++){
  check(job);const end=Math.min(from+step,audio.length),l=pcmChunk(left,from,end),r=right?pcmChunk(right,from,end):null;
  const chunk=right?enc.encodeBuffer(l,r):enc.encodeBuffer(l);
  if(chunk.length)pieces.push(new Int8Array(chunk));
  if(index%24===0){progress(job,10+85*end/audio.length,'encoding');await yieldUI();}
 }
 check(job);const final=enc.flush();if(final.length)pieces.push(new Int8Array(final));if(!pieces.length)fail('encodingError');
 return new Blob(pieces,{type:'audio/mpeg'});
}
async function makeWav(audio,job){
 const n=audio.numberOfChannels,rate=audio.sampleRate,len=audio.length,buffer=new ArrayBuffer(44+len*n*2),d=new DataView(buffer);
 const str=(pos,s)=>{for(let k=0;k<s.length;k++)d.setUint8(pos+k,s.charCodeAt(k));};
 str(0,'RIFF');d.setUint32(4,36+len*n*2,true);str(8,'WAVE');str(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,n,true);d.setUint32(24,rate,true);d.setUint32(28,rate*n*2,true);d.setUint16(32,n*2,true);d.setUint16(34,16,true);str(36,'data');d.setUint32(40,len*n*2,true);
 const channels=Array.from({length:n},(_,i)=>audio.getChannelData(i));
 for(let start=0;start<len;start+=65536){
  check(job);const end=Math.min(start+65536,len);
  for(let i=start;i<end;i++)for(let c=0;c<n;c++)d.setInt16(44+(i*n+c)*2,sampleToPCM(channels[c][i]),true);
  progress(job,10+85*end/len,'encoding');await yieldUI();
 }
 return new Blob([buffer],{type:'audio/wav'});
}
async function seekFrame(video,time,job){
 check(job);
 if(!Number.isFinite(time)||time<0||time>=video.duration)fail('invalid');
 if(Math.abs(video.currentTime-time)<0.0001){if(video.readyState<2)await waitMedia(video,'loadeddata',job,15000);check(job);return;}
 const waiting=waitMedia(video,'seeked',job,15000);video.currentTime=time;await waiting;check(job);
 if(video.readyState<2){await waitMedia(video,'loadeddata',job,15000);check(job);}
}
async function makeGif(video,job){
 if(!video.videoWidth||!video.videoHeight)fail('noVideo');
 if(video.duration>limits.gifSourceSeconds)fail('gifSourceLimit');
 const start=Number($('Start').value),requested=Number($('Length').value),side=Number($('Size').value),fps=Number($('Fps').value);
 if(!Number.isFinite(start)||start<0||start>=video.duration||!Number.isFinite(requested)||requested<0.5||requested>limits.gifSeconds||![240,360,480].includes(side)||![6,8,10].includes(fps))fail('invalid');
 const duration=Math.min(requested,video.duration-start), frames=Math.max(1,Math.ceil(duration*fps)),scale=Math.min(1,side/Math.max(video.videoWidth,video.videoHeight)),width=Math.max(1,Math.round(video.videoWidth*scale)),height=Math.max(1,Math.round(video.videoHeight*scale));
 if(frames>120)fail('invalid');
 const lib=await loadGif();check(job);
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)fail('unsupported');
 const gif=lib.GIFEncoder();
 for(let i=0;i<frames;i++){
  check(job);const at=Math.min(start+i/fps,video.duration-0.000001);
  await seekFrame(video,Math.max(0,at),job);ctx.drawImage(video,0,0,width,height);
  const rgba=ctx.getImageData(0,0,width,height).data;const palette=lib.quantize(rgba,256),indexed=lib.applyPalette(rgba,palette);
  const remaining=Math.max(10,Math.round((duration-i/fps)*1000));const delay=Math.min(Math.round(1000/fps),remaining);
  gif.writeFrame(indexed,width,height,{palette,delay,repeat:0});
  progress(job,8+87*(i+1)/frames,'rendering');await yieldUI();
 }
 gif.finish();const bytes=gif.bytes();if(!bytes?.length)fail('encodingError');return new Blob([bytes],{type:'image/gif'});
}
function finishResult(blob,extension,source){
 if(!blob.size)fail('encodingError');
 clearResult();resultURL=URL.createObjectURL(blob);
 const basename=(source.name||'boxa-media').replace(/\.[^.]{1,12}$/,'').replace(/[^\p{L}\p{N}._ -]/gu,'_').slice(0,100)||'boxa-media';
 $('Download').href=resultURL;$('Download').download=basename+'.'+extension;$('Download').hidden=false;
 const size=blob.size>=1048576?(blob.size/1048576).toFixed(2)+' MiB':Math.max(1,Math.round(blob.size/1024))+' KiB';
 setStatus('ready',{size});$('Progress').value=100;
}
async function convert(){
 if(active)return;
 const file=$('File').files[0],mode=$('Mode').value;if(!file)return;
 clearResult();setStatus('');$('Progress').hidden=true;$('Progress').value=0;
 if(!file.size||file.size>limits.bytes){setStatus('fileLimit');return;}
 const job={cancelled:false,abort:new AbortController(),video:null,sourceURL:null};active=job;render();
 try{progress(job,1,'reading');const video=await readMetadata(file,job); check(job);
 let blob;if(mode==='gif'){blob=await makeGif(video,job);}
 else if(mode==='mp3'||mode==='wav'){
  const audio=await getAudio(file,video,job);blob=mode==='mp3'?await makeMP3(audio,job):await makeWav(audio,job);
 }else fail('invalid');
 check(job);finishResult(blob,mode,file);
 }catch(e){clearResult();$('Progress').hidden=true;setStatus(job.cancelled||e?.key==='cancelled'?'cancelled':e?.key&&labels.en[e.key]?e.key:'encodingError');}
 finally{cleanupSource(job);if(active===job)active=null;render();}
}
function onChange(){if(active)return;clearResult();$('Progress').hidden=true;$('Progress').value=0;setStatus('');render();}
for(const n of ['File','Mode','Start','Length','Size','Fps'])$(n).addEventListener('change',onChange);
$('Convert').addEventListener('click',convert);
$('Cancel').addEventListener('click',()=>{if(!active)return;active.cancelled=true;active.abort.abort();$('Cancel').disabled=true;setStatus('cancelling');});
window.addEventListener('pagehide',()=>{if(active){active.cancelled=true;active.abort.abort();}clearResult();});
const observer=new MutationObserver(()=>setLocale(document.documentElement.lang));
observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.BoxaMedia=Object.freeze({setLocale,limits});
setLocale(document.documentElement.lang);render();
})();

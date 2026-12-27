'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else{root.BoxaTextQr=api;api.init(root.document,root.BoxaTqLocales);}})(typeof globalThis==='undefined'?this:globalThis,function(){
const byteLength=s=>new TextEncoder().encode(s).length;
const MAX=100000;
const localeOf=doc=>doc.documentElement.lang||'en';
function segments(text,lang,granularity){
 if(typeof Intl.Segmenter==='function') return Array.from(new Intl.Segmenter(lang,{granularity}).segment(text));
 if(granularity==='sentence')return text.split(/(?<=[.!?。！？])\s*/u).map(segment=>({segment}));
 return text.split(/([^\p{L}\p{N}\p{M}]+)/u).map(segment=>({segment,isWordLike:/[\p{L}\p{N}]/u.test(segment)}));
}
function initialCase(text,lang){return text.replace(/\p{L}\p{M}*/u,initial=>initial.toLocaleUpperCase(lang));}
function changeCase(text,mode,lang='en'){
 if(mode==='upper')return text.toLocaleUpperCase(lang);
 if(mode==='lower')return text.toLocaleLowerCase(lang);
 if(mode==='title')return segments(text.toLocaleLowerCase(lang),lang,'word').map(({segment,isWordLike})=>isWordLike?initialCase(segment,lang):segment).join('');
 if(mode==='sentence')return segments(text.toLocaleLowerCase(lang),lang,'sentence').map(({segment})=>initialCase(segment,lang)).join('').replace(/([.!?。！？؟।]\s+|[。！？؟।]|\n\s*)(\p{L}\p{M}*)/gu,(_,prefix,first)=>prefix+first.toLocaleUpperCase(lang));
 throw new Error('caseMode');
}
function tokens(text,lang){return segments(text.normalize('NFKC').toLocaleLowerCase(lang),lang,'word').filter(x=>x.isWordLike===true).map(x=>x.segment);}
function similarity(a,b,lang='en'){
 if(a.length>MAX||b.length>MAX)throw new Error('tooLongText');
 const aa=tokens(a,lang),bb=tokens(b,lang);
 if(!aa.length||!bb.length)throw new Error('emptyText');
 const freq=new Map();for(const s of aa)freq.set(s,(freq.get(s)||0)+1);
 let common=0;for(const s of bb){const n=freq.get(s)||0;if(n){common++;freq.set(s,n-1);}}
 return {common,a:aa.length,b:bb.length,score:2*common/(aa.length+bb.length)};
}
function wifiEscape(s){return s.replace(/[\\;,:"]/g,'\\$&');}
function wifiPayload(ssid,auth,password,hidden){
 if(!ssid||byteLength(ssid)>32||/[\u0000-\u001F\u007F]/u.test(ssid)||!['WPA','WEP','nopass'].includes(auth)||((auth!=='nopass')&&(!password||/[\u0000-\u001F\u007F]/u.test(password))))throw new Error('wifiInvalid');
 return 'WIFI:T:'+auth+';S:'+wifiEscape(ssid)+';'+(auth==='nopass'?'':'P:'+wifiEscape(password)+';')+(hidden?'H:true;':'')+';';
}
function vcardEscape(s){return s.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,'\\$&');}
function vcardPayload({given='',family='',phone='',email='',org=''}) {
 const name=[given.trim(),family.trim()].filter(Boolean).join(' ');
 if(!name)throw new Error('contactInvalid');
 if([phone,email].some(s=>/[\r\n\u0000-\u001F\u007F]/u.test(s)))throw new Error('contactInvalid');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email))throw new Error('contactInvalid');
 const lines=['BEGIN:VCARD','VERSION:3.0','N:'+vcardEscape(family.trim())+';'+vcardEscape(given.trim())+';;;','FN:'+vcardEscape(name)];
 if(phone.trim())lines.push('TEL;TYPE=CELL:'+vcardEscape(phone.trim()));
 if(email.trim())lines.push('EMAIL;TYPE=INTERNET:'+vcardEscape(email.trim()));
 if(org.trim())lines.push('ORG:'+vcardEscape(org.trim()));
 return lines.concat('END:VCARD').join('\r\n')+'\r\n';
}
function menuPayload(s){try{const u=new URL(s.trim());if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname)throw Error();return u.href;}catch{throw new Error('urlInvalid');}}
function renderQr(value,canvas,qrcode){
 if(!value.trim())throw new Error('qrEmpty');
 if(byteLength(value)>500)throw new Error('qrTooLong');
 qrcode.stringToBytes=text=>Array.from(new TextEncoder().encode(text));
 const qr=qrcode(0,'M');qr.addData(value,'Byte');qr.make();
 const n=qr.getModuleCount(),scale=Math.max(4,Math.floor(640/(n+8)));canvas.width=canvas.height=(n+8)*scale;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);
}
function init(doc,dictionary){
 const $=id=>doc.getElementById(id),dict=()=>dictionary[localeOf(doc)]||dictionary.en,tr=key=>dict()[key]||dictionary.en[key]||key;
 if(!doc||!dictionary||!$('tqQrMode')||!$('tqCompareBtn'))return;
 let result=null,compareError='',qrMessage='';
 const fmt=v=>new Intl.NumberFormat(localeOf(doc)).format(v),percent=v=>new Intl.NumberFormat(localeOf(doc),{style:'percent',maximumFractionDigits:1}).format(v);
 function setResult(){const el=$('tqCompareResult');el.textContent=compareError?tr(compareError):result?tr('overlap')+': '+percent(result.score)+'\n'+tr('matched')+': '+fmt(result.common)+' · '+tr('firstWords')+': '+fmt(result.a)+' · '+tr('secondWords')+': '+fmt(result.b):'';}
 function localize(){doc.querySelectorAll('[data-tq]').forEach(e=>e.textContent=tr(e.dataset.tq));setResult();if($('tqQrMode').value!=='text'&&qrMessage)$('qrStatus').textContent=tr(qrMessage);}
 function clearResult(){result=null;compareError='';setResult();}
 function resetQr(){qrMessage='';$('qrCanvas').hidden=true;$('qrDownload').disabled=true;$('qrStatus').textContent='';const c=$('qrCanvas');c.getContext('2d')?.clearRect(0,0,c.width,c.height);}
 function authMode(){const open=$('tqAuth').value==='nopass';$('tqPassLabel').hidden=open;if(open)$('tqWifiPassword').value='';}
 function selectMode(){const mode=$('tqQrMode').value;$('qrInput').closest('label').hidden=mode!=='text';for(const [name,id] of [['menu','tqMenuFields'],['wifi','tqWifiFields'],['contact','tqContactFields']])$(id).hidden=mode!==name;if(mode!=='wifi')$('tqWifiPassword').value='';authMode();resetQr();}
 doc.querySelectorAll('[data-case]').forEach(btn=>btn.addEventListener('click',()=>{const text=$('textInput');text.value=changeCase(text.value,btn.dataset.case,localeOf(doc));text.dispatchEvent(new Event('input',{bubbles:true}));}));
 $('textInput').addEventListener('input',clearResult);$('tqCompareInput').addEventListener('input',clearResult);
 $('clean').addEventListener('click',clearResult);$('clear').addEventListener('click',clearResult);
 $('tqCompareBtn').addEventListener('click',()=>{try{result=similarity($('textInput').value,$('tqCompareInput').value,localeOf(doc));compareError='';}catch(e){result=null;compareError=e.message==='tooLongText'?'tooLongText':'emptyText';}setResult();});
 $('tqCompareClear').addEventListener('click',()=>{$('tqCompareInput').value='';clearResult();});
 $('tqQrMode').addEventListener('change',selectMode);$('tqAuth').addEventListener('change',authMode);
 $('tqQrModes').addEventListener('input',resetQr);$('tqQrModes').addEventListener('change',resetQr);
 $('qrGenerate').addEventListener('click',e=>{
 const mode=$('tqQrMode').value;if(mode==='text')return;
 e.stopImmediatePropagation();resetQr();
 try{let payload;
 if(mode==='menu')payload=menuPayload($('tqMenuUrl').value);
 else if(mode==='wifi')payload=wifiPayload($('tqSsid').value,$('tqAuth').value,$('tqWifiPassword').value,$('tqHidden').checked);
 else payload=vcardPayload({given:$('tqGiven').value,family:$('tqFamily').value,phone:$('tqPhone').value,email:$('tqEmail').value,org:$('tqOrg').value});
 renderQr(payload,$('qrCanvas'),qrcode);$('qrCanvas').hidden=false;$('qrDownload').disabled=false;qrMessage='qrDone';
 }catch(err){qrMessage=['wifiInvalid','contactInvalid','urlInvalid','qrTooLong'].includes(err.message)?err.message:'qrFailed';}
 $('qrStatus').textContent=tr(qrMessage);
 },true);
 new MutationObserver(localize).observe(doc.documentElement,{attributes:true,attributeFilter:['lang']});
 selectMode();localize();
}
return {changeCase,similarity,wifiPayload,vcardPayload,menuPayload,renderQr,init};
});

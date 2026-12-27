'use strict';
(()=>{
const $=s=>document.getElementById(s),localeKey='pocket-toolbox.language' /* keep previous manual preference */;
let locale='en',image=null,previewUrl=null,localeSetting='auto';
const entryTool=document.body.dataset.entryTool||'',entryTitle=document.title;
const seoLabels=[...document.querySelectorAll('[data-seo-label]')].map(e=>[e,e.textContent]);
const languages=BoxaLocales.languages;
// Relevant, optional paid upgrade; no checkout embed, tracking or blocking of free tools.
for(const id of ['image','compress']){
 const panel=document.getElementById(id);
 if(!panel)continue;
 const aside=document.createElement('aside');aside.className='pro-context';
 const copy=document.createElement('div');
 const title=document.createElement('strong');title.dataset.t='proPreviewBatch';
 const price=document.createElement('span');price.dataset.t='proPreviewPrice';
 copy.append(title,price);
 const link=document.createElement('a');link.href='https://duvetdreams4.gumroad.com/l/ebdnib';link.target='_blank';link.rel='noopener noreferrer';link.dataset.t='proPreviewProductLink';
 aside.append(copy,link);panel.append(aside);
}

const t=key=>BoxaLocales.catalog[locale].phrases[key]??BoxaLocales.catalog.en.phrases[key]??key;
function storedPreference(){try{const saved=localStorage.getItem(localeKey);return languages[saved]?saved:'auto';}catch{return'auto';}}
function preferred(){return BoxaLocales.resolve(navigator.languages?.length?navigator.languages:[navigator.language]);}
function switchLang(setting,save=false){localeSetting=languages[setting]?setting:'auto';locale=localeSetting==='auto'?preferred():localeSetting;const dict=BoxaLocales.catalog[locale];document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=dict.ui[e.dataset.t]??BoxaLocales.catalog.en.ui[e.dataset.t]??e.textContent;});document.querySelectorAll('[data-alt]').forEach(e=>{e.alt=dict.ui[e.dataset.alt]??BoxaLocales.catalog.en.ui[e.dataset.alt]??e.alt;});$('locale').value=localeSetting;$('locale').setAttribute('aria-label',dict.ui.language);if(entryTool){document.title=locale==='en'?entryTitle:dict.ui[entryTool]+' | BOXA Toolbox';}else{document.title='BOXA Toolbox — '+t('titleSuffix');document.querySelector('meta[name=description]').content='BOXA Toolbox — '+t('description');}for(const [e,label] of seoLabels)e.textContent=locale==='en'?label:(dict.ui[e.dataset.seoLabel]??label);document.querySelectorAll('.tool-guide').forEach(e=>e.hidden=locale!=='en');document.querySelector('#tools').setAttribute('aria-label',t('toolsLabel'));document.querySelector('.tool-nav').setAttribute('aria-label',t('toolSelection'));if(save)try{if(localeSetting==='auto')localStorage.removeItem(localeKey);else localStorage.setItem(localeKey,localeSetting);}catch{}document.querySelectorAll('#image .status,#text .status,#password .status,#qr .status,#timer .status,#compress .status,#bill .status,#pdf .status').forEach(e=>e.textContent='');renderToolModes();textCount();calc();checkContrast();updateDates();renderTimer();$('qrCanvas').setAttribute('aria-label',t('qrAlt'));updatePercentage();updateBill();renderPdf();}
for(const [code,name] of Object.entries(languages)){const option=new Option(name,code);option.lang=code;$('locale').add(option);}
$('locale').addEventListener('change',()=>switchLang($('locale').value,true));window.addEventListener('languagechange',()=>{if(localeSetting==='auto')switchLang('auto');});
const mainNav=document.querySelector('.tool-nav'),modes=$('toolModes');
const panels=[...document.querySelectorAll('#tools article.panel[id]')];
const groups=BoxaGroups.available(panels.map(p=>p.id));
let activeTool=entryTool||'image';
const ui=key=>BoxaLocales.catalog[locale].ui[key]??BoxaLocales.catalog.en.ui[key]??key;
function renderToolModes(){
  const group=BoxaGroups.resolve(groups,activeTool);
  if(entryTool||!group){modes.hidden=true;return;}
  modes.replaceChildren();
  const switcher=document.createElement('div');
  switcher.className='mode-switcher';switcher.setAttribute('role','group');switcher.setAttribute('aria-label',ui('modeLabel'));
  for(const id of group.members){
    const button=document.createElement('button');
    button.type='button';button.dataset.subtool=id;button.textContent=ui(id);
    button.setAttribute('aria-pressed',String(id===activeTool));
    button.addEventListener('click',()=>selectTool(id,false));switcher.append(button);
  }
  if(group.members.length>1)modes.append(switcher);
  const back=document.createElement('a');back.href='#tools';back.className='all-tools-link';back.textContent='↑ '+ui('allTools');
  modes.append(back);modes.hidden=false;
}
function activateTool(id){
  const group=BoxaGroups.resolve(groups,id);if(!group)return false;
  activeTool=id;
  for(const panel of panels)panel.hidden=panel.id!==id;
  for(const button of mainNav.querySelectorAll('[data-tool]'))button.setAttribute('aria-pressed',String(button.dataset.tool===group.id));
  renderToolModes();return true;
}
function selectTool(id,scroll){
  if(!activateTool(id))return;
  const hash='#'+id;
  if(window.location.hash!==hash){try{window.history.pushState(null,'',hash);}catch{window.location.hash=hash;}}
  if(scroll&&modes.getBoundingClientRect().top>window.innerHeight-100)modes.scrollIntoView({block:'start'});
}
function syncToolFromLocation(){
  const id=window.location.hash.slice(1);
  if(entryTool)activateTool(entryTool);
  else if(!id)activateTool('image');
  else activateTool(id);
}
const icons={};
for(const group of groups){
  const button=document.createElement('button');button.type='button';button.dataset.tool=group.id;button.setAttribute('aria-pressed','false');
  const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent=group.icon;
  const label=document.createElement('strong');label.dataset.t=group.label;label.textContent=ui(group.label);button.append(icon,label);
  button.addEventListener('click',()=>selectTool(group.id,true));mainNav.append(button);
}
window.addEventListener('hashchange',syncToolFromLocation);
window.addEventListener('popstate',syncToolFromLocation);
syncToolFromLocation();
if(!entryTool&&!BoxaGroups.resolve(groups,window.location.hash.slice(1)))activateTool('image');
function textCount(){const stats=Pocket.counts($('textInput').value,locale);Object.entries(stats).forEach(([k,v])=>$(k).textContent=v);}
$('textInput').addEventListener('input',textCount);$('clean').addEventListener('click',()=>{$('textInput').value=Pocket.clean($('textInput').value);textCount();});$('clear').addEventListener('click',()=>{$('textInput').value='';textCount();});
async function copy(id,status){try{await navigator.clipboard.writeText($(id).value);$(status).textContent=t('copied');}catch{$(id).select();$(status).textContent=t('copyFail');}}
$('copyText').addEventListener('click',()=>copy('textInput','textStatus'));$('copyPassword').addEventListener('click',()=>copy('passwordOutput','passwordStatus'));
$('length').addEventListener('input',()=>{$('lengthValue').textContent=$('length').value;});
$('generate').addEventListener('click',()=>{try{$('passwordOutput').value=Pocket.password(Number($('length').value),{upper:$('upper').checked,numbers:$('numbers').checked,symbols:$('symbols').checked},crypto);$('passwordStatus').textContent='';}catch{$('passwordStatus').textContent=t('secure');}});
function units(){const category=$('category').value;for(const id of ['from','to'])$(id).replaceChildren(...Object.keys(Pocket.tables[category]).map(unit=>new Option(unit,unit)));$('to').selectedIndex=1;calc();}
function calc(){const result=Pocket.convert($('value').valueAsNumber,$('category').value,$('from').value,$('to').value);$('converted').textContent=Number.isFinite(result)?new Intl.NumberFormat(locale,{maximumSignificantDigits:10}).format(result)+' '+$('to').value:t('invalid');}
$('category').addEventListener('change',units);['value','from','to'].forEach(id=>$(id).addEventListener('input',calc));
function checkContrast(){const fg=$('foreground').value,bg=$('contrastBackground').value,r=Pocket.contrast(fg,bg);$('swatch').style.color=fg;$('swatch').style.backgroundColor=bg;$('ratio').textContent=r.toFixed(2)+' : 1';$('contrastChecks').replaceChildren(...[['normal',4.5],['large',3],['aaa',7]].map(([label,limit])=>{const li=document.createElement('li');li.textContent=(r>=limit?'✓ ':'✕ ')+t(label)+' — '+t(r>=limit?'pass':'fail');return li;}));}
['foreground','contrastBackground'].forEach(id=>$(id).addEventListener('input',checkContrast));
let loadVersion=0;
$('imageFile').addEventListener('change',async()=>{const version=++loadVersion;image=null;$('resize').disabled=true;$('preview').hidden=true;if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}const file=$('imageFile').files[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25*1024*1024){$('imageStatus').textContent=t('failed');return;}const url=URL.createObjectURL(file);try{const candidate=new Image();candidate.src=url;await candidate.decode();if(version!==loadVersion)return;image=candidate;const scale=Math.min(1,4096/Math.max(image.naturalWidth,image.naturalHeight));$('imageWidth').value=Math.max(1,Math.round(image.naturalWidth*scale));$('imageHeight').value=Math.max(1,Math.round(image.naturalHeight*scale));$('resize').disabled=false;$('imageStatus').textContent=t('loaded');}catch{if(version===loadVersion)$('imageStatus').textContent=t('failed');}finally{URL.revokeObjectURL(url);}});
for(const [changed,other] of [['imageWidth','imageHeight'],['imageHeight','imageWidth']])$(changed).addEventListener('input',()=>{if(image&&$('aspect').checked){const r=image.naturalWidth/image.naturalHeight;$(other).value=Math.max(1,Math.round(Number($(changed).value)*(changed==='imageWidth'?1/r:r)));}});
$('resize').addEventListener('click',()=>{const w=$('imageWidth').valueAsNumber,h=$('imageHeight').valueAsNumber;if(!image||![w,h].every(x=>Number.isInteger(x)&&x>=1&&x<=4096)){$('imageStatus').textContent=t('tooLarge');return;}const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');const type=$('imageFormat').value;if(type==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);}ctx.drawImage(image,0,0,w,h);canvas.toBlob(blob=>{if(!blob||blob.type!==type){$('imageStatus').textContent=t('notSupported');return;}if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(blob);$('preview').src=previewUrl;$('preview').hidden=false;const a=document.createElement('a');a.href=previewUrl;a.download='boxa-toolbox-'+w+'x'+h+'.'+({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[type]);a.click();$('imageStatus').textContent=t('download');},type,.88);});
// QR encoding and PNG rendering are entirely local. Explicit UTF-8 byte conversion.
$('qrInput').addEventListener('input',()=>{$('qrDownload').disabled=true;$('qrCanvas').hidden=true;$('qrStatus').textContent='';});
$('qrGenerate').addEventListener('click',()=>{const value=$('qrInput').value,bytes=new TextEncoder().encode(value);$('qrDownload').disabled=true;$('qrCanvas').hidden=true;if(!value.trim()){$('qrStatus').textContent=t('qrEmpty');return;}if(bytes.length>500){$('qrStatus').textContent=t('qrLong');return;}try{qrcode.stringToBytes=text=>Array.from(new TextEncoder().encode(text));const qr=qrcode(0,'M');qr.addData(value,'Byte');qr.make();const n=qr.getModuleCount(),scale=Math.max(4,Math.floor(640/(n+8))),canvas=$('qrCanvas');canvas.width=canvas.height=(n+8)*scale;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect((c+4)*scale,(r+4)*scale,scale,scale);canvas.hidden=false;$('qrDownload').disabled=false;$('qrStatus').textContent=t('qrReady');}catch{$('qrStatus').textContent=t('qrError');}});
$('qrDownload').addEventListener('click',()=>{$('qrCanvas').toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='boxa-toolbox-qr.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);},'image/png');});
function localToday(){const d=new Date();return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function updateDates(){const d=Pocket.dateDifference($('dateStart').value,$('dateEnd').value);if(!d){$('dateResult').textContent=t('dateInvalid');$('dateDetail').textContent='';return;}const f=n=>new Intl.NumberFormat(locale).format(n);$('dateResult').textContent=f(d.days)+' '+t('dateDays');$('dateDetail').textContent=f(d.weeks)+' '+t('dateWeeks')+' '+f(d.remainingDays)+' '+t('dateDays')+' · '+t('dateElapsed')+' '+f(d.years)+' '+t('dateYears')+' '+f(d.months)+' '+t('dateMonths')+' '+f(d.calendarDays)+' '+t('dateDays')+(d.reversed?' · '+t('dateReverse'):'');}
$('dateStart').value=$('dateEnd').value=localToday();['dateStart','dateEnd'].forEach(id=>$(id).addEventListener('input',updateDates));$('today').addEventListener('click',()=>{$('dateEnd').value=localToday();updateDates();});
let state={mode:'countdown',base:25*60000,startedAt:0,running:false,status:'timerReady'},ticker=null;
function timerNow(){return performance.now();}
function timerValue(){return Pocket.timerValue({...state,now:timerNow()});}
function renderTimer(){let value=timerValue();if(state.mode==='countdown'&&state.running&&value<=0){state={...state,base:0,running:false,status:'timerDone'};clearInterval(ticker);ticker=null;value=0;} $('clock').textContent=Pocket.formatTime(value,state.mode);if($('timerStatus').textContent!==t(state.status))$('timerStatus').textContent=t(state.status);$('timerStart').disabled=state.running;$('timerPause').disabled=!state.running;$('minutes').disabled=state.running||state.status==='timerPaused';$('seconds').disabled=$('minutes').disabled;$('minutesField').hidden=state.mode==='stopwatch';$('secondsField').hidden=state.mode==='stopwatch';}
function duration(){const m=$('minutes').valueAsNumber,s=$('seconds').valueAsNumber;return Number.isInteger(m)&&Number.isInteger(s)&&m>=0&&m<=999&&s>=0&&s<=59?(m*60+s)*1000:NaN;}
function resetTimer(){clearInterval(ticker);ticker=null;const mode=$('timerMode').value,d=duration();state={mode,base:mode==='countdown'&&Number.isFinite(d)?d:0,startedAt:0,running:false,status:'timerReady'};renderTimer();}
$('timerMode').addEventListener('change',resetTimer);['minutes','seconds'].forEach(id=>$(id).addEventListener('input',resetTimer));$('timerReset').addEventListener('click',resetTimer);
$('timerStart').addEventListener('click',()=>{if(state.running)return;if(state.status!=='timerPaused'){const d=duration();if(state.mode==='countdown'&&(!Number.isFinite(d)||d<=0)){state.status='timerInvalid';renderTimer();return;}state.base=state.mode==='countdown'?d:0;}state.startedAt=timerNow();state.running=true;state.status='timerRunning';ticker=setInterval(renderTimer,150);renderTimer();});
$('timerPause').addEventListener('click',()=>{if(!state.running)return;state.base=timerValue();state.running=false;state.status='timerPaused';clearInterval(ticker);ticker=null;renderTimer();});document.addEventListener('visibilitychange',renderTimer);
function updatePercentage(){const mode=$('percentMode').value,a=$('percentA').valueAsNumber,b=$('percentB').valueAsNumber,result=Pocket.percentage(mode,a,b);$('percentFormula').textContent={of:'A % × B',is:'A ÷ B × 100',change:'(B − A) ÷ |A| × 100'}[mode];$('percentOutput').textContent=Number.isFinite(result)?new Intl.NumberFormat(locale,{maximumSignificantDigits:12}).format(result)+(mode==='of'?'':' %'):t('invalidPercent');}
$('percentMode').addEventListener('change',updatePercentage);['percentA','percentB'].forEach(id=>$(id).addEventListener('input',updatePercentage));
function updateBill(){const bill=Pocket.splitBill($('billAmount').valueAsNumber,$('tipPercent').valueAsNumber,$('people').valueAsNumber);const format=new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2});for(const [id,k] of [['billTip','gratuity'],['billTotal','total'],['billPerson','each']])$(id).textContent=bill?format.format(bill[k]):'—';$('billStatus').textContent=bill?'':t('invalidBill');}
['billAmount','tipPercent','people'].forEach(id=>$(id).addEventListener('input',updateBill));
let compressImage=null,compressOriginal=0,compressVersion=0;
$('compressFile').addEventListener('change',async()=>{const version=++compressVersion;compressImage=null;compressOriginal=0;$('compressButton').disabled=true;$('compressStatus').textContent='';const file=$('compressFile').files[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25*1024*1024){$('compressStatus').textContent=t('failed');return;}const url=URL.createObjectURL(file);try{const candidate=new Image();candidate.src=url;await candidate.decode();if(version!==compressVersion)return;if(candidate.naturalWidth>4096||candidate.naturalHeight>4096){$('compressStatus').textContent=t('tooLarge');return;}compressImage=candidate;compressOriginal=file.size;$('compressButton').disabled=false;}catch{if(version===compressVersion)$('compressStatus').textContent=t('compressFailed');}finally{URL.revokeObjectURL(url);}});
$('compressButton').addEventListener('click',()=>{const quality=$('compressQuality').valueAsNumber;if(!compressImage||!Number.isInteger(quality)||quality<1||quality>100){$('compressStatus').textContent=t('invalid');return;}const version=compressVersion,original=compressOriginal,canvas=document.createElement('canvas'),type=$('compressFormat').value;canvas.width=compressImage.naturalWidth;canvas.height=compressImage.naturalHeight;const ctx=canvas.getContext('2d');if(type==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);}ctx.drawImage(compressImage,0,0);if(type==='image/png'&&quality<100){for(let y=0;y<canvas.height;y+=64){const d=ctx.getImageData(0,y,canvas.width,Math.min(64,canvas.height-y));Pocket.quantizePNG(d.data,quality);ctx.putImageData(d,0,y);}}canvas.toBlob(blob=>{if(version!==compressVersion)return;if(!blob||blob.type!==type){$('compressStatus').textContent=t('notSupported');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='boxa-toolbox-compressed.'+(type==='image/jpeg'?'jpg':type==='image/png'?'png':'webp');a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);const size=n=>new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(n/1024)+' KiB';$('compressStatus').textContent=t('compressReady')+' '+t('saving')+': '+size(original)+' → '+size(blob.size)+(blob.size>=original?' · '+t('compressNotSmaller'):'');},type,quality/100);});
// Local PDF Studio: only selected file objects remain in memory, with an explicit download.
let pdfFiles=[],pdfBusy=false,pdfUrl=null,pdfStatusKey='',pdfPages=0;
function releasePdf(){if(pdfUrl)URL.revokeObjectURL(pdfUrl);pdfUrl=null;pdfPages=0;}
function invalidatePdf(){releasePdf();pdfStatusKey='';}
function renderPdf(){
 const mode=$('pdfMode').value;
 $('pdfFiles').accept=mode==='images'?'image/jpeg,image/png,.jpg,.jpeg,.png':'application/pdf,.pdf';
 $('pdfFiles').multiple=mode!=='extract';
 $('pdfPagesWrap').hidden=mode!=='extract';
 $('pdfFiles').disabled=$('pdfMode').disabled=$('pdfRange').disabled=$('pdfClear').disabled=pdfBusy;
 $('pdfBuild').disabled=pdfBusy||pdfFiles.length<(mode==='merge'?2:1)||(mode==='extract'&&!$('pdfRange').value.trim());
 $('pdfList').setAttribute('aria-label',BoxaLocales.catalog[locale].ui.pdfSelected);
 $('pdfList').replaceChildren(...pdfFiles.map((file,index)=>{
  const li=document.createElement('li'),name=document.createElement('span'),actions=document.createElement('div');name.textContent=file.name;name.dir='auto';actions.className='pdf-file-actions';
  for(const [label,icon,disabled,move] of [['pdfUp','↑',index===0,()=>{[pdfFiles[index-1],pdfFiles[index]]=[pdfFiles[index],pdfFiles[index-1]];}],['pdfDown','↓',index===pdfFiles.length-1,()=>{[pdfFiles[index],pdfFiles[index+1]]=[pdfFiles[index+1],pdfFiles[index]];}],['pdfRemove','×',false,()=>pdfFiles.splice(index,1)]]){
   const button=document.createElement('button');button.type='button';button.textContent=icon;button.setAttribute('aria-label',t(label)+' '+file.name);button.title=t(label);button.disabled=pdfBusy||disabled;button.addEventListener('click',()=>{move();invalidatePdf();renderPdf();});actions.append(button);
  }
  li.append(name,actions);return li;
 }));
 $('pdfEmpty').hidden=pdfFiles.length>0;
 $('pdfStatus').textContent=pdfStatusKey?t(pdfStatusKey)+(pdfStatusKey==='pdfReady'?' '+new Intl.NumberFormat(locale).format(pdfPages)+' '+t('pdfPageCount'):''):'';
 $('pdfDownload').hidden=!pdfUrl;if(pdfUrl)$('pdfDownload').href=pdfUrl;else $('pdfDownload').removeAttribute('href');
}
function resetPdf(){pdfFiles=[];$('pdfFiles').value='';$('pdfRange').value='';invalidatePdf();renderPdf();}
$('pdfMode').addEventListener('change',resetPdf);$('pdfClear').addEventListener('click',resetPdf);
$('pdfRange').addEventListener('input',()=>{invalidatePdf();renderPdf();});
$('pdfFiles').addEventListener('change',()=>{
 const mode=$('pdfMode').value,added=[...$('pdfFiles').files];$('pdfFiles').value='';
 if(!added.length)return;
 const ok=mode==='images'?f=>/\.(png|jpe?g)$/i.test(f.name)||['image/jpeg','image/png'].includes(f.type):f=>/\.pdf$/i.test(f.name)||f.type==='application/pdf';
 const combined=mode==='extract'?added:[...pdfFiles,...added];
 invalidatePdf();
 if(!combined.every(ok)||combined.some(f=>!f.size)){pdfStatusKey='pdfInvalid';}
 else if(combined.length>BoxaPDF.limits.files||combined.reduce((n,f)=>n+f.size,0)>BoxaPDF.limits.bytes){pdfStatusKey='pdfLimit';}
 else {pdfFiles=combined;}
 renderPdf();
});
$('pdfBuild').addEventListener('click',async()=>{
 if(pdfBusy)return;invalidatePdf();pdfBusy=true;pdfStatusKey='pdfWorking';renderPdf();
 const mode=$('pdfMode').value,files=pdfFiles.slice(),range=$('pdfRange').value;
 try{
  await new Promise(resolve=>setTimeout(resolve,30));
  const result=await BoxaPDF.run(PDFLib,mode,files,range);
  pdfUrl=URL.createObjectURL(new Blob([result.bytes],{type:'application/pdf'}));pdfPages=result.pages;pdfStatusKey='pdfReady';
 }catch(e){pdfStatusKey=['pdfChoose','pdfLimit','pdfRangeError','pdfEncrypted','pdfInvalid','pdfImageSize'].includes(e?.code)?e.code:'pdfInvalid';}
 finally{pdfBusy=false;renderPdf();}
});

units();switchLang(storedPreference());
})();

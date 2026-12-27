(function(){
'use strict';
const core=window.BoxaConversions,locales=window.BoxaConversionLocales;if(!core||!locales)return;
const $=id=>document.getElementById(id);
const locale=()=>locales[document.documentElement.lang]?document.documentElement.lang:'en';
const t=(key,args={})=>String(locales[locale()][key]??locales.en[key]??key).replace(/\{([a-z]+)\}/g,(a,k)=>Object.hasOwn(args,k)?String(args[k]):a);
const fmt=(v,frac=2)=>new Intl.NumberFormat(locale(),{maximumFractionDigits:frac}).format(v);
const statuses=new Map();
function status(id,key,args={}){statuses.set(id,{key,args});if($(id))$(id).textContent=key?t(key,args):'';}
const speedConsent=$('cvSpeedConsent');let speedAbort=null,speedResult=null,speedStage='';
function speedOutput(){
 if(!$('speed'))return;
 $('cvDown').textContent=speedResult?.download!=null?fmt(speedResult.download)+' Mbps':'—';
 $('cvUp').textContent=speedResult?.upload!=null?fmt(speedResult.upload)+' Mbps':'—';
 $('cvPing').textContent=speedResult?.latency!=null?fmt(speedResult.latency)+' ms':'—';
 if(speedAbort&&speedStage)status('cvSpeedStatus','speedRunning',{stage:t(speedStage)});
}
if(speedConsent){
 function syncSpeed(){speedConsent.disabled=Boolean(speedAbort);$('cvSpeedStart').disabled=!speedConsent.checked||Boolean(speedAbort);$('cvSpeedCancel').disabled=!speedAbort;}
 speedConsent.addEventListener('change',syncSpeed);syncSpeed();
 $('cvSpeedCancel').addEventListener('click',()=>speedAbort?.abort());
 $('cvSpeedStart').addEventListener('click',async()=>{
   if(!speedConsent.checked||speedAbort)return;
   speedResult=null;speedStage='';speedAbort=new AbortController();syncSpeed();speedOutput();
   try{
    speedResult=await core.measureSpeed(speedAbort.signal,stage=>{speedStage=stage;status('cvSpeedStatus','speedRunning',{stage:t(stage)});});
    const any=[speedResult.latency,speedResult.download,speedResult.upload].some(x=>x!==null);
    status('cvSpeedStatus',!any?'speedUnavailable':speedResult.failure.length?'speedPartial':'speedDone');
   }catch(e){status('cvSpeedStatus',speedAbort.signal.aborted?'speedCancelled':'speedUnavailable');}
   finally{speedStage='';speedAbort=null;speedConsent.checked=false;syncSpeed();speedOutput();}
 });
}
let rateInfo=null,rateAbort=null,currencyResult=null;
const code=id=>$(id).value.trim().toUpperCase();
function ratesReset(){if(rateAbort){rateAbort.abort();rateAbort=null;}$('cvRate').value='';rateInfo=null;currencyResult=null;status('cvCurrencyStatus','');currencyOutput();$('cvRateFetch').disabled=false;}
function currencyOutput(){
 if(!$('currency'))return;
 let output='—';if(currencyResult)try{output=new Intl.NumberFormat(locale(),{style:'currency',currency:currencyResult.to,currencyDisplay:'code'}).format(currencyResult.total);}catch{output=fmt(currencyResult.total)+' '+currencyResult.to;}
 $('cvCurrencyResult').textContent=output;
 $('cvCurrencyDate').textContent=rateInfo?rateInfo.kind==='reference'?t('rateDated',{date:rateInfo.date}):rateInfo.kind==='same'?t('rateSame'):t('rateManual'):'';
}
function convert(){
 const amount=$('cvAmount').valueAsNumber,from=code('cvFromCurrency'),to=code('cvToCurrency'),same=from===to&&/^[A-Z]{3}$/.test(from);
 try{const rate=same?1:$('cvRate').valueAsNumber;const total=core.validateCurrency(amount,rate,from,to);if(same)rateInfo={kind:'same'};else if(!rateInfo)rateInfo={kind:'manual'}; currencyResult={to,total};status('cvCurrencyStatus','');}
 catch(e){currencyResult=null;status('cvCurrencyStatus',e.code||'currencyInvalid');}
 currencyOutput();
}
if($('currency')){
 const fallback='USD EUR JPY GBP CNY INR KRW CHF CAD AUD NZD BRL MXN ZAR BIF RWF KES UGX TZS XOF XAF GHS NGN EGP AED SAR TRY SGD HKD IDR PHP THB VND'.split(' ');
 let codes=[];try{codes=Intl.supportedValuesOf('currency');}catch{}
 for(const c of [...new Set([...fallback,...codes])].sort()){const el=document.createElement('option');el.value=c;$('cvCurrencyCodes').appendChild(el);}
 for(const id of ['cvFromCurrency','cvToCurrency'])$(id).addEventListener('input',ratesReset);
 $('cvAmount').addEventListener('input',()=>{currencyResult=null;currencyOutput();});
 $('cvRate').addEventListener('input',()=>{if(rateAbort){rateAbort.abort();rateAbort=null;$('cvRateFetch').disabled=false;}rateInfo={kind:'manual'};currencyResult=null;status('cvCurrencyStatus','');currencyOutput();});
 $('cvConvert').addEventListener('click',convert);
 $('cvRateFetch').addEventListener('click',async()=>{
   if(rateAbort)return; const from=code('cvFromCurrency'),to=code('cvToCurrency');
   if(!/^[A-Z]{3}$/.test(from)||!/^[A-Z]{3}$/.test(to)){status('cvCurrencyStatus','currencyInvalid');return;}
   if(from===to){$('cvRate').value='1';rateInfo={kind:'same'};convert();return;}
   const ctl=new AbortController();rateAbort=ctl;$('cvRateFetch').disabled=true;status('cvCurrencyStatus','currencyLoading');
   try{
     const data=await core.getRate(from,to,ctl.signal);
     if(ctl.signal.aborted||from!==code('cvFromCurrency')||to!==code('cvToCurrency'))return;
     $('cvRate').value=String(data.rate);rateInfo={kind:'reference',date:data.date};convert();
   }catch(e){if(!ctl.signal.aborted)status('cvCurrencyStatus','currencyUnavailable');}
   finally{if(rateAbort===ctl){rateAbort=null;$('cvRateFetch').disabled=false;}}
 });
}
let zoneResult=null,zoneAmbiguous=false;
function zoneOutput(){
 if(!$('timezone'))return;
 const root=$('cvZoneResult');root.replaceChildren();
 if(!zoneResult){root.textContent='—';return;}
 for(const result of zoneResult.rows){
   const p=document.createElement('p'),small=document.createElement('small');
   const options={timeZone:zoneResult.to,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'};
   try{p.textContent=new Intl.DateTimeFormat(locale(),options).format(result.ms);}catch{p.textContent=new Intl.DateTimeFormat(locale(),{...options,timeZoneName:'short'}).format(result.ms);}
   small.textContent=result.utc.replace('T',' ').replace(':00.000Z',' UTC');p.append(small);root.append(p);
 }
 if(zoneAmbiguous)status('cvZoneStatus','zoneAmbiguous');
}
if($('timezone')){
 const base=['UTC','Africa/Bujumbura','Africa/Kigali','Africa/Johannesburg','Africa/Nairobi','Asia/Tokyo','Asia/Kolkata','Asia/Singapore','Asia/Shanghai','Europe/London','Europe/Paris','Europe/Rome','America/New_York','America/Los_Angeles','Australia/Sydney','Pacific/Auckland'];
 let zones=[];try{zones=Intl.supportedValuesOf('timeZone');}catch{}
 for(const z of [...new Set([...base,...zones])].sort()){const el=document.createElement('option');el.value=z;$('cvTimeZones').appendChild(el);}
 const p=core.wallParts(Date.now(),$('cvFromZone').value).map(n=>String(n).padStart(2,'0'));
 $('cvDateTime').value=p.slice(0,3).join('-')+'T'+p.slice(3,5).join(':');
 for(const id of ['cvDateTime','cvFromZone','cvToZone'])$(id).addEventListener('input',()=>{zoneResult=null;zoneAmbiguous=false;status('cvZoneStatus','');zoneOutput();});
 $('cvZoneConvert').addEventListener('click',()=>{
   try{const rows=core.convertTime($('cvDateTime').value,$('cvFromZone').value.trim(),$('cvToZone').value.trim());zoneResult={rows,to:$('cvToZone').value.trim()};zoneAmbiguous=rows.length>1;status('cvZoneStatus',zoneAmbiguous?'zoneAmbiguous':'');}
   catch(e){zoneResult=null;zoneAmbiguous=false;status('cvZoneStatus',e.code||'zoneInvalid');}
   zoneOutput();
 });
}
let linkResult=null;
if($('linktools')){
 $('cvLinkInput').addEventListener('input',()=>{linkResult=null;$('cvLinkOutput').value='';$('cvLinkCopy').disabled=true;status('cvLinkStatus','');});
 $('cvClean').addEventListener('click',()=>{
    try{linkResult=core.cleanLink($('cvLinkInput').value);$('cvLinkOutput').value=linkResult.url;$('cvLinkCopy').disabled=false;status('cvLinkStatus',linkResult.removed.length?'linkRemoved':'linkUnchanged',{count:fmt(linkResult.removed.length,0)});}
    catch(e){linkResult=null;$('cvLinkOutput').value='';$('cvLinkCopy').disabled=true;status('cvLinkStatus',e.code||'linkInvalid');}
 });
 $('cvLinkCopy').addEventListener('click',async()=>{
   if(!linkResult)return;
   try{await navigator.clipboard.writeText(linkResult.url);status('cvLinkStatus','copied');}
   catch{$('cvLinkOutput').focus();$('cvLinkOutput').select();status('cvLinkStatus','copyFail');}
 });
}
function translate(){
 document.querySelectorAll('[data-cv]').forEach(el=>{el.textContent=t(el.dataset.cv);});
 for(const [id,s] of statuses)if($(id))$(id).textContent=s.key?t(s.key,s.args):'';
 speedOutput();currencyOutput();zoneOutput();
}
new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
translate();
})();

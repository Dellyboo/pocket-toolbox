import { categories } from './doc-locales.mjs';
const LIMIT=25*1024*1024, PAGES=50, TEXT=200000, MAXPIXELS=100000000, SIDE=4096;
const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
const PDFMIME='application/pdf', DOCMIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const err=key=>Object.assign(new Error(key),{key});
const assets=new URL('./vendor/pdfjs/',import.meta.url);
// PDF.js 5.6 supports a custom BinaryDataFactory. Losslessly packed local
// CMaps and standard fonts reduce hosting object count while preserving bytes.
let binaryIndex=null; const binaryPacks=new Map();
async function sameOriginAsset(name,format='bytes'){
 if(!/^[a-zA-Z0-9._-]+$/.test(name))throw Error('Invalid asset name');
 const response=await fetch(new URL(name,assets),{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
 if(!response.ok)throw Error('Local PDF asset unavailable');
 return format==='json'?response.json():new Uint8Array(await response.arrayBuffer());
}
async function binaryManifest(){
 if(!binaryIndex)binaryIndex=sameOriginAsset('asset-index.json','json').catch(err=>{binaryIndex=null;throw err});
 return binaryIndex;
}
class PackedBinaryDataFactory{
 async fetch({kind,filename}){
  if(kind==='wasmUrl'){
   if(!/^[A-Za-z0-9._-]+$/.test(filename))throw Error('Invalid local engine asset');
   const response=await fetch(new URL('wasm/'+filename,assets),{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
   if(!response.ok)throw Error('Local PDF engine asset unavailable');
   return new Uint8Array(await response.arrayBuffer());
  }
  if(kind!=='cMapUrl'&&kind!=='standardFontDataUrl')throw Error('Unknown PDF asset kind');
  const index=await binaryManifest();const entries=index[kind];
  if(!entries||!Object.hasOwn(entries,filename))throw Error('Local PDF asset unavailable');
  const entry=entries[filename];
  if(!binaryPacks.has(entry.pack))binaryPacks.set(entry.pack,sameOriginAsset(entry.pack).catch(err=>{binaryPacks.delete(entry.pack);throw err}));
  const pack=await binaryPacks.get(entry.pack);
  if(!Number.isInteger(entry.offset)||!Number.isInteger(entry.length)||entry.offset<0||entry.length<1||entry.offset+entry.length>pack.length)throw Error('Invalid asset index');
  return pack.slice(entry.offset,entry.offset+entry.length);
 }
}

let pdfModule;
async function engine(){
 if(!pdfModule){pdfModule=import(new URL('pdf.min.mjs',assets)).then(m=>{m.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',assets).href;return m;}).catch(()=>{pdfModule=null;throw err('engineError');});}
 return pdfModule;
}
function validateFile(file,ext){if(!file||!file.size||file.size>LIMIT||!file.name.toLowerCase().endsWith(ext))throw err('invalid');}
async function openPdf(bytes,work){
 const p=await engine();let task,doc;
 try{
  task=p.getDocument({data:bytes,cMapUrl:new URL('cmaps/',assets).href,cMapPacked:true,standardFontDataUrl:new URL('standard_fonts/',assets).href,wasmUrl:new URL('wasm/',assets).href,iccUrl:new URL('iccs/',assets).href,disableRange:true,disableStream:true,disableAutoFetch:true,isEvalSupported:false,stopAtErrors:true,maxImageSize:16777216,canvasMaxAreaInBytes:67108864,useWorkerFetch:false,BinaryDataFactory:PackedBinaryDataFactory});
  task.onPassword=()=>{task.destroy().catch(()=>{});};
  try{doc=await task.promise;}catch(e){if(e?.name==='PasswordException'||task.destroyed)throw err('locked');throw err('invalid');}
  if(doc.numPages<1||doc.numPages>PAGES)throw err('tooLarge');
  // Encrypted PDFs can open with an empty password; never bypass copy/print restrictions.
  if((await doc.getPermissions())!==null)throw err('locked');
  return await work(doc,p);
 }finally{if(doc)await doc.destroy().catch(()=>{});else if(task&&!task.destroyed)await task.destroy().catch(()=>{});}
}
function xmlEscape(str){return String(str).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function crc32(v){let c=0xffffffff;for(const n of v)c=crcTable[(c^n)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
function zip(entries){
 const chunks=[],central=[];let offset=0,cdBytes=0;
 for(const [name,body] of entries){
  const n=te.encode(name),b=typeof body==='string'?te.encode(body):body,crc=crc32(b);
  const local=new Uint8Array(30+n.length),l=new DataView(local.buffer);
  l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint32(14,crc,true);l.setUint32(18,b.length,true);l.setUint32(22,b.length,true);l.setUint16(26,n.length,true);local.set(n,30);
  const c=new Uint8Array(46+n.length),v=new DataView(c.buffer);
  v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint32(16,crc,true);v.setUint32(20,b.length,true);v.setUint32(24,b.length,true);v.setUint16(28,n.length,true);v.setUint32(42,offset,true);c.set(n,46);
  chunks.push(local,b);central.push(c);offset+=local.length+b.length;cdBytes+=c.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,cdBytes,true);e.setUint32(16,offset,true);
 return new Blob([...chunks,...central,end],{type:DOCMIME});
}
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
function makeDocx(pages){
 const pre='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const body=pages.map(text=>text.split(/\r?\n/).map(line=>'<w:p><w:r><w:t xml:space="preserve">'+xmlEscape(line)+'</w:t></w:r></w:p>').join('')).join('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
 return zip([
 ['[Content_Types].xml',pre+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
 ['_rels/.rels',pre+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
 ['word/document.xml',pre+'<w:document xmlns:w="'+W+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>']
 ]);
}
async function docxXml(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),n=bytes.length;
 if(n<22)throw err('invalid');let pos=-1;for(let i=n-22;i>=Math.max(0,n-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===n){pos=i;break;}
 if(pos<0||v.getUint16(pos+4,true)||v.getUint16(pos+6,true)||v.getUint16(pos+8,true)!==v.getUint16(pos+10,true))throw err('invalid');
 const count=v.getUint16(pos+10,true),size=v.getUint32(pos+12,true),base=v.getUint32(pos+16,true);
 if(count>3000||base+size!==pos)throw err('invalid');
 let found=null,cur=base;
 for(let k=0;k<count;k++){
  if(cur+46>pos||v.getUint32(cur,true)!==0x02014b50)throw err('invalid');
  const flags=v.getUint16(cur+8,true),method=v.getUint16(cur+10,true),crc=v.getUint32(cur+16,true),csize=v.getUint32(cur+20,true),usize=v.getUint32(cur+24,true),nl=v.getUint16(cur+28,true),xl=v.getUint16(cur+30,true),cl=v.getUint16(cur+32,true),start=v.getUint32(cur+42,true);
  if(cur+46+nl+xl+cl>pos)throw err('invalid');
  const name=td.decode(bytes.slice(cur+46,cur+46+nl));
  if(name==='word/document.xml'){
   if(found||flags&1||usize>4000000||csize>LIMIT||!usize||start+30>base||v.getUint32(start,true)!==0x04034b50||v.getUint16(start+8,true)!==method)throw err('invalid');
   const h=start+30+v.getUint16(start+26,true)+v.getUint16(start+28,true);
   if(h+csize>base)throw err('invalid');
   const compressed=bytes.subarray(h,h+csize);
   if(method===0){if(csize!==usize)throw err('invalid');found=compressed;}
   else if(method===8&&typeof DecompressionStream==='function'){
    try{
     const reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),chunks=[];let len=0;
     try{while(true){const {value,done}=await reader.read();if(done)break;len+=value.byteLength;if(len>usize||len>4000000)throw err('tooLarge');chunks.push(value);}}
     finally{await reader.cancel().catch(()=>{});}
     if(len!==usize)throw err('invalid');found=new Uint8Array(len);let p=0;for(const value of chunks){found.set(value,p);p+=value.byteLength;}
    }catch(e){throw e.key?e:err('invalid');}
   }else throw err('unsupported');
   if(crc32(found)!==crc)throw err('invalid');
  }
  cur+=46+nl+xl+cl;
 }
 if(cur!==pos||!found)throw err('invalid');
 const xml=td.decode(found);if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw err('invalid');return xml;
}
function parseDocxText(xml){
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror')||doc.documentElement.namespaceURI!==W||doc.documentElement.localName!=='document')throw err('invalid');
 const paragraphs=[...doc.getElementsByTagNameNS(W,'p')],out=[];let length=0;
 if(paragraphs.length>10000)throw err('tooLarge');
 for(const p of paragraphs){
  let line='';
  for(const node of p.getElementsByTagNameNS(W,'*')){
   // Ignore paragraphs nested in this paragraph (e.g. text boxes); avoid duplicates.
   if(node.closest && !p.contains(node))continue;
   let anc=node.parentNode,nearest;while(anc){if(anc.namespaceURI===W&&anc.localName==='p'){nearest=anc;break;}anc=anc.parentNode;}
   if(nearest!==p)continue;
   if(node.localName==='t')line+=node.textContent;
   else if(node.localName==='br'||node.localName==='cr')line+='\n';
   else if(node.localName==='tab')line+='\t';
  }
  length+=line.length+1;if(length>TEXT)throw err('tooLarge');out.push(line);
 }
 const joined=out.join('\n');if(!joined.trim())throw err('noText');return joined;
}
async function pdfText(doc){
 const pages=[];let length=0,empty=0;
 for(let i=1;i<=doc.numPages;i++){
  const p=await doc.getPage(i);try{
   const content=await p.getTextContent();let t='';
   for(const obj of content.items){if(typeof obj.str!=='string')continue;t+=obj.str+(obj.hasEOL?'\n':' ');if(t.length+length>TEXT)throw err('tooLarge');}
   t=t.trim();length+=t.length;if(!t)empty++;pages.push(t);
  }finally{p.cleanup();}
 }
 if(empty===pages.length)throw err('noText');return{pages,empty};
}
function blobFromCanvas(canvas,quality=.82){return new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/jpeg'?resolve(b):reject(err('unsupported')),'image/jpeg',quality));}
async function rasterPage(doc,index,dpi,quality,remaining){
 const p=await doc.getPage(index);const unit=p.getViewport({scale:1});
 if(!Number.isFinite(unit.width)||!Number.isFinite(unit.height)||unit.width<=0||unit.height<=0)throw err('invalid');
 const scale=Math.min(dpi/72,SIDE/unit.width,SIDE/unit.height);
 const view=p.getViewport({scale}),canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.ceil(view.width));canvas.height=Math.max(1,Math.ceil(view.height));const pixels=canvas.width*canvas.height;
 if(pixels>remaining)throw err('tooLarge');
 try{const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw err('unsupported');
  await p.render({canvas,canvasContext:ctx,viewport:view,annotationMode:0,background:'white'}).promise;
  return{blob:await blobFromCanvas(canvas,quality),w:unit.width,h:unit.height,pixels};
 }finally{canvas.width=canvas.height=1;p.cleanup();}
}
const pdfLib=()=>{const lib=globalThis.PDFLib;if(!lib?.PDFDocument)throw err('engineError');return lib;};
async function compressPdf(doc,quality){
 const opts={small:[90,.45],balanced:[120,.68],high:[160,.84]}[quality]||[120,.68],out=await pdfLib().PDFDocument.create();let pixels=0,bytes=0;
 for(let i=1;i<=doc.numPages;i++){
  const r=await rasterPage(doc,i,...opts,MAXPIXELS-pixels);pixels+=r.pixels;bytes+=r.blob.size;if(bytes>LIMIT*2)throw err('tooLarge');
  const im=await out.embedJpg(await r.blob.arrayBuffer());out.addPage([r.w,r.h]).drawImage(im,{x:0,y:0,width:r.w,height:r.h});
 }
 out.setTitle('BOXA PDF');out.setCreator('BOXA Toolbox');return new Blob([await out.save()],{type:PDFMIME});
}
async function textPdf(text){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1528;const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw err('unsupported');
 const doc=await pdfLib().PDFDocument.create();let y=64,pg=0;
 const font=()=>{ctx.font='25px system-ui, sans-serif';ctx.textBaseline='top';ctx.fillStyle='#101820';};
 const clear=()=>{ctx.fillStyle='white';ctx.fillRect(0,0,1080,1528);font();y=64;};clear();
 async function save(){if(++pg>PAGES)throw err('tooLarge');const blob=await blobFromCanvas(canvas,.9),im=await doc.embedJpg(await blob.arrayBuffer());doc.addPage([595.28,841.89]).drawImage(im,{x:0,y:0,width:595.28,height:841.89});clear();}
 async function writeLine(s){if(y>1460)await save();const rtl=/^[\s\p{P}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(s);ctx.direction=rtl?'rtl':'ltr';ctx.textAlign=rtl?'right':'left';ctx.fillText(s,rtl?1016:64,y);y+=38;}
 try{
  for(const paragraph of text.split(/\r?\n/)){
   let line='';
   for(const piece of paragraph.replace(/\t/g,'    ').split(/(\s+)/u)){
    if(!piece)continue;
    if(ctx.measureText(line+piece).width<=952){line+=piece;continue;}
    if(line){await writeLine(line.trimEnd());line='';}
    if(!piece.trim())continue;
    if(ctx.measureText(piece).width<=952){line=piece;continue;}
    for(const ch of (typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(piece)].map(x=>x.segment):[...piece])){
     if(line&&ctx.measureText(line+ch).width>952){await writeLine(line);line='';}line+=ch;
    }
   }
   await writeLine(line.trimEnd());
  }
  if(y>64||pg===0)await save();doc.setTitle('BOXA PDF');doc.setCreator('BOXA Toolbox');return new Blob([await doc.save()],{type:PDFMIME});
 }finally{canvas.width=canvas.height=1;}
}
async function convertFile(file,mode,page){
 validateFile(file,mode==='docxpdf'?'.docx':'.pdf');const bytes=new Uint8Array(await file.arrayBuffer());
 if(mode==='docxpdf')return{blob:await textPdf(parseDocxText(await docxXml(bytes))),ext:'pdf'};
 if(mode==='pdfjpg')return openPdf(bytes,async(doc)=>{if(!Number.isInteger(page)||page<1||page>doc.numPages)throw err('badPage');const r=await rasterPage(doc,page,150,.88,MAXPIXELS);return{blob:r.blob,ext:'jpg'};});
 if(mode==='pdfdocx')return openPdf(bytes,async(doc)=>{const {pages,empty}=await pdfText(doc);return{blob:makeDocx(pages.filter(p=>p.trim())),ext:'docx',partial:empty>0};});
 throw err('unsupported');
}
function locale(){return categories[document.documentElement.lang]||categories.en;}
const tr=k=>locale()[k]||categories.en[k]||k;
let panels=[];
function mount(prefix,isCompress){
 const $=id=>document.getElementById(prefix+id),file=$('File'),run=$('Run'),clear=$('Clear'),download=$('Download'),status=$('Status'),metrics=$('Metrics');
 if(!file||!run||!clear||!download||!status||!metrics)return;
 const mode=isCompress?$('Quality'):$('Mode'),page=isCompress?null:$('Page');let blobURL=null,busy=false,statusKey='',resultMetrics=null;
 const render=()=>{status.textContent=statusKey?tr(statusKey):'';if(resultMetrics){const fmt=new Intl.NumberFormat(document.documentElement.lang||'en',{maximumFractionDigits:1});metrics.textContent=fmt.format(resultMetrics[0]/1024)+' KiB → '+fmt.format(resultMetrics[1]/1024)+' KiB';}else metrics.textContent='';};
 function reset(){if(blobURL)URL.revokeObjectURL(blobURL);blobURL=null;download.hidden=true;download.removeAttribute('href');statusKey='';resultMetrics=null;render();run.disabled=busy||!file.files?.length;}
 function refreshMode(){if(!isCompress){file.accept=mode.value==='docxpdf'?'.docx,'+DOCMIME:'.pdf,'+PDFMIME;$('PageWrap').hidden=mode.value!=='pdfjpg';$('Warning').dataset.dt=mode.value+'Warning';$('Warning').textContent=tr(mode.value+'Warning');}}
 file.addEventListener('change',reset);
 mode.addEventListener('change',()=>{if(!isCompress)file.value='';refreshMode();reset();});
 if(page)page.addEventListener('input',reset);
 clear.addEventListener('click',()=>{file.value='';reset();});
 run.addEventListener('click',async()=>{
  if(busy)return;reset();const f=file.files[0];busy=true;
  for(const x of [file,run,clear,mode,page].filter(Boolean))x.disabled=true;
  statusKey='working';render();
  try{
   let result;
   if(isCompress){validateFile(f,'.pdf');const bytes=new Uint8Array(await f.arrayBuffer());result={blob:await openPdf(bytes,doc=>compressPdf(doc,mode.value)),ext:'pdf'};resultMetrics=[f.size,result.blob.size];}
   else result=await convertFile(f,mode.value,Number(page.value));
   if(!result.blob.size)throw err('invalid');
   blobURL=URL.createObjectURL(result.blob);download.href=blobURL;download.download='boxa-'+(isCompress?'compressed':'converted')+'.'+result.ext;download.hidden=false;
   statusKey=isCompress&&result.blob.size>=f.size?'notSmaller':result.partial?'partial':'ready';
  }catch(e){statusKey=e?.key&&categories.en[e.key]?e.key:'invalid';}
  finally{busy=false;for(const x of [file,clear,mode,page].filter(Boolean))x.disabled=false;run.disabled=!file.files?.length;render();}
 });
 panels.push(()=>{refreshMode();render();});refreshMode();reset();
}
function translate(){for(const e of document.querySelectorAll('[data-dt]'))e.textContent=tr(e.dataset.dt);for(const fn of panels)fn();}
function init(){
 mount('doc',false);mount('docCompress',true);translate();
 new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();}
export { makeDocx, docxXml, parseDocxText, pdfText, openPdf, rasterPage, convertFile, compressPdf, textPdf, categories };

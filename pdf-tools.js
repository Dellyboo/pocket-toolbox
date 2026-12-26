/* Local PDF operations, using the vendored pdf-lib 1.17.1 (MIT). */
'use strict';
const BoxaPDF = (() => {
 const limits={files:10,bytes:50*1024*1024,pages:500,imageSide:4096};
 const fail=key=>{const e=new Error(key);e.code=key;throw e};
 function pageRange(input,count){
  if(!Number.isSafeInteger(count)||count<1||count>limits.pages)fail('pdfLimit');
  // Permit ordinary digits and explicitly map common keyboard variants.
  const value=String(input).replace(/[٠-٩۰-۹०-९０-９]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.includes(c)?c.charCodeAt(0)-0x660:'۰۱۲۳۴۵۶۷۸۹'.includes(c)?c.charCodeAt(0)-0x6f0:'०१२३४५६७८९'.includes(c)?c.charCodeAt(0)-0x966:c.charCodeAt(0)-0xff10)).trim();
  if(!value||value.length>3000)fail('pdfRangeError');
  const seen=new Set(),result=[];
  for(const chunk of value.split(/[,،，]/)){
   const m=chunk.trim().match(/^(\d{1,4})(?:\s*[-–−]\s*(\d{1,4}))?$/);if(!m)fail('pdfRangeError');
   const a=Number(m[1]),b=m[2]?Number(m[2]):a;if(a<1||b<a||b>count)fail('pdfRangeError');
   for(let n=a;n<=b;n++){if(seen.has(n))fail('pdfRangeError');seen.add(n);result.push(n-1);}
  }
  return result;
 }
 function fileLimit(files,mode){
  if(mode==='extract'&&files.length!==1||mode==='merge'&&files.length<2||mode==='images'&&files.length<1)fail('pdfChoose');
  if(files.length>limits.files||files.reduce((n,f)=>n+(f.size??f.byteLength),0)>limits.bytes)fail('pdfLimit');
 }
 function pngDimensions(bytes){
  if(bytes.length<24||![137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b)||String.fromCharCode(...bytes.slice(12,16))!=='IHDR')return null;
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);return [v.getUint32(16),v.getUint32(20)];
 }
 function isJpeg(bytes){return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;}
 function checkImageSize(w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>limits.imageSide||h>limits.imageSide)fail('pdfImageSize');}
 async function run(lib,mode,files,range=''){
  if(!['merge','extract','images'].includes(mode))fail('pdfChoose');
  fileLimit(files,mode);const doc=await lib.PDFDocument.create();
  let total=0;
  for(const file of files){
   const bytes=file instanceof Uint8Array?file:new Uint8Array(await file.arrayBuffer());
   if(!bytes.length)fail('pdfInvalid');
   if(mode==='images'){
    const png=pngDimensions(bytes);let img;
    if(png){checkImageSize(...png);img=await doc.embedPng(bytes);}
    else if(isJpeg(bytes))img=await doc.embedJpg(bytes);
    else fail('pdfInvalid');
    checkImageSize(img.width,img.height);
    const landscape=img.width>img.height;const [w,h]=landscape?[841.89,595.28]:[595.28,841.89];
    const s=Math.min((w-48)/img.width,(h-48)/img.height),iw=img.width*s,ih=img.height*s;
    doc.addPage([w,h]).drawImage(img,{x:(w-iw)/2,y:(h-ih)/2,width:iw,height:ih});
    total++;
   }else{
    let source;
    try{source=await lib.PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true});}
    catch(e){if(/encrypt/i.test(e?.message||''))fail('pdfEncrypted');fail('pdfInvalid');}
    const count=source.getPageCount();if(count<1||count>limits.pages)fail('pdfLimit');
    const indices=mode==='extract'?pageRange(range,count):source.getPageIndices();
    total+=indices.length;if(total>limits.pages)fail('pdfLimit');
    // Remove interactive page references before copying to avoid importing them.
    // This is a page-copy operation, not a general-purpose PDF sanitizer.
    for(const index of indices){
     const node=source.getPage(index).node;
     node.delete(lib.PDFName.of('Annots'));node.delete(lib.PDFName.of('AA'));
    }
    for(const page of await doc.copyPages(source,indices))doc.addPage(page);
   }
  }
  doc.setTitle('BOXA Toolbox PDF');doc.setCreator('BOXA Toolbox');
  return {bytes:await doc.save({addDefaultPage:false,updateFieldAppearances:false}),pages:total};
 }
 return{limits,pageRange,fileLimit,run,pngDimensions,checkImageSize};
})();
if(typeof module!=='undefined')module.exports=BoxaPDF;

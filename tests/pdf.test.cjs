const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs');
const P=require('../pdf-tools.js'),lib=require('../vendor/pdf-lib-1.17.1.min.js');
async function pdf(sizes){
 const d=await lib.PDFDocument.create();
 for(const [w,h] of sizes)d.addPage([w,h]).drawText('Synthetic fixture '+w,{x:20,y:20,size:12});
 return d.save();
}
async function sizes(bytes){return (await lib.PDFDocument.load(bytes)).getPages().map(p=>[p.getWidth(),p.getHeight()]);}
const tinyPNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j3x0AAAAASUVORK5CYII=','base64');
test('ranges preserve chosen order, localized digits and reject invalid, repeated and out-of-range pages',()=>{
 assert.deepEqual(P.pageRange('4, 1-2',5),[3,0,1]);
 assert.deepEqual(P.pageRange('١،३-４',5),[0,2,3]);
 for(const v of ['', '0', '6', '2-1', '1,1', '1-3,2', 'abc', '1,,2','1.2'])assert.throws(()=>P.pageRange(v,5),{code:'pdfRangeError'});
});
test('document operations require mode-specific file counts and cap sizes',()=>{
 assert.throws(()=>P.fileLimit([{size:1}],'merge'),{code:'pdfChoose'});
 assert.throws(()=>P.fileLimit([{size:1},{size:1}],'extract'),{code:'pdfChoose'});
 assert.throws(()=>P.fileLimit(Array.from({length:11},()=>({size:1})),'images'),{code:'pdfLimit'});
 assert.throws(()=>P.fileLimit([{size:51*1024*1024}],'images'),{code:'pdfLimit'});
});
test('actual PDF merge preserves file order and page dimensions',async()=>{
 const a=await pdf([[210,300],[220,310]]),b=await pdf([[500,700]]);
 const merged=await P.run(lib,'merge',[b,a]);
 assert.equal(merged.pages,3);assert.deepEqual(await sizes(merged.bytes),[[500,700],[210,300],[220,310]]);
});
test('actual page extraction preserves requested order and source dimensions',async()=>{
 const a=await pdf([[210,300],[220,310],[230,320],[240,330]]);
 const out=await P.run(lib,'extract',[a],'4,1-2');assert.equal(out.pages,3);
 assert.deepEqual(await sizes(out.bytes),[[240,330],[210,300],[220,310]]);
});
test('actual PNG converts to one A4 page with image content',async()=>{
 const out=await P.run(lib,'images',[tinyPNG,tinyPNG]);assert.equal(out.pages,2);
 const loaded=await lib.PDFDocument.load(out.bytes);assert.equal(loaded.getPageCount(),2);
 for(const page of loaded.getPages()){assert.equal(page.getWidth(),595.28);assert.equal(page.getHeight(),841.89);assert.ok(page.node.Contents());}
});
test('malformed files rejected and oversized image header rejected before decode',async()=>{
 await assert.rejects(P.run(lib,'merge',[Uint8Array.from([1,2,3]),Uint8Array.from([5,6,7])]),{code:'pdfInvalid'});
 await assert.rejects(P.run(lib,'images',[Uint8Array.from([1,2,3])]),{code:'pdfInvalid'});
 const big=Buffer.from(tinyPNG);big.writeUInt32BE(4097,16);await assert.rejects(P.run(lib,'images',[big]),{code:'pdfImageSize'});
});
test('interactive page annotations and additional actions removed from output',async()=>{
 const d=await lib.PDFDocument.create(),p=d.addPage([220,250]);
 p.node.set(lib.PDFName.of('AA'),d.context.obj({O:{S:'JavaScript',JS:lib.PDFString.of('console.log(123)')}}));
 p.node.set(lib.PDFName.of('Annots'),d.context.obj([]));
 const out=await P.run(lib,'extract',[await d.save()],'1');
 const page=(await lib.PDFDocument.load(out.bytes)).getPage(0);
 assert.equal(page.node.get(lib.PDFName.of('AA')),undefined);assert.equal(page.node.get(lib.PDFName.of('Annots')),undefined);
});
test('all PDF labels and dynamic states localized; no external runtime scripts',()=>{
 const html=fs.readFileSync(require.resolve('../index.html'),'utf8'),L=require('../locales.js');
 const keys=[...new Set([...html.matchAll(/data-t="(pdf\w*)"/g)].map(m=>m[1]))];
 for(const [id,l] of Object.entries(L.catalog)){for(const k of keys)assert.ok(l.ui[k],id+' '+k);for(const k of ['pdfWorking','pdfReady','pdfRangeError','pdfEncrypted','pdfImageSize','pdfPageCount'])assert.ok(l.phrases[k],id+' '+k);}
 const scripts=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]);assert.ok(scripts.every(x=>!/^https?:|^\/\//.test(x)));
});

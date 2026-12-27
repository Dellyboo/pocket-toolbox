import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),PDF=require('../vendor/pdf-lib-1.17.1.min.js');
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url))),origin='https://toolbox.test',prefix='/pocket-toolbox/',entry=origin+prefix;
const xml=await readFile(path.join(root,'sitemap.xml'),'utf8'),routes=[...xml.matchAll(/<loc>https:\/\/dellyboo.github.io\/pocket-toolbox\/([^<]+)<\/loc>/g)].map(m=>m[1]);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE,args:JSON.parse(process.env.CHROMIUM_ARGS||'[]')});
try{for(const [locale,width] of [['en-US',1440],['ja-JP',390],['ar-EG',320]]){
 const context=await browser.newContext({locale,viewport:{width,height:800},acceptDownloads:true}),external=[],errors=[],failures=[];
 await context.route('**/*',async route=>{const uri=new URL(route.request().url());if(uri.origin!==origin||!uri.pathname.startsWith(prefix)){external.push(uri.href);return route.abort();}let relative=uri.pathname.slice(prefix.length);if(!relative||relative.endsWith('/'))relative+='index.html';const file=path.resolve(root,relative);if(!file.startsWith(root+path.sep))return route.fulfill({status:404});try{return route.fulfill({body:await readFile(file),contentType:{'.html':'text/html','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.wasm':'application/wasm','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'}[path.extname(file)]||'application/octet-stream'});}catch{failures.push(relative);return route.fulfill({status:404});}});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(page.url()+' '+e.stack));
 for(const route of routes){await page.goto(entry+route);await page.waitForFunction(()=>document.querySelectorAll('article.panel').length===20&&document.querySelector('#locale').options.length===14);
 const r=await page.evaluate(()=>({id:document.body.dataset.entryTool,active:[...document.querySelectorAll('article.panel:not([hidden])')].map(e=>e.id),title:document.title,lang:document.documentElement.lang,fit:document.documentElement.scrollWidth<=innerWidth,hero:document.querySelector('h1').textContent,top:document.querySelector('article.panel:not([hidden])').getBoundingClientRect().top,guide:!document.querySelector('.tool-guide').hidden}));assert.deepEqual(r.active,[r.id]);assert.equal(r.lang,locale.split('-')[0]);assert.ok(r.fit&&r.top<400&&r.hero.trim());assert.ok(r.title.includes('BOXA Toolbox'));assert.equal(r.guide,locale==='en-US');assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://dellyboo.github.io/pocket-toolbox/'+route);
 if(route==='tools/password-generator/'){await page.locator('#generate').click();assert.equal((await page.locator('#passwordOutput').inputValue()).length,20);}
 if(route==='tools/qr-code-generator/'){await page.locator('#qrInput').fill('https://example.test');await page.locator('#qrGenerate').click();assert.ok(await page.locator('#qrCanvas').isVisible());let d=page.waitForEvent('download');await page.locator('#qrDownload').click();assert.equal((await d).suggestedFilename(),'boxa-toolbox-qr.png');}
 if(route==='tools/pdf-merge-split/'){const doc=await PDF.PDFDocument.create();doc.addPage();const b=Buffer.from(await doc.save());await page.locator('#pdfFiles').setInputFiles([{name:'a.pdf',mimeType:'application/pdf',buffer:b},{name:'b.pdf',mimeType:'application/pdf',buffer:b}]);await page.locator('#pdfBuild').click();await page.locator('#pdfDownload').waitFor({state:'visible'});let d=page.waitForEvent('download');await page.locator('#pdfDownload').click();assert.equal((await PDF.PDFDocument.load(await readFile(await (await d).path()))).getPageCount(),2);}
 }
 await page.goto(entry);await page.locator('.tool-directory a[data-seo-label=qr]').click();assert.ok((await page.url()).includes('/tools/'));
 assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);assert.deepEqual(external,[]);await context.close();console.log('PASS',locale,width,routes.length+' dedicated pages, password, QR and PDF merge; no outbound requests.');
 }}finally{await browser.close();}

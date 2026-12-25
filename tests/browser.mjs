import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
const server=createServer(async(req,res)=>{try{const name=new URL(req.url,'http://localhost').pathname;const file=path.resolve(root,name==='/'?'index.html':'.'+name);if(!file.startsWith(root+path.sep)&&file!==path.join(root,'index.html'))throw Error('path');const type={'.html':'text/html','.css':'text/css','.js':'text/javascript'}[path.extname(file)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const args=process.env.CHROMIUM_ARGS?JSON.parse(process.env.CHROMIUM_ARGS):[];
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args});
const url='http://127.0.0.1:'+server.address().port;let passed=0;
try{for(const width of [320,390,1440])for(const locale of ['en-US','ja-JP']){
 const context=await browser.newContext({viewport:{width,height:850},locale,acceptDownloads:true});const page=await context.newPage();console.log("testing",width,locale);const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:'))external.push(req.url());});
 await page.goto(url);assert.equal(await page.locator('html').getAttribute('lang'),locale.slice(0,2));
 for(const tool of ['image','text','password','convert','contrast']){await page.locator('[data-tool="'+tool+'"]').click();assert.equal(await page.locator('#'+tool).isVisible(),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'overflow '+width+' '+tool);}
 await page.locator('[data-tool="text"]').click();await page.locator('#textInput').fill('  hello   world ');await page.locator('#clean').click();assert.equal(await page.locator('#textInput').inputValue(),'hello world');assert.equal(await page.locator('#words').textContent(),'2');
 await page.locator('[data-tool="password"]').click();await page.locator('#generate').click();assert.equal((await page.locator('#passwordOutput').inputValue()).length,20);
 await page.locator('[data-tool="convert"]').click();await page.locator('#category').selectOption('temperature');await page.locator('#from').selectOption('°F');await page.locator('#to').selectOption('°C');await page.locator('#value').fill('32');assert.equal(await page.locator('#converted').textContent(),'0 °C');
 await page.locator('[data-tool="contrast"]').click();await page.locator('#foreground').fill('#000000');await page.locator('#background').fill('#ffffff');assert.equal(await page.locator('#ratio').textContent(),'21.00 : 1');
 await page.locator('[data-tool="image"]').click();const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=10;c.height=8;c.getContext('2d').fillRect(0,0,10,8);return c.toDataURL().split(',')[1]});await page.locator('#imageFile').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('#resize').waitFor({state:'visible'});await page.waitForFunction(()=>!document.getElementById('resize').disabled);await page.locator('#imageWidth').fill('20');assert.equal(await page.locator('#imageHeight').inputValue(),'16');await page.locator('#imageFormat').selectOption('image/png');const downloaded=page.waitForEvent('download');await page.locator('#resize').click();const d=await downloaded;assert.equal(d.suggestedFilename(),'pocket-toolbox-20x16.png');const bytes=await readFile(await d.path());assert.equal(bytes.readUInt32BE(16),20);assert.equal(bytes.readUInt32BE(20),16);
 await page.locator('#locale').click();await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),locale.startsWith('ja')?'en':'ja');assert.deepEqual(errors,[]);assert.deepEqual(external,[]);passed++;await context.close();
}const context=await browser.newContext({locale:'fr-FR'});const p=await context.newPage();await p.goto(url);assert.equal(await p.locator('html').getAttribute('lang'),'en');await context.close();console.log('Passed '+passed+' viewport/locale combinations, each exercising all five tools; unsupported language fallback also passed. No outbound requests.');}finally{await browser.close();server.close();}

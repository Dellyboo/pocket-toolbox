const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const app=fs.readFileSync(__dirname+'/../app.js','utf8');
const begin=app.indexOf("const tabs=[...document.querySelectorAll('[data-tool]')];"),end=app.indexOf('function textCount(){',begin);
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
const ids=[...html.matchAll(/<button data-tool="([^"]+)"/g)].map(x=>x[1]);
assert.equal(ids.length,12);for(const id of ids)assert.match(html,new RegExp('id="'+id+'"'));
let checks=0;
function run(hash,failHistory=false){
 const handlers={},panels=Object.fromEntries(ids.map(id=>[id,{hidden:id!=='image'}]));
 let pushes=[];
 const window={location:{hash},history:{pushState:(state,title,hash)=>{if(failHistory)throw new Error('denied');pushes.push(hash);window.location.hash=hash}},addEventListener:(type,fn)=>handlers[type]=fn};
 const buttons=ids.map(id=>({dataset:{tool:id},aria:id==='image'?'true':'false',setAttribute(key,value){assert.equal(key,'aria-pressed');this.aria=value},addEventListener(type,cb){this[type]=cb}}));
 vm.runInNewContext(app.slice(begin,end),{document:{querySelectorAll:()=>buttons},window,$:id=>panels[id]});
 function verify(id){assert.equal(buttons.filter(b=>b.aria==='true').length,1);assert.equal(buttons.find(b=>b.aria==='true').dataset.tool,id);assert.deepEqual(Object.keys(panels).filter(k=>!panels[k].hidden),[id]);checks++;}
 return {buttons,handlers,window,verify,pushes};
}
for(const id of ids){const t=run('#'+id);t.verify(id);}
const t=run('');t.verify('image');
for(const id of ids){t.buttons.find(b=>b.dataset.tool===id).click();t.verify(id);assert.equal(t.window.location.hash,'#'+id);}
assert.ok(t.pushes.every(v=>ids.includes(v.slice(1))));
t.window.location.hash='#qr';t.handlers.popstate();t.verify('qr');
t.window.location.hash='';t.handlers.popstate();t.verify('image');
t.window.location.hash='#pro-preview';t.handlers.hashchange();t.verify('image');
t.window.location.hash='#unknown';t.handlers.hashchange();t.verify('image');
const f=run('',true);f.buttons.find(b=>b.dataset.tool==='text').click();f.verify('text');assert.equal(f.window.location.hash,'#text');
assert.match(html,/rel="canonical" href="https:\/\/dellyboo\.github\.io\/pocket-toolbox\//);
console.log('PASS '+checks+' DOM-state model checks: all 12 fragments, clicks, history, unknown/Pro fragments, and fallback.');

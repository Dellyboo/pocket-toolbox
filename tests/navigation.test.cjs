const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../group-nav.js'),L=require('../locales.js');
const panels=G.catalog.flatMap(g=>g.members);
test('twelve unique categories preserve every legacy and new tool ID',()=>{
 assert.equal(G.catalog.length,12);
 assert.equal(new Set(panels).size,panels.length);
 const groups=G.available(panels); assert.equal(groups.length,12);
 for(const id of panels)assert.ok(G.resolve(groups,id)?.members.includes(id),id);
 for(const [id,group] of Object.entries({image:'image',compress:'image',contrast:'image',text:'text',password:'password',convert:'convert',dates:'dates',timer:'dates',percent:'percent',bill:'percent',qr:'qr',pdf:'pdf'}))assert.equal(G.resolve(groups,id).id,group);
 assert.equal(G.resolve(groups,'pro-preview'),null);
 assert.equal(G.resolve(groups,'unknown'),null);
});
test('preview incomplete groups hide unavailable modes, without orphaned category buttons',()=>{
 const result=G.available(['image','contrast','docconvert','text','pdf']);
 assert.deepEqual(result.map(x=>x.id),['pdf','docconvert','image','text']);
 assert.deepEqual(result.find(x=>x.id==='image').members,['image','contrast']);
});
test('every category and sub-tool label is translated',()=>{
 for(const [code,dict] of Object.entries(L.catalog))for(const g of G.catalog){
  assert.ok(dict.ui[g.label],code+' '+g.label);
  for(const id of g.members)assert.ok(dict.ui[id],code+' '+id);
 }
});

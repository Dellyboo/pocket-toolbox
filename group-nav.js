'use strict';
// Map a legacy or current tool ID to the primary category without changing links.
const BoxaGroups=(()=>{
 const catalog=[
  {id:'pdf',label:'pdf',icon:'▤',members:['pdf','pdfcompress']},
  {id:'docconvert',label:'docconvert',icon:'▧',members:['docconvert']},
  {id:'image',label:'imageGroup',icon:'▧',members:['image','compress','contrast']},
  {id:'background',label:'background',icon:'◉',members:['background']},
  {id:'media',label:'media',icon:'▷',members:['media']},
  {id:'qr',label:'qr',icon:'▦',members:['qr']},
  {id:'speed',label:'speed',icon:'⇅',members:['speed']},
  {id:'convert',label:'convertGroup',icon:'⇄',members:['convert','currency','timezone']},
  {id:'text',label:'textGroup',icon:'Aa',members:['text']},
  {id:'password',label:'securityGroup',icon:'⚿',members:['password','linktools']},
  {id:'dates',label:'timeGroup',icon:'◷',members:['dates','timer']},
  {id:'percent',label:'calculatorGroup',icon:'%',members:['percent','bill']}
 ];
 function available(panelIds){const ids=new Set(panelIds);return catalog.filter(g=>ids.has(g.id)).map(g=>({...g,members:g.members.filter(id=>ids.has(id))}));}
 function resolve(groups,id){return groups.find(g=>g.members.includes(id))??null;}
 return {catalog,available,resolve};
})();
if(typeof module!=='undefined')module.exports=BoxaGroups;

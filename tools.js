/* Pure functions, usable in browser and Node. */
'use strict';
const Pocket = (() => {
 const tables={length:{m:1,km:1000,cm:.01,mm:.001,in:.0254,ft:.3048,mi:1609.344},weight:{kg:1,g:.001,lb:.45359237,oz:.028349523125},data:{B:1,KB:1000,MB:1e6,GB:1e9},temperature:{'°C':1,'°F':1,K:1}};
 function convert(num,category,from,to){if(!Number.isFinite(num)||!(from in tables[category])||!(to in tables[category]))return NaN;if(category==='temperature'){const c=from==='°C'?num:from==='°F'?(num-32)*5/9:num-273.15;return to==='°C'?c:to==='°F'?c*9/5+32:c+273.15;}return num*tables[category][from]/tables[category][to];}
 function clean(text){return text.split(/\r?\n/).map(s=>s.replace(/[\t ]+/g,' ').trim()).join('\n').replace(/\n{3,}/g,'\n\n').trim();}
 function counts(text,locale='en'){const words=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(locale,{granularity:'word'}).segment(text)].filter(s=>s.isWordLike).length:(text.trim()?text.trim().split(/\s+/).length:0);const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(locale,{granularity:'grapheme'}).segment(text)].length:Array.from(text).length;return{words,chars,lines:text?text.split(/\r?\n/).length:0};}
 function randomIndex(n,crypto){const bytes=new Uint32Array(1),limit=2**32-(2**32%n);do{crypto.getRandomValues(bytes);}while(bytes[0]>=limit);return bytes[0]%n;}
 function password(length,options,crypto){if(!Number.isInteger(length)||length<12||length>64)throw Error('Invalid length');const groups=['abcdefghijklmnopqrstuvwxyz'];if(options.upper)groups.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');if(options.numbers)groups.push('0123456789');if(options.symbols)groups.push('!@#$%^&*()-_=+[]{}?');const pool=groups.join(''),pick=s=>s[randomIndex(s.length,crypto)],out=groups.map(pick);while(out.length<length)out.push(pick(pool));for(let i=out.length-1;i>0;i--){const j=randomIndex(i+1,crypto);[out[i],out[j]]=[out[j],out[i]];}return out.join('');}
 function luminance(hex){if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error('Invalid color');const rgb=hex.match(/[0-9a-f]{2}/ig).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
 function contrast(a,b){const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
 return{tables,convert,clean,counts,password,contrast};
})();if(typeof module!=='undefined')module.exports=Pocket;

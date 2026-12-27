const assert=require('node:assert/strict'), test=require('node:test'),fs=require('fs');
const c=require('../conversions-core.js'),l=require('../conversions-languages.js');
test('all 13 locales translated and every panel key present',()=>{
 assert.equal(Object.keys(l).length,13);
 const keys=Object.keys(l.en),panel=fs.readFileSync(__dirname+'/../index.html','utf8');
 for(const dict of Object.values(l)){assert.deepEqual(Object.keys(dict),keys);for(const k of keys){assert.ok(dict[k]);assert.deepEqual((dict[k].match(/\{\w+\}/g)||[]).sort(),(l.en[k].match(/\{\w+\}/g)||[]).sort(),k);}}
 for(const m of panel.matchAll(/data-cv="([^"]+)"/g))assert.ok(keys.includes(m[1]),m[1]);
});
test('currency arithmetic and input validation',()=>{
 assert.equal(c.validateCurrency(100,150,'USD','JPY'),15000);
 assert.equal(c.validateCurrency(0,1,'USD','USD'),0);
 for(const x of [NaN,Infinity,-1])assert.throws(()=>c.validateCurrency(x,1,'USD','EUR'));
 for(const r of [0,NaN,Infinity,-1])assert.throws(()=>c.validateCurrency(10,r,'USD','EUR'));
 assert.throws(()=>c.validateCurrency(10,1,'USD','USA1'));
});
test('dated reference rate validates pair, date and positive value',()=>{
 const valid={base:'USD',quote:'JPY',rate:150,date:'2026-12-24'};
 assert.deepEqual(c.readRate(valid,'USD','JPY'),{date:'2026-12-24',rate:150});
 for(const patch of [{date:'2026-02-30'},{base:'EUR'},{rate:-1},{quote:'EUR'}])assert.throws(()=>c.readRate({...valid,...patch},'USD','JPY'));
});
test('Tokyo London and India fractional-time conversions',()=>{
 assert.deepEqual(c.convertTime('2026-12-27T18:00','Asia/Tokyo','Europe/London')[0].destination,[2026,12,27,9,0,0]);
 assert.deepEqual(c.convertTime('2026-01-01T00:15','Asia/Kolkata','UTC')[0].destination,[2025,12,31,18,45,0]);
});
test('DST ambiguity and missing time',()=>{
 assert.deepEqual(c.convertTime('2026-11-01T01:30','America/New_York','UTC').map(x=>x.utc),['2026-11-01T05:30:00.000Z','2026-11-01T06:30:00.000Z']);
 assert.throws(()=>c.convertTime('2026-03-08T02:30','America/New_York','UTC'),{code:'zoneMissing'});
 assert.throws(()=>c.convertTime('2026-02-30T02:30','UTC','UTC'),{code:'zoneInvalid'});
 assert.throws(()=>c.convertTime('2026-02-20T02:30','Bad/Zone','UTC'),{code:'zoneInvalid'});
});
test('link cleaning preserves nontracking encodings and duplicate params, fragments',()=>{
 assert.deepEqual(c.cleanLink('https://example.com/A?x=%2f&UTM_source=test&x=2&fbclid=123#part?q=%2b'),{url:'https://example.com/A?x=%2f&x=2#part?q=%2b',removed:['utm_source','fbclid']});
 assert.deepEqual(c.cleanLink('https://example.com/test?foo=bar'),{url:'https://example.com/test?foo=bar',removed:[]});
 assert.deepEqual(c.cleanLink('https://example.com/?utm_source=x#hello'),{url:'https://example.com/#hello',removed:['utm_source']});
 assert.throws(()=>c.cleanLink('https://example.com/?%58-amz-signature=abc&utm_source=x'),{code:'linkSigned'});
 assert.throws(()=>c.cleanLink('javascript:alert(1)'),{code:'linkInvalid'});
 assert.throws(()=>c.cleanLink('https://user:pass@example.com/'),{code:'linkInvalid'});
});
test('median and aggregate throughput',()=>{
 assert.equal(c.median([10,2,9,3]),6);assert.equal(c.median([]),null);assert.equal(c.mbps([{bytes:1e6,ms:1000},{bytes:3e6,ms:3000}]),8);
});

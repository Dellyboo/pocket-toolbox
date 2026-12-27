/* BOXA Toolbox — dependency-free local plain-background removal. MIT. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.BoxaBackgroundCore=factory();})(typeof globalThis!=="undefined"?globalThis:this,()=>{
"use strict";
const MAX_PIXELS=8_000_000, MAX_SIDE=4096;
function validate(p,w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>MAX_SIDE||h>MAX_SIDE||w*h>MAX_PIXELS||!p||p.length!==w*h*4)throw Error("limit");}
function estimate(p,w,h){
 validate(p,w,h);
 // Sample at most ~2048 evenly spaced points on the border, ignore transparent pixels.
 const perimeter=w===1||h===1?w*h:2*(w+h)-4;
 const stride=Math.max(1,Math.ceil(perimeter/2048)), bins=new Map(), samples=[];
 function sample(x,y){const i=(y*w+x)*4;if(p[i+3]<32)return;const r=p[i],g=p[i+1],b=p[i+2];const k=(r>>5)*64+(g>>5)*8+(b>>5);
 const z=bins.get(k)||{n:0,r:0,g:0,b:0};z.n++;z.r+=r;z.g+=g;z.b+=b;bins.set(k,z);samples.push([r,g,b]);}
 for(let x=0;x<w;x+=stride){sample(x,0);if(h>1)sample(x,h-1);}
 for(let y=1;y<h-1;y+=stride){sample(0,y);if(w>1)sample(w-1,y);}
 if(!samples.length)return[255,255,255];
 const ranked=[...bins.values()].sort((a,b)=>b.n-a.n);
 const top=ranked[0], base=[top.r/top.n,top.g/top.n,top.b/top.n];
 // Refine the most frequent coarse color with the neighboring colors.
 const close=samples.filter(c=>c.reduce((s,v,i)=>s+(v-base[i])**2,0)<=48**2);
 if(!close.length)return base.map(Math.round);
 return [0,1,2].map(k=>Math.round(close.reduce((s,c)=>s+c[k],0)/close.length));
}
function remove(data,w,h,color,tolerance,feather){
 validate(data,w,h);
 if(!Array.isArray(color)||color.length!==3||color.some(v=>!Number.isFinite(v)||v<0||v>255))throw Error("color");
 if(!Number.isFinite(tolerance)||tolerance<0||tolerance>180||!Number.isFinite(feather)||feather<0||feather>60)throw Error("range");
 const n=w*h, seen=new Uint8Array(n), queue=new Uint32Array(n), threshold=tolerance+feather, limit2=threshold**2;let tail=0,head=0,removed=0;
 function reach(i){if(seen[i])return;seen[i]=1;const b=i*4,r=data[b]-color[0],g=data[b+1]-color[1],v=data[b+2]-color[2];
   if(data[b+3]===0||r*r+g*g+v*v<=limit2){queue[tail++]=i;}}
 for(let x=0;x<w;x++){reach(x);if(h>1)reach((h-1)*w+x);}
 for(let y=1;y<h-1;y++){reach(y*w);if(w>1)reach(y*w+w-1);}
 while(head<tail){
   const i=queue[head++],b=i*4;
   if(data[b+3]){
      const d=Math.hypot(data[b]-color[0],data[b+1]-color[1],data[b+2]-color[2]);
      const a=d<=tolerance?0:feather?Math.min(1,(d-tolerance)/feather):1;
      const old=data[b+3];data[b+3]=Math.round(a*old);if(data[b+3]<old)removed++;
      if(data[b+3]===0){data[b]=0;data[b+1]=0;data[b+2]=0;}
   }
   if(i%w>0)reach(i-1);if(i%w<w-1)reach(i+1);if(i>=w)reach(i-w);if(i<n-w)reach(i+w);
 }
 return {pixels:data,changed:removed,percent:100*removed/n};
}
return{MAX_PIXELS,MAX_SIDE,estimate,remove};
});

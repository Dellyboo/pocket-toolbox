"use strict";
importScripts("background-core.js");
self.onmessage=e=>{
 try{
  const {pixels,w,h,color,tolerance,feather}=e.data;
  const result=BoxaBackgroundCore.remove(new Uint8ClampedArray(pixels),w,h,color,tolerance,feather);
  self.postMessage({ok:true,pixels:result.pixels.buffer,changed:result.changed,percent:result.percent},[result.pixels.buffer]);
 } catch(error){self.postMessage({ok:false,error:String(error.message||error)});}
};

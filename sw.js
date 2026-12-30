'use strict';
// Keep the prior worker alive until its clients close. Never delete student data.
const HOME=new URL('./',self.location).href, PAGE='unit2-2500001', LIB='unit2-libs-25';
const assets=['./','teacher.html','manifest.webmanifest',...['core/runtime.js','media/inspection.js','reports/download.js','core/app.js','libraries/mediabunny.js','workers/whisper.js','css/main.css','css/mobile.css'].map(x=>x+'?v=2500001')].map(x=>new URL(x,HOME).href);
async function net(request,ms){
  const ac=new AbortController(),id=setTimeout(()=>ac.abort(),ms);
  try{return await fetch(request,{signal:ac.signal,cache:'no-cache'})}finally{clearTimeout(id)}
}
async function saved(box,url){
  try{return await (await caches.open(box)).match(url)}catch{return null}
}
async function put(box,url,response){
  if(!response.ok||response.type==='opaque')return false;
  try{
    if(url===HOME){
      const text=await response.clone().text();
      if(!text.includes('core/app.js?v=2500001')||!text.trim().endsWith('</html>'))return false;
    }
    await (await caches.open(box)).put(url,response);return true
  }catch{return false}
}
async function keep(){
  for (const url of assets){
    const r=await net(url,20000);
    if(!await put(PAGE,url,r))throw Error('CACHE_WRITE');
  }
}
self.addEventListener('install',e=>e.waitUntil(keep().catch(()=>{})));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function serve(q,url,box,preferCache){
  const old=await saved(box,url);
  if(preferCache&&old)return old;
  try{
    const r=await net(q,box===LIB?60000:old?5000:18000);
    if(!r.ok&&old)return old;
    if(r.ok)await put(box,url,r.clone());
    return r;
  }catch{
    return old||new Response('เปิดไม่ได้ กรุณาตรวจเครือข่ายแล้วลองใหม่',{status:503,headers:{'Content-Type':'text/plain;charset=UTF-8'}})
  }
}
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url),base=u.origin+u.pathname;
  if(q.mode==='navigate'&&(base===HOME||base===HOME+'index.html'||base===HOME+'teacher.html')){
    e.respondWith(serve(q,base===HOME+'teacher.html'?base:HOME,PAGE,false))
  }else if(assets.includes(u.href))e.respondWith(serve(q,u.href,PAGE,true));
  else if((u.hostname==='cdn.jsdelivr.net'&&u.pathname.startsWith('/npm/@huggingface/transformers@'))||['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname)){
    e.respondWith(serve(new Request(u.href,{mode:'cors',credentials:'omit'}),u.href,LIB,true))
  }
});
self.addEventListener('message',e=>{
  if(e.data?.type==='keep-page')e.waitUntil(keep().then(()=>e.ports[0].postMessage({ok:true}),x=>e.ports[0].postMessage({ok:false,why:x.message})))
});

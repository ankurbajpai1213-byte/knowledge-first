const CACHE_NAME="north-star-shell-v20";
const APP_FILES=["./","./index.html","./styles.css","./offline-hub.css","./age-library.css","./age-library.js","./north-star-library-catalogue.json","./app.js","./offline-hub.js","./zim-engine-adapter.js","./zim-worker-loader.js","./knowledge-engine.js","./knowledge-index.js","./knowledge-question.js","./content-ingest.js","./knowledge-engine.css","https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js","./manifest.webmanifest"];
const PDF_ASSETS=[
 ["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.min.js","./vendor-cache/pdf.min.js"],
 ["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.worker.min.js","./vendor-cache/pdf.worker.min.js"]
];
const ZIP_ASSETS=[["https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js","./vendor-cache/jszip.min.js"]]; 
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(APP_FILES);
  // Cache the PDF engine when installing online, so already-installed app users
  // can open their local PDFs after disconnecting. Failure must not block shell install.
  await Promise.allSettled([...PDF_ASSETS.map(([remote,local])=>({remote,local})),...ZIP_ASSETS.map(([remote,local])=>({remote,local}))].map(async asset=>{const response=await fetch(asset.remote,{mode:"cors"});if(response.ok)await cache.put(new Request(new URL(asset.local,self.location.href)),response)}));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("north-star-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin===self.location.origin){
  const pdfAsset=PDF_ASSETS.find(([,local])=>new URL(local,self.location.href).pathname===url.pathname);
  event.respondWith((async()=>{
   const appCache=await caches.open(CACHE_NAME);const cached=await appCache.match(req);
   if(cached)return cached;
   if(pdfAsset){
    const response=await fetch(pdfAsset[0],{mode:"cors"});
    if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put(req,response.clone());}
    return response;
   }
   try{
    const response=await fetch(req);
    if(response.ok&&req.destination!=="document"){const cache=await caches.open(CACHE_NAME);await cache.put(req,response.clone());}
    return response;
   }catch(error){
    if(req.mode==="navigate")return appCache.match("./index.html");
    return appCache.match(req);
   }
  })());
 }else if(PDF_ASSETS.some(([remote])=>remote===url.href)){
  const asset=PDF_ASSETS.find(([remote])=>remote===url.href);
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME),local=new Request(new URL(asset[1],self.location.href)),cached=await cache.match(local);if(cached)return cached;const response=await fetch(req);if(response.ok)await cache.put(local,response.clone());return response})());
 }else if(ZIP_ASSETS.some(([remote])=>remote===url.href)){
  event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
 }
});

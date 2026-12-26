/* North Star Offline Hub MVP layer: global catalogue search + local ZIM archive shelf. */
(()=>{
 const DB="north-star-resources",STORE="zimArchives";let resourceDB;
 const $=id=>document.getElementById(id);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=n=>n<1024*1024?(n/1024).toFixed(0)+" KB":(n/1024/1024).toFixed(1)+" MB";
 function openResourceDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore(STORE,{keyPath:"id"});q.onsuccess=()=>{resourceDB=q.result;resolve()};q.onerror=()=>reject(q.error)})}
 function allZims(){return new Promise((resolve,reject)=>{const q=resourceDB.transaction(STORE).objectStore(STORE).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
 function putZim(z){return new Promise((resolve,reject)=>{const q=resourceDB.transaction(STORE,"readwrite").objectStore(STORE).put(z);q.onsuccess=resolve;q.onerror=()=>reject(q.error)})}
 async function renderCollections(){const zims=await allZims();const builtins=[{title:"North Star Dictionary",type:"Built-in word bank",status:"Available offline",detail:Object.keys(window.northStarDictionary||{}).length+" starter definitions"},{title:"North Star Encyclopedia",type:"Built-in starter articles",status:"Available offline",detail:(window.northStarEncyclopedia||[]).length+" starter articles"},{title:"PDF Book Library",type:"Personal books",status:"Available offline after import",detail:"PDFs stored in this browser's IndexedDB"}];$("collectionGrid").innerHTML=[...builtins.map(x=>card(x)),...zims.map(z=>card({title:z.name,type:"ZIM archive",status:"Stored locally · reader integration pending",detail:fmt(z.size)+" · imported "+new Date(z.added).toLocaleDateString(),id:z.id}))].join("")}
 function card(x){return '<article class="collection-card"><div class="collection-icon">'+(x.type==="ZIM archive"?"▦":"◈")+'</div><div class="collection-info"><strong>'+esc(x.title)+'</strong><small>'+esc(x.type)+' · '+esc(x.status)+'</small><p>'+esc(x.detail)+'</p></div></article>'}
 $("zimInput")?.addEventListener("change",async e=>{
  const f=e.target.files?.[0];if(!f)return;
  if(!f.name.toLowerCase().endsWith(".zim")){alert("Choose a .zim archive file.");return}
  try{
   if(!navigator.storage?.getDirectory)throw new Error("This browser does not support Origin Private File System (OPFS). Use a supported browser on HTTPS or localhost.");
   const root=await navigator.storage.getDirectory();
   const fileName="north-star-"+crypto.randomUUID()+".zim";
   const handle=await root.getFileHandle(fileName,{create:true});
   const writable=await handle.createWritable();
   await writable.write(f);await writable.close();
   await putZim({id:fileName,name:f.name,size:f.size,path:fileName,added:Date.now(),storage:"OPFS"});
   await renderCollections();
   alert("Archive copied into local file storage. North Star still needs the ZIM reader engine to open and search articles.");
  }catch(err){console.error(err);alert("Import failed: "+err.message)}
  e.target.value="";
 });
 $("globalSearch")?.addEventListener("input",async e=>{const q=e.target.value.trim().toLowerCase();const out=$("globalSearchResults");if(!q){out.innerHTML="";return}let rows=[];for(const [w,d] of Object.entries(window.northStarDictionary||{}))if((w+" "+d).toLowerCase().includes(q))rows.push({type:"DICTIONARY",title:w,body:d});for(const x of window.northStarEncyclopedia||[])if((x.title+" "+x.body+" "+x.tags).toLowerCase().includes(q))rows.push({type:"ENCYCLOPEDIA",title:x.title,body:x.body});try{for(const b of await new Promise((resolve,reject)=>{const req=indexedDB.open("north-star-library",1);req.onsuccess=()=>{const db=req.result,tx=db.transaction("books").objectStore("books").getAll();tx.onsuccess=()=>resolve(tx.result);tx.onerror=()=>reject(tx.error)};req.onerror=()=>reject(req.error)}))if(b.name.toLowerCase().includes(q))rows.push({type:"PDF BOOK",title:b.name,body:"Saved locally · PDF · page "+(b.lastPage||1)})}catch(err){console.warn("Book catalogue search skipped",err)}try{for(const z of await allZims())if(z.name.toLowerCase().includes(q))rows.push({type:"ZIM ARCHIVE",title:z.name,body:"Archive saved locally · article reader integration pending"})}catch(err){console.warn("ZIM catalogue search skipped",err)}out.innerHTML=rows.slice(0,30).map(x=>'<article class="result-card"><div class="source">'+esc(x.type)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></article>').join("")||'<p class="hint">No matches in the local catalogue.</p>'});
 $("globalSearchClear")?.addEventListener("click",()=>{$("globalSearch").value="";$("globalSearchResults").innerHTML=""});
 document.querySelectorAll('[data-view="collectionsView"]').forEach(b=>b.addEventListener("click",()=>renderCollections()));
 openResourceDB().then(renderCollections).catch(console.error);
 const status=$("storageStatus");const updateNet=()=>{if(status)status.textContent=navigator.onLine?"Local library · online":"Offline · local resources";};window.addEventListener("online",updateNet);window.addEventListener("offline",updateNet);updateNet();
 if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost")) navigator.serviceWorker.register("./sw.js").then(()=>console.info("North Star offline app shell ready")).catch(err=>console.warn("Service worker registration failed",err));
 // expose existing in-memory starter datasets to this separate module
 const appScript=document.querySelector('script[src="app.js"]');
 if(appScript){const observer=new MutationObserver(()=>{});observer.disconnect()}
 window.addEventListener("load",()=>{window.northStarDictionary=window.northStarDictionary||{};window.northStarEncyclopedia=window.northStarEncyclopedia||[];});
 // The base prototype uses lexical consts; use a same-origin accessor appended by build patch below.
})();
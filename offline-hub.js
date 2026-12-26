/* North Star Offline Hub: cross-resource search, collection inventory, and OPFS archive shelf. */
(()=>{
 const DB="north-star-resources",STORE="zimArchives";let resourceDB;
 const $=id=>document.getElementById(id);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=n=>n<1024*1024?(n/1024).toFixed(0)+" KB":(n/1024/1024).toFixed(1)+" MB";
 const openDB=()=>new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore(STORE,{keyPath:"id"});q.onsuccess=()=>{resourceDB=q.result;resolve()};q.onerror=()=>reject(q.error)});
 const allZims=()=>new Promise((resolve,reject)=>{const q=resourceDB.transaction(STORE).objectStore(STORE).getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
 const putZim=z=>new Promise((resolve,reject)=>{const q=resourceDB.transaction(STORE,"readwrite").objectStore(STORE).put(z);q.onsuccess=resolve;q.onerror=()=>reject(q.error)});
 const deleteZim=id=>new Promise((resolve,reject)=>{const q=resourceDB.transaction(STORE,"readwrite").objectStore(STORE).delete(id);q.onsuccess=resolve;q.onerror=()=>reject(q.error)});
 async function renderCollections(){
  const zims=await allZims(),dict=window.northStarDictionary||{},ency=window.northStarEncyclopedia||[];
  const builtins=[
   {title:"North Star Dictionary",type:"Built-in word bank",status:"Available offline",detail:Object.keys(dict).length+" starter definitions"},
   {title:"North Star Encyclopedia",type:"Built-in starter articles",status:"Available offline",detail:ency.length+" starter articles"},
   {title:"PDF Book Library",type:"Personal books",status:"Available offline after import",detail:"PDFs stored in this browser's IndexedDB"},
   {title:"ZIM Knowledge Archives",type:"Archive reader",status:"Engine integration in progress",detail:"Imported archives are stored locally; article browsing is not available yet"}
  ];
  $("collectionGrid").innerHTML=[...builtins.map(x=>card(x)),...zims.map(z=>card({title:z.name,type:"ZIM archive",status:"Stored locally · reader pending",detail:fmt(z.size)+" · imported "+new Date(z.added).toLocaleDateString(),id:z.id}))].join("");
  $("collectionGrid").querySelectorAll("[data-remove-zim]").forEach(b=>b.addEventListener("click",async()=>{
   const id=b.dataset.removeZim;if(!confirm("Remove this locally stored ZIM archive?"))return;
   try{await (await navigator.storage.getDirectory()).removeEntry(id)}catch(err){console.warn("OPFS cleanup:",err)}
   await deleteZim(id);await renderCollections();
  }));
 }
 function card(x){return '<article class="collection-card"><div class="collection-icon">'+(x.type==="ZIM archive"?"▦":"◈")+'</div><div class="collection-info"><strong>'+esc(x.title)+'</strong><small>'+esc(x.type)+' · '+esc(x.status)+'</small><p>'+esc(x.detail)+'</p>'+(x.id?'<button type="button" class="text-button" data-remove-zim="'+esc(x.id)+'">Remove archive</button>':'')+'</div></article>'}
 async function importZim(file){
  if(!file.name.toLowerCase().endsWith(".zim"))throw new Error("Choose a .zim archive file.");
  if(!navigator.storage?.getDirectory)throw new Error("OPFS is not supported here. Use a current Chromium browser on HTTPS or localhost.");
  const root=await navigator.storage.getDirectory(),id="north-star-"+crypto.randomUUID()+".zim";
  const handle=await root.getFileHandle(id,{create:true}),writable=await handle.createWritable();
  await writable.write(file);await writable.close();
  try{await putZim({id,name:file.name,size:file.size,added:Date.now(),storage:"OPFS"})}
  catch(err){try{await root.removeEntry(id)}catch{}throw err}
  await renderCollections();
  alert("Archive stored locally. The ZIM reader engine is still being integrated, so articles cannot yet be opened from North Star.");
 }
 function getBooks(){return new Promise((resolve,reject)=>{const req=indexedDB.open("north-star-library",1);req.onsuccess=()=>{const db=req.result;try{const q=db.transaction("books").objectStore("books").getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)}catch(e){reject(e)}};req.onerror=()=>reject(req.error)})}
 function renderSearchRows(rows,out){out.innerHTML=rows.slice(0,35).map((x,i)=>'<button type="button" class="hub-result result-card" data-result="'+i+'"><div class="source">'+esc(x.type)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p><small>Open result ↗</small></button>').join("")||'<p class="hint">No matches in installed local resources.</p>';out.querySelectorAll("[data-result]").forEach(b=>b.addEventListener("click",()=>openSearchResult(rows[Number(b.dataset.result)])))}
 function openSearchResult(x){
  if(x.type==="DICTIONARY"){const input=$("dictionarySearch");input.value=x.title;showView("dictionaryView");renderDictionary(x.title)}
  else if(x.type==="ENCYCLOPEDIA"){const input=$("encyclopediaSearch");input.value=x.title;showView("encyclopediaView");renderEncyclopedia(x.title)}
  else if(x.type==="PDF BOOK"){if(typeof openBook==="function")openBook(x.id);else showView("booksView")}
  else if(x.type==="ZIM ARCHIVE"){showView("collectionsView");renderCollections();alert("This archive is stored on the device. Article reading and archive search are not yet available in this build.")}
 }
 async function searchAll(query){
  const q=query.trim().toLowerCase(),out=$("globalSearchResults");if(!q){out.innerHTML="";return}
  const rows=[];
  for(const [w,d] of Object.entries(window.northStarDictionary||{}))if((w+" "+d).toLowerCase().includes(q))rows.push({type:"DICTIONARY",title:w,body:d});
  for(const x of window.northStarEncyclopedia||[])if((x.title+" "+x.body+" "+x.tags).toLowerCase().includes(q))rows.push({type:"ENCYCLOPEDIA",title:x.title,body:x.body});
  try{for(const b of await getBooks())if(b.name.toLowerCase().includes(q))rows.push({type:"PDF BOOK",title:b.name,body:"Saved locally · PDF · last page "+(b.lastPage||1),id:b.id})}catch(err){console.warn("PDF catalogue search:",err)}
  try{for(const z of await allZims())if(z.name.toLowerCase().includes(q))rows.push({type:"ZIM ARCHIVE",title:z.name,body:"Stored locally · article reader integration pending",id:z.id})}catch(err){console.warn("ZIM catalogue search:",err)}
  renderSearchRows(rows,out);
 }
 $("zimInput")?.addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f)return;try{await importZim(f)}catch(err){console.error(err);alert("Import failed: "+err.message)}e.target.value=""});
 let searchTimer;
 $("globalSearch")?.addEventListener("input",e=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>searchAll(e.target.value),120)});
 $("globalSearchClear")?.addEventListener("click",()=>{$("globalSearch").value="";$("globalSearchResults").innerHTML="";$("globalSearch").focus()});
 document.querySelectorAll('[data-view="collectionsView"]').forEach(b=>b.addEventListener("click",()=>renderCollections()));
 openDB().then(renderCollections).catch(err=>console.error("Offline collections DB:",err));
 const status=$("storageStatus"),updateNet=()=>{if(status)status.textContent=navigator.onLine?"Local library · online":"Offline · local resources"};
 window.addEventListener("online",updateNet);window.addEventListener("offline",updateNet);updateNet();
 if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("./sw.js").then(()=>console.info("North Star app shell ready")).catch(err=>console.warn("Service worker registration:",err));
})();

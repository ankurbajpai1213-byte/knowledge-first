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
   {title:"Local Book Library",type:"Personal books",status:"Available offline after import",detail:"Imported PDF, EPUB, DOCX, HTML, TXT and other supported files stored in this browser"},
   {title:"ZIM Knowledge Archives",type:"Archive reader",status:"Experimental reader available",detail:"Open local archive to search and read articles"}
  ];
  $("collectionGrid").innerHTML=[...builtins.map(x=>card(x)),...zims.map(z=>card({title:z.name,type:"ZIM archive",status:"Stored locally · open/search",detail:fmt(z.size)+" · imported "+new Date(z.added).toLocaleDateString(),id:z.id}))].join("");
  $("collectionGrid").querySelectorAll("[data-open-zim]").forEach(b=>b.addEventListener("click",()=>openZimArchive(b.dataset.openZim)));
  $("collectionGrid").querySelectorAll("[data-remove-zim]").forEach(b=>b.addEventListener("click",async()=>{
   const id=b.dataset.removeZim;if(!confirm("Remove this locally stored ZIM archive?"))return;
   try{await (await navigator.storage.getDirectory()).removeEntry(id)}catch(err){console.warn("OPFS cleanup:",err)}
   await deleteZim(id);await renderCollections();
  }));
 }
 function card(x){return '<article class="collection-card"><div class="collection-icon">'+(x.type==="ZIM archive"?"▦":"◈")+'</div><div class="collection-info"><strong>'+esc(x.title)+'</strong><small>'+esc(x.type)+' · '+esc(x.status)+'</small><p>'+esc(x.detail)+'</p>'+(x.id?'<button type="button" class="text-button" data-open-zim="'+esc(x.id)+'">Open archive</button><button type="button" class="text-button" data-remove-zim="'+esc(x.id)+'">Remove archive</button>':'')+'</div></article>'}
 async function importZim(file){
  if(!file.name.toLowerCase().endsWith(".zim"))throw new Error("Choose a .zim archive file.");
  if(!navigator.storage?.getDirectory)throw new Error("OPFS is not supported here. Use a current Chromium browser on HTTPS or localhost.");
  const root=await navigator.storage.getDirectory(),id="north-star-"+crypto.randomUUID()+".zim";
  const handle=await root.getFileHandle(id,{create:true}),writable=await handle.createWritable();
  await writable.write(file);await writable.close();
  try{await putZim({id,name:file.name,size:file.size,added:Date.now(),storage:"OPFS"})}
  catch(err){try{await root.removeEntry(id)}catch{}throw err}
  await renderCollections();
  alert("Archive stored locally. Use Open archive below to search and read. First use loads the open-source engine online.");
 }
 let zimEngine=null,zimCurrent=null;
 async function openZimArchive(id){try{if(zimEngine)zimEngine.close();zimEngine=new window.NorthStarZimEngine();zimCurrent=id;$("zimReader").classList.remove("hidden");$("zimReaderTitle").textContent=(await allZims()).find(z=>z.id===id)?.name||"ZIM archive";$("zimReaderStatus").textContent="Loading engine and archive…";const count=await zimEngine.open(id);$("zimReaderStatus").textContent=Number(count).toLocaleString()+" articles. Search above to find a page.";renderCollections();}catch(err){console.error("ZIM open failed",err);$("zimReaderStatus").textContent="Could not open archive: "+err.message+". First use needs internet for the engine; archive must be a valid ZIM."}}
 async function searchZim(){if(!zimEngine)return;const q=$("zimSearchInput").value.trim();if(!q)return;$("zimSearchResults").innerHTML="<p>Searching…</p>";try{const rows=await zimEngine.search(q,35);$("zimSearchResults").innerHTML=rows.map((r,i)=>'<button class="hub-result result-card" data-zim-result="'+i+'"><h3>'+esc(r.title)+'</h3><p>'+esc(r.snippet||r.path)+'</p><small>Open article</small></button>').join("")||"<p>No results found.</p>";$("zimSearchResults").querySelectorAll("[data-zim-result]").forEach(b=>b.addEventListener("click",()=>openZimArticle(rows[Number(b.dataset.zimResult)].path)));}catch(err){$("zimSearchResults").textContent="Search failed: "+err.message}}
 function resolveZimHref(href,basePath){const raw=String(href||"").trim();if(!raw||/^(https?:|mailto:|javascript:|data:|blob:|tel:)/i.test(raw))return null;const hash=raw.includes("#")?raw.slice(raw.indexOf("#")):"",withoutHash=raw.split("#")[0],query=withoutHash.split("?")[0];if(!query)return {path:basePath,hash};let parts=query.startsWith("/")?[]:basePath.split("/").slice(0,-1);for(const part of query.replace(/^\//,"").split("/")){if(!part||part===".")continue;if(part==="..")parts.pop();else parts.push(part)}return {path:parts.join("/"),hash}}
 async function openZimArticle(path,fragment=""){if(!zimEngine)return;try{const entry=await zimEngine.getEntryByPath(path,true);if(!entry?.content?.length){$("zimArticle").innerHTML="<p>Article not found in this archive.</p>";return}const actualPath=entry.path||path,doc=new DOMParser().parseFromString(new TextDecoder("utf-8").decode(entry.content),"text/html");doc.querySelectorAll("script,iframe,object,embed,form,style,link,meta,base").forEach(n=>n.remove());doc.querySelectorAll("*").forEach(el=>Array.from(el.attributes).forEach(attr=>{const n=attr.name.toLowerCase(),v=attr.value.trim();if(n.startsWith("on")||n==="src"||n==="srcset"||n==="style")el.removeAttribute(attr.name);else if(n==="href"){const target=resolveZimHref(v,actualPath);el.removeAttribute(attr.name);if(target){el.dataset.zimPath=target.path;el.dataset.zimFragment=target.hash}}}));$("zimArticle").innerHTML="";$("zimArticle").appendChild(doc.body);$("zimArticle").querySelectorAll("[data-zim-path]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();openZimArticle(el.dataset.zimPath,el.dataset.zimFragment)}));$("zimArticle").scrollIntoView({behavior:"smooth",block:"start"});if(fragment){const id=decodeURIComponent(fragment.replace(/^#/,""));setTimeout(()=>{const target=$("zimArticle").querySelector("#"+CSS.escape(id))||$("zimArticle").querySelector('[name="'+CSS.escape(id)+'"]');target?.scrollIntoView({block:"start"})},0)}}catch(err){$("zimArticle").textContent="Article failed: "+err.message}}
 $("zimSearchInput")?.addEventListener("keydown",e=>{if(e.key==="Enter")searchZim()});$("zimSearchButton")?.addEventListener("click",searchZim);
  function getBooks(){return new Promise((resolve,reject)=>{const req=indexedDB.open("north-star-library",1);req.onsuccess=()=>{const db=req.result;try{const q=db.transaction("books").objectStore("books").getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)}catch(e){reject(e)}};req.onerror=()=>reject(req.error)})}
 function renderSearchRows(rows,out){out.innerHTML=rows.slice(0,35).map((x,i)=>'<button type="button" class="hub-result result-card" data-result="'+i+'"><div class="source">'+esc(x.type)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p><small>Open result ↗</small></button>').join("")||'<p class="hint">No matches in installed local resources.</p>';out.querySelectorAll("[data-result]").forEach(b=>b.addEventListener("click",()=>openSearchResult(rows[Number(b.dataset.result)])))}
 function openSearchResult(x){
  if(x.type==="DICTIONARY"){const input=$("dictionarySearch");input.value=x.title;showView("dictionaryView");renderDictionary(x.title)}
  else if(x.type==="ENCYCLOPEDIA"){const input=$("encyclopediaSearch");input.value=x.title;showView("encyclopediaView");renderEncyclopedia(x.title)}
  else if(x.type==="PDF BOOK"||x.type==="LOCAL DOCUMENT"||x.type==="LOCAL PASSAGE"){if(typeof openBook==="function")openBook(x.id);else showView("booksView")}
  else if(x.type==="ZIM ARCHIVE"){showView("collectionsView");renderCollections();openZimArchive(x.id)}
 }
 async function searchAll(query){
  const q=query.trim().toLowerCase(),out=$("globalSearchResults");if(!q){out.innerHTML="";return}
  const rows=[];
  for(const [w,d] of Object.entries(window.northStarDictionary||{}))if((w+" "+d).toLowerCase().includes(q))rows.push({type:"DICTIONARY",title:w,body:d});
  for(const x of window.northStarEncyclopedia||[])if((x.title+" "+x.body+" "+x.tags).toLowerCase().includes(q))rows.push({type:"ENCYCLOPEDIA",title:x.title,body:x.body});
  try{for(const b of await getBooks())if(b.name.toLowerCase().includes(q))rows.push({type:"LOCAL DOCUMENT",title:b.name,body:"Saved locally · "+(b.format||"PDF").toUpperCase()+" · last page "+(b.lastPage||1),id:b.id})}catch(err){console.warn("PDF catalogue search:",err)}
  try{for(const z of await allZims())if(z.name.toLowerCase().includes(q))rows.push({type:"ZIM ARCHIVE",title:z.name,body:"Stored locally · article reader integration pending",id:z.id})}catch(err){console.warn("ZIM catalogue search:",err)}
  try{if(window.NorthStarFullText){const hits=await window.NorthStarFullText.searchText(query);for(const p of hits.slice(0,6))rows.push({type:"LOCAL PASSAGE",title:p.title+" · page/chapter "+p.pageFrom,body:p.text.slice(0,420),id:p.bookId,score:p.score})}}catch(err){console.warn("Local passage search:",err)}
  renderSearchRows(rows,out);
 }
 async function checkOfflineReadiness(){const host=$("offlineReadinessResults");if(!host)return;host.innerHTML='<p class="hint">Checking caches and local storage…</p>';const checks=[];const shell=["./index.html","./styles.css","./offline-hub.css","./age-library.css","./app.js","./offline-hub.js","./knowledge-engine.js","./knowledge-index.js","./knowledge-question.js","./content-ingest.js","./manifest.webmanifest"];let cache=null;try{cache=await caches.open("north-star-shell-v13")}catch(e){}for(const path of shell){let ok=false;try{ok=!!(cache&&await cache.match(path))}catch(e){}checks.push({label:path.replace("./",""),ok,detail:ok?"Cached app component":"Not found in expected app cache"})}for(const [label,url] of [["PDF.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"],["PDF.js worker","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"],["JSZip","https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"]]){let ok=false;try{ok=!!await caches.match(url)}catch(e){}checks.push({label,ok,detail:ok?"Reader dependency cached":"Reader dependency not cached; may need internet"})}let zims=[];try{zims=await allZims()}catch(e){}checks.push({label:"Imported ZIM archive",ok:zims.length>0,detail:zims.length?zims.length+" archive(s) stored locally":"No ZIM archive stored"});host.innerHTML=checks.map(x=>'<div class="readiness-row"><span class="readiness-mark '+(x.ok?"ready":"missing")+'">'+(x.ok?"✓":"!")+'</span><div><strong>'+esc(x.label)+'</strong><small>'+esc(x.detail)+'</small></div></div>').join("")+'<p class="hint">'+checks.filter(x=>x.ok).length+' of '+checks.length+' components found locally. This cache inspection cannot guarantee offline reading; test with airplane mode enabled.</p>'}
 $("checkOfflineReadiness")?.addEventListener("click",checkOfflineReadiness);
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

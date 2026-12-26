/* North Star age-banded library catalogue and local file matching. */
(()=>{
 const CATALOGUE_URL="./north-star-library-catalogue.json";
 const $=id=>document.getElementById(id);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const norm=s=>String(s||"").toLowerCase().normalize("NFKD").replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
 let catalogue=null,books=[],ageBrowse="all";
 async function loadCatalogue(){
  try{const r=await fetch(CATALOGUE_URL);if(!r.ok)throw new Error("Catalogue request failed: "+r.status);catalogue=await r.json();renderAgeShelf()}
  catch(e){console.error("North Star catalogue:",e);const host=$("ageShelf");if(host)host.innerHTML='<p class="hint">The sample catalogue could not be loaded. Check that north-star-library-catalogue.json is available beside the app.</p>'}
 }
 function matchBook(entry){
  const wanted=norm(entry.file),title=norm(entry.title);
  return books.find(b=>norm(b.name+".pdf")===wanted||norm(b.name)===title)||null;
 }
 function renderAgeShelf(){
  const host=$("ageShelf");if(!host||!catalogue)return;
  const count=catalogue.collections.reduce((n,c)=>n+c.books.length,0);
  host.innerHTML='<div class="age-shelf-head"><div><p class="eyebrow">CURATED SAMPLE LIBRARY</p><h2>Books by age group</h2><p class="sub">Age ranges are suggested browsing shelves, not restrictions. Import your files to make them readable here.</p></div><div class="age-shelf-count">'+books.length+' imported<br><small>of '+count+' catalogue entries</small></div></div>'+
   catalogue.collections.map(group=>{
    const available=group.books.filter(matchBook).length;
    return '<section class="age-group" id="'+esc(group.id)+'"><header><div><h3>'+esc(group.label)+'</h3><small>'+group.books.length+' titles · '+available+' imported</small></div><span class="age-progress">'+available+'/'+group.books.length+'</span></header><div class="age-book-grid">'+group.books.map(entry=>{
     const book=matchBook(entry),format=entry.format==="pdf"?"PDF":"DOC";
     return '<article class="age-book '+(book?"is-imported":"is-missing")+'"><div class="age-book-mark">'+(book?"▤":"＋")+'</div><div class="age-book-info"><strong>'+esc(entry.title)+'</strong><small>'+esc(format)+(entry.note?' · '+esc(entry.note):"")+'</small><span class="file-state">'+(book?'Available on this device':'Not imported yet')+'</span></div>'+(book?'<button type="button" class="age-open" data-open-book="'+esc(book.id)+'">Read</button>':'')+'</article>';
    }).join("")+'</div></section>';
   }).join("");
  const filter=host.querySelector("#ageBrowseFilter");if(filter){filter.value=ageBrowse;filter.addEventListener("change",()=>{ageBrowse=filter.value;renderAgeShelf()})}\n  host.querySelectorAll("[data-open-book]").forEach(b=>b.addEventListener("click",()=>{if(typeof openBook==="function")openBook(b.dataset.openBook);else alert("PDF reader is not available yet.")}));
 }
 async function refreshBooks(){
  try{const req=indexedDB.open("north-star-library",1);req.onsuccess=()=>{const db=req.result;try{const q=db.transaction("books").objectStore("books").getAll();q.onsuccess=()=>{books=q.result||[];renderAgeShelf()};q.onerror=()=>console.warn("Catalogue book scan failed",q.error)}catch(e){console.warn("Catalogue book store not ready",e)}};req.onerror=()=>console.warn("Catalogue book DB failed",req.error)}
  catch(e){console.warn("Catalogue refresh:",e)}
 }
 function addShelfToBooksView(){
  const view=$("booksView");if(!view||$("ageShelf"))return;
  const shelf=document.createElement("div");shelf.id="ageShelf";shelf.className="age-shelf";const grid=$("booksGrid");
  if(grid&&grid.parentNode)grid.parentNode.insertBefore(shelf,grid);
 }
 document.addEventListener("northstar:books-updated",refreshBooks);
 addShelfToBooksView();loadCatalogue();refreshBooks();
})();

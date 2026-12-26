/* North Star universal local text extraction v0.1.
 * Supported: PDF (selectable text), TXT, Markdown, HTML, EPUB, DOCX.
 * Scanned PDFs require OCR; encrypted or malformed files return explicit errors.
 * Extraction runs in-browser and never uploads document text.
 */
(()=>{"use strict";
const xmlText=xml=>{const d=new DOMParser().parseFromString(xml,"application/xml");if(d.querySelector("parsererror"))throw Error("Malformed document XML");return d.documentElement?d.documentElement.textContent||"":""};
const zipPath=(base,href)=>{const parts=(base+"/"+decodeURIComponent(String(href||"").split("#")[0].split("?")[0])).split("/");const out=[];for(const part of parts){if(!part||part===".")continue;if(part==="..")out.pop();else out.push(part)}return out.join("/")};
const clean=s=>String(s||"").replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;/gi,"'").replace(/\s+/g," ").trim();
async function extract(file){
 const name=(file.name||"").toLowerCase(),ext=name.split(".").pop();
 if(ext==="pdf"||file.type==="application/pdf"){
  if(!window.pdfjsLib)throw Error("PDF engine is unavailable offline. Install the app while online once, then retry.");
  const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;let pages=[];
  for(let n=1;n<=pdf.numPages;n++){const p=await pdf.getPage(n),c=await p.getTextContent();pages.push({page:n,text:c.items.map(x=>x.str).join(" ").replace(/\s+/g," ").trim()})}
  return {format:"pdf",pages,title:file.name};
 }
 if(ext==="txt"||ext==="md"||ext==="markdown"||ext==="csv"||ext==="rtf"){
  let text=await file.text();if(ext==="rtf")text=text.replace(/\\par[d]?/g," ").replace(/\\'[0-9a-f]{2}/gi," ").replace(/\\[a-z]+-?\\d* ?/gi," ").replace(/[{}]/g," ");
  return {format:ext,pages:[{page:1,text:text.replace(/\s+/g," ").trim()}],title:file.name};
 }
 if(ext==="fb2"){const xml=await file.text(),doc=new DOMParser().parseFromString(xml,"application/xml");if(doc.querySelector("parsererror"))throw Error("Malformed FictionBook XML");const text=doc.querySelector("body")?.textContent||doc.documentElement.textContent||"";return {format:"fb2",pages:[{page:1,text:text.replace(/\s+/g," ").trim()}],title:file.name}}
 if(ext==="html"||ext==="htm"||ext==="xhtml"){
  const doc=new DOMParser().parseFromString(await file.text(),"text/html");doc.querySelectorAll("script,style,nav,header,footer,iframe").forEach(n=>n.remove());return {format:"html",pages:[{page:1,text:(doc.body?.innerText||doc.body?.textContent||"").replace(/\s+/g," ").trim()}],title:doc.title||file.name};
 }
 if(ext==="epub"||ext==="docx"||ext==="odt"){
  if(!window.JSZip)throw Error("ZIP document engine unavailable. Install while online once or choose TXT/PDF.");
  const zip=await JSZip.loadAsync(file);
  if(ext==="docx"||ext==="odt"){const path=ext==="docx"?"word/document.xml":"content.xml",entry=zip.file(path);if(!entry)throw Error(ext.toUpperCase()+" main document XML missing");const xml=await entry.async("text");const spaced=xml.replace(/<\/w:p>/g," ").replace(/<\/w:tab>/g," ").replace(/<\/w:br>/g," ").replace(/<\/text:p>/g," ").replace(/<\/text:h>/g," ");return {format:ext,pages:[{page:1,text:xmlText(spaced).replace(/\s+/g," ").trim()}],title:file.name}}
  const c=zip.file("META-INF/container.xml");if(!c)throw Error("EPUB container.xml missing");const container=await c.async("text"),root=new DOMParser().parseFromString(container,"application/xml"),opfPath=root.querySelector("rootfile")?.getAttribute("full-path");if(!opfPath)throw Error("EPUB package path not found");const opf=await zip.file(opfPath)?.async("text");if(!opf)throw Error("EPUB package document missing");const packageDoc=new DOMParser().parseFromString(opf,"application/xml"),manifest=new Map();packageDoc.querySelectorAll("manifest item").forEach(i=>manifest.set(i.getAttribute("id"),i.getAttribute("href")));const spine=[...packageDoc.querySelectorAll("spine itemref")].map(i=>manifest.get(i.getAttribute("idref"))).filter(Boolean);const base=opfPath.includes("/")?opfPath.slice(0,opfPath.lastIndexOf("/")+1):"";let pages=[],n=0;for(const href of spine){const path=zipPath(base,href),entry=zip.file(path)||zip.file(href);if(!entry)continue;const html=await entry.async("text"),doc=new DOMParser().parseFromString(html,"text/html");doc.querySelectorAll("script,style,nav").forEach(x=>x.remove());const text=(doc.body?.innerText||doc.body?.textContent||"").replace(/\s+/g," ").trim();if(text)pages.push({page:++n,text})}if(!pages.length)throw Error("No readable text found in EPUB spine");return {format:"epub",pages,title:file.name};
 }
 throw Error("Unsupported format ."+ext+". Supported: PDF, EPUB, DOCX, ODT, FB2, HTML, TXT, Markdown, CSV and RTF.");
}
window.NorthStarIngest={extract,resolveZipPath:zipPath,formats:["pdf","epub","docx","odt","fb2","html","htm","xhtml","txt","md","markdown","csv","rtf"],version:"0.1"};
})();
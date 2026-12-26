const fs=require("fs"),vm=require("vm"),assert=require("assert");
const context={window:{},DOMParser:class{parseFromString(s){return {body:{innerText:s.replace(/<[^>]+>/g," "),textContent:s},title:"Test page",querySelectorAll(){return []}}}},console};
vm.runInNewContext(fs.readFileSync("content-ingest.js","utf8"),context);
(async()=>{
 const api=context.window.NorthStarIngest;
 assert(["epub","docx","odt","fb2"].every(x=>api.formats.includes(x)),"EPUB/DOCX/ODT/FB2 adapters advertised");
 assert.equal(api.resolveZipPath("OPS","../Text/chapter.xhtml"),"Text/chapter.xhtml","EPUB relative path resolves across parent folders");
 assert.equal(api.resolveZipPath("OPS","chapter.xhtml#section-1"),"OPS/chapter.xhtml","EPUB fragment is removed from ZIP entry path");\n assert.equal(api.resolveZipPath("OPS/Text","../Images/diagram%20one.svg"),"OPS/Images/diagram one.svg","EPUB parent traversal and encoded spaces resolve correctly");\n assert.equal(api.resolveZipPath("OPS/Text","../../chapter.xhtml"),"chapter.xhtml","EPUB path traversal normalizes from package root");
 const txt=await api.extract({name:"notes.txt",text:async()=>"  Stars form in clouds.\\n  "});
 assert.equal(txt.format,"txt");assert(txt.pages[0].text.includes("Stars form in clouds."));
 const md=await api.extract({name:"book.md",text:async()=>"A chapter about curiosity"});
 assert.equal(md.format,"md");assert(md.pages[0].text.includes("curiosity"));
 const html=await api.extract({name:"page.html",text:async()=>" <h1>Local article</h1><script>unsafe()</script><p>Visible text</p> "});
 assert.equal(html.format,"html");assert(html.pages[0].text.includes("Visible text"));
 let unsupported=false;try{await api.extract({name:"archive.zip",text:async()=>""})}catch(e){unsupported=e.message.includes("Unsupported format")}
 assert(unsupported,"unsupported file formats must fail with an explicit message");
 console.log("Content ingestion smoke tests passed: TXT, Markdown, HTML, format registry, unsupported extension.");
})().catch(e=>{console.error(e);process.exit(1)});

const fs=require("fs"),vm=require("vm"),assert=require("assert");
const removedSelectors=[],removedNodes=[];const context={window:{},DOMParser:class{parseFromString(s,type){return {body:{innerText:s.replace(/<[^>]+>/g," "),textContent:s},documentElement:{textContent:s},title:"Test page",querySelector(selector){return selector==="parsererror"&&s.includes("MALFORMED_XML")?{}:null},querySelectorAll(selector){removedSelectors.push(selector);return ["script","style","nav","header","footer","iframe","form"].map(tag=>({remove(){removedNodes.push(tag)}}))}}}},console};
vm.runInNewContext(fs.readFileSync("content-ingest.js","utf8"),context);
(async()=>{
 const api=context.window.NorthStarIngest;
 assert(["epub","docx","odt","fb2"].every(x=>api.formats.includes(x)),"EPUB/DOCX/ODT/FB2 adapters advertised");
 assert.equal(api.resolveZipPath("OPS","../Text/chapter.xhtml"),"Text/chapter.xhtml","EPUB relative path resolves across parent folders");
 let malformed=false;try{await api.extract({name:"bad.fb2",text:async()=>"<FictionBook>MALFORMED_XML</FictionBook>"})}catch(e){malformed=e.message.includes("Malformed FB2 XML")}assert(malformed,"malformed FB2 must fail explicitly");
 assert.equal(api.resolveZipPath("OPS","chapter.xhtml#section-1"),"OPS/chapter.xhtml","EPUB fragment is removed from ZIP entry path");
 assert.equal(api.resolveZipPath("OPS/Text","../Images/diagram%20one.svg"),"OPS/Images/diagram one.svg","EPUB parent traversal and encoded spaces resolve correctly");
 assert.equal(api.resolveZipPath("OPS/Text","../../chapter.xhtml"),"chapter.xhtml","EPUB path traversal normalizes from package root");
 const txt=await api.extract({name:"notes.txt",text:async()=>"  Stars form in clouds.\
  "});
 assert.equal(txt.format,"txt");assert(txt.pages[0].text.includes("Stars form in clouds."));
 const md=await api.extract({name:"book.md",text:async()=>"A chapter about curiosity"});
 assert.equal(md.format,"md");assert(md.pages[0].text.includes("curiosity"));
 const fb2=await api.extract({name:"story.fb2",text:async()=>"<FictionBook><body><p>First line</p>\\n<p>Second line</p></body></FictionBook>"});
 assert.equal(fb2.format,"fb2");assert(fb2.pages[0].text.includes("Second line"),"FB2 text extraction should preserve content while normalizing whitespace");
 const html=await api.extract({name:"page.html",text:async()=>" <h1>Local article</h1><script>unsafe()</script><p>Visible text</p> "});
 assert.equal(html.format,"html");assert(html.pages[0].text.includes("Visible text"));assert(removedSelectors.includes("script,style,nav,header,footer,iframe,form"),"HTML ingestion must select active, navigation, and form elements for removal");assert(removedNodes.length===7,"HTML ingestion must remove each unsafe/navigation/form element");
 let unsupported=false;try{await api.extract({name:"archive.zip",text:async()=>""})}catch(e){unsupported=e.message.includes("Unsupported file type")}
 assert(unsupported,"unsupported file formats must fail with an explicit message");
 console.log("Content ingestion smoke tests passed: TXT, Markdown, HTML, format registry, unsupported extension.");
})().catch(e=>{console.error(e);process.exit(1)});

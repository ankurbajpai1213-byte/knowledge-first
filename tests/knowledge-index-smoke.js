const vm=require("vm"),assert=require("assert"),{webcrypto}=require("crypto");
const context={window:{crypto:webcrypto},document:{getElementById(){return null}},indexedDB:{},console};
vm.runInNewContext(require("fs").readFileSync("knowledge-index.js","utf8"),context);
(async()=>{
 const api=context.window.NorthStarFullText;
 const fileA={name:"book.pdf",size:4,lastModified:10,arrayBuffer:async()=>new Uint8Array([1,2,3,4]).buffer};
 const fileB={...fileA,arrayBuffer:async()=>new Uint8Array([4,3,2,1]).buffer};
 const a=await api.fileFingerprint(fileA,{name:"Book"}),b=await api.fileFingerprint(fileB,{name:"Book"});
 assert(a.includes("sha256:")&&b.includes("sha256:"),"fingerprints should include content digest when available");
 assert.notEqual(a,b,"same-name/same-size/same-date content replacement must be detected");
 const fallback=await api.fileFingerprint({name:"book.pdf",size:4,lastModified:10},{name:"Book"});
 assert.equal(fallback,"book.pdf|4|10","metadata fallback remains stable without file bytes");
 console.log("Knowledge index smoke tests passed: content replacement digest and metadata fallback.");
})().catch(e=>{console.error(e);process.exit(1)});

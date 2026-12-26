const vm=require("vm"),assert=require("assert"),fs=require("fs");
class FakeWorker{
 constructor(url){this.url=url;this.listeners={};this.terminated=false}
 addEventListener(type,fn,opts){(this.listeners[type]||(this.listeners[type]=[])).push({fn,once:!!(opts&&opts.once)})}
 removeEventListener(type,fn){this.listeners[type]=(this.listeners[type]||[]).filter(x=>x.fn!==fn)}
 postMessage(payload,ports){
  const p=ports[0];let result;
  switch(payload.action){
   case "init": result=FakeWorker.initResult;break;
   case "getArticleCount":result=FakeWorker.articleCount;break;
   case "search":result={results:[{title:"Sample article",path:"A/Sample",snippet:null}]};break;
   case "suggest":result={suggestions:[{title:"Sample",path:"A/Sample"}]};break;
   case "searchWithSnippets":result={results:[{title:"Sample",path:"A/Sample",snippet:"matching passage"}]};break;
   case "getEntryByPath":result={content:new Uint8Array([60,104,49,62,79,75,60,47,104,49,62]),mimetype:"text/html",isRedirect:false};break;
   default:result={error:"Unknown action "+payload.action};
  }
  queueMicrotask(()=>p.postMessage(result));
 }
 terminate(){this.terminated=true}
}
(async()=>{
 const archiveFile={name:"north-star-test.zim",size:128};FakeWorker.articleCount=1234;FakeWorker.initResult="runtime initialized";
 const context={window:{},navigator:{storage:{getDirectory:async()=>({getFileHandle:async()=>({getFile:async()=>archiveFile})})}},Worker:FakeWorker,MessageChannel,URL, setTimeout,clearTimeout,console};
 vm.runInNewContext(fs.readFileSync("zim-engine-adapter.js","utf8"),context);
 const engine=new context.window.NorthStarZimEngine();
 const count=await engine.open("archive-id");
 assert.equal(count,1234,"open returns article count after init");
 assert.equal(engine.pending.size,0,"successful open leaves no pending requests");
 assert.equal((await engine.search("sample"))[0].path,"A/Sample","search results are unwrapped");
 assert.equal((await engine.suggest("sam"))[0].title,"Sample","suggestions are unwrapped");
 assert.equal((await engine.searchWithSnippets("sample"))[0].snippet,"matching passage","snippet results are unwrapped");
 const entry=await engine.getEntryByPath("A/Sample",true);
 assert.equal(entry.mimetype,"text/html","article payload includes MIME type");
 assert.equal(entry.content.length,11,"article payload contains binary bytes");
 engine.close();assert.equal(engine.ready,false,"close resets engine state");
 await assert.rejects(()=>engine.articleCount(),/Open a ZIM archive first/,"closed engine refuses new requests");
 const pendingEngine=new context.window.NorthStarZimEngine();pendingEngine.worker=new FakeWorker("./zim-worker-loader.js");pendingEngine.ready=true;
 const pendingRequest=pendingEngine._request({action:"never-responds"});assert.equal(pendingEngine.pending.size,1,"in-flight request is tracked");pendingEngine.close();assert.equal(pendingEngine.pending.size,0,"close clears pending request tracking");await assert.rejects(()=>pendingRequest,/cancelled/,"close rejects outstanding worker request instead of leaving it waiting");
 FakeWorker.articleCount=-1;
 await assert.rejects(()=>engine.open("archive-id"),/invalid article count/,"negative article counts fail initialization");
 assert.equal(engine.ready,false,"failed initialization closes the worker");
 FakeWorker.articleCount=1234;
 FakeWorker.initResult="unexpected init response";
 await assert.rejects(()=>engine.open("archive-id"),/Unexpected worker initialization response/,"unexpected init responses fail clearly");
 assert.equal(engine.ready,false,"unexpected initialization closes the worker");
 FakeWorker.initResult="runtime initialized";
 console.log("ZIM adapter protocol smoke tests passed (mock worker only; not browser/WASM/archive acceptance).");
})().catch(e=>{console.error(e);process.exit(1)});

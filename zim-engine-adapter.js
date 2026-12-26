/* North Star ZIM engine bridge.
 * Boots the official OpenZIM libzim WebAssembly prototype through the local
 * worker loader; the loader fetches the matching upstream JS/WASM engine.
 * Archive bytes remain file-backed in OPFS; the worker mounts the File with WORKERFS.
 */
class NorthStarZimEngine {
 constructor({workerUrl="./zim-worker-loader.js"}={}){
  this.workerUrl=workerUrl;this.worker=null;this.ready=false;this.archiveId=null;this.pending=new Set();
 }
 async open(archiveId){
  if(this.worker)this.close();
  const root=await navigator.storage.getDirectory();
  const handle=await root.getFileHandle(archiveId);
  const file=await handle.getFile();
  this.worker=new Worker(this.workerUrl);
  this.archiveId=archiveId;
  try{
   const initResult=await this._request({action:"init",files:[file]},[],600000);
   if(initResult!=="runtime initialized")throw new Error("Unexpected worker initialization response: "+String(initResult));
   this.ready=true;
   const count=await this.articleCount();
   if(!Number.isFinite(count)||count<0)throw new Error("Worker returned an invalid article count: "+String(count));
   return count;
  }catch(err){
   this.close();
   throw new Error("ZIM engine initialization failed: "+err.message);
  }
 }
 _request(payload,transfer=[],timeoutMs=120000){
  if(!this.worker)return Promise.reject(new Error("ZIM worker is not running"));
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel();
   let settled=false;
   const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);channel.port1.close();this.pending.delete(cancel);this.worker?.removeEventListener("error",onWorkerError);this.worker?.removeEventListener("messageerror",onWorkerMessageError);fn(value)};const cancel=()=>finish(reject,new Error("ZIM engine request cancelled"));this.pending.add(cancel);
   const onWorkerError=e=>finish(reject,new Error(e.message||"ZIM worker failed to load or execute"));
   const onWorkerMessageError=()=>finish(reject,new Error("ZIM worker message could not be deserialized"));
   const timer=setTimeout(()=>finish(reject,new Error("ZIM engine timed out")),timeoutMs);
   channel.port1.onmessage=e=>{const data=e.data;if(data&&data.error)finish(reject,new Error(data.error));else finish(resolve,data)};
   channel.port1.onmessageerror=()=>finish(reject,new Error("ZIM worker response could not be read"));
   this.worker.addEventListener("error",onWorkerError,{once:true});
   this.worker.addEventListener("messageerror",onWorkerMessageError,{once:true});
   try{this.worker.postMessage(payload,[channel.port2,...transfer])}catch(err){finish(reject,err)}
  });
 }
 async articleCount(){if(!this.ready)throw new Error("Open a ZIM archive first");return this._request({action:"getArticleCount"})}
 async search(query,maxResults=30){if(!this.ready)throw new Error("Open a ZIM archive first");const r=await this._request({action:"search",text:query,numResults:maxResults});return r?.results||[]}
 async suggest(query,maxResults=10){if(!this.ready)throw new Error("Open a ZIM archive first");const r=await this._request({action:"suggest",text:query,numResults:maxResults});return r?.suggestions||[]}
 async searchWithSnippets(query,maxResults=20){if(!this.ready)throw new Error("Open a ZIM archive first");const r=await this._request({action:"searchWithSnippets",text:query,numResults:maxResults});return r?.results||[]}
 async getEntryByPath(path,follow=true){if(!this.ready)throw new Error("Open a ZIM archive first");return this._request({action:"getEntryByPath",path,follow})}
 close(){for(const cancel of Array.from(this.pending))cancel();this.pending.clear();this.worker?.terminate();this.worker=null;this.ready=false;this.archiveId=null}
}
window.NorthStarZimEngine=NorthStarZimEngine;

/* North Star ZIM engine bridge.
 * Expects the matching OpenZIM javascript-libzim Emscripten worker bundle at
 * ./vendor/libzim/libzim-wasm.dev.js. That upstream bundle is not vendored yet.
 * Archive bytes remain file-backed in OPFS; the worker mounts the File with WORKERFS.
 */
class NorthStarZimEngine {
 constructor({workerUrl="./vendor/libzim/libzim-wasm.dev.js"}={}){
  this.workerUrl=workerUrl;this.worker=null;this.ready=false;this.archiveId=null;
 }
 async open(archiveId){
  if(this.worker)this.close();
  const root=await navigator.storage.getDirectory();
  const handle=await root.getFileHandle(archiveId);
  const file=await handle.getFile();
  this.worker=new Worker(this.workerUrl);
  this.archiveId=archiveId;
  await this._request({action:"init",files:[file]});
  this.ready=true;
  return this.articleCount();
 }
 _request(payload,transfer=[]){
  if(!this.worker)return Promise.reject(new Error("ZIM worker is not running"));
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();reject(new Error("ZIM engine timed out"))},120000);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();const data=e.data;if(data&&data.error)reject(new Error(data.error));else resolve(data)};
   channel.port1.onmessageerror=()=>{clearTimeout(timer);reject(new Error("ZIM worker response could not be read"))};
   try{this.worker.postMessage(payload,[channel.port2,...transfer])}catch(err){clearTimeout(timer);channel.port1.close();reject(err)}
  });
 }
 async articleCount(){if(!this.ready)throw new Error("Open a ZIM archive first");return this._request({action:"getArticleCount"})}
 async search(query,maxResults=30){if(!this.ready)throw new Error("Open a ZIM archive first");const r=await this._request({action:"search",text:query,numResults:maxResults});return r?.results||[]}
 async suggest(query,maxResults=10){if(!this.ready)throw new Error("Open a ZIM archive first");const r=await this._request({action:"suggest",text:query,numResults:maxResults});return r?.suggestions||[]}
 async searchWithSnippets(query,maxResults=20){if(!this.ready)throw new Error("Open a ZIM archive first");const r=await this._request({action:"searchWithSnippets",text:query,numResults:maxResults});return r?.results||[]}
 async getEntryByPath(path,follow=true){if(!this.ready)throw new Error("Open a ZIM archive first");return this._request({action:"getEntryByPath",path,follow})}
 close(){this.worker?.terminate();this.worker=null;this.ready=false;this.archiveId=null}
}
window.NorthStarZimEngine=NorthStarZimEngine;

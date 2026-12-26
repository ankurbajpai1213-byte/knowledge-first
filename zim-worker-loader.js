/* North Star ZIM worker bootstrap.
 * Uses locally cached OpenZIM javascript-libzim v0.95 JS/WASM files prepared by the
 * Offline Collections screen. Once prepared online, the reader engine can start offline.
 * Archive bytes remain file-backed in OPFS and are mounted with WORKERFS.
 */
self.Module={locateFile:function(path){return new URL("./vendor/libzim/"+path,self.location.href).href;}};
importScripts(new URL("./vendor/libzim/libzim-wasm.js",self.location.href).href);

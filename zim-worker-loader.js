/* North Star ZIM worker bootstrap.
 * Uses the OpenZIM javascript-libzim v0.95 browser prototype build.
 * The matching WASM file is resolved from the same official prototype folder.
 * Initial use requires network access; archive bytes are passed as a File and mounted in WORKERFS.
 */
self.Module={locateFile:function(path){return "https://openzim.github.io/javascript-libzim/tests/prototype/"+path;}};
importScripts("https://openzim.github.io/javascript-libzim/tests/prototype/libzim-wasm.js");

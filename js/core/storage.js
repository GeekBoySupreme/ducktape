"use strict";
/* Persistence: localStorage settings (LS) and IndexedDB wrapper (DB). */
const LS = {
  get key(){return localStorage.getItem("ducktape_api_key")||""},
  set key(v){localStorage.setItem("ducktape_api_key",v)},
  get textModel(){return localStorage.getItem("ducktape_text_model")||"z-ai/glm-4.6"},
  set textModel(v){localStorage.setItem("ducktape_text_model",v)},
  get imageModel(){return localStorage.getItem("ducktape_image_model")||"openai/dall-e-3"},
  set imageModel(v){localStorage.setItem("ducktape_image_model",v)},
  get welcomeSeen(){return localStorage.getItem("ducktape_welcome_seen")||""},
  set welcomeSeen(v){localStorage.setItem("ducktape_welcome_seen",v)},
  get activeWorld(){return localStorage.getItem("ducktape_active_world")||""},
  set activeWorld(v){localStorage.setItem("ducktape_active_world",v)},
};
const DB = (()=>{
  let db=null;
  const open = ()=>new Promise((res,rej)=>{
    const r=indexedDB.open("ducktape",1);
    r.onupgradeneeded=e=>{
      const d=e.target.result;
      if(!d.objectStoreNames.contains("worlds"))     d.createObjectStore("worlds",{keyPath:"id"});
      if(!d.objectStoreNames.contains("checkpoints")) d.createObjectStore("checkpoints",{keyPath:"id"});
      if(!d.objectStoreNames.contains("inventory"))   d.createObjectStore("inventory",{keyPath:"id"});
      if(!d.objectStoreNames.contains("kv"))          d.createObjectStore("kv",{keyPath:"k"});
    };
    r.onsuccess=e=>{db=e.target.result;res(db)};
    r.onerror=e=>rej(e.target.error);
  });
  const tx=(store,mode="readonly")=>db.transaction(store,mode).objectStore(store);
  const wrap=req=>new Promise((res,rej)=>{req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error)});
  return {
    async init(){if(!db)await open();return db;},
    put:(store,val)=>wrap(tx(store,"readwrite").put(val)),
    get:(store,key)=>wrap(tx(store,"readonly").get(key)),
    del:(store,key)=>wrap(tx(store,"readwrite").delete(key)),
    all:(store)=>wrap(tx(store,"readonly").getAll()),
  };
})();

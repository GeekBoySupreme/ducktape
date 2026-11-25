"use strict";
/* App state, world factory, undo/redo, debounced save. */
const App = {
  world:null, selection:new Set(), tool:"select", mode:null, inventory:[], refs:[],
  undoStack:[], redoStack:[], saveTimer:null,
};
function blankWorld(name="Untitled World"){
  return {id:uid("world"),name,scraps:{},edges:{},view:{x:innerWidth/2,y:innerHeight/2,scale:1},created:Date.now()};
}
function snapshot(){return JSON.stringify({scraps:App.world.scraps,edges:App.world.edges});}
function pushUndo(){
  App.undoStack.push(snapshot());
  if(App.undoStack.length>60)App.undoStack.shift();
  App.redoStack.length=0;
  updateUndoButtons();
}
function applySnapshot(s){const d=JSON.parse(s);App.world.scraps=d.scraps;App.world.edges=d.edges;renderAll();scheduleSave();scheduleWorldSync();}
function undo(){if(!App.undoStack.length)return;App.redoStack.push(snapshot());applySnapshot(App.undoStack.pop());clearSelection();updateUndoButtons();}
function redo(){if(!App.redoStack.length)return;App.undoStack.push(snapshot());applySnapshot(App.redoStack.pop());clearSelection();updateUndoButtons();}
function updateUndoButtons(){
  document.getElementById("btn-undo").style.opacity=App.undoStack.length?1:.4;
  document.getElementById("btn-redo").style.opacity=App.redoStack.length?1:.4;
}
function scheduleSave(){clearTimeout(App.saveTimer);App.saveTimer=setTimeout(saveWorld,400);if(typeof scheduleWorldSync==="function")scheduleWorldSync();}
async function saveWorld(){
  if(!App.world)return;
  try{
    await DB.put("worlds",App.world);
    await DB.put("checkpoints",{id:App.world.id+"_latest",worldId:App.world.id,ts:Date.now(),data:snapshot()});
    LS.activeWorld=App.world.id;
  }catch(e){console.warn("save failed",e);}
}
async function saveInventory(){try{await DB.put("kv",{k:"inventory",v:App.inventory});}catch(e){}}

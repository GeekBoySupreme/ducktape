"use strict";
/* Global shortcuts, boot, world loading. */
addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();closeSlash();hideFmtBar();aiPanel.classList.remove("show");Editor.aiPanelBlock=null;if(App.mode)cancelLinking();}});
async function boot(){
  await DB.init();
  try{const inv=await DB.get("kv","inventory");if(inv)App.inventory=inv.v||[];}catch(e){}
  try{const rf=await DB.get("kv","refs");if(rf)App.refs=rf.v||[];}catch(e){}
  renderInventory();renderRefs();
  let world=null;
  if(LS.activeWorld){try{world=await DB.get("worlds",LS.activeWorld);}catch(e){}}
  if(world){App.world=world;document.getElementById("world-name").textContent=world.name;
    if(Object.keys(world.scraps||{}).length){showCanvas();}
  } else {
    App.world=blankWorld();
  }
  if(!App.world.view)App.world.view={x:innerWidth/2,y:innerHeight/2,scale:1};
  document.getElementById("world-name").textContent=App.world.name;
  updateUndoButtons();
  if(!App.world.doc){try{const sp=await DB.get("kv","scratchpad");if(sp&&sp.v)App.world.doc=sp.v;}catch(e){}}
  loadDocument(App.world.doc||"");
  syncWorldIndex();
  // Position the segmented control pill after layout is ready
  requestAnimationFrame(positionSegPill);
  maybeShowWelcome();
}
async function loadWorld(id){
  const w=await DB.get("worlds",id);
  if(!w){toast("World not found","err");return;}
  App.world=w;if(!w.view)w.view={x:innerWidth/2,y:innerHeight/2,scale:1};
  App.undoStack=[];App.redoStack=[];clearSelection();
  document.getElementById("world-name").textContent=w.name;
  loadDocument(w.doc||"");syncWorldIndex();
  showCanvas();fitView();
}
boot();

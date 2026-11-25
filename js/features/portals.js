"use strict";
/* Portals: scraps that travel to nested worlds. */
function spawnPortal(x,y){
  pushUndo();
  const name=prompt("Name this Portal's destination World:","New Scene");
  if(name===null)return;
  const s={id:uid(),type:"portal",x:Math.round(x),y:Math.round(y),title:name,targetId:null,targetName:name};
  App.world.scraps[s.id]=s;renderScrap(s);
  document.getElementById("canvas-empty").classList.add("hidden");
  scheduleSave();setTool("select");
}
async function travelPortal(portal){
  await saveWorld();
  let target=portal.targetId;
  if(!target){
    const w=blankWorld(portal.targetName||"New World");
    portal.targetId=w.id;w.parentPortal={worldId:App.world.id};
    await DB.put("worlds",w);await saveWorld();
    target=w.id;
  }
  loadWorld(target);
  toast("Traveled to "+ (portal.targetName||"World"),"ok");
}

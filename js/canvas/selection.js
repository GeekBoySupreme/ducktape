"use strict";
/* Selection set, edge highlighting, contextual action bar placement. */
const actionBar=document.getElementById("action-bar");
function clearSelection(){App.selection.clear();syncSelection();}
function selectOnly(id){App.selection.clear();App.selection.add(id);syncSelection();}
function toggleSelect(id){App.selection.has(id)?App.selection.delete(id):App.selection.add(id);syncSelection();}
function syncSelection(){
  document.querySelectorAll(".scrap").forEach(el=>el.classList.toggle("selected",App.selection.has(el.dataset.id)));
  highlightEdges();
  positionActionBar();
}
function highlightEdges(){
  // Clear all highlights first
  edgeLayer.querySelectorAll("path").forEach(p=>{
    p.classList.remove("edge-out","edge-in");
  });
  if(!App.selection.size)return;
  edgeLayer.querySelectorAll("path[data-source]").forEach(p=>{
    const src=p.dataset.source, tgt=p.dataset.target;
    // Outgoing: source is selected
    if(App.selection.has(src))p.classList.add("edge-out");
    // Incoming: target is selected
    if(App.selection.has(tgt))p.classList.add("edge-in");
  });
}
function positionActionBar(){
  if(App.selection.size===0||App.mode==="linking"){actionBar.classList.remove("show");return;}
  const v=view();let minX=1e9,minY=1e9,maxX=-1e9;
  App.selection.forEach(id=>{
    const s=App.world.scraps[id];if(!s)return;const el=document.getElementById(id);
    const w=el?el.offsetWidth:230;
    minX=Math.min(minX,s.x);maxX=Math.max(maxX,s.x+w);minY=Math.min(minY,s.y);
  });
  if(minX===1e9){actionBar.classList.remove("show");return;}
  const sx=minX*v.scale+v.x, smaxx=maxX*v.scale+v.x, sy=minY*v.scale+v.y+48;
  actionBar.classList.add("show");
  const cx=(sx+smaxx)/2 - actionBar.offsetWidth/2;
  actionBar.style.left=Math.max(8,Math.min(innerWidth-actionBar.offsetWidth-8,cx))+"px";
  actionBar.style.top=Math.max(56,sy-actionBar.offsetHeight-12)+"px";
}

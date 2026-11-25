"use strict";
/* Inventory: keep scraps across worlds, drag them back onto the canvas. */
function copyToInventory(id){
  const s=App.world.scraps[id];if(!s||s.type==="portal")return;
  const copy=JSON.parse(JSON.stringify(s));copy.invId=uid("inv");
  App.inventory.unshift(copy);saveInventory();renderInventory();
  toast("Copied to Inventory","ok");
}
function renderInventory(){
  const list=document.getElementById("inv-list");
  document.getElementById("inv-count").textContent=App.inventory.length;
  if(!App.inventory.length){list.innerHTML=`<div class="inv-empty">Nothing saved yet.<br>Select a Scrap → <i class="fa-solid fa-boxes-packing"></i> Inventory to keep it, then drag it into any World.</div>`;return;}
  list.innerHTML="";
  App.inventory.forEach(s=>{
    const t=TYPES[s.type]||TYPES.note;
    const card=document.createElement("div");card.className="inv-card";card.draggable=true;card.dataset.invId=s.invId;
    card.innerHTML=`<div class="ic-head"><div class="ic-ico" style="background:${t.color}"><i class="fa-solid ${t.icon}"></i></div>
      <div class="ic-title">${esc(s.title||t.label)}</div><i class="fa-solid fa-xmark ic-del"></i></div>
      <div class="ic-body">${esc(s.text||"No description")}</div>`;
    card.querySelector(".ic-del").addEventListener("click",ev=>{
      ev.stopPropagation();
      holdToConfirm({
        title:"Delete from Inventory",
        sub:"This will permanently remove this item from your inventory.",
        onConfirm(){App.inventory=App.inventory.filter(x=>x.invId!==s.invId);saveInventory();renderInventory();toast("Deleted from inventory","ok");}
      });
    });
    card.addEventListener("dragstart",ev=>{ev.dataTransfer.setData("text/inv",s.invId);});
    list.appendChild(card);
  });
}
canvasView.addEventListener("dragover",e=>e.preventDefault());
canvasView.addEventListener("drop",e=>{
  e.preventDefault();
  const invId=e.dataTransfer.getData("text/inv");if(!invId)return;
  const src=App.inventory.find(x=>x.invId===invId);if(!src)return;
  const w=screenToWorld(e.clientX,e.clientY);
  pushUndo();
  const s=JSON.parse(JSON.stringify(src));delete s.invId;s.id=uid();s.x=Math.round(w.x-115);s.y=Math.round(w.y-45);s.gathered=[];
  App.world.scraps[s.id]=s;renderScrap(s);document.getElementById("canvas-empty").classList.add("hidden");
  selectOnly(s.id);scheduleSave();
});

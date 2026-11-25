"use strict";
/* World index: editable entity cards under the document, synced with the canvas. */
const wiWrap=document.createElement("div");
const padHint=document.querySelector(".pad-hint");
wiWrap.id="wi-wrap";wiWrap.contentEditable="false";docEl.after(wiWrap);wiWrap.after(padHint);
function scheduleWorldSync(){clearTimeout(Editor.syncTimer);Editor.syncTimer=setTimeout(syncWorldIndex,80);}
function syncWorldIndex(){
  if(!App.world)return;
  if(wiWrap.contains(document.activeElement)){Editor.syncPending=true;return;}
  Editor.syncPending=false;
  const scraps=Object.values(App.world.scraps).filter(s=>s.type!=="portal");
  const edges=Object.values(App.world.edges);
  if(!scraps.length&&!edges.length){wiWrap.classList.remove("has-data");wiWrap.innerHTML="";return;}
  const wasOpen=wiWrap.querySelector("details")?.open;
  const cards=scraps.map(s=>{
    const t=TYPES[s.type]||TYPES.note;
    const rels=edges.filter(e=>e.source===s.id||e.target===s.id);
    const relationMarkup=rels.length?`<div class="ent-rels">${rels.map(e=>{
      const outgoing=e.source===s.id;
      const other=App.world.scraps[outgoing?e.target:e.source];
      return other?`<span class="rel-chip" data-edge="${e.id}" data-other="${other.id}"><span class="rc-lab">${esc(e.label||"related")}</span><span class="rc-tgt">${esc(other.title)}</span><span class="rc-x"><i class="fa-solid fa-xmark"></i></span></span>`:"";
    }).join("")}</div>`:"";
    return `<div class="ent" data-scrap-id="${s.id}" style="--ent-c:${t.color}"><div class="ent-head"><span class="ent-ico" style="background:${t.color}"><i class="fa-solid ${t.icon}"></i></span><span class="ent-title" contenteditable="true">${esc(s.title||t.label)}</span><span class="ent-type">${t.label}</span><span class="ent-actions"><button class="ent-btn jump" title="Reveal"><i class="fa-solid fa-crosshairs"></i></button><button class="ent-btn danger del" title="Delete"><i class="fa-solid fa-trash-can"></i></button></span></div><div class="ent-desc" contenteditable="true">${esc(s.text||"")}</div>${relationMarkup}</div>`;
  }).join("");
  wiWrap.classList.add("has-data");
  wiWrap.innerHTML=`<details class="wi-accordion"${wasOpen?" open":""}><summary class="wi-head"><span class="wi-chevron">›</span><span class="wi-title"><i class="fa-solid fa-diagram-project"></i> World index & links</span><span class="wi-count">${scraps.length} entities · ${edges.length} links</span><span class="wi-line"></span></summary><div class="wi-content">${cards}</div></details>`;
}
function revealScrap(id){const s=App.world.scraps[id];if(!s)return;showCanvas();selectOnly(id);view().x=innerWidth/2-(s.x+115)*view().scale;view().y=(innerHeight-48)/2-(s.y+50)*view().scale;applyTransform();}
wiWrap.addEventListener("focusout",()=>setTimeout(()=>{if(Editor.syncPending)syncWorldIndex();},40));
wiWrap.addEventListener("input",e=>{const card=e.target.closest(".ent"),s=card&&App.world.scraps[card.dataset.scrapId];if(!s)return;if(e.target.classList.contains("ent-title"))s.title=cleanText(e.target.textContent)||"Untitled";if(e.target.classList.contains("ent-desc"))s.text=cleanText(e.target.textContent);renderScrap(s);renderEdges();scheduleSave();});
wiWrap.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches(".ent-title,.ent-desc")){e.preventDefault();e.target.blur();}});
wiWrap.addEventListener("click",e=>{const card=e.target.closest(".ent"),id=card?.dataset.scrapId;if(!id)return;if(e.target.closest(".jump"))return revealScrap(id);if(e.target.closest(".del")){pushUndo();delete App.world.scraps[id];Object.values(App.world.edges).forEach(x=>{if(x.source===id||x.target===id)delete App.world.edges[x.id];});renderAll();scheduleSave();return scheduleWorldSync();}const chip=e.target.closest(".rel-chip");if(!chip)return;if(e.target.closest(".rc-x")){pushUndo();delete App.world.edges[chip.dataset.edge];renderEdges();scheduleSave();scheduleWorldSync();}else revealScrap(chip.dataset.other);});

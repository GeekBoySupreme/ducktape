"use strict";
/* Scrap and edge rendering, edge label editing. */
const scrapLayer=document.getElementById("scrap-layer");
const edgeLayer=document.getElementById("edge-layer");
function renderAll(){
  scrapLayer.innerHTML="";
  Object.values(App.world.scraps).forEach(renderScrap);
  renderEdges();
  document.getElementById("canvas-empty").classList.toggle("hidden",Object.keys(App.world.scraps).length>0);
  drawMinimap();
}
function renderScrap(s){
  let el=document.getElementById(s.id);
  const exists=!!el;
  if(!exists){el=document.createElement("div");el.id=s.id;el.className="scrap";el.dataset.id=s.id;scrapLayer.appendChild(el);}
  el.style.left=s.x+"px";el.style.top=s.y+"px";
  if(s.type==="portal"){
    el.className="scrap is-portal"+(App.selection.has(s.id)?" selected":"");
    el.innerHTML=`<div class="s-head">
        <div class="s-ico"><i class="fa-solid fa-fan"></i></div>
        <div class="s-title" data-field="title">${esc(s.title||"Portal")}</div>
        <div class="pmeta">${s.targetName?("→ "+esc(s.targetName)):"Click to travel"}</div>
      </div>`;
    return;
  }
  const t=TYPES[s.type]||TYPES.note;
  const gathered=(s.gathered&&s.gathered.length)?`<div class="gather-badge">${s.gathered.length}</div>`:"";
  let media="";
  if(s.images&&s.images.length){
    media=`<div class="s-media">`+s.images.map(im=>{
      if(im._shimmer) return `<div class="img-shimmer"><i class="fa-solid fa-palette"></i>${im.sprite?"Painting sprite…":"Painting image…"}</div>`;
      if(im.sprite) return spriteMarkup(im,s.id);
      return `<img src="${im.url}" alt="">`;
    }).join("")+`</div>`;
  }
  el.className="scrap"+(App.selection.has(s.id)?" selected":"");
  el.innerHTML=`${gathered}
    <div class="s-head">
      <div class="s-ico" style="--scrap-icon:${t.color}"><i class="fa-solid ${t.icon}"></i></div>
      <div class="s-title" data-field="title" contenteditable="false">${esc(s.title||t.label)}</div>
    </div>
    <div class="s-body" data-field="text" contenteditable="false">${mdToHtml(s.text||"")}</div>
    ${media}`;
  if(s.images) s.images.forEach((im,i)=>{if(im.sprite)wireSprite(el,im,i);});
}
function renderEdges(){
  edgeLayer.innerHTML="";
  Object.values(App.world.edges).forEach(drawEdge);
  highlightEdges();
}
function edgeById(id){return App.world.edges[id];}
function nodeCenter(s){const el=document.getElementById(s.id);const w=el?el.offsetWidth:230;const h=el?el.offsetHeight:90;return{x:s.x+w/2,y:s.y+h/2,w,h};}
function drawEdge(e){
  const a=App.world.scraps[e.source], b=App.world.scraps[e.target];
  if(!a||!b)return;
  const A=nodeCenter(a),B=nodeCenter(b);
  const dx=B.x-A.x,dy=B.y-A.y;
  let ax,ay,bx,by,mx,my,d;
  if(Math.abs(dx)>=Math.abs(dy)){
    const sx=Math.sign(dx)||1,sy=Math.sign(dy)||1;
    ax=A.x+sx*A.w/2;ay=A.y;bx=B.x-sx*B.w/2;by=B.y;mx=(ax+bx)/2;my=(ay+by)/2;
    const r=Math.min(18,Math.abs(mx-ax),Math.abs(by-ay)/2);
    d=Math.abs(by-ay)<2?`M${ax},${ay} H${bx}`:`M${ax},${ay} H${mx-sx*r} Q${mx},${ay} ${mx},${ay+sy*r} V${by-sy*r} Q${mx},${by} ${mx+sx*r},${by} H${bx}`;
  }else{
    const sy=Math.sign(dy)||1,sx=Math.sign(dx)||1;
    ax=A.x;ay=A.y+sy*A.h/2;bx=B.x;by=B.y-sy*B.h/2;mx=(ax+bx)/2;my=(ay+by)/2;
    const r=Math.min(18,Math.abs(my-ay),Math.abs(bx-ax)/2);
    d=Math.abs(bx-ax)<2?`M${ax},${ay} V${by}`:`M${ax},${ay} V${my-sy*r} Q${ax},${my} ${ax+sx*r},${my} H${bx-sx*r} Q${bx},${my} ${bx},${my+sy*r} V${by}`;
  }
  const g=document.createElementNS("http://www.w3.org/2000/svg","g");
  const hit=document.createElementNS("http://www.w3.org/2000/svg","path");
  const path=document.createElementNS("http://www.w3.org/2000/svg","path");
  hit.setAttribute("d",d);hit.classList.add("edge-hit");
  path.setAttribute("d",d);path.setAttribute("fill","none");path.setAttribute("stroke","var(--border-strong)");
  path.setAttribute("stroke-width","1.6");path.classList.add("edge-visible");
  path.dataset.edge=e.id;path.dataset.source=e.source;path.dataset.target=e.target;
  const edit=ev=>{ev.stopPropagation();editEdgeLabel(e.id);};
  hit.addEventListener("dblclick",edit);path.addEventListener("dblclick",edit);
  g.append(hit,path);
  if(e.label){
    const fo=document.createElementNS("http://www.w3.org/2000/svg","foreignObject");
    const maxLabelW=160;
    fo.setAttribute("x",mx-maxLabelW/2);fo.setAttribute("y",my-10);fo.setAttribute("width",maxLabelW);fo.setAttribute("height",60);
    fo.setAttribute("style","overflow:visible;text-align:center");
    fo.innerHTML=`<div xmlns="http://www.w3.org/1999/xhtml" style="font:550 10px var(--font-ui);color:var(--ink-2);
      background:var(--surface);border:1px solid var(--border);border-radius:3px;padding:2px 8px;text-align:left;
      box-shadow:var(--shadow-sm);white-space:normal;word-break:break-word;line-height:1.4;
      pointer-events:auto;cursor:text;display:inline-block;max-width:${maxLabelW}px;margin:0 auto">${esc(e.label)}</div>`;
    fo.querySelector("div").addEventListener("dblclick",ev=>{ev.stopPropagation();editEdgeLabel(e.id);});
    g.appendChild(fo);
  }
  edgeLayer.appendChild(g);
}
function editEdgeLabel(id){
  const e=edgeById(id);if(!e)return;
  // Remove any existing edge-edit form
  document.getElementById('edge-edit-form')?.remove();
  // Find position: get the edge's midpoint in screen coords
  const a=App.world.scraps[e.source],b=App.world.scraps[e.target];
  let sx=innerWidth/2,sy=innerHeight/2;
  if(a&&b){
    const v=view();
    const acx=(a.x+115)*v.scale+v.x, acy=(a.y+45)*v.scale+v.y+48;
    const bcx=(b.x+115)*v.scale+v.x, bcy=(b.y+45)*v.scale+v.y+48;
    sx=(acx+bcx)/2; sy=(acy+bcy)/2;
  }
  const form=document.createElement('div');
  form.id='edge-edit-form';
  form.style.cssText=`position:fixed;z-index:90;left:${Math.max(16,Math.min(innerWidth-260,sx-120))}px;top:${Math.max(60,Math.min(innerHeight-120,sy-50))}px;
    width:240px;background:var(--surface);border:1px solid var(--border-strong);border-radius:8px;box-shadow:var(--shadow-lg);
    padding:14px 16px;animation:rise .14s ease;font-family:var(--font-ui)`;
  const srcName=a?a.title:'?', tgtName=b?b.title:'?';
  form.innerHTML=`
    <div style="font-size:11px;color:var(--ink-3);font-weight:600;letter-spacing:.04em;text-transform:uppercase;margin-bottom:8px">Link label</div>
    <div style="font-size:11px;color:var(--ink-3);margin-bottom:10px;line-height:1.4">${esc(srcName)} → ${esc(tgtName)}</div>
    <input id="edge-edit-input" type="text" value="${esc(e.label||'')}" placeholder="e.g. betrayed by, lives in"
      style="width:100%;height:34px;border:1px solid var(--border-strong);border-radius:8px;padding:0 10px;font-size:13px;
      background:var(--surface-2);color:var(--ink);outline:none;font-family:var(--font-ui)">
    <div style="display:flex;gap:6px;margin-top:10px;justify-content:flex-end">
      <button id="edge-edit-delete" class="action-button btn-compact btn-red" style="margin-right:auto">Delete</button>
      <button id="edge-edit-cancel" class="action-button btn-compact btn-slate">Cancel</button>
      <button id="edge-edit-save" class="action-button btn-compact btn-blue">Save</button>
    </div>`;
  document.body.appendChild(form);
  const inp=document.getElementById('edge-edit-input');
  inp.focus();inp.select();
  const save=()=>{
    const val=inp.value.trim();
    pushUndo();e.label=val;renderEdges();scheduleSave();scheduleWorldSync();
    form.remove();
  };
  const cancel=()=>form.remove();
  document.getElementById('edge-edit-save').onclick=save;
  document.getElementById('edge-edit-cancel').onclick=cancel;
  document.getElementById('edge-edit-delete').onclick=()=>{pushUndo();delete App.world.edges[id];renderEdges();scheduleSave();scheduleWorldSync();form.remove();};
  inp.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'){ev.preventDefault();save();}
    if(ev.key==='Escape'){ev.preventDefault();cancel();}
  });
  // Click outside to cancel
  setTimeout(()=>{
    const outside=ev=>{if(!form.contains(ev.target)){cancel();document.removeEventListener('mousedown',outside);}};
    document.addEventListener('mousedown',outside);
  },0);
}

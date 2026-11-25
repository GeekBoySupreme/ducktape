"use strict";
/* Toasts and the floating pending indicator. */
function toast(msg,kind=""){
  const t=document.createElement("div");t.className="toast "+kind;
  t.innerHTML=`<i class="fa-solid ${kind==="err"?"fa-circle-exclamation":kind==="ok"?"fa-circle-check":"fa-circle-info"}"></i>${esc(msg)}`;
  document.getElementById("toast-wrap").appendChild(t);
  setTimeout(()=>{t.style.opacity=0;t.style.transform="translateY(6px)";t.style.transition="all .25s";setTimeout(()=>t.remove(),260);},2600);
}

/* floating async/pending indicator */
let _pendingCount=0;
function showPending(msg){
  _pendingCount++;
  const el=document.getElementById("pending");
  el.querySelector(".pmsg").textContent=msg||"Working…";
  el.classList.add("show");
}
function hidePending(){
  _pendingCount=Math.max(0,_pendingCount-1);
  if(_pendingCount===0)document.getElementById("pending").classList.remove("show");
}

/* Hold-to-confirm dialog for destructive actions.
   opts: {icon, title, sub, label, onConfirm} — the fill bar completes after 1.2s of holding the button. */
function holdToConfirm({icon="fa-trash-can",title,sub,label="Hold to delete",onConfirm}){
  document.getElementById("delete-modal")?.remove();
  const overlay=document.createElement("div");overlay.id="delete-modal";
  overlay.innerHTML=`<div class="dm-card">
    <div class="dm-icon"><i class="fa-solid ${icon}"></i></div>
    <div class="dm-title">${esc(title)}</div>
    <div class="dm-sub">${esc(sub)}</div>
    <button class="dm-hold-btn"><div class="dm-fill"></div><span class="dm-label"></span></button>
    <button class="dm-cancel">Cancel · Esc</button>
  </div>`;
  document.body.appendChild(overlay);
  const fill=overlay.querySelector(".dm-fill"),labelEl=overlay.querySelector(".dm-label"),btn=overlay.querySelector(".dm-hold-btn");
  const HOLD_MS=1200;let holdStart=0,raf=null,completed=false;
  const setLabel=t=>{labelEl.innerHTML=`<i class="fa-solid fa-hand-pointer"></i> ${esc(t)}`;};
  const onKey=e=>{if(e.key==="Escape")close();};
  const close=()=>{if(!completed){cancelAnimationFrame(raf);overlay.remove();}document.removeEventListener("keydown",onKey);};
  const reset=()=>{if(completed)return;holdStart=0;cancelAnimationFrame(raf);fill.style.transform="scaleX(0)";setLabel(label);};
  function tick(){
    if(!holdStart)return;
    const progress=Math.min(1,(Date.now()-holdStart)/HOLD_MS);
    fill.style.transform=`scaleX(${progress})`;
    if(progress<1){raf=requestAnimationFrame(tick);return;}
    completed=true;overlay.remove();document.removeEventListener("keydown",onKey);onConfirm();
  }
  setLabel(label);
  btn.addEventListener("mousedown",e=>{if(e.button!==0)return;holdStart=Date.now();setLabel("Keep holding…");tick();});
  btn.addEventListener("mouseup",reset);
  btn.addEventListener("mouseleave",reset);
  overlay.querySelector(".dm-cancel").onclick=close;
  overlay.addEventListener("mousedown",e=>{if(e.target===overlay)close();});
  document.addEventListener("keydown",onKey);
}

"use strict";
/* Mouse, drag, marquee, spawn, inline edit, wheel, tool selection, canvas shortcuts. */
let drag=null;
canvasView.addEventListener("mousedown",e=>{
  if(e.button===1||((e.target===canvasView||e.target===contentEl||e.target===edgeLayer)&&App.tool==="select"&&!e.shiftKey&&drag===null&&e.button===0&&!spawnArmed())){
    if(spaceDown||e.button===1){startPan(e);}
    else{startMarquee(e);}
    return;
  }
  if((e.target===canvasView||e.target===contentEl||e.target===edgeLayer)){
    if(spawnArmed()){spawnAt(e);return;}
    if(spaceDown){startPan(e);return;}
  }
});
function spawnArmed(){return App.tool!=="select";}
function startPan(e){drag={kind:"pan",sx:e.clientX,sy:e.clientY,ox:view().x,oy:view().y};canvasView.classList.add("panning");e.preventDefault();}
function startMarquee(e){
  if(!e.shiftKey)clearSelection();
  drag={kind:"marquee",sx:e.clientX,sy:e.clientY,add:e.shiftKey,base:new Set(App.selection)};
  const m=document.getElementById("marquee");m.style.display="block";
}
let spaceDown=false;
addEventListener("keydown",e=>{if(e.code==="Space"&&!isTyping(e.target)){spaceDown=true;canvasView.style.cursor="grab";}});
addEventListener("keyup",e=>{if(e.code==="Space"){spaceDown=false;canvasView.style.cursor="";}});
function spawnAt(e){
  const w=screenToWorld(e.clientX,e.clientY);
  if(App.tool==="portal"){return spawnPortal(w.x-100,w.y-50);}
  pushUndo();
  const t=TYPES[App.tool];
  const s={id:uid(),type:App.tool,x:Math.round(w.x-115),y:Math.round(w.y-45),title:"New "+t.label,text:"",images:[],gathered:[]};
  App.world.scraps[s.id]=s;
  renderScrap(s);renderEdges();
  document.getElementById("canvas-empty").classList.add("hidden");
  selectOnly(s.id);scheduleSave();
  setTool("select");
  setTimeout(()=>startInlineEdit(document.querySelector(`#${s.id} .s-title`)),20);
}
addEventListener("mousemove",e=>{
  if(!drag)return;
  if(drag.kind==="pan"){view().x=drag.ox+(e.clientX-drag.sx);view().y=drag.oy+(e.clientY-drag.sy);applyTransform();}
  else if(drag.kind==="marquee"){updateMarquee(e);}
  else if(drag.kind==="scrap"){moveScrapDrag(e);}
});
addEventListener("mouseup",e=>{
  if(!drag)return;
  if(drag.kind==="pan"){canvasView.classList.remove("panning");scheduleSave();}
  if(drag.kind==="marquee"){document.getElementById("marquee").style.display="none";}
  if(drag.kind==="scrap"){
    scrapLayer.querySelectorAll(".dragging").forEach(el=>el.classList.remove("dragging"));
    if(drag.moved&&drag.snapBefore){App.undoStack.push(drag.snapBefore);if(App.undoStack.length>60)App.undoStack.shift();App.redoStack.length=0;updateUndoButtons();scheduleSave();}
  }
  drag=null;
});
function updateMarquee(e){
  const x=Math.min(e.clientX,drag.sx),y=Math.min(e.clientY,drag.sy),w=Math.abs(e.clientX-drag.sx),h=Math.abs(e.clientY-drag.sy);
  const m=document.getElementById("marquee");
  m.style.left=x+"px";m.style.top=y+"px";m.style.width=w+"px";m.style.height=h+"px";
  const rect={x1:x,y1:y,x2:x+w,y2:y+h};
  App.selection=new Set(drag.add?[...drag.base]:[]);
  Object.values(App.world.scraps).forEach(s=>{
    const el=document.getElementById(s.id);if(!el)return;
    const r=el.getBoundingClientRect();
    if(r.left<rect.x2&&r.right>rect.x1&&r.top<rect.y2&&r.bottom>rect.y1)App.selection.add(s.id);
  });
  syncSelection();
}
scrapLayer.addEventListener("mousedown",e=>{
  const head=e.target.closest(".s-head");
  const scrapEl=e.target.closest(".scrap");
  if(!scrapEl)return;
  const id=scrapEl.dataset.id;
  const s=App.world.scraps[id];
  if(!App.mode){
    if(e.shiftKey)toggleSelect(id);
    else if(!App.selection.has(id))selectOnly(id);
  }
  if(App.mode==="linking"){ handleLinkClick(id); e.stopPropagation(); return; }
  if(!head)return;
  if(s.type==="portal"){
    drag={kind:"scrap",moved:false,portal:id,ids:[id],sx:e.clientX,sy:e.clientY,orig:captureOrig([id]),snapBefore:snapshot()};
    e.stopPropagation();return;
  }
  let ids=[...App.selection];
  const expanded=new Set(ids);
  ids.forEach(i=>{const sc=App.world.scraps[i];if(sc&&sc.gathered)sc.gathered.forEach(g=>expanded.add(g));});
  ids=[...expanded].filter(i=>App.world.scraps[i]);
  drag={kind:"scrap",moved:false,ids,sx:e.clientX,sy:e.clientY,orig:captureOrig(ids),snapBefore:snapshot()};
  ids.forEach(i=>document.getElementById(i)?.classList.add("dragging"));
  e.stopPropagation();
});
function captureOrig(ids){const o={};ids.forEach(i=>{const s=App.world.scraps[i];o[i]={x:s.x,y:s.y};});return o;}
function moveScrapDrag(e){
  const v=view();const dx=(e.clientX-drag.sx)/v.scale,dy=(e.clientY-drag.sy)/v.scale;
  if(Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)>3)drag.moved=true;
  drag.ids.forEach(i=>{
    const s=App.world.scraps[i];s.x=Math.round(drag.orig[i].x+dx);s.y=Math.round(drag.orig[i].y+dy);
    const el=document.getElementById(i);if(el){el.style.left=s.x+"px";el.style.top=s.y+"px";}
  });
  renderEdges();positionActionBar();
}
scrapLayer.addEventListener("click",e=>{
  const scrapEl=e.target.closest(".scrap");if(!scrapEl)return;
  const s=App.world.scraps[scrapEl.dataset.id];
  if(s&&s.type==="portal"&&!(drag&&drag.moved)){travelPortal(s);}
});
scrapLayer.addEventListener("dblclick",e=>{
  const field=e.target.closest("[data-field]");
  const scrapEl=e.target.closest(".scrap");if(!scrapEl)return;
  const s=App.world.scraps[scrapEl.dataset.id];
  if(field&&s.type!=="portal"){startInlineEdit(field,scrapEl.dataset.id);return;}
  if(s&&s.gathered&&s.gathered.length){
    App.selection=new Set([s.id,...s.gathered].filter(i=>App.world.scraps[i]));syncSelection();
    toast("Selected "+(s.gathered.length+1)+" gathered scraps","ok");
  }
});
function startInlineEdit(field,id){
  if(!field)return;
  id=id||field.closest(".scrap").dataset.id;
  const s=App.world.scraps[id];
  const f=field.dataset.field;
  if(f==="text"){field.classList.add("editing-raw");field.textContent=s.text||"";}
  field.contentEditable="true";field.focus();
  document.getSelection().selectAllChildren(field);
  const finish=()=>{
    field.contentEditable="false";field.removeEventListener("blur",finish);field.removeEventListener("keydown",key);
    const val=field.innerText.trim();
    if(s[f]!==val){pushUndo();s[f]=val;scheduleSave();}
    if(f==="text"){field.classList.remove("editing-raw");renderScrap(s);}
    renderEdges();
  };
  const key=ev=>{if(ev.key==="Enter"&&field.dataset.field==="title"){ev.preventDefault();field.blur();}if(ev.key==="Escape")field.blur();};
  field.addEventListener("blur",finish);field.addEventListener("keydown",key);
}
canvasView.addEventListener("wheel",e=>{
  e.preventDefault();
  if(e.ctrlKey||e.metaKey){zoomBy(e.deltaY<0?1.1:0.9,e.clientX,e.clientY);}
  else{view().x-=e.deltaX;view().y-=e.deltaY;applyTransform();scheduleSave();}
},{passive:false});
function setTool(t){
  App.tool=t;
  document.querySelectorAll(".tool").forEach(b=>b.classList.toggle("active",b.dataset.tool===t));
  canvasView.classList.toggle("tool-active",t!=="select");
}
const toolbox=document.getElementById("toolbox");
const toolboxTooltip=document.getElementById("toolbox-tooltip");
const toolboxTooltipContent=toolboxTooltip.querySelector(".toolbox-tooltip-content");
toolbox.querySelectorAll(".tool").forEach(tool=>{
  const tip=tool.querySelector(".tip");
  const label=tip?.firstChild?.textContent.trim();
  const shortcut=tip?.querySelector("kbd")?.textContent.trim();
  if(label)tool.setAttribute("aria-label",shortcut?`${label} (${shortcut})`:label);
});
let toolboxTooltipTarget=null;
let toolboxTooltipHideTimer=null;
function positionToolboxTooltip(tool,instant=false){
  if(!tool)return;
  const source=tool.querySelector(".tip");
  if(!source)return;
  clearTimeout(toolboxTooltipHideTimer);
  if(toolboxTooltipTarget&&toolboxTooltipTarget!==tool)toolboxTooltipTarget.removeAttribute("aria-describedby");
  toolboxTooltipTarget=tool;
  tool.setAttribute("aria-describedby","toolbox-tooltip");
  toolboxTooltipContent.innerHTML=source.innerHTML;
  const width=toolboxTooltipContent.offsetWidth;
  const height=toolboxTooltipContent.offsetHeight;
  const rect=tool.getBoundingClientRect();
  const gap=8;
  const left=Math.max(gap,Math.min(innerWidth-width-gap,rect.left+rect.width/2-width/2));
  const top=rect.top-height-gap;
  if(instant)toolboxTooltip.classList.add("placing");
  toolboxTooltip.style.width=width+"px";
  toolboxTooltip.style.height=height+"px";
  toolboxTooltip.style.left=left+"px";
  toolboxTooltip.style.top=top+"px";
  if(instant){
    toolboxTooltip.offsetWidth;
    toolboxTooltip.classList.remove("placing");
  }
  toolboxTooltip.classList.add("visible");
  toolboxTooltip.setAttribute("aria-hidden","false");
}
function hideToolboxTooltip(){
  clearTimeout(toolboxTooltipHideTimer);
  toolboxTooltip.classList.remove("visible");
  toolboxTooltip.setAttribute("aria-hidden","true");
  toolboxTooltipTarget?.removeAttribute("aria-describedby");
  toolboxTooltipTarget=null;
}
function hideToolboxTooltipSoon(){
  clearTimeout(toolboxTooltipHideTimer);
  toolboxTooltipHideTimer=setTimeout(()=>{
    if(toolboxTooltipTarget?.matches(":hover,:focus-visible"))return;
    hideToolboxTooltip();
  },100);
}
toolbox.addEventListener("pointerover",e=>{
  const tool=e.target.closest(".tool");
  if(tool)positionToolboxTooltip(tool,!toolboxTooltip.classList.contains("visible"));
});
toolbox.addEventListener("pointerout",e=>{
  const from=e.target.closest(".tool"),to=e.relatedTarget?.closest(".tool");
  if(from&&from!==to)hideToolboxTooltipSoon();
});
toolbox.addEventListener("focusin",e=>{
  const tool=e.target.closest(".tool");
  if(tool)positionToolboxTooltip(tool,!toolboxTooltip.classList.contains("visible"));
});
toolbox.addEventListener("focusout",e=>{
  if(e.target.closest(".tool"))hideToolboxTooltipSoon();
});
addEventListener("resize",()=>{if(toolboxTooltipTarget)positionToolboxTooltip(toolboxTooltipTarget,true);});
toolbox.addEventListener("click",e=>{
  const b=e.target.closest(".tool");if(!b)return;setTool(b.dataset.tool);
});
addEventListener("keydown",e=>{
  if(isTyping(e.target))return;
  if(canvasView.classList.contains("hidden"))return;
  const map={"v":"select","1":"character","2":"event","3":"faction","4":"place","5":"prop","6":"note","p":"portal"};
  if(map[e.key.toLowerCase()]&&!e.metaKey&&!e.ctrlKey){setTool(map[e.key.toLowerCase()]);return;}
  if((e.key==="Delete"||e.key==="Backspace")&&App.selection.size){e.preventDefault();deleteSelection();}
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?redo():undo();}
  if((e.metaKey||e.ctrlKey)&&e.key==="a"){e.preventDefault();App.selection=new Set(Object.keys(App.world.scraps));syncSelection();}
});

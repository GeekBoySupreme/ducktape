"use strict";
/* Floating format bar over a text selection. */
/* ---- floating format bar: appears over a text selection inside the editor ---- */
const fmtBar=document.createElement("div");fmtBar.id="fmt-bar";
fmtBar.innerHTML=[["bold","fa-bold","Bold","⌘B"],["italic","fa-italic","Italic","⌘I"],["strike","fa-strikethrough","Strikethrough","⌘⇧X"],["code","fa-code","Inline code","⌘E"],null,["h1",null,"Heading 1",""],["h2",null,"Heading 2",""],["quote","fa-quote-left","Quote",""]]
  .map(f=>f?`<button class="fmt" data-fmt="${f[0]}" tabindex="-1">${f[1]?`<i class="fa-solid ${f[1]}"></i>`:`<span class="hn">${f[0].toUpperCase()}</span>`}<span class="tip">${f[2]}${f[3]?`<kbd>${f[3]}</kbd>`:""}</span></button>`:`<div class="fmt-div"></div>`).join("");
document.body.appendChild(fmtBar);
let fmtTimer=null,fmtSelecting=false;
function hideFmtBar(){fmtBar.classList.remove("show");}
function blockOf(node){if(!node)return null;if(node.nodeType===3)node=node.parentElement;return node?.closest?.(".blk")||null;}
function fmtContext(){const r=selectionRange();if(!r||r.collapsed||!docEl.contains(r.commonAncestorContainer))return null;const b=blockOf(r.startContainer);if(!b||b!==blockOf(r.endContainer)||["ai","code","hr"].includes(b.dataset.block))return null;if(!r.toString().trim())return null;return{r,b};}
function inTag(r,tag){let n=r.commonAncestorContainer;if(n.nodeType===3)n=n.parentElement;const el=n?.closest?.(tag);return el&&docEl.contains(el)?el:null;}
function updateFmtBar(){
  const ctx=fmtContext();if(!ctx||fmtSelecting)return hideFmtBar();
  const{r,b}=ctx,rect=r.getBoundingClientRect();if(!rect.width&&!rect.height)return hideFmtBar();
  const on={bold:document.queryCommandState("bold"),italic:document.queryCommandState("italic"),strike:document.queryCommandState("strikeThrough"),code:!!inTag(r,"code"),h1:b.dataset.block==="h1",h2:b.dataset.block==="h2",quote:b.dataset.block==="quote"};
  fmtBar.querySelectorAll(".fmt").forEach(x=>x.classList.toggle("on",!!on[x.dataset.fmt]));
  const w=fmtBar.offsetWidth,h=fmtBar.offsetHeight;let top=rect.top-h-10;if(top<56)top=rect.bottom+10;
  fmtBar.style.left=Math.max(8,Math.min(innerWidth-w-8,rect.left+rect.width/2-w/2))+"px";fmtBar.style.top=top+"px";
  fmtBar.classList.add("show");
}
function toggleInlineCode(r){
  const existing=inTag(r,"code"),sel=getSelection(),q=document.createRange();
  if(existing){const t=document.createTextNode(existing.textContent);existing.replaceWith(t);q.selectNode(t);}
  else{const el=document.createElement("code");el.appendChild(r.extractContents());r.insertNode(el);q.selectNodeContents(el);}
  sel.removeAllRanges();sel.addRange(q);
}
function applyFmt(kind){
  const ctx=fmtContext();if(!ctx)return;const{r,b}=ctx;
  if(kind==="bold"||kind==="italic")document.execCommand(kind);
  else if(kind==="strike")document.execCommand("strikeThrough");
  else if(kind==="code")toggleInlineCode(r);
  else convertBlock(b,b.dataset.block===kind?"p":kind);
  documentChanged();updateFmtBar();
}
fmtBar.addEventListener("mousedown",e=>e.preventDefault());
fmtBar.addEventListener("click",e=>{const btn=e.target.closest(".fmt");if(btn)applyFmt(btn.dataset.fmt);});
docEl.addEventListener("mousedown",()=>{fmtSelecting=true;hideFmtBar();});
docEl.addEventListener("click",e=>{const cmd=e.target.closest(".ai-cmd");if(cmd&&e.target===cmd&&cmd.closest(".blk.ai")?.dataset.state==="composing")setCaret(cmd.querySelector(".ai-ptext"));});
addEventListener("mouseup",()=>{if(fmtSelecting){fmtSelecting=false;setTimeout(updateFmtBar,0);}});
document.addEventListener("selectionchange",()=>{clearTimeout(fmtTimer);fmtTimer=setTimeout(updateFmtBar,80);});

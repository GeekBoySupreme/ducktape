"use strict";
/* Slash command menu. */
const slashCmds=[
  {group:"Ask AI",icon:"fa-wand-magic-sparkles",label:"Continue writing",desc:"Extend the current draft",ai:"Continue this draft naturally, matching its voice and tense."},
  {group:"Ask AI",icon:"fa-user",label:"Invent a character",desc:"Add a vivid character",ai:"Invent a vivid character that belongs in this world."},
  {group:"Ask AI",icon:"fa-location-dot",label:"Describe a place",desc:"Add an evocative location",ai:"Describe an evocative place that fits this world."},
  {group:"Ask AI",icon:"fa-bolt",label:"Add a plot twist",desc:"Introduce a complication",ai:"Add a surprising plot twist to this story."},
  {group:"Blocks",glyph:"H1",label:"Heading 1",desc:"Large section heading",type:"h1"},
  {group:"Blocks",glyph:"H2",label:"Heading 2",desc:"Section heading",type:"h2"},
  {group:"Blocks",icon:"fa-list-ul",label:"Bullet list",desc:"Unordered list",type:"ul"},
  {group:"Blocks",icon:"fa-quote-left",label:"Quote",desc:"Quoted callout",type:"quote"},
  {group:"Blocks",icon:"fa-code",label:"Code",desc:"Code block",type:"code"},
  {group:"Blocks",icon:"fa-minus",label:"Divider",desc:"Horizontal rule",type:"hr"}];
let slashActive=0,slashBlock=null,slashTimer=null,slashList=[];
function slashQuery(block){const m=beforeCaret(block).match(/(?:^|\s)\/([^\s]*)$/);return m?m[1].toLowerCase():null;}
function ensureSlashPop(){let pop=document.getElementById("slash-pop");if(!pop){pop=document.createElement("div");pop.id="slash-pop";document.body.appendChild(pop);pop.addEventListener("mousedown",e=>{const it=e.target.closest(".sp-item");if(it){e.preventDefault();runSlash(+it.dataset.n);}});pop.addEventListener("mousemove",e=>{const it=e.target.closest(".sp-item");if(it&&+it.dataset.n!==slashActive){slashActive=+it.dataset.n;highlightSlash();}});}return pop;}
function openSlash(block){
  if(!block?.isConnected||block.dataset.block!=="p")return closeSlash();
  const range=selectionRange();
  if(!range||!block.contains(range.startContainer))return closeSlash();
  const q=slashQuery(block);if(q===null)return closeSlash();
  slashBlock=block;slashActive=0;
  slashList=slashCmds.map((c,i)=>i).filter(i=>{const c=slashCmds[i];return !q||c.label.toLowerCase().includes(q)||c.desc.toLowerCase().includes(q)||(c.type||"").startsWith(q);});
  const pop=ensureSlashPop(),caret=range.getBoundingClientRect(),fallback=block.getBoundingClientRect();
  const left=caret.width||caret.height?caret.left:fallback.left,bottom=caret.width||caret.height?caret.bottom:fallback.bottom;
  let html="",group="";
  slashList.forEach((i,n)=>{const c=slashCmds[i];if(c.group!==group){group=c.group;html+=`<div class="sp-head">${group}</div>`;}html+=`<div class="sp-item${n===0?" active":""}" data-n="${n}">${c.glyph?`<i class="hn">${c.glyph}</i>`:`<i class="fa-solid ${c.icon}"></i>`}<div class="t"><div class="l">${c.label}</div><div class="d">${c.desc}</div></div><kbd>↵</kbd></div>`;});
  pop.innerHTML=html||`<div class="sp-empty">No matches for “/${esc(q)}”</div>`;
  pop.style.left=Math.max(8,Math.min(innerWidth-308,left))+"px";pop.style.top=Math.max(56,Math.min(innerHeight-Math.min(420,pop.offsetHeight||420)-8,bottom+8))+"px";pop.classList.remove("hidden");
}
function closeSlash(){clearTimeout(slashTimer);slashTimer=null;document.getElementById("slash-pop")?.classList.add("hidden");slashBlock=null;slashList=[];}
function slashOpen(){const pop=document.getElementById("slash-pop");return!!pop&&!pop.classList.contains("hidden");}
function scheduleSlash(block){clearTimeout(slashTimer);slashTimer=setTimeout(()=>{slashTimer=null;openSlash(block);},120);}
function highlightSlash(){document.querySelectorAll("#slash-pop .sp-item").forEach((x,i)=>{x.classList.toggle("active",i===slashActive);if(i===slashActive)x.scrollIntoView?.({block:"nearest"});});}
function stripSlashQuery(b){const r=selectionRange();if(r&&r.collapsed&&r.startContainer.nodeType===3&&b.contains(r.startContainer)){const n=r.startContainer,off=r.startOffset,m=n.nodeValue.slice(0,off).match(/\/[^\s]*$/);if(m){n.deleteData(off-m[0].length,m[0].length);if(!cleanText(b.textContent)&&!b.querySelector("br"))b.innerHTML="<br>";return;}}b.textContent=b.textContent.replace(/\/[^\s]*$/g,"");}
function runSlash(n){const cmd=slashCmds[slashList[n]],b=slashBlock;closeSlash();if(!cmd||!b)return;stripSlashQuery(b);if(cmd.ai)enterAI(b,cmd.ai);else if(cmd.type==="hr"){const hr=makeBlock("hr"),p=makeBlock();b.replaceWith(hr);hr.after(p);setCaret(p);}else convertBlock(b,cmd.type);documentChanged();}

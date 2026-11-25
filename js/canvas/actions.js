"use strict";
/* Action bar dispatch: delete, gather, link, unlink. */
actionBar.addEventListener("click",e=>{
  const btn=e.target.closest(".act");if(!btn)return;
  const act=btn.dataset.act;
  const ids=[...App.selection];
  if(act==="delete")return deleteSelection();
  if(act==="gather")return gather(ids);
  if(act==="inventory")return ids.forEach(copyToInventory);
  if(act==="link")return startLinking();
  if(act==="unlink")return unlinkSelection(ids);
  if(act==="tell")return tellMeMore(ids,btn);
  if(act==="paint")return openPaint(ids[0]);
});
function gather(ids){
  if(!ids.length)return;
  const main=App.world.scraps[ids[0]];if(!main)return;
  pushUndo();
  const linked=new Set();
  Object.values(App.world.edges).forEach(e=>{
    if(e.source===main.id)linked.add(e.target);
    if(e.target===main.id)linked.add(e.source);
  });
  const children=[...linked].filter(i=>App.world.scraps[i]&&App.world.scraps[i].type!=="portal");
  main.gathered=children;
  const R=300;const n=children.length||1;
  children.forEach((cid,i)=>{
    const a=(-Math.PI/2)+(i/n)*Math.PI*2;
    const c=App.world.scraps[cid];
    c.x=Math.round(main.x+Math.cos(a)*R);c.y=Math.round(main.y+Math.sin(a)*R);
    const el=document.getElementById(cid);if(el){el.style.left=c.x+"px";el.style.top=c.y+"px";}
  });
  renderScrap(main);renderEdges();scheduleSave();
  toast(children.length?("Gathered "+children.length+" scraps — double-click to move as one"):"Nothing linked to gather","ok");
}
function startLinking(){
  if(App.selection.size!==1){toast("Select one Entity, then click its target","err");return;}
  App.mode="linking";App.linkSource=[...App.selection][0];
  document.getElementById("mode-banner").classList.add("show");
  actionBar.classList.remove("show");
  canvasView.classList.add("tool-active");
}
function handleLinkClick(targetId){
  if(targetId===App.linkSource){return cancelLinking();}
  const exists=Object.values(App.world.edges).some(e=>(e.source===App.linkSource&&e.target===targetId));
  if(!exists){
    pushUndo();
    const e={id:uid("e"),source:App.linkSource,target:targetId,label:""};
    App.world.edges[e.id]=e;renderEdges();scheduleSave();
    setTimeout(()=>editEdgeLabel(e.id),60);
  }
  cancelLinking();
}
function cancelLinking(){App.mode=null;App.linkSource=null;document.getElementById("mode-banner").classList.remove("show");canvasView.classList.remove("tool-active");positionActionBar();}
document.getElementById("mode-cancel").onclick=cancelLinking;
function unlinkSelection(ids){
  pushUndo();let removed=0;
  Object.values(App.world.edges).forEach(e=>{
    if(ids.includes(e.source)&&ids.includes(e.target)){delete App.world.edges[e.id];removed++;}
    else if(ids.includes(e.source)||ids.includes(e.target)){
      if(ids.length===1){delete App.world.edges[e.id];removed++;}
    }
  });
  renderEdges();scheduleSave();
  toast(removed?("Removed "+removed+" link"+(removed>1?"s":"")):"No links to remove","ok");
}
function deleteSelection(){
  if(!App.selection.size)return;
  const ids=[...App.selection],count=ids.length,plural=count>1;
  holdToConfirm({
    title:`Delete ${count} scrap${plural?"s":""}`,
    sub:`This will remove ${plural?"these scraps and their":"this scrap and its"} connections permanently.`,
    onConfirm(){
      pushUndo();
      ids.forEach(id=>{
        delete App.world.scraps[id];
        Object.values(App.world.edges).forEach(e=>{if(e.source===id||e.target===id)delete App.world.edges[e.id];});
        Object.values(App.world.scraps).forEach(s=>{if(s.gathered)s.gathered=s.gathered.filter(g=>g!==id);});
      });
      clearSelection();renderAll();scheduleSave();
      toast(`Deleted ${count} scrap${plural?"s":""}`,"ok");
    }
  });
}

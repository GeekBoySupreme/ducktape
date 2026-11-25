"use strict";
/* Paint: AI image / sprite generation for a scrap, plus its modal. */
let paintTarget=null,paintStyle="pixel";
function openPaint(id){
  const s=App.world.scraps[id];if(!s)return;
  paintTarget=id;paintStyle="pixel";
  const baseChar=findBaseCharacter(s);
  const isSprite=baseChar&&baseChar.id!==s.id;
  openModal(paintModalHTML(),wirePaint);
  document.getElementById("paint-mode").value=isSprite?"sprite":"base";
  togglePaintMode();
}
function findBaseCharacter(s){
  if(s.type==="character"&&s.images?.some(i=>!i.sprite&&!i._shimmer))return s;
  let found=null;
  Object.values(App.world.edges).forEach(e=>{
    [e.source,e.target].forEach(oid=>{
      if(oid===s.id)return;
      if(e.source===s.id||e.target===s.id){
        const o=App.world.scraps[oid];
        if(o&&o.type==="character"&&o.images?.some(i=>!i.sprite&&!i._shimmer))found=o;
      }
    });
  });
  return found;
}
async function runPaint(){
  const s=App.world.scraps[paintTarget];if(!s)return;
  const mode=document.getElementById("paint-mode").value;
  const extra=document.getElementById("paint-extra").value.trim();
  const styleText={pixel:"crisp pixel art sprite, limited palette, transparent background",
    isometric:"isometric game art, clean cel shading",
    anime:"anime character art, clean lineart, soft shading",
    realistic:"semi-realistic digital painting, soft light",
    flat:"flat vector illustration, bold shapes"}[paintStyle]||"";
  closeModal();
  if(!AI.ready())return needKey();

  // --- Create a SEPARATE child node for the image/sprite ---
  pushUndo();
  const childType=mode==="sprite"?"prop":"note";
  const childTitle=mode==="sprite"?`${s.title} — Sprite`:(`${s.title} — Image`);
  const childNode={id:uid(),type:childType,x:Math.round(s.x+280),y:Math.round(s.y+(Math.random()*60-30)),
    title:childTitle,text:"",images:[{_shimmer:true,sprite:mode==="sprite"}],gathered:[]};
  App.world.scraps[childNode.id]=childNode;
  const edgeLink={id:uid("e"),source:s.id,target:childNode.id,label:mode==="sprite"?"sprite":"image"};
  App.world.edges[edgeLink.id]=edgeLink;
  renderScrap(childNode);renderEdges();
  document.getElementById("canvas-empty").classList.add("hidden");
  scheduleSave();

  showPending(mode==="sprite"?"Painting a sprite sheet…":"Painting an image…");
  try{
    if(mode==="sprite"){
      const base=findBaseCharacter(s)||s;
      const baseImg=base.images?.find(i=>!i.sprite&&!i._shimmer);
      const action=s.title;
      const prompt=`Generate a horizontal sprite sheet of 4 frames showing this character performing: "${action}". ${styleText}. Keep the same character design as the reference. Even spacing, consistent size, plain background. ${extra}`;
      const url=await AI.image(prompt,[baseImg?baseImg.url:null,...(App.refs||[])].filter(Boolean));
      // Replace shimmer with real data in child node
      childNode.images=[{url,sprite:true,frames:4,fps:6,action}];
      renderScrap(childNode);renderEdges();scheduleSave();
      toast("Sprite sheet ready — hover or play","ok");
    }else{
      const subj=`${s.type}: ${s.title}. ${s.text||""}`;
      const prompt=`${styleText}. Single subject, centered. Match the visual style, palette and mood of the reference image(s) where applicable. ${subj}. ${extra}`;
      const url=await AI.image(prompt,(App.refs&&App.refs.length)?App.refs:null);
      // Replace shimmer with real data in child node
      childNode.images=[{url,sprite:false}];
      renderScrap(childNode);renderEdges();scheduleSave();
      toast("Image painted","ok");
    }
  }catch(err){
    // Remove child node on failure
    delete App.world.scraps[childNode.id];
    delete App.world.edges[edgeLink.id];
    renderAll();
    toast(errMsg(err),"err");
  }
  finally{hidePending();}
}
function paintModalHTML(){
  const s=App.world.scraps[paintTarget]||{};
  return `<div class="modal">
    <div class="m-head"><i class="fa-solid fa-palette"></i><h2>Paint · ${esc(s.title||"Scrap")}</h2></div>
    <div class="m-sub">Generate an image from this Scrap's properties. Reference images from the topbar panel are used as visual context.</div>
    <div class="m-body">
      <div class="field"><label>Mode</label>
        <select id="paint-mode" onchange="togglePaintMode()">
          <option value="base">Base image</option>
          <option value="sprite">Sprite sheet (uses a linked character as reference)</option>
        </select></div>
      <div class="field"><label>Art style</label>
        <div class="style-grid">
          <div class="style-opt active" data-style="pixel"><i class="fa-solid fa-table-cells"></i>Pixel</div>
          <div class="style-opt" data-style="isometric"><i class="fa-solid fa-cube"></i>Isometric</div>
          <div class="style-opt" data-style="anime"><i class="fa-solid fa-wand-magic-sparkles"></i>Anime</div>
          <div class="style-opt" data-style="realistic"><i class="fa-solid fa-camera"></i>Realistic</div>
          <div class="style-opt" data-style="flat"><i class="fa-solid fa-shapes"></i>Flat</div>
        </div></div>
      <div class="field"><label>Extra prompt (optional)</label>
        <textarea id="paint-extra" placeholder="e.g. wearing a red cloak, 32x32, side view…"></textarea></div>
      <div class="field" id="paint-note" style="display:none"><div class="help"><i class="fa-solid fa-circle-info"></i> Sprite mode references the base image of the linked/own character.</div></div>
    </div>
    <div class="m-foot"><button class="tbtn" onclick="closeModal()">Cancel</button><button class="tbtn primary" id="paint-go"><i class="fa-solid fa-palette"></i> Paint</button></div>
  </div>`;
}
function wirePaint(){
  document.querySelectorAll(".style-opt").forEach(o=>o.addEventListener("click",()=>{
    document.querySelectorAll(".style-opt").forEach(x=>x.classList.remove("active"));o.classList.add("active");paintStyle=o.dataset.style;}));
  document.getElementById("paint-go").onclick=runPaint;
  togglePaintMode();
}
function togglePaintMode(){
  const m=document.getElementById("paint-mode");if(!m)return;
  document.getElementById("paint-note").style.display=m.value==="sprite"?"block":"none";
}

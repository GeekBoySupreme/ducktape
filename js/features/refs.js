"use strict";
/* Reference images: visual context for Paint. */
function saveRefs(){DB.put("kv",{k:"refs",v:App.refs}).catch(()=>{});}
function renderRefs(){
  const grid=document.getElementById("refs-grid");
  document.getElementById("refs-count").textContent=App.refs.length;
  grid.innerHTML=App.refs.length?"":`<div class="ref-empty">No reference images yet.<br>Upload art, mood boards or style samples — Paint uses them as visual context.</div>`;
  App.refs.forEach((src,i)=>{
    const card=document.createElement("div");card.className="ref-card";
    card.innerHTML=`<img src="${src}" alt=""><button class="ref-x" title="Remove"><i class="fa-solid fa-xmark"></i></button>`;
    card.querySelector(".ref-x").addEventListener("click",()=>{App.refs.splice(i,1);saveRefs();renderRefs();});
    grid.appendChild(card);
  });
}
function addRefFiles(files){
  const imgs=[...files].filter(f=>f.type.startsWith("image/"));
  if(!imgs.length)return;
  let pending=imgs.length;
  imgs.forEach(f=>{
    const r=new FileReader();
    r.onload=()=>{
      const img=new Image();
      const done=data=>{App.refs.push(data);if(--pending===0){saveRefs();renderRefs();toast(`Added ${imgs.length} reference image${imgs.length>1?"s":""}`,"ok");}};
      img.onload=()=>{
        const MAX=1024,sc=Math.min(1,MAX/Math.max(img.width,img.height));
        if(sc>=1)return done(r.result);
        const c=document.createElement("canvas");c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
        c.getContext("2d").drawImage(img,0,0,c.width,c.height);
        done(c.toDataURL("image/jpeg",.85));
      };
      img.onerror=()=>done(r.result);
      img.src=r.result;
    };
    r.readAsDataURL(f);
  });
}
const refsPanel=document.getElementById("refs");
document.getElementById("btn-refs").addEventListener("click",()=>{document.getElementById("inventory").classList.remove("open");refsPanel.classList.toggle("open");});
document.getElementById("btn-close-refs").addEventListener("click",()=>refsPanel.classList.remove("open"));
const refsDrop=document.getElementById("refs-drop"),refsFile=document.getElementById("refs-file");
refsDrop.addEventListener("click",()=>refsFile.click());
refsFile.addEventListener("change",()=>{addRefFiles(refsFile.files);refsFile.value="";});
["dragover","dragenter"].forEach(ev=>refsDrop.addEventListener(ev,e=>{e.preventDefault();refsDrop.classList.add("over");}));
["dragleave","drop"].forEach(ev=>refsDrop.addEventListener(ev,e=>{e.preventDefault();refsDrop.classList.remove("over");}));
refsDrop.addEventListener("drop",e=>addRefFiles(e.dataTransfer.files));

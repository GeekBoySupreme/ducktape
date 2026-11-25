"use strict";
/* Sprite-sheet viewer inside a scrap (play / expand). */
let spriteSeq=0;
function spriteMarkup(im,scrapId){
  const sid="spr_"+(spriteSeq++);
  im._dom=sid;
  const frames=im.frames||4;
  let dots="";
  for(let i=0;i<frames;i++) dots+=`<div class="sprite-dot${i===0?' active':''}"></div>`;
  return `<div class="sprite-stage" data-sid="${sid}">
      <canvas></canvas>
      <div class="sprite-hover">
        <button data-play class="sh-btn"><i class="fa-solid fa-play"></i></button>
        <button data-expand class="sh-btn"><i class="fa-solid fa-arrows-left-right"></i></button>
        <button data-collapse class="sh-btn hidden"><i class="fa-solid fa-compress-alt"></i></button>
      </div>
      <div class="sprite-dots">
        ${dots}
      </div>
    </div>`;
}
function wireSprite(scrapEl,im,idx){
  const stage=scrapEl.querySelectorAll(".sprite-stage")[idxAmongSprites(scrapEl,idx)];
  if(!stage)return;
  const canvas=stage.querySelector("canvas");const ctx=canvas.getContext("2d");
  const playBtn=stage.querySelector("[data-play]");
  const expandBtn=stage.querySelector("[data-expand]");
  const collapseBtn=stage.querySelector("[data-collapse]");
  const dots=stage.querySelectorAll(".sprite-dot");
  const dotsContainer=stage.querySelector(".sprite-dots");
  const frames=im.frames||4;let cur=0,playing=false,raf=null,last=0;
  let expanded=false;
  
  const img=new Image();img.crossOrigin="anonymous";
  img.onload=()=>{draw();};
  img.onerror=()=>{stage.innerHTML='<div style="padding:16px;color:#fff;font-size:11px">Sprite image failed to load</div>';};
  img.src=im.url;
  
  function draw(){
    const fw=img.width/frames;
    const fh=Math.min(img.height, fw); // assume roughly square frames
    if(expanded){
      canvas.width=img.width;canvas.height=fh;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,img.width,fh,0,0,img.width,fh);
      dotsContainer.style.display="none";
    }else{
      canvas.width=fw;canvas.height=fh;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,cur*fw,0,fw,fh,0,0,fw,fh);
      dotsContainer.style.display="flex";
      dots.forEach((d,i)=>d.classList.toggle("active",i===cur));
    }
  }
  
  playBtn.addEventListener("click",()=>{
    if(expanded)return;
    playing=!playing;
    playBtn.innerHTML=playing?'<i class="fa-solid fa-pause"></i>':'<i class="fa-solid fa-play"></i>';
    if(playing)loop();else cancelAnimationFrame(raf);
  });
  
  function loop(t){
    raf=requestAnimationFrame(loop);
    if(!t)return;
    if(t-last>1000/(im.fps||6)){
      cur=(cur+1)%frames;draw();last=t;
    }
  }

  expandBtn.addEventListener("click",()=>{
    expanded=true;
    if(playing){
      playing=false;cancelAnimationFrame(raf);
      playBtn.innerHTML='<i class="fa-solid fa-play"></i>';
    }
    scrapEl.classList.add("expanded-sprite");
    expandBtn.classList.add("hidden");
    playBtn.classList.add("hidden");
    collapseBtn.classList.remove("hidden");
    draw();
  });

  collapseBtn.addEventListener("click",()=>{
    expanded=false;
    scrapEl.classList.remove("expanded-sprite");
    expandBtn.classList.remove("hidden");
    playBtn.classList.remove("hidden");
    collapseBtn.classList.add("hidden");
    draw();
  });
}
function idxAmongSprites(scrapEl,imgIdx){
  const s=App.world.scraps[scrapEl.dataset.id];
  if(!s||!s.images)return 0;
  let count=0;
  for(let i=0;i<imgIdx;i++){
    if(s.images[i]&&s.images[i].sprite&&!s.images[i]._shimmer) count++;
  }
  return count;
}

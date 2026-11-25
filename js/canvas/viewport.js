"use strict";
/* Pan/zoom transform, coordinate mapping, fit-to-view, minimap. */
const view = ()=>App.world.view;
const contentEl=document.getElementById("canvas-content");
const canvasView=document.getElementById("canvas-view");
function applyTransform(){
  const v=view();
  const dpr=devicePixelRatio||1,x=Math.round(v.x*dpr)/dpr,y=Math.round(v.y*dpr)/dpr;
  contentEl.style.transform=`translate(${x}px,${y}px) scale(${v.scale})`;
  document.getElementById("zoom-val").textContent=Math.round(v.scale*100)+"%";
  canvasView.style.backgroundSize=`${22*v.scale}px ${22*v.scale}px`;
  canvasView.style.backgroundPosition=`${v.x}px ${v.y}px`;
  positionActionBar();
  drawMinimap();
}
function screenToWorld(sx,sy){const v=view();return{x:(sx-v.x)/v.scale,y:(sy-48-v.y)/v.scale};}
function zoomBy(factor,cx,cy){
  const v=view();const ns=Math.min(2.4,Math.max(.18,v.scale*factor));
  cx=cx??innerWidth/2; cy=cy??(innerHeight-48)/2+48;
  const wx=(cx-v.x)/v.scale, wy=(cy-48-v.y)/v.scale;
  v.scale=ns; v.x=cx-wx*ns; v.y=cy-48-wy*ns;
  applyTransform();scheduleSave();
}
function fitView(){
  const scraps=Object.values(App.world.scraps);if(!scraps.length){view().x=innerWidth/2;view().y=(innerHeight-48)/2;view().scale=1;applyTransform();scheduleSave();return;}
  let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
  scraps.forEach(s=>{const el=document.getElementById(s.id);const w=el?el.offsetWidth:230,h=el?el.offsetHeight:100;minX=Math.min(minX,s.x);minY=Math.min(minY,s.y);maxX=Math.max(maxX,s.x+w);maxY=Math.max(maxY,s.y+h);});
  const pad=80;const cw=innerWidth,ch=innerHeight-48;
  const sc=Math.min(2,Math.max(.2,Math.min(cw/(maxX-minX+pad*2),ch/(maxY-minY+pad*2))));
  view().scale=sc;view().x=cw/2-((minX+maxX)/2)*sc;view().y=ch/2-((minY+maxY)/2)*sc;
  applyTransform();scheduleSave();
}
function drawMinimap(){
  const cv=document.getElementById("mm-canvas");if(!cv||canvasView.classList.contains("hidden"))return;
  const ctx=cv.getContext("2d");const W=cv.width,H=cv.height;
  ctx.clearRect(0,0,W,H);
  const scraps=Object.values(App.world.scraps);if(!scraps.length){return;}
  let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
  scraps.forEach(s=>{minX=Math.min(minX,s.x);minY=Math.min(minY,s.y);maxX=Math.max(maxX,s.x+230);maxY=Math.max(maxY,s.y+100);});
  const pad=120;minX-=pad;minY-=pad;maxX+=pad;maxY+=pad;
  const sc=Math.min(W/(maxX-minX),H/(maxY-minY));
  const ox=(W-(maxX-minX)*sc)/2,oy=(H-(maxY-minY)*sc)/2;
  scraps.forEach(s=>{
    const t=TYPES[s.type];const col=s.type==="portal"?getCss("--e-portal"):(t?getCss(t.color.replace("var(","").replace(")","")):"#999");
    ctx.fillStyle=col;
    const x=ox+(s.x-minX)*sc,y=oy+(s.y-minY)*sc;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,Math.max(4,230*sc),Math.max(3,90*sc),2):ctx.rect(x,y,8,6);ctx.fill();
  });
  const v=view();
  const vx=ox+(-v.x/v.scale-minX)*sc, vy=oy+(-v.y/v.scale-minY)*sc;
  const vw=(innerWidth/v.scale)*sc, vh=((innerHeight-48)/v.scale)*sc;
  ctx.strokeStyle=getCss("--accent");ctx.lineWidth=1.5;ctx.strokeRect(vx,vy,vw,vh);
}
document.getElementById("minimap").addEventListener("click",e=>{
  const rect=e.currentTarget.getBoundingClientRect();
  const scraps=Object.values(App.world.scraps);if(!scraps.length)return;
  let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9;
  scraps.forEach(s=>{minX=Math.min(minX,s.x);minY=Math.min(minY,s.y);maxX=Math.max(maxX,s.x+230);maxY=Math.max(maxY,s.y+100);});
  const pad=120;minX-=pad;minY-=pad;maxX+=pad;maxY+=pad;
  const cv=document.getElementById("mm-canvas");const sc=Math.min(cv.width/(maxX-minX),cv.height/(maxY-minY));
  const ox=(cv.width-(maxX-minX)*sc)/2,oy=(cv.height-(maxY-minY)*sc)/2;
  const px=(e.clientX-rect.left)/rect.width*cv.width, py=(e.clientY-rect.top)/rect.height*cv.height;
  const wx=(px-ox)/sc+minX, wy=(py-oy)/sc+minY;
  const v=view();v.x=innerWidth/2-wx*v.scale;v.y=(innerHeight-48)/2-wy*v.scale;applyTransform();scheduleSave();
});

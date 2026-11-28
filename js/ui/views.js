"use strict";
/* Switching between editor and canvas; segmented control; world rename. */
function showCanvas(){
  document.getElementById("btn-editor").classList.remove("active");
  document.getElementById("btn-canvas").classList.add("active");
  document.getElementById("editor-view").classList.add("hidden");
  document.getElementById("btn-munch").classList.add("hidden");
  canvasView.classList.remove("hidden");
  document.getElementById("toolbox").classList.remove("hidden");
  document.getElementById("minimap").classList.remove("hidden");
  document.getElementById("zoompill").classList.remove("hidden");
  document.getElementById("wi-wrap")?.classList.remove("show");
  positionSegPill();
  applyTransform();renderAll();
}
function showEditor(){
  document.getElementById("btn-editor").classList.add("active");
  document.getElementById("btn-canvas").classList.remove("active");
  document.getElementById("editor-view").classList.remove("hidden");
  document.getElementById("editor-view").classList.remove("leaving");
  document.getElementById("btn-munch").classList.remove("hidden");
  canvasView.classList.add("hidden");
  document.getElementById("toolbox").classList.add("hidden");
  hideToolboxTooltip();
  document.getElementById("minimap").classList.add("hidden");
  document.getElementById("zoompill").classList.add("hidden");
  actionBar.classList.remove("show");
  positionSegPill();
}
function positionSegPill(){
  const ctrl=document.getElementById("seg-ctrl");
  const pill=document.getElementById("seg-pill");
  const active=ctrl.querySelector(".seg-btn.active");
  if(!active||!pill)return;
  const ctrlRect=ctrl.getBoundingClientRect();
  const btnRect=active.getBoundingClientRect();
  pill.style.left=(btnRect.left-ctrlRect.left)+"px";
  pill.style.width=btnRect.width+"px";
}
document.getElementById("btn-editor").onclick=showEditor;
document.getElementById("btn-canvas").onclick=()=>{showCanvas();if(!Object.keys(App.world.scraps).length)fitView();};
document.getElementById("btn-undo").onclick=undo;
document.getElementById("btn-redo").onclick=redo;
document.getElementById("btn-inventory").onclick=()=>{document.getElementById("refs").classList.remove("open");document.getElementById("inventory").classList.toggle("open");};
document.getElementById("btn-close-inventory").onclick=()=>document.getElementById("inventory").classList.remove("open");
document.getElementById("zoom-in").onclick=()=>zoomBy(1.2);
document.getElementById("zoom-out").onclick=()=>zoomBy(0.83);
document.getElementById("zoom-fit").onclick=fitView;
const worldNameSpan = document.getElementById("world-name");
worldNameSpan.addEventListener("dblclick", () => {
  worldNameSpan.contentEditable = "true";
  worldNameSpan.focus();
  document.execCommand('selectAll', false, null);
});
worldNameSpan.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {e.preventDefault();worldNameSpan.blur();}
});
worldNameSpan.addEventListener("blur", () => {
  worldNameSpan.contentEditable = "false";
  const newName = worldNameSpan.textContent.trim() || "Untitled World";
  if (App.world && App.world.name !== newName) {App.world.name = newName;saveWorld();}
  else {worldNameSpan.textContent = App.world ? App.world.name : "Untitled World";}
});

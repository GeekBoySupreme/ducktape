"use strict";
/* Generic modal scrim. openModal(html, wire) renders `html` inside a scrim and calls wire(scrim) once it is in the DOM.
   Escape (see app.js) and clicking the scrim both close it. */
let modalScrim=null;
function openModal(html,wire){
  closeModal();
  const scrim=document.createElement("div");scrim.className="scrim";modalScrim=scrim;
  scrim.innerHTML=html;
  document.body.appendChild(scrim);
  scrim.addEventListener("mousedown",e=>{if(e.target===scrim)closeModal();});
  if(typeof wire==="function")wire(scrim);
}
function closeModal(){if(modalScrim){modalScrim.remove();modalScrim=null;}}

"use strict";
/* Welcome tour — a "what's new" style modal shown the first time a given WELCOME_VERSION opens.
   Bump WELCOME_VERSION to show it again to everyone; clicking the duck logo reopens it any time. */
const WELCOME_VERSION="1";
const WELCOME_FEATURES=[
  {icon:"fa-pen-nib",title:"Block editor",text:"Markdown shortcuts, <kbd>/</kbd> commands and a floating format bar. Paste markdown and it becomes blocks."},
  {icon:"fa-wand-magic-sparkles",title:"Ask AI inline",text:"Type <kbd>//</kbd> and a prompt anywhere. Hover a result to tune length, precision and detail with sliders."},
  {icon:"fa-utensils",title:"Munch",text:"One click turns your draft into characters, places, factions, events and props laid out on a canvas."},
  {icon:"fa-diagram-project",title:"Spatial canvas",text:"Drag, link and gather scraps, edit the world index under your doc, and open portals into nested worlds."},
  {icon:"fa-palette",title:"Tell Me More &amp; Paint",text:"Expand any scrap with AI lore, or paint images and sprite sheets using your reference images as style context."},
  {icon:"fa-boxes-packing",title:"Inventory, kept local",text:"Save scraps and reuse them across worlds. Everything lives in this browser — no account, no server."},
];
function welcomeModalHTML(){
  const hasKey=AI.ready();
  const items=WELCOME_FEATURES.map(f=>`<li><i class="fa-solid ${f.icon}"></i><div><b>${f.title}</b><span>${f.text}</span></div></li>`).join("");
  return `<div class="modal welcome" role="dialog" aria-labelledby="wl-title">
    <button class="wl-close" id="wl-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
    <div class="wl-copy">
      <div class="wl-eyebrow"><img src="assets/logo.svg" alt=""> Ducktape · Local Edition</div>
      <h2 id="wl-title">Write it. Munch it. Map it.</h2>
      <p class="wl-lead">A worldbuilding notebook that turns prose into a living graph of people, places and plots.</p>
      <ul class="wl-list">${items}</ul>
      <div class="wl-foot">
        <button class="tbtn primary" id="wl-start"><i class="fa-solid fa-pen-nib"></i> Start writing</button>
        <span class="wl-note">Munch works offline. AI features need a key →</span>
      </div>
    </div>
    <div class="wl-art">
      <img src="assets/welcome-art.svg" alt="Rubber ducks sitting on strips of patterned washi tape">
      <div class="wl-key">
        <div class="wk-ico"><i class="fa-solid ${hasKey?"fa-check":"fa-key"}"></i></div>
        <div><b>${hasKey?"OpenRouter key added":"Bring your own key"}</b>
          <span>${hasKey?"Munch, Ask AI and Paint are ready to go.":"Munch, Ask AI and Paint run through OpenRouter. Keys stay in this browser."}</span></div>
        <button class="tbtn primary" id="wl-key"><i class="fa-solid fa-gear"></i> ${hasKey?"Settings":"Add key"}</button>
      </div>
    </div>
  </div>`;
}
function wireWelcome(scrim){
  scrim.querySelector("#wl-close").onclick=closeModal;
  scrim.querySelector("#wl-start").onclick=closeModal;
  scrim.querySelector("#wl-key").onclick=()=>{closeModal();openSettings();};
}
function openWelcome(){
  LS.welcomeSeen=WELCOME_VERSION;
  openModal(welcomeModalHTML(),wireWelcome);
}
function maybeShowWelcome(){if(LS.welcomeSeen!==WELCOME_VERSION)openWelcome();}
document.getElementById("brand-logo").addEventListener("click",openWelcome);

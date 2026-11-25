"use strict";
/* Settings modal (API key, models) and the clear-everything action. */
function settingsModalHTML(){
  return `<div class="modal">
    <div class="m-head"><i class="fa-solid fa-gear"></i><h2>Settings</h2></div>
    <div class="m-sub">Keys live in your browser only (localStorage). Nothing is sent anywhere except OpenRouter.</div>
    <div class="m-body">
      <div class="field"><label>OpenRouter API key</label>
        <input id="set-key" type="password" placeholder="sk-or-..." value="${esc(LS.key)}">
        <div class="help">Get one at <a href="https://openrouter.ai/keys" target="_blank">openrouter.ai/keys</a>. Without a key, Munch falls back to local parsing and AI actions are disabled.</div></div>
      <div class="field"><label>Text model (GLM / Kimi)</label>
        <input id="set-text" value="${esc(LS.textModel)}" placeholder="z-ai/glm-4.6">
        <div class="help">Any OpenRouter chat model slug.</div></div>
      <div class="field"><label>Image model (Paint)</label>
        <input id="set-img" value="${esc(LS.imageModel)}" placeholder="openai/dall-e-3">
        <div class="help">An image-generation model on OpenRouter (uses /api/v1/images). e.g. openai/dall-e-3, stability/sdxl, black-forest-labs/flux-1.1-pro</div></div>
    </div>
    <div class="m-foot"><button class="tbtn" onclick="closeModal()">Cancel</button><button class="tbtn primary" id="set-save"><i class="fa-solid fa-check"></i> Save</button></div>
  </div>`;
}
function wireSettings(){
  document.getElementById("set-save").onclick=()=>{
    LS.key=document.getElementById("set-key").value.trim();
    LS.textModel=document.getElementById("set-text").value.trim()||"z-ai/glm-4.6";
    LS.imageModel=document.getElementById("set-img").value.trim()||"openai/dall-e-3";
    closeModal();toast("Settings saved","ok");
  };
}
function openSettings(){openModal(settingsModalHTML(),wireSettings);}
function clearEverything(){
  holdToConfirm({
    icon:"fa-skull",title:"Clear Everything",label:"Hold to clear",
    sub:"This will permanently delete all worlds, scraps, and inventory from this browser. This cannot be undone.",
    onConfirm(){
      try{
        indexedDB.deleteDatabase("ducktape");
        localStorage.removeItem("ducktape_active_world");
        toast("Cleared. Reloading…","ok");
        setTimeout(()=>location.reload(),800);
      }catch(e){toast("Could not clear data: "+e.message,"err");}
    }
  });
}
document.getElementById("btn-settings").onclick=openSettings;
document.getElementById("btn-nuke").onclick=clearEverything;

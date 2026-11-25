"use strict";
/* Editor keyboard, input and paste handling. */
/* fixed-position popovers can't follow the page while it scrolls */
document.querySelector(".pad-wrap").addEventListener("scroll",()=>{hideFmtBar();if(slashOpen())openSlash(slashBlock);aiPanel.classList.remove("show");Editor.aiPanelBlock=null;},{passive:true});

docEl.addEventListener("keydown",e=>{
  const b=activeBlock();
  if(slashOpen()){
    if(e.key==="Escape"){e.preventDefault();return closeSlash();}
    if(slashList.length){
      if(e.key==="ArrowDown"){e.preventDefault();slashActive=(slashActive+1)%slashList.length;return highlightSlash();}
      if(e.key==="ArrowUp"){e.preventDefault();slashActive=(slashActive-1+slashList.length)%slashList.length;return highlightSlash();}
      if(e.key==="Enter"||e.key==="Tab"){e.preventDefault();return runSlash(slashActive);}
    }else if(e.key==="Enter")closeSlash();
  }
  if(!b)return;
  if(b.dataset.block==="ai"){
    const prompt=b.querySelector(".ai-ptext");
    if(b.dataset.state==="composing"&&e.key==="Backspace"&&!prompt.textContent&&atStart(prompt)){
      e.preventDefault();closeSlash();const p=makeBlock();b.replaceWith(p);setCaret(p,false);documentChanged();return;
    }
    if(b.dataset.state==="composing"&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();return runAI(b);}
    if(b.dataset.state==="composing"&&e.key==="Escape"){e.preventDefault();const p=makeBlock("p",esc(prompt.textContent));b.replaceWith(p);setCaret(p);return documentChanged();}
    return;
  }
  if((e.metaKey||e.ctrlKey)&&["b","i","u"].includes(e.key.toLowerCase())){e.preventDefault();document.execCommand({b:"bold",i:"italic",u:"underline"}[e.key.toLowerCase()]);documentChanged();return updateFmtBar();}
  if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&e.key.toLowerCase()==="e"){e.preventDefault();return applyFmt("code");}
  if((e.metaKey||e.ctrlKey)&&e.shiftKey&&e.key.toLowerCase()==="x"){e.preventDefault();return applyFmt("strike");}
  if(e.key===" "&&markdownRule(b)){e.preventDefault();return;}
  if(e.key==="Enter"&&!e.shiftKey){if(b.dataset.block==="ul"||b.dataset.block==="ol")return;if(b.dataset.block==="code"){e.preventDefault();document.execCommand("insertText",false,"\n");return documentChanged();}e.preventDefault();return splitBlock(b);}
  if(e.key==="Backspace"&&atStart(b)&&b.dataset.block!=="p"){e.preventDefault();return convertBlock(b,"p");}
});
docEl.addEventListener("input",()=>{
  const b=activeBlock();if(!b)return documentChanged();
  if(b.dataset.block==="p"&&b.textContent.startsWith("//"))return enterAI(b,b.textContent.slice(2));
  if(b.dataset.block!=="ai"){
    formatInline();const hasSlash=/(^|\s)\/[^\s]*$/.test(beforeCaret(b));
    if(hasSlash)slashOpen()?openSlash(b):scheduleSlash(b);else closeSlash();
  }
  documentChanged();
});
docEl.addEventListener("paste",e=>{if(activeBlock()?.dataset.block==="ai")return;const text=e.clipboardData.getData("text/plain");if(!text)return;e.preventDefault();const holder=document.createElement("div"),old=docEl;const b=activeBlock();if(b&&!cleanText(b.textContent)){b.remove();}appendMarkdown(text);documentChanged();});

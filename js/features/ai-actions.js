"use strict";
/* 'Tell Me More' — AI expansions spawned around a scrap. */
async function tellMeMore(ids,btn){
  const s=App.world.scraps[ids[0]];if(!s)return;
  if(!AI.ready())return needKey();
  const icon=btn.querySelector("i");const prev=icon.className;icon.className="fa-solid fa-spinner spin";
  showPending("Expanding “"+(s.title||"scrap")+"”…");
  try{
    const sys="You are a world-building assistant. Given an entity, write 2-3 short, vivid expansions: lore, detail, or plot continuation. Reply as a JSON object: {\"items\":[{\"title\":\"...\",\"text\":\"...\"}]} with 2-3 items. No prose outside JSON.";
    const ctx=`Type: ${s.type}\nName: ${s.title}\nKnown: ${s.text||"(none yet)"}\n${linkContext(s.id)}`;
    const raw=await AI.chat([{role:"system",content:sys},{role:"user",content:ctx}],{json:true});
    const data=safeJSON(raw);const items=data.items||[];
    if(!items.length)throw new Error("No expansions returned");
    pushUndo();
    items.forEach((it,i)=>{
      const a=(-Math.PI/3)+(i*Math.PI/3.5);
      const child={id:uid(),type:"note",x:Math.round(s.x+260+Math.cos(a)*40),y:Math.round(s.y+i*150-60),
        title:it.title||"Detail",text:it.text||"",images:[],gathered:[]};
      App.world.scraps[child.id]=child;renderScrap(child);
      const e={id:uid("e"),source:s.id,target:child.id,label:"detail"};App.world.edges[e.id]=e;
    });
    renderEdges();scheduleSave();toast("Added "+items.length+" detail scraps","ok");
  }catch(err){toast(errMsg(err),"err");}
  finally{icon.className=prev;hidePending();}
}
function linkContext(id){
  const rel=[];Object.values(App.world.edges).forEach(e=>{
    if(e.source===id){const t=App.world.scraps[e.target];if(t)rel.push(`${e.label||"linked to"} ${t.title} (${t.type})`);}
    if(e.target===id){const t=App.world.scraps[e.source];if(t)rel.push(`${t.title} ${e.label||"links to"} this`);}
  });
  return rel.length?"Relationships: "+rel.join("; "):"";
}

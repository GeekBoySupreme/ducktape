"use strict";
/* Munch: turn the draft into a graph (AI or local heuristic). */
function localMunch(text){
  const scraps=[], edges=[];
  const blocks=text.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
  const seenNames={};
  const guessType=(name)=>{
    if(/\b(guild|order|clan|empire|kingdom|council|legion|house|syndicate)\b/i.test(name))return"faction";
    if(/\b(city|forest|mountain|castle|temple|village|sea|island|realm|tower|cave)\b/i.test(name))return"place";
    return "character";
  };
  blocks.forEach(b=>{
    const note={id:uid(),type:"note",x:0,y:0,title:b.split(/[.\n]/)[0].slice(0,42)||"Note",text:b,images:[],gathered:[]};
    scraps.push(note);
    const names=[...new Set((b.match(/\b([A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})?)\b/g)||[]))]
      .filter(n=>!/^(The|A|An|This|That|There|These|Those|When|Then|And|But|He|She|They|It|His|Her|Their)$/.test(n));
    names.slice(0,3).forEach(n=>{
      if(seenNames[n])return;
      const e={id:uid(),type:guessType(n),x:0,y:0,title:n,text:"",images:[],gathered:[]};
      seenNames[n]=e.id;scraps.push(e);
      edges.push({id:uid("e"),source:note.id,target:e.id,label:"mentions"});
    });
  });
  return {entities:scraps,relationships:edges};
}
document.getElementById("btn-munch").onclick=doMunch;
async function doMunch(){
  const text=docToMarkdown({includeIndex:true}).trim();
  if(!text){toast("Write something to munch first","err");return;}
  const btn=document.getElementById("btn-munch");
  const icon=document.getElementById("munch-icon");
  const label=document.getElementById("munch-label");
  icon.className="pspin";icon.style.borderColor="rgba(255,255,255,0.3)";icon.style.borderTopColor="#fff";label.textContent="Munching…";btn.disabled=true;
  showPending("Munching your draft into a graph…");
  let parsed;
  try{
    if(AI.ready()){
      const sys=`You parse raw worldbuilding text into a structured graph. Output ONLY valid JSON (no markdown fences, no extra text):
{"entities":[{"type":"character|event|faction|place|prop|note","title":"short name","text":"One concise sentence."}],
"relationships":[{"source":"exact entity title","target":"exact entity title","label":"verb phrase"}]}
Rules: Extract every distinct character, place, faction, event, prop. Use notes for loose ideas. Keep descriptions to ONE short sentence to save space. Titles must be unique and match EXACTLY in relationships. Do NOT wrap in markdown code fences.`;
      const raw=await AI.chat([{role:"system",content:sys},{role:"user",content:text}],{json:true,max_tokens:8096});
      console.log('[Ducktape Munch] Raw LLM response:', raw);
      const data=safeJSON(raw);
      console.log('[Ducktape Munch] Parsed JSON data:', JSON.stringify(data, null, 2));
      parsed=normalizeMunch(data);
      console.log('[Ducktape Munch] Normalized result:', {
        entityCount: parsed.entities.length,
        entities: parsed.entities.map(e => ({ id: e.id, type: e.type, title: e.title })),
        relationshipCount: parsed.relationships.length,
        relationships: parsed.relationships
      });
      // If AI returned nothing usable, fall back to local munch
      if(!parsed.entities.length){
        console.warn('[Ducktape Munch] AI returned 0 entities, falling back to local munch');
        parsed=localMunch(text);
        toast("AI returned no entities — used local parsing as fallback.","err");
      }
    }else{
      parsed=localMunch(text);
      toast("No API key — used local parsing. Add a key in Settings for smarter munching.","ok");
    }
  }catch(err){
    console.error('[Ducktape Munch] AI munch error:', err);
    parsed=localMunch(text);
    toast("AI munch failed, fell back to local parse","err");
  }
  layoutMunch(parsed);
  scheduleWorldSync();
  const ev=document.getElementById("editor-view");ev.classList.add("leaving");
  setTimeout(()=>{
    showCanvas();explodeIn();
    icon.className="fa-solid fa-utensils";icon.style.borderColor="";icon.style.borderTopColor="";label.textContent="Munch";
    btn.disabled=false;fitView();hidePending();
  },460);
  scheduleSave();
}
function normalizeMunch(data){
  const entities=(data.entities||[]).map(e=>({
    id:uid(),type:TYPES[(e.type||"").toLowerCase()]?(e.type||"").toLowerCase():"note",title:(e.title||"Untitled").trim().slice(0,60),text:e.text||"",images:[],gathered:[]
  }));
  // Build a lookup map with trimmed, lowered titles for robust matching
  const byTitle={};
  entities.forEach(e=>{
    const key=e.title.toLowerCase().trim();
    byTitle[key]=e.id;
  });
  const rels=(data.relationships||[]).map(r=>{
    const srcKey=(r.source||"").toLowerCase().trim();
    const tgtKey=(r.target||"").toLowerCase().trim();
    const s=byTitle[srcKey],t=byTitle[tgtKey];
    if(!s||!t||s===t){
      console.warn('[Ducktape Munch] Relationship skipped — could not resolve:', { source: r.source, target: r.target, srcResolved: !!s, tgtResolved: !!t });
      return null;
    }
    return{id:uid("e"),source:s,target:t,label:r.label||""};
  }).filter(Boolean);
  return{entities,relationships:rels};
}
function layoutMunch(parsed){
  const cols={character:0,place:1,faction:2,event:3,prop:4,note:5};
  const colCount={};
  parsed.entities.forEach(e=>{
    const c=cols[e.type]??5;colCount[c]=(colCount[c]||0);
    e.x=c*340 - 340 + (Math.random()*40-20);
    e.y=colCount[c]*150 - 200 + (Math.random()*30-15);
    colCount[c]++;
    App.world.scraps[e.id]=e;
  });
  parsed.relationships.forEach(r=>App.world.edges[r.id]=r);
}
function explodeIn(){
  const els=[...document.querySelectorAll(".scrap")];
  els.forEach((el,i)=>{
    el.classList.remove("enter");
    el.style.animationDelay=(i*20)+"ms";
    // force reflow so re-adding the class restarts the animation
    void el.offsetWidth;
    el.classList.add("enter");
    el.addEventListener("animationend",()=>{el.classList.remove("enter");el.style.animationDelay="";},{once:true});
  });
}

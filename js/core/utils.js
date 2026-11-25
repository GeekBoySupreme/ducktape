"use strict";
/* Small pure helpers: ids, escaping, JSON repair, css var lookup. */
const uid = (p="s")=>p+"_"+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
function esc(s){return (s||"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));}
const _cssCache={};
function getCss(name){if(_cssCache[name])return _cssCache[name];const v=getComputedStyle(document.documentElement).getPropertyValue(name).trim()||"#999";_cssCache[name]=v;return v;}
function isTyping(el){return el&&(el.tagName==="TEXTAREA"||el.tagName==="INPUT"||el.isContentEditable);}
function safeJSON(s){
  // Strip markdown code fences that LLMs often wrap JSON in
  s=(s||"").replace(/^```(?:json)?\s*\n?/i,"").replace(/\n?```\s*$/,"");
  try{return JSON.parse(s);}
  catch(e){
    // Try to extract a JSON object from the string
    const m=s.match(/\{[\s\S]*\}/);
    if(m){
      try{return JSON.parse(m[0]);}catch(_){
        // Attempt to repair truncated JSON
        const repaired=repairJSON(m[0]);
        if(repaired){
          console.warn('[Ducktape safeJSON] Repaired truncated JSON successfully');
          return repaired;
        }
      }
    }
    console.error('[Ducktape safeJSON] Failed to parse:', s.slice(0, 300));
    return {};
  }
}
function repairJSON(s){
  // Remove any trailing incomplete value (truncated string, number, etc)
  // by stripping back to the last cleanly closed element
  // Strategy: iteratively try to close unclosed brackets/braces/strings
  try{
    // 1. If we're inside an unclosed string, close it
    let fixed=s;
    // Count unescaped quotes to see if we're mid-string
    const quotes=(fixed.match(/(?<!\\)"/g)||[]).length;
    if(quotes%2!==0){
      // Truncated inside a string — find the last quote and trim content after
      // the last reasonable break, then close the string
      fixed=fixed.replace(/,?\s*"[^"]*$/,'');  // remove the last partial key or value
      if((fixed.match(/(?<!\\)"/g)||[]).length%2!==0){
        fixed+='"';
      }
    }
    // 2. Remove any trailing comma before we close brackets
    fixed=fixed.replace(/,\s*$/,'');
    // 3. Remove any trailing partial key-value like `"key":` with no value
    fixed=fixed.replace(/,?\s*"[^"]*"\s*:\s*$/,'');
    // 4. Close unclosed brackets and braces
    const opens=[];for(const ch of fixed){if(ch==='{'||ch==='[')opens.push(ch);if(ch==='}'&&opens.length&&opens[opens.length-1]==='{')opens.pop();if(ch===']'&&opens.length&&opens[opens.length-1]==='[')opens.pop();}
    for(let i=opens.length-1;i>=0;i--)fixed+=opens[i]==='{'?'}':']';
    return JSON.parse(fixed);
  }catch(e){
    // Last resort: try to find just the entities array even if relationships are truncated
    try{
      const entMatch=s.match(/"entities"\s*:\s*(\[[\s\S]*?\])/);
      if(entMatch){
        let arr=entMatch[1];
        // Repair the array similarly
        const aq=(arr.match(/(?<!\\)"/g)||[]).length;
        if(aq%2!==0) arr=arr.replace(/,?\s*\{[^}]*$/,'');
        arr=arr.replace(/,\s*$/,'');
        if(!arr.endsWith(']'))arr+=']';
        const entities=JSON.parse(arr);
        console.warn('[Ducktape repairJSON] Salvaged entities array only (' + entities.length + ' entities)');
        return {entities,relationships:[]};
      }
    }catch(_){}
    console.error('[Ducktape repairJSON] Could not repair JSON');
    return null;
  }
}
function errMsg(err){const m=String(err.message||err);if(m==="no-key"){needKey();return "Add an API key in Settings";}return m.slice(0,140);}
function needKey(){toast("Add an OpenRouter API key in Settings to use AI","err");}

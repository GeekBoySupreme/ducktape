"use strict";
/* OpenRouter client: chat completions and image generation. */
const AI = {
  ready(){return !!LS.key;},
  async chat(messages,{json=false,max_tokens=1200}={}){
    if(!LS.key) throw new Error("no-key");
    const res=await fetch("https://openrouter.ai/api/v1/chat/completions",{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+LS.key,"HTTP-Referer":location.href,"X-Title":"Ducktape Local"},
      body:JSON.stringify({model:LS.textModel,messages,...(json?{response_format:{type:"json_object"}}:{}),max_tokens}),
    });
    if(!res.ok){const t=await res.text();throw new Error("OpenRouter "+res.status+": "+t.slice(0,160));}
    const data=await res.json();
    return data.choices?.[0]?.message?.content||"";
  },
  async image(prompt,refs=null){
    if(!LS.key) throw new Error("no-key");
    // Use OpenRouter's dedicated Image API; refs: single url/dataURL or array
    const list=refs?(Array.isArray(refs)?refs:[refs]).filter(Boolean):[];
    const body={model:LS.imageModel,prompt,n:1,output_format:"webp"};
    if(list.length) body.input_references=list.map(u=>({type:"image_url",image_url:{url:u}}));
    console.log('[Ducktape Paint] Request:', {model:LS.imageModel, promptPreview:prompt.slice(0,100)});
    let res=await fetch("https://openrouter.ai/api/v1/images",{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+LS.key,"HTTP-Referer":location.href,"X-Title":"Ducktape Local"},
      body:JSON.stringify(body),
    });
    if(!res.ok && res.status===400 && body.input_references){
      console.warn('[Ducktape Paint] Model likely rejected input_references, retrying without it');
      delete body.input_references;
      res=await fetch("https://openrouter.ai/api/v1/images",{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+LS.key,"HTTP-Referer":location.href,"X-Title":"Ducktape Local"},
        body:JSON.stringify(body),
      });
    }
    if(!res.ok){const t=await res.text();    console.error('[Ducktape Paint] API error:',res.status,t.slice(0,300));throw new Error("Image "+res.status+": "+t.slice(0,160));}
    const data=await res.json();
    console.log('[Ducktape Paint] Response keys:', Object.keys(data));
    // New API returns { data: [{ b64_json: "..." }] }
    if(data.data && data.data[0]){
      const item=data.data[0];
      if(item.b64_json) return "data:image/webp;base64,"+item.b64_json;
      if(item.url) return item.url;
    }
    console.error('[Ducktape Paint] Unexpected response shape:', JSON.stringify(data).slice(0,400));
    throw new Error("Model returned no image. Check the image model slug in Settings.");
  },
};

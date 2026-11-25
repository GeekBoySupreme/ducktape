"use strict";
/* Minimal Markdown → HTML renderer used by scraps and AI output. */
/* ---------- minimal, self-contained Markdown → HTML ---------- */
function mdToHtml(src){
  if(!src)return "";
  const E=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  // pull fenced code blocks out first so their contents aren't processed
  const fences=[];
  src=src.replace(/```([\s\S]*?)```/g,(m,code)=>{fences.push(code.replace(/^\n/,"").replace(/\n$/,""));return "\u0000F"+(fences.length-1)+"\u0000";});
  const inline=s=>{
    s=E(s);
    s=s.replace(/`([^`]+)`/g,(m,c)=>"<code>"+c+"</code>");
    s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
    s=s.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>");
    s=s.replace(/_([^_\n]+)_/g,"<em>$1</em>");
    s=s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
    return s;
  };
  const lines=src.split(/\n/);
  let html="",i=0;
  const flushList=(tag,items)=>`<${tag}>`+items.map(it=>"<li>"+inline(it)+"</li>").join("")+`</${tag}>`;
  while(i<lines.length){
    let line=lines[i];
    const fm=line.match(/^\u0000F(\d+)\u0000$/);
    if(fm){html+="<pre><code>"+E(fences[+fm[1]])+"</code></pre>";i++;continue;}
    if(/^\s*$/.test(line)){i++;continue;}
    let h=line.match(/^(#{1,6})\s+(.*)$/);
    if(h){html+="<h"+h[1].length+">"+inline(h[2])+"</h"+h[1].length+">";i++;continue;}
    if(/^\s*([-*_])\s*\1\s*\1[\s\1]*$/.test(line)){html+="<hr>";i++;continue;}
    if(/^\s*>\s?/.test(line)){
      const buf=[];
      while(i<lines.length&&/^\s*>\s?/.test(lines[i])){buf.push(lines[i].replace(/^\s*>\s?/,""));i++;}
      html+="<blockquote>"+inline(buf.join(" "))+"</blockquote>";continue;
    }
    if(/^\s*[-*+]\s+/.test(line)){
      const items=[];
      while(i<lines.length&&/^\s*[-*+]\s+/.test(lines[i])){items.push(lines[i].replace(/^\s*[-*+]\s+/,""));i++;}
      html+=flushList("ul",items);continue;
    }
    if(/^\s*\d+\.\s+/.test(line)){
      const items=[];
      while(i<lines.length&&/^\s*\d+\.\s+/.test(lines[i])){items.push(lines[i].replace(/^\s*\d+\.\s+/,""));i++;}
      html+=flushList("ol",items);continue;
    }
    // paragraph: gather consecutive plain lines
    const buf=[];
    while(i<lines.length&&!/^\s*$/.test(lines[i])&&!/^(#{1,6})\s/.test(lines[i])&&!/^\s*[-*+]\s+/.test(lines[i])&&!/^\s*\d+\.\s+/.test(lines[i])&&!/^\s*>\s?/.test(lines[i])&&!/^\u0000F\d+\u0000$/.test(lines[i])){buf.push(lines[i]);i++;}
    html+="<p>"+inline(buf.join("\n")).replace(/\n/g,"<br>")+"</p>";
  }
  return html;
}

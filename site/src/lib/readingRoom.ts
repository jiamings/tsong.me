import {
  baseline, inTopic, topics, keys, settings, nextPair, results, exportStudy, parseStudy, styleText, previewCSS,
  type Key, type Theme, type Choice, type Topic, type Vote, type Style, type Pair
} from "./typeStudy";
import sheet from "../styles/reading-page.css?raw";

const el=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!;
const btn=(id:string)=>el<HTMLButtonElement>("#"+id);
const text=(tag:string,value:string)=>{const n=document.createElement(tag);n.textContent=value;return n};
const studio=el("#studio"), article=el("#reading");
const axis=el<HTMLSelectElement>("#axis"), focus=el<HTMLSelectElement>("#focus");
const brief=el<HTMLTextAreaElement>("#agent-text"), records=el<HTMLDialogElement>("#records");
const views=[...document.querySelectorAll<HTMLButtonElement>("[data-view]")];
const choices=[...document.querySelectorAll<HTMLButtonElement>("[data-choice]")];
const mobile=matchMedia("(max-width:840px)");
const storage="tsong.reading-room.v2";
let votes:Vote[]=[], theme:Theme="light", scope:Topic|"all"="all", stored:Pair|undefined;
let view:"a"|"b"="a", profile=false, original=false, ready=false, generation=0;
let target:HTMLElement|null=null;
const seen=new Set<string>();
try {
  const saved=JSON.parse(sessionStorage.getItem(storage)??"null");
  if(saved){
    votes=parseStudy(JSON.stringify(saved));
    if(Object.hasOwn(topics,saved.scope))scope=saved.scope;
    if(saved.theme==="dark")theme="dark";
    if(saved.pair)stored=parseStudy(JSON.stringify({version:saved.version,votes:[{...saved.pair,choice:"skip"}]}))[0];
  }
} catch {}
let pair:Pair=stored??nextPair(votes,Math.random,scope);
function persist(){
  try {
    sessionStorage.setItem(storage,JSON.stringify({version:"reading-room-v2",votes,theme,scope,pair}));
    el("#saved").textContent="Saved in this tab · Private";
  }catch{el("#saved").textContent="Session only · Save JSON to keep your votes";}
}
function description(v:Vote){
  const {label,values}=settings[v.key];
  const a=values[v.a],b=values[v.b];
  return label+" · "+(v.choice==="tie"?"Same":v.choice==="skip"?"Skipped":values[v[v.choice]])+" ("+a+" / "+b+")";
}
function press(b:HTMLElement,on:boolean){b.setAttribute("aria-pressed",String(on))}
function countProgress(){
  const allowed=inTopic(scope);
  const n=new Set(votes.filter(v=>allowed.includes(v.key)&&v.choice!=="skip").map(v=>v.key)).size;
  el("#count").textContent=String(votes.length);
  el("#coverage").textContent=n===allowed.length?"First pass complete":n+" of "+allowed.length+" settings tried";
  el(".track span").style.width=(100*n/allowed.length)+"%";
  el("#last").textContent=votes.length?description(votes.at(-1)!):"";
  el("#round").textContent="Pair "+(votes.length+1);
  btn("undo").disabled=!votes.length;
}
function themeUI(){
  article.dataset.theme=theme;
  btn("theme").textContent=theme==="light"?"☾ Dark page":"☀ Light page";
}
function showOverflow(){
  for(const part of article.querySelectorAll<HTMLElement>(".snippet,.observations")){
    const scroll=part.querySelector("pre")??part;
    part.classList.toggle("overflows",scroll.scrollWidth>scroll.clientWidth+1);
  }
}
const measure=new ResizeObserver(showOverflow);
function apply(s:Style){article.style.cssText=styleText(s,theme)}
function sample(i:number){
  const fragment=el<HTMLTemplateElement>(`template[data-lesson="${i}"]`).content.cloneNode(true);
  article.replaceChildren(fragment);
  measure.disconnect();
  for(const part of article.querySelectorAll("pre code,table"))measure.observe(part);
  const a=article.querySelector("p a")!;
  a.addEventListener("click",e=>{
    e.preventDefault();
    el("#observations").scrollIntoView({block:"center"});
  });
  el("#lesson").textContent=i===3?"New passage · Your settings together":"Reading notes · 0"+(i+1);
  el("#caption").textContent=i===3?"This passage stays out of the comparisons.":"Same passage in both versions";
  btn("passage").hidden=i===3;
}
// Inspect the rendered element that changes, including pseudo-elements and table cells.
function signature(k:Key,t:HTMLElement){
  const s=getComputedStyle(t);
  switch(k){
    case "palette":return s.color+getComputedStyle(el("#reading pre")).backgroundColor;
    case "paper":return getComputedStyle(article).backgroundColor;
    case "family":case "heading":case "face":return s.fontFamily;
    case "weight":case "emphasis":case "headWeight":return s.fontWeight;
    case "tracking":return s.letterSpacing;
    case "size":case "codeSize":case "inlineMath":case "tableSize":case "equationSize":return s.fontSize;
    case "density":case "leading":return s.lineHeight;
    case "inline":return s.backgroundColor+s.boxShadow+s.color;
    case "width":return s.width;
    case "optical":return s.fontVariationSettings;
    case "accent":case "links":return s.textDecoration+s.color+s.textDecorationColor;
    case "ink":return s.color;
    case "padding":return s.padding;
    case "listSpace":return s.marginTop;
    case "lists":return getComputedStyle(t,"::marker").color;
    case "display":return s.borderLeft+s.borderTop+s.backgroundColor;
    case "numbers":return s.fontVariantNumeric;
    case "tableStyle":{
      const css=(q:string)=>getComputedStyle(t.querySelector(q)!);
      return css("th").backgroundColor+css("tbody tr + tr").backgroundColor+
        css("tbody tr + tr td").borderTop+css("th").borderLeft;
    }
  }
}
function frame(){
  return [el(".room-head").getBoundingClientRect().bottom+4,
    mobile.matches?Math.min(innerHeight,el("#voting").getBoundingClientRect().top):innerHeight];
}
function visible(t:HTMLElement){
  if(!t.isConnected||!t.textContent?.trim()||!t.getClientRects().length||getComputedStyle(t).visibility!=="visible")return false;
  const box=t.getClientRects()[0], [top,bottom]=frame();
  const clip=t.closest("pre,.observations,.equation")?.getBoundingClientRect();
  return box.width>0&&box.height>0&&box.top>=top-1&&box.top+Math.min(box.height,64)<=bottom+1&&
    Math.min(clip?.right??innerWidth,innerWidth,box.right)-Math.max(0,clip?.left??0,box.left)>5;
}
function controls(){
  if(profile)return;
  const inView=ready&&target&&visible(target);
  if(inView)seen.add(view);
  for(const b of choices)b.disabled=b.dataset.choice!=="skip"&&(!ready||seen.size!==2);
  if(ready)el("#hint").textContent=seen.size===2?"Choose or tie":inView?"View "+(view==="a"?"B":"A")+" to vote":"Locate the sample";
}
function locate(){
  if(!target||profile)return;
  const [top,bottom]=frame();
  const pos=target.getBoundingClientRect();
  const wrap=target.closest("pre,.observations,.equation");
  if(wrap){
    const bounds=wrap.getBoundingClientRect();
    if(pos.left<bounds.left||pos.left>=bounds.right)wrap.scrollLeft+=pos.left-bounds.left-8;
  }
  if(!visible(target))scrollBy({top:pos.top-top-Math.min(80,(bottom-top)*.15),behavior:"instant"});
  controls();
}
function show(side:"a"|"b"){
  view=side;
  apply({...pair.base,[pair.key]:pair[side]});
  views.forEach(b=>press(b,b.dataset.view===side));
  el("#badge").textContent=side.toUpperCase();
}
async function loadFonts(){
  const fonts=new Set<string>();
  for(const t of article.querySelectorAll<HTMLElement>("h2,p,strong,code,td")){
    const s=getComputedStyle(t);
    fonts.add(s.fontWeight+" "+s.fontSize+" "+s.fontFamily);
  }
  await Promise.all([...fonts].map(f=>document.fonts.load(f)));
}
async function compare(resetScroll=true){
  const id=++generation;
  profile=false;ready=false;seen.clear();target=null;
  studio.classList.remove("profile");
  el("#comparison").hidden=false;el("#report").hidden=true;
  focus.value=scope;axis.value=pair.key;
  countProgress();themeUI();persist();
  sample(pair.sample);
  const {key}=pair;
  const definition=settings[key];
  const t=article.querySelector<HTMLElement>(definition.target);
  views.forEach(b=>b.disabled=true);
  controls();
  el("#hint").textContent="Loading…";
  if(!t){el("#hint").textContent="No sample · Skip";return}
  const block=t.closest<HTMLElement>(".column > *")!;
  // Keep the subject near the top, especially on small screens.
  if(!["H2","P"].includes(block.tagName)||block.querySelector("a")){
    article.querySelector(".column > p")!.after(block);
  }
  block.classList.add("marked");
  if(resetScroll)scrollTo({top:0,behavior:"instant"});
  try{
    show("b");const loadB=loadFonts();
    show("a");await Promise.all([loadB,loadFonts()]);
    if(id!==generation)return;
    const a=signature(key,t);
    show("b");const b=signature(key,t);show("a");
    const current=t.getBoundingClientRect();
    if(!a||a===b||!current.height||!current.width||!t.textContent?.trim()){
      el("#hint").textContent="No change · Skip";return;
    }
    target=t;ready=true;
    views.forEach(b=>b.disabled=false);
    locate();
  }catch{if(id===generation)el("#hint").textContent="Font error · Skip"}
}
function toggle(side:"a"|"b"){
  if(profile||!ready)return;
  show(side);locate();
}
function choose(choice:Choice){
  if(profile||choice!=="skip"&&(!ready||seen.size!==2))return;
  votes.push({...pair,choice,theme,width:Math.round(article.clientWidth)});
  pair=nextPair(votes,Math.random,scope);
  compare();
}
function undo(){
  const previous=votes.pop();
  if(previous){pair=previous;if(!inTopic(scope).includes(pair.key))scope="all";compare()}
}
function viewProfile(){
  const {style}=results(votes);
  apply(original?baseline:style);
  press(btn("original"),original);press(btn("suggested"),!original);
  el("#badge").textContent=original?"Original":"Yours";
}
function report(){
  ++generation;profile=true;target=null;ready=false;
  studio.classList.add("profile");
  el("#comparison").hidden=true;el("#report").hidden=false;
  countProgress();themeUI();persist();sample(3);viewProfile();
  const {rankings,prompt}=exportStudy(votes);
  const leaders=rankings.filter(r=>r.leader);
  el("#note").textContent=leaders.length?
    `${leaders.length} leading settings on a fresh page. Unresolved choices keep the original style.`:
    "No clear preferences yet. Compare a few versions to see your choices together.";
  const box=el("#leaders");box.replaceChildren();
  for(const [topic,name] of Object.entries(topics)){
    const group=rankings.filter(r=>settings[r.key].topic===topic&&r.count);
    if(!group.length)continue;
    const d=document.createElement("details");
    d.open=group.length<=4&&leaders.length<=8;
    d.append(text("summary",name+" · "+group.length));
    for(const r of group){
      const row=text("button",r.label+" · "+(r.leader?.value??"Undecided"));
      row.className="rank";
      row.append(text("small",r.leader?`${r.leader.wins} of ${r.leader.seen} won · Test again →`:"Test again →"));
      row.onclick=()=>{scope=settings[r.key].topic;pair=nextPair(votes,Math.random,scope,r.key);location.hash="compare"};
      d.append(row);
    }
    box.append(d);
  }
  brief.value=prompt??"";
  btn("copy-brief").disabled=!prompt;btn("css").disabled=!prompt;
  el("#brief").hidden=!prompt;el("#copied").textContent="";
}
function download(filename:string,data:string,type:string){
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([data],{type}));
  link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
}
function saveJSON(){download("reading-preferences.json",JSON.stringify(exportStudy(votes),null,2),"application/json")}
function log(){
  const r=results(votes);
  el("#totals").textContent=`${r.decided} preferences · ${r.ties} same · ${r.skips} skipped`;
  el("#scores").replaceChildren(...r.rankings.filter(row=>row.count).map(row=>text("p",row.label+" · "+row.options.map(o=>o.value+" ("+(o.seen?o.score.toFixed(2):"unseen")+")").join(", "))));
  el("#matchups").replaceChildren(...votes.toReversed().map(v=>text("li",description(v))));
  el("#message").textContent="";
  records.showModal();
}
btn("log").onclick=log;
btn("close-log").onclick=()=>records.close();
btn("download").onclick=btn("json").onclick=saveJSON;
btn("css").onclick=()=>download("reading-preferences.css",[
  '/* Apply class="reading-page" to the article, with a .column child. Add data-theme="dark" for dark mode.',
  '   Includes preview defaults. Supply the named fonts and syntax token classes in your project. */',
  previewCSS(results(votes).style),sheet
].join("\n"),"text/css");
btn("copy-brief").onclick=async()=>{
  try{await navigator.clipboard.writeText(brief.value);el("#copied").textContent="Copied for your agent."}
  catch{el<HTMLDetailsElement>("#brief").open=true;brief.focus();brief.select();el("#copied").textContent="Press ⌘C or Ctrl+C to copy."}
};
const file=el<HTMLInputElement>("#file");
btn("load").onclick=()=>file.click();
file.onchange=async()=>{
  const selected=file.files?.[0];if(!selected)return;
  file.value="";
  try{
    if(selected.size>10000000)throw Error();
    const next=parseStudy(await selected.text());
    if(votes.length&&!confirm("Replace your current page preferences with this backup?"))return;
    votes=next;scope="all";pair=nextPair(votes);records.close();profile?report():compare();
  }catch{el("#message").textContent="Choose a reading preferences JSON export. Your votes are unchanged."}
};
btn("reset").onclick=()=>{
  if(!confirm("Clear your page comparisons in this tab? The Rill study stays separate."))return;
  votes=[];scope="all";pair=nextPair(votes);records.close();if(profile)location.hash="compare";else compare();
};
btn("theme").onclick=()=>{theme=theme==="light"?"dark":"light";if(profile){themeUI();viewProfile();persist()}else compare(false)};
btn("passage").onclick=()=>{pair={...pair,sample:(pair.sample+1)%3};compare()};
btn("locate").onclick=locate;
btn("undo").onclick=undo;
btn("original").onclick=()=>{original=true;viewProfile()};
btn("suggested").onclick=()=>{original=false;viewProfile()};
views.forEach(b=>b.onclick=()=>toggle(b.dataset.view as "a"|"b"));
choices.forEach(b=>b.onclick=()=>choose(b.dataset.choice as Choice));
focus.onchange=()=>{scope=focus.value as typeof scope;pair=nextPair(votes,Math.random,scope);compare()};
axis.onchange=()=>{
  const k=axis.value as Key;
  if(scope!=="all")scope=settings[k].topic;
  pair=nextPair(votes,Math.random,scope,k);compare();
};
document.addEventListener("keydown",e=>{
  if(profile||records.open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.target instanceof HTMLSelectElement)return;
  const actions:Record<string,()=>void>={
    " ":()=>toggle(view==="a"?"b":"a"),ArrowLeft:()=>toggle("a"),ArrowRight:()=>toggle("b"),
    "1":()=>choose("a"),"2":()=>choose("b"),"0":()=>choose("tie"),u:undo,s:()=>choose("skip")
  };
  if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
});
function route(){
  const hash=location.hash;
  const mode=hash==="#style"?"profile":"study";
  for(const id of ["study","profile"])el("#"+id).setAttribute("aria-current",id===mode?"page":"false");
  scrollTo({top:0,behavior:"instant"});
  if(mode==="profile"){original=false;report();return}
  if(hash==="#colors"||hash==="#code"){
    scope=hash.slice(1) as Topic;pair=nextPair(votes,Math.random,scope);
  }
  compare();
}
window.addEventListener("scroll",controls,{passive:true});
window.addEventListener("resize",controls);
window.addEventListener("hashchange",route);
route();

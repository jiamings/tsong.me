export const topics = {
  colors: "Page colors", type: "Reading & headings", code: "Code", math: "Math",
  tables: "Tables", prose: "Links & lists"
};
export type Topic = keyof typeof topics;
export type Theme = "light" | "dark";
type Vars = Record<string,string>;
type Option = { name:string; light:Vars; dark:Vars };
const item = (name:string, light:Vars, dark:Vars=light):Option => ({name, light, dark});
const values = (key:string, names:string[]) => names.map(name => item(name,{[key]:name}));
function axis(topic:Topic,label:string,target:string,options:Option[]){
  return {topic,label,target,options,values:options.map(o=>o.name)};
}
function swatches(key:string, pairs:string[][]) {
  return pairs.map(([name,l,d])=>item(name,{[key]:l},{[key]:d}));
}
const syntax = ["keyword","function","number","string","operator","comment","code-bg","code-ink"];
const palette = (name:string, light:string, dark:string) => {
  const colors=(s:string)=>Object.fromEntries(s.split(" ").map((v,i)=>[syntax[i],"#"+v]));
  return item(name,colors(light),colors(dark));
};
const fonts = (key:string, names:string[])=>names.map(name => item(name,{[key]:
  name==="System mono"?"ui-monospace, monospace":name==="System UI"?"system-ui":
  '"'+name+'", '+(key==="mono"?"monospace":name.includes("Serif")||name==="Literata"?"serif":"sans-serif")
}));
// The first option is the reference page. It gets no votes by default.
export const settings = {
  palette: axis("code","Syntax colors","pre .keyword",[
    palette("Course","3f6ec6 a846b9 d52a2a 1c7d4d 54605b 626761 f5f5f5 36464e","6791e0 c973d9 e6695b 2fb170 b4bbb7 b4bbb7 272a35 ccd2e1"),
    palette("Lagoon","65429c 126a60 914408 1d538c 4c595f 596a65 f3f6f5 202c30","c6adff 83dec1 ffc383 95c8ff b0c2c6 a4b5ae 182324 edf4f1"),
    palette("Plum","873066 344da0 844609 306836 554960 695b69 f8f4f8 302433","ffa9cb b0c3ff ffc683 afdb94 c6b9cf bfaec5 271f2a f9edf5"),
    palette("Ember","99382a 7a4412 6042a2 246143 65544a 6e6154 faf6ef 302923","ffab91 ffcf8c cebbff a6e0b7 cec1b7 bdb3a8 281f1c faf0df"),
    palette("Ocean","184c9b 116560 963261 6543a5 43556b 556777 f2f6fc 1e283e","aecfff 92e1d4 ffadcd cdb9ff b3c8dc a6b7c4 182134 ebf1ff"),
    palette("Graphite","0c615d 202825 292f31 384341 3c4543 5e6763 f6f6f4 222523","87e0cc f3f5ef dbe5df c6d5d2 bbc3c3 afb9b6 1c211f e5ece9")
  ]),
  paper: axis("colors","Page background","p",swatches("paper",[
    ["White","#ffffff","#151516"],["Warm","#f9f2e6","#211c19"],["Mist","#edf4f9","#151f2b"],["Sage","#edf5ef","#13231d"]
  ])),
  family: axis("type","Body typeface","p",fonts("body",["Inter","Source Serif 4","Literata","Rill 02","Source Sans 3","System UI"])),
  display: axis("math","Equation framing",".equation",[
    item("Plain",{frame:"none"}),item("Left accent",{frame:"none",edge:"3px solid var(--link)"}),
    item("Rules",{frame:"1px solid var(--line)"}),item("Soft tint",{frame:"none",wash:"var(--tint)"}),
    item("Boxed",{frame:"1px solid var(--line)",edge:"1px solid var(--line)",end:"1px solid var(--line)"})
  ]),
  tableStyle: axis("tables","Table style","table",[
    item("Rules",{row:"1px solid var(--line)"}),item("Tinted header",{head:"var(--tint)"}),
    item("Stripes",{stripe:"var(--rail)"}),item("Grid",{cell:"1px solid var(--line)"}),item("Minimal",{row:"none"})
  ]),
  links: axis("prose","Link treatment","p a",[
    item("Solid",{decoration:"underline solid"}),item("Dotted",{decoration:"underline dotted"}),
    item("Ink underline",{decoration:"underline solid var(--link) 2px",anchor:"var(--ink)"}),
    item("Double",{decoration:"underline double"})
  ]),
  accent: axis("colors","Accent color","p a",swatches("link",[
    ["Teal","#146f61","#82d4bd"],["Blue","#2358a1","#90bdff"],["Rust","#963e1c","#ffb288"],["Violet","#683c94","#c6afff"]
  ])),
  weight: axis("type","Text weight","p",values("weight",["380","340","470"])),
  face: axis("code","Code font","pre code",fonts("mono",["System mono","JetBrains Mono","Source Code Pro"])),
  inlineMath: axis("math","Inline math size","p math",values("math",["110%","118%","100%","126%"])),
  padding: axis("tables","Row spacing","tbody td",[
    item("Regular",{pad:"10px 12px"}),item("Compact",{pad:"6px 10px"}),item("Roomy",{pad:"15px 14px"})
  ]),
  emphasis: axis("prose","Bold weight","p strong",values("bold",["600","680","550","750"])),
  ink: axis("colors","Text color","p",swatches("ink",[
    ["Charcoal","#20211f","#f1f2ef"],["Slate","#3d5060","#bfd0e0"],["Black","#080808","#ffffff"],["Umber","#544437","#e0cfb8"]
  ])),
  tracking: axis("type","Heading spacing","h2",values("tracking",["0.015em","-0.025em","0.05em"])),
  inline: axis("code","Inline code","p code",[
    item("Tinted",{token:"var(--tint)",literal:"var(--link)"}),item("Plain",{token:"transparent"}),
    item("Outlined",{token:"transparent",border:"inset 0 0 0 1px var(--muted)"}),item("Neutral",{token:"var(--rail)"})
  ]),
  equationSize: axis("math","Equation size",".equation math",values("equation",["17px","18.5px","15.5px","20px"])),
  tableSize: axis("tables","Table text size","tbody td",values("table",["14px","15px","16px"])),
  lists: axis("prose","List markers","ol li",[
    item("Text",{marker:"currentColor"}),item("Accent",{marker:"var(--link)"}),
    item("Muted",{marker:"var(--muted)"}),item("Amber",{marker:"#a64b09"},{marker:"#ffb473"})
  ]),
  size: axis("type","Text size","p",values("size",["16px","18px","20px"])),
  density: axis("code","Code line spacing","pre code",values("density",["1.45","1.62","1.85","1.25"])),
  numbers: axis("tables","Number spacing","tbody td:last-child",[
    item("Proportional",{digits:"proportional-nums"}),item("Tabular",{digits:"tabular-nums"})
  ]),
  listSpace: axis("prose","List spacing","ol li + li",values("gap",["8px","2px","16px"])),
  leading: axis("type","Line spacing","p",values("leading",["1.575","1.4","1.8"])),
  codeSize: axis("code","Code size","pre code",values("code",["14px","15px","16px"])),
  heading: axis("type","Heading typeface","h2",fonts("title",["Inter","Rill 02","Source Serif 4","Literata","Source Sans 3"])),
  headWeight: axis("type","Heading weight","h2",values("heavy",["600","500","700"])),
  width: axis("type","Column width","p",values("measure",["100%","86%","72%"])),
  optical: axis("type","Optical size","p",values("optical",["14","24","32"])),
};
export type Key = keyof typeof settings;
export const keys = Object.keys(settings) as Key[];
export type Style = Record<Key,number>;
export const baseline = Object.fromEntries(keys.map(k=>[k,0])) as Style;
export type Pair = { key: Key; a: number; b: number; sample: number; base: Style };
export type Choice = "a" | "b" | "tie" | "skip";
export type Vote = Pair & { choice: Choice; theme?:Theme; width?:number };
export const firstPass=keys.length;
export const inTopic=(topic:Topic|"all")=>keys.filter(k=>topic==="all"||settings[k].topic===topic);

export function styleText(s:Style, theme:Theme) {
  return keys.flatMap(key=>Object.entries(settings[key].options[s[key]][theme])
    .map(([name,v])=>"--rr-"+name+": "+v.replaceAll("var(--","var(--rr-")+";")).join("\n");
}
export function previewCSS(s:Style) {
  return (["light","dark"] as const).map(t=>".reading-page"+(t==="dark"?'[data-theme="dark"]':"")+" {\n"+styleText(s,t)+"\n}").join("\n");
}
// Maximize pairwise log likelihood minus ½ ||s||². Each observation's Hessian
// has spectral norm at most 1/2, so this fixed step is safe for any vote count.
function fit(key: Key, votes: Vote[]) {
  const rows = votes.filter(v => v.key === key && v.choice !== "skip");
  const options = settings[key].values.map((value, id) => {
    const seen = rows.filter(v => v.a === id || v.b === id);
    const wins = seen.filter(v => (v.choice === "a" || v.choice === "b") && v[v.choice] === id).length;
    const ties = seen.filter(v => v.choice === "tie").length;
    return { id, value, seen: seen.length, wins, ties, score: 0 };
  });
  const step = 1 / (1 + rows.length / 2);
  for (let i = 0; i < 100; i++) {
    const gradient = options.map(o => -o.score);
    for (const { a, b, choice } of rows) {
      const p = 1 / (1 + Math.exp(options[b].score - options[a].score));
      const error = (choice === "tie" ? .5 : choice === "a" ? 1 : 0) - p;
      gradient[a] += error;
      gradient[b] -= error;
    }
    if (gradient.every(g => Math.abs(g) < 1e-8)) break;
    options.forEach((o, j) => o.score += step * gradient[j]);
  }
  const [first, second] = [...options].sort((a,b) => b.score - a.score);
  const leader = first.wins && first.score - second.score > 1e-6 ? first : null;
  return { key, label: settings[key].label, count: rows.length, leader, options };
}

export function results(votes: Vote[]) {
  const rankings = keys.map(k => fit(k, votes));
  const style = Object.fromEntries(rankings.map(r => [r.key, r.leader?.id ?? 0])) as Style;
  const decided = votes.filter(v => v.choice === "a" || v.choice === "b").length;
  const ties = votes.filter(v => v.choice === "tie").length;
  const skips = votes.length - decided - ties;
  return { style, rankings, decided, ties, skips };
}

// Rotate topics, then try every challenger before revisiting a close result.
export function nextPair(votes:Vote[], random=Math.random, focus:Topic|"all"="all", specific?:Key):Pair {
  const { rankings, style } = results(votes);
  const allowed=inTopic(focus);
  const history=(key:Key)=>votes.filter(v=>v.key===key);
  const key=specific??allowed.sort((a,b)=>history(a).length-history(b).length)[0];
  const {options}=rankings.find(r=>r.key===key)!;
  const rows=history(key);
  const a=style[key];
  const last=rows.at(-1);
  const skip=(i:number)=>Number(last?.choice==="skip" && (last.a===i||last.b===i));
  const [challenger]=options.filter(o=>o.id!==a).sort((x,y)=>
    skip(x.id)-skip(y.id)||Number(!y.seen)-Number(!x.seen)||
    Math.abs(x.score-options[a].score)-Math.abs(y.score-options[a].score)||x.seen-y.seen);
  const b=challenger.id;
  const base={...style};
  const family=settings.family.values[base.family];
  if ((key==="optical"&&["System UI","Source Sans 3"].includes(family)) ||
      (["weight","emphasis"].includes(key)&&["System UI","Rill 02"].includes(family))) base.family=0;
  if (key==="headWeight"&&base.heading===1) base.heading=0;
  const sample=(keys.indexOf(key)+rows.length)%3;
  return {key,sample,base,...(random()<.5?{a,b}:{a:b,b:a})};
}

export function count(n:number, word:string){
  return n+" "+word+(n===1?"":"s");
}

export function exportStudy(votes:Vote[]) {
  const {style,rankings,decided,ties,skips}=results(votes);
  const instructions=rankings.filter(r=>r.leader).map(({key,label,leader})=>{
    const option=settings[key].options[leader!.id];
    const spec=(v:Vars)=>Object.entries(v).map(([k,x])=>k+" "+x).join(", ");
    const details=spec(option.light)+(option.light===option.dark?"":" · dark "+spec(option.dark));
    return `- ${label} — ${option.name} (${count(leader!.wins,"win")} in ${count(leader!.seen,"appearance")}, ${count(leader!.ties,"tie")}). ${details}`;
  });
  const prompt=[
    "Preview these reading preferences on an article in my project. Find the existing article styles first.",
    `I recorded ${count(decided,"choice")}, ${count(ties,"tie")} and ${count(skips,"skip")}. Each setting was ranked independently. A single win is tentative.`,
    ...instructions,
    "Use the listed changes only. Resolve palette references against the project theme. Keep article links separate from navigation and filled buttons.",
    "Check that the fonts support the weights and optical sizes. A column percentage is relative to the existing reading width. Check color contrast in each theme.",
    "Show me the original and the result on a fresh article with the affected elements at desktop and phone sizes before changing the default."
  ].join("\n");
  return {version:"reading-room-v2",model:"Bradley–Terry by setting, unit L2 penalty, ties split evenly",
    context:"One profile across themes and widths. Unranked settings keep preview defaults.",
    decided,ties,skips,rankings,votes,style,prompt:instructions.length?prompt:null};
}

export function parseStudy(raw:string):Vote[]{
  const data=JSON.parse(raw);
  if (data?.version!=="reading-room-v2"||!Array.isArray(data.votes)||data.votes.length>5000) throw Error("Invalid study");
  const valid=(k:Key,v:number)=>Number.isInteger(v)&&v>=0&&v<settings[k].values.length;
  return data.votes.map((v:Vote)=>{
    if (!v||!keys.includes(v.key)||!valid(v.key,v.a)||!valid(v.key,v.b)||v.a===v.b||
      !v.base||keys.some(k=>!valid(k,v.base[k]))||![0,1,2].includes(v.sample)||
      !["a","b","tie","skip"].includes(v.choice)||!(v.theme===undefined||v.theme==="light"||v.theme==="dark")||
      !(v.width===undefined||(Number.isInteger(v.width)&&v.width>0&&v.width<=10000))) throw Error("Invalid comparison");
    const {key,a,b,choice,sample,theme,width}=v;
    const base=Object.fromEntries(keys.map(k=>[k,v.base[k]])) as Style;
    return {key,a,b,choice,sample,theme,width,base};
  });
}

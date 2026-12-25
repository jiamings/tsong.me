// Every axis declares its target, its excerpt, and the previously selected value.
const axes={}, groups={}, own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
function add(area,key,name,values,start,kind,selector,property,first){
  if(!values.includes(start)||new Set(values).size!==values.length)throw Error('Bad values '+key)
  if(first===undefined)first=values.find(v=>v!==start)
  if(!values.includes(first)||first===start)throw Error('Bad challenger '+key)
  axes[key]={area,key,name,values,start,kind,selector,property,first}
  ;(groups[area]??=[]).push(key)
}
const levels=[12,15.75,19.5,23.25,27]
const families=['Rill Optical','Inter','Rill 02','Rill Arc','Rill Display','Source Sans 3','Source Serif 4','Literata']
const roleSizes={h1:36,h2:24.8,h3:20}
const hd=(...a)=>add('Headings',...a), bodyAxis=(...a)=>add('Reading',...a)
hd('h3','H3 optical size',levels,12,'sub','h3','fontVariationSettings',19.5)
hd('h2','H2 optical size',levels,23.25,'section','h2','fontVariationSettings',15.75)
hd('h1','Title optical size',levels,27,'title','h1','fontVariationSettings',23.25)
hd('titleFamily','Title family',families.filter(n=>n!=='Rill Display'),'Rill Optical','title','h1','fontFamily','Inter')
hd('titleSize','Title size',[32,36,42,48],roleSizes.h1,'title','h1','fontSize',42)
hd('h2Size','Section size',[21.6,23,24.8,27],roleSizes.h2,'section','h2','fontSize',21.6)
hd('h3Size','Subheading size',[18,19,20,22],roleSizes.h3,'sub','h3','fontSize',18)
hd('headingWeight','Heading weight',[420,460,500,550,600],500,'section','h2','fontWeight',600)
hd('tracking','Heading tracking',[-.015,0,.015,.03],0,'section','h2','letterSpacing',.015)
bodyAxis('bodyFamily','Paragraph family',families.filter(n=>n!=='Rill Arc'),'Rill Optical','text','p','fontFamily','Inter')
bodyAxis('bodyOpsz','Text optical size',levels,12,'text','p','fontVariationSettings',15.75)
bodyAxis('bodySize','Text size',[15,16,17,18,19],16,'text','p','fontSize',17)
bodyAxis('weight','Text weight',[380,400,430,460,500],380,'text','p','fontWeight',400)
bodyAxis('leading','Line spacing',[1.4,1.5,1.575,1.65,1.8],1.5,'text','p','lineHeight',1.575)
bodyAxis('width','Column width',[78,88,100],100,'text','p','width',88)
bodyAxis('paper','Page colors',['Paper','White','Parchment','Night'],'Paper','text','.sheet','backgroundColor')
bodyAxis('accent','Accent color',['Teal','Indigo','Rust','Olive'],'Teal','links','a','color')
const articleDefaults={
  "palette": "Course",
  "display": "Plain",
  "tableStyle": "Tinted header",
  "links": "Dotted",
  "face": "JetBrains Mono",
  "inlineMath": "118%",
  "padding": "Regular",
  "emphasis": "600",
  "inline": "Tinted",
  "equationSize": "Small",
  "tableSize": "Auto",
  "lists": "Muted",
  "density": "Course",
  "numbers": "Tabular",
  "listSpace": "Course",
  "codeSize": "Course"
}
function element(area,key,name,values,kind,selector,property,first){
  add(area,key,name,values,articleDefaults[key],kind,selector,property,first)
}
element('Code','palette','Syntax colors',['Course','Lagoon','Plum','Ember','Ocean','Graphite'],'code','pre .keyword','color')
element('Code','face','Code font',['System mono','JetBrains Mono','Source Code Pro'],'code','pre code','fontFamily','Source Code Pro')
element('Code','codeSize','Code size',['Course','15 px','16 px'],'code','pre code','fontSize')
element('Code','density','Code line spacing',['Course','Open','Airy','Compact'],'code','pre code','lineHeight')
element('Code','inline','Inline code',['Course','Plain','Tinted','Outline'],'inline','p code','backgroundColor')
element('Math','display','Equation framing',['Course','Plain','Rules','Left accent','Soft tint'],'equation','.equation','frame','Soft tint')
element('Math','inlineMath','Inline math size',['100%','110%','118%','126%'],'inlineMath','p math','fontSize','100%')
element('Math','equationSize','Equation size',['Small','Course','Large','Extra large'],'equation','.equation math','fontSize')
element('Tables','tableStyle','Table style',['Course','Rules','Stripes','Tinted header','Grid'],'table','table','tableStyle','Rules')
element('Tables','padding','Row spacing',['Compact','Regular','Roomy'],'table','tbody td','paddingTop')
element('Tables','tableSize','Table type size',['Auto','15 px','16 px'],'table','tbody td','fontSize')
element('Tables','numbers','Number spacing',['Proportional','Tabular'],'table','tbody td:last-child','fontVariantNumeric')
element('Prose','links','Links',['Course','Underlined','Dotted','Ink underline'],'links','p a','link','Underlined')
element('Prose','emphasis','Emphasis',['450','500','550','600'],'bold','strong','fontWeight','550')
element('Prose','lists','List markers',['Course','Teal','Muted','Amber'],'list','li','marker','Teal')
element('Prose','listSpace','List spacing',['Course','Tight','Relaxed'],'list','li+li','marginTop','Relaxed')
const proof=(area,key,name,values,initial,sample,files,first,extra={})=>{
  add(area,key,name,values,initial,'proof','.glyphs',extra.axis?'fontVariationSettings':'fontFamily',first)
  Object.assign(axes[key],{sample,files,...extra})
}
const shapes=[
 ['a','Lowercase a',['Two storeys','One storey'],'An agent can adapt a page'],
 ['cues','I, l, i, j and 1',['Straight','Footed','Swept'],'Illustration 1 · a little joy'],
 ['open','Openings',['Original','Open','Wide open'],'Choosing a clear sentence'],
 ['bowl','Bowl curves',['Round','Full','Squared'],'A quick guide to body type'],
 ['cut','Stroke endings',['Level','Beveled','Chiseled'],'Try the first draft']
]
for(const [i,[k,name,list,sample]] of shapes.entries()){
  const origin='01002'
  proof('Drawings',k,name,list,list[+origin[i]],sample,
    list.map((_,v)=>'Drawing '+origin.slice(0,i)+v+origin.slice(i+1)))
}
proof('Drawings','foot','Lowercase l',['Short','Original','Straight'],'Short','A little light fell on the wall',['Foot Short','Foot Original','Foot Straight'])
for(const [key,name,sample,axis] of [
 ['arcRound','Arc roundness','A closer look at the course','ROND'],
 ['curves','Display curvature','A quick guide to body type','ROND'],
 ['xHeight','Display x-height','Teaching an agent my taste','XHGT'],
 ['dots','Dot shape','Small joys in type design','IDOT'],
 ['endings','Display endings','A page of scattered notes','DTLS']]){
  const arc=key==='arcRound',vs=key==='xHeight'?[990,1030,1070]:[0,50,100]
  proof('Drawings',key,name,vs,arc?50:key==='xHeight'?990:100,sample,[arc?'Rill Arc':'Rill Display'],
     key==='xHeight'?1070:0,{axis,weight:arc?380:500})
}
const gaps=[0,32,64,96]
for(const pair of ['ll','Il','In','Im']){
  const samples={ll:'little · still · parallel',Il:'Illustration · Illusion · Illinois',In:'Inspect the initial result',Im:'Improve the image quality'}
  const initial=['In','Im'].includes(pair)
  proof('Spacing',pair,pair+' spacing',gaps,64,samples[pair],gaps.map(v=>initial?'Initial '+v:pair==='ll'?'Gap '+v+' 64':'Gap 64 '+v),32,
    {weight:initial?600:380,opsz:initial?28:null,required:pair})
}
for(const [i,pair] of ['ff','ft','tf','fi','fl'].entries()){
  const values=i<3?['Original','Wider']:['Separate','Joined']
  const samples=['coffee · difference · effort','softly · after · often','outfit · platform · artful','finish · first · figure','flow · reflect · flying']
  proof('Spacing',pair,pair+(i<3?' spacing':' ligature'),values,values[i<3?1:0],samples[i],
   [0,1].map(v=>'Pairs '+'11100'.slice(0,i)+v+'11100'.slice(i+1)),undefined,{opsz:14,required:pair})
}
const keys=Object.keys(axes)
const base=Object.fromEntries(keys.map(k=>[k,axes[k].start]))
const priority=['palette','h3','display','tableStyle','h2','links','bodyFamily','titleFamily','inlineMath','lists','face','numbers','paper']
const order=[...new Set([...priority,...keys])]
function label(k,v){
  if(['ll','Il','In','Im'].includes(k))return (v?'+':'')+v+' units'
  if(['titleSize','h2Size','h3Size','bodySize'].includes(k))return v+'px'
  if(k==='width')return v+'%'
  if(k==='tracking')return v+'em'
  if(v==='Rill Optical')return v+(k==='titleFamily'?' · Display':' · Arc')
  return String(v)
}

export { axes, groups, keys, base, order, label, own }

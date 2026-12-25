import { axes, groups, keys, base, order, label, own } from './settings.js'
import { $, all, sections, render, style, target, signature } from './render.js'
import { fit as rank, pair } from './model.js'
import { standalone } from './standalone.js'

const storeKey='tsong.reading-studio.v1', views=['compare','page','results']
const continuous=k=>['h1','h2','h3','bodyOpsz'].includes(k)
const allowed=(k,v)=>own(axes,k)&&(axes[k].values.includes(v)||(continuous(k)&&Number.isFinite(v)&&v>=12&&v<=27))
function loadState(){
  try{
    const s=JSON.parse(localStorage.getItem(storeKey))
    if(!s||!own(axes,s.key)||!views.includes(s.view)||!Array.isArray(s.votes)||!s.manual||Array.isArray(s.manual))return
    for(const [k,v] of Object.entries(s.manual))if(!allowed(k,v))return
    for(const v of s.votes){
      if(!own(axes,v.key)||!['A','B','Same','Skip'].includes(v.choice)||v.A===v.B||
         ![v.A,v.B].every(t=>axes[v.key].values.includes(t)))return
    }
    return {key:s.key,view:s.view,votes:s.votes,manual:s.manual,seed:Number.isInteger(s.seed)?s.seed:0}
  }catch{}
}
const state=loadState()||{key:'palette',view:'compare',manual:{},votes:[],seed:Math.floor(Math.random()*1000000)}
const samples=all('#proofs .sheet'),buttons=all('[data-vote]'),status=$('status')
let busy=true,holding=false,observer,version=0,current
const historyFor=k=>state.votes.filter(v=>v.key===k)
const rated=k=>historyFor(k).filter(v=>v.choice!=='Skip')
function save(){
  try{
    localStorage.setItem(storeKey,JSON.stringify(state))
    $('saved').textContent='Votes stay in this browser.'
  }catch{$('saved').textContent='Session only. Export before closing.'}
}
const fit=key=>rank(key,state.votes)
function combination(){
  return Object.fromEntries(keys.map(k=>[k,state.manual[k]??fit(k).value]))
}
function follow(key){
  const n=Math.min(...keys.map(k=>historyFor(k).length))
  const start=order.indexOf(key)
  return Array.from({length:order.length},(_,i)=>order[(start+i+1)%order.length]).find(k=>historyFor(k).length===n)
}
function lock(on){
  busy=on
  for(const el of [...buttons,$('hold')])el.disabled=on
}
function peek(on){
  if(on===holding||on&&(busy||state.view!=='compare'))return
  holding=on
  $('hold').setAttribute('aria-pressed',on)
  $('proofs').classList.toggle('holding',on)
  all('.badge')[0].textContent=on?'B':'A'
  const value=on?current.B:current.A
  render(samples[0],current.key,{...base,[current.key]:value})
  buttons.forEach(b=>b.disabled=on||busy)
}
$('hold').onpointerdown=e=>{
  if(e.button!==0)return
  e.currentTarget.setPointerCapture(e.pointerId);peek(true)
}
$('hold').onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();peek(true)}}
$('hold').onkeyup=e=>{if([' ','Enter'].includes(e.key))peek(false)}
$('hold').oncontextmenu=e=>e.preventDefault()
for(const name of ['pointerup','pointercancel','lostpointercapture','blur'])$('hold').addEventListener(name,()=>peek(false))
window.addEventListener('blur',()=>peek(false))
async function compare(ticket){
  current=pair(state.key,state.votes,state.seed)
  const {key,A,B}=current, axis=axes[key]
  $('undo').disabled=!state.votes.length
  const tried=keys.filter(k=>rated(k).length).length
  $('progress').textContent=tried+' of '+keys.length+' settings rated'
  samples.forEach((node,i)=>{
    node.dataset.contrast=key==='paper'
    render(node,key,{...base,[key]:i?B:A})
  })
  try{
    const nodes=samples.map(node=>target(node,key))
    for(const node of nodes){
      const c=getComputedStyle(node)
      if(!node.textContent.trim())throw Error()
      if(!c.fontFamily.startsWith('ui-monospace')&&node.localName!=='math'){
        const face=await document.fonts.load(c.fontWeight+' '+c.fontSize+' '+c.fontFamily,node.textContent)
        if(!face.length)throw Error('font failed')
      }
      if(ticket!==version)return
    }
    await document.fonts.ready
    if(ticket!==version)return
    const signatures=samples.map(n=>signature(n,key))
    if(!signatures[0]||!signatures[1]||signatures[0]===signatures[1])throw Error('no visible difference')
    current.column=samples[0].clientWidth
    const seen=new Set()
    status.textContent='Scroll to see both examples before voting.'
    const offset=$('top').offsetHeight
    const limit=Math.min(.65,...nodes.map(n=>(innerHeight-offset-16)/Math.max(1,n.getBoundingClientRect().height)*.75))
    observer=new IntersectionObserver(entries=>{
      if(version!==ticket)return
      for(const e of entries)if(e.isIntersecting&&e.intersectionRatio>=limit-.001)seen.add(e.target)
      if(seen.size===2){observer.disconnect();status.textContent='';lock(false)}
    },{threshold:Math.max(0,limit),rootMargin:'-'+offset+'px 0px 0px'})
    nodes.forEach(n=>observer.observe(n))
  }catch(e){
    if(ticket===version)status.textContent='This pair could not be verified in your browser. Skip to the next setting.'
  }
}
function select(k,center=false){
  state.key=k
  if(state.view==='results')state.view='compare'
  show(center)
}
function vote(choice){
  if(holding||state.view!=='compare'||(busy&&choice!=='Skip'))return
  const {key,A,B}=current
  state.votes.push({key,A,B,choice,winner:['Same','Skip'].includes(choice)?null:current[choice],
    viewport:innerWidth,column:current.column??null,time:new Date().toISOString()})
  select(follow(key))
}
function undo(){
  if(holding||!state.votes.length)return
  const previous=state.votes.pop()
  state.view='compare';select(previous.key)
}
$('undo').onclick=undo
$('next').onclick=()=>vote('Skip')
for(const b of buttons)b.onclick=()=>vote(b.dataset.vote)
function menus(parent,filter=''){
  const root=$(parent)
  const open=new Set(all('#'+parent+' details[open]').map(el=>el.dataset.group))
  root.replaceChildren()
  for(const [group,ids] of Object.entries(groups)){
    const list=ids.filter(k=>(group+' '+axes[k].name+' '+k).toLowerCase().includes(filter.toLowerCase()))
    if(!list.length)continue
    const d=document.createElement('details'),s=document.createElement('summary')
    d.dataset.group=group
    s.textContent=group
    d.open=!!filter||open.has(group)||list.includes(state.key)||parent==='options'
    d.append(s)
    for(const k of list){
      const b=document.createElement('button')
      b.dataset.key=k
      b.setAttribute('aria-current',String(k===state.key))
      const n=rated(k).length
      b.append(axes[k].name)
      const count=document.createElement('small')
      count.textContent=n?String(n):''
      b.append(count)
      b.onclick=()=>{if(parent==='options')$('picker').close();select(k,true)}
      d.append(b)
    }
    root.append(d)
  }
  if(!root.children.length)root.textContent='No matching settings.'
  if(parent==='rail'){
    const item=root.querySelector('[aria-current=true]'),box=$('aside')
    if(item&&box.clientHeight){
      const r=item.getBoundingClientRect(),c=box.getBoundingClientRect()
      if(r.bottom>c.bottom||r.top<c.top)box.scrollTop+=r.top-c.top-box.clientHeight*.4
    }
  }
}
$('amount').textContent=keys.length
$('browse').onclick=()=>{
  $('search').value='';menus('options');$('picker').showModal()
  $('options').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
}
$('search').oninput=e=>menus('options',e.target.value)
function page(center){
  const k=state.key,a=axes[k],s=combination()
  $('precision').hidden=!continuous(k)
  $('override').hidden=continuous(k)
  if(continuous(k)){
    $('opsz').value=s[k]
    $('opticalValue').value=s[k]
  }
  $('override').replaceChildren()
  for(const [i,v] of a.values.entries())$('override').add(new Option(label(k,v),i,false,s[k]===v))
  $('source').textContent=own(state.manual,k)?'Manual choice':fit(k).winner!==null?'New vote leader':'Starting style'
  if((k==='h1'&&s.titleFamily!=='Rill Optical')||(k==='bodyOpsz'&&s.bodyFamily!=='Rill Optical')){
    $('source').textContent='Moving the slider selects Rill Optical.'
  }
  $('inherit').disabled=!own(state.manual,k)
  $('pageproof').hidden=a.kind!=='proof'
  if(a.kind==='proof'){
    $('pageproof').innerHTML='<span class="eyebrow">Separate font proof</span><div class="sheet"></div>'
    render($('pageproof').lastElementChild,k,s)
  }
  render($('story'),k,s,true)
  if(center){
    const el=a.kind==='proof'?$('pageproof'):target($('story'),k)
    const top=el.getBoundingClientRect().top-$('top').offsetHeight-$('toolbar').offsetHeight-24
    if(el!==$('story'))window.scrollBy({top,behavior:'instant'})
  }
}
$('opsz').oninput=e=>{
  const k=state.key
  if(!continuous(k))return
  const value=+e.target.value
  state.manual[k]=value
  if(k==='h1'&&combination().titleFamily!=='Rill Optical')state.manual.titleFamily='Rill Optical'
  if(k==='bodyOpsz'&&combination().bodyFamily!=='Rill Optical')state.manual.bodyFamily='Rill Optical'
  $('opticalValue').value=value
  $('source').textContent='Manual choice'
  $('inherit').disabled=false
  style($('story'),combination());save()
}
$('override').onchange=e=>{
  const k=state.key
  state.manual[k]=axes[k].values[+e.target.value]
  save();page(true)
}
$('inherit').onclick=()=>{delete state.manual[state.key];save();page(true)}
$('reset').onclick=()=>{state.manual={};save();page(false);window.scrollTo(0,0)}
$('duel').onclick=()=>{state.view='compare';show()}
$('preview').onclick=()=>{state.view='page';show()}
function makeTable(head,rows){
  const table=document.createElement('table')
  for(const [i,cells] of [head,...rows].entries()){
    const tr=table.insertRow()
    for(const v of cells){
      const td=document.createElement(i===0?'th':'td')
      if(v instanceof HTMLElement)td.append(v);else td.textContent=v
      tr.append(td)
    }
  }
  return table
}
function results(){
  const s=combination()
  $('summary').textContent=state.votes.filter(v=>v.choice!=='Skip').length+' new votes · '+state.votes.filter(v=>v.choice==='Skip').length+' skipped · '+Object.keys(state.manual).length+' manual choices'
  $('history').replaceChildren(makeTable(['Role','Size','Weight','Optical size'],[
    ['Title','36px',500,27],['H2','24.8px',500,base.h2],
    ['H3','20px',500,base.h3],['Paragraph','16px',380,12]]))
  $('list').replaceChildren()
  for(const [group,ids] of Object.entries(groups)){
    const d=document.createElement('details'),title=document.createElement('summary')
    const n=ids.reduce((n,k)=>n+rated(k).length,0)
    title.textContent=group
    title.insertAdjacentHTML('beforeend','<small>'+n+' votes</small>')
    d.append(title)
    d.open=n>0||group===axes[state.key].area
    const rows=ids.map(k=>{
      const b=document.createElement('button')
      b.className='bare';b.textContent=axes[k].name;b.onclick=()=>select(k)
      const r=fit(k)
      return [b,label(k,s[k]),own(state.manual,k)?'Manual':r.winner!==null?'Votes':'Start']
    })
    d.append(makeTable(['Compare','Setting','Source'],rows))
    $('list').append(d)
  }
}
function show(center=false){
  peek(false)
  const ticket=++version
  observer?.disconnect();lock(true);status.textContent=''
  const {view,key}=state
  document.body.dataset.view=view
  for(const b of all('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view))
  for(const id of views)$(id).hidden=id!==view
  $('toolbar').hidden=view==='results'
  $('hold').hidden=view!=='compare'
  $('precision').hidden=true
  $('override').hidden=$('pagebar').hidden=view!=='page'
  $('area').textContent=axes[key].area+(axes[key].kind==='proof'?' · Font proof':'')
  $('name').textContent=axes[key].name
  if(view==='page')$('opsz').setAttribute('aria-label',axes[key].name)
  $('count').textContent=state.votes.filter(v=>v.choice!=='Skip').length
  menus('rail');save()
  window.scrollTo({top:0,behavior:'instant'})
  if(view==='compare')compare(ticket)
  else if(view==='page')page(center)
  else results()
}
for(const b of all('[data-view]'))b.onclick=()=>{state.view=b.dataset.view;show()}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||state.view!=='compare'||document.querySelector('dialog[open]'))return
  if(e.key.toLowerCase()==='u')undo()
  const key={'1':'A','2':'B','0':'Same','s':'Skip'}[e.key]
  if(key)vote(key)
})
function download(text,name,type){
  const a=document.createElement('a')
  a.download=name;a.href=URL.createObjectURL(new Blob([text],{type}))
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function report(){
  const values=combination(),options={},scores={},page={},proofs={}
  for(const k of keys){
    const a=axes[k]
    options[k]={...a,excerpt:a.sample??sections[a.kind]}
    scores[k]=fit(k)
    ;(a.kind==='proof'?proofs:page)[k]=values[k]
  }
  return {version:storeKey,model:'Independent Bradley–Terry fits with unit L2 penalty. Same counts as half a win each. Skips excluded.',
    baseline:base,options,votes:state.votes,scores,manual:state.manual,page,proofs}
}
function json(){return JSON.stringify(report(),null,2)}
$('export').onclick=()=>download(json(),'reading-studio-votes.json','application/json')
$('savePage').onclick=async()=>{
  const button=$('savePage')
  button.disabled=true
  try{
    const doc=await standalone($('story'),combination())
    download(doc,'reading-preview.html','text/html')
  }catch{
    status.textContent='Could not load the page fonts. Please try again.'
  }finally{button.disabled=false}
}
async function copy(text){
  try{await navigator.clipboard.writeText(text);status.textContent='Copied to clipboard.'}
  catch{$('text').value=text;$('fallback').showModal();$('text').select()}
}
$('copy').onclick=()=>copy(json())
$('agent').onclick=()=>{
  const {page}=report()
  const lines=Object.entries(page).map(([k,v])=>'- '+axes[k].name+' = '+label(k,v))
  const article=$('story').cloneNode(false)
  render(article,state.key,combination(),true)
  copy(['Use these reading preferences in my project. Keep the text and navigation intact. Scope the styles to reading pages and verify narrow screens.',
    'Rill Optical uses a continuous opsz axis from 12 to 27 and weights 380–600. Set optical sizes explicitly. Use the supplied font files and retain their licenses.',
    ...lines,'The column width is relative to the available reading column. The exact CSS values for the preview follow.',article.style.cssText].join('\n'))
}
$('license').onclick=()=>$('notices').showModal()
function openLink(){
  const key=location.hash.slice(1)
  if(own(axes,key)){
    state.key=key
    state.view='compare'
  }else if(views.includes(key))state.view=key
  show()
}
window.addEventListener('hashchange',openLink)
openLink()

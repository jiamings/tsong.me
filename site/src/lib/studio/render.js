import { axes } from './settings.js'
import { settings } from '../typeStudy'

// Use the same palettes as the interactive example on the article.
const light=Object.fromEntries(settings.palette.options.map(({name,light:c})=>[
  name,[c.keyword,c.function,c.number,c.string,c.operator,c.comment,c['code-bg'],c['code-ink']]
]))
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q))
const sections={
 title:'<h1>Teaching an agent my taste</h1><p>I could tell which of two pages I’d rather read long before I could explain what I wanted to change.</p>',
 section:'<h2>What the votes changed</h2><p>After a few rounds, I tried the winning settings together on a page I had saved for the end.</p>',
 sub:'<h2>What the votes changed</h2><h3>Inspecting the first draft</h3><p>I started with two versions of the same paragraph. Picking one was easier than describing the difference.</p>',
 text:'<h2>Reading between the lines</h2><p>I kept the words the same and changed one detail at a time. A little space between the letters made the first line easier to read, but pushed the last word onto a line of its own.</p>',
 code:'<h3>Timing the requests</h3><p>One slow request can pull the mean above the typical wait.</p><pre><code><span class="comment"># Wait time in milliseconds</span>\n<span class="keyword">def</span> <span class="fn">mean</span>(xs):\n    n = len(xs)\n    <span class="keyword">return</span> sum(xs) / n\n\ntimes = [<span class="num">20</span>] * <span class="num">9</span> + [<span class="num">1000</span>]\n<span class="fn">print</span>(<span class="str">"Mean"</span>, mean(times))</code></pre>',
 inline:'<h3>Finding the average</h3><p>The function <code>mean(times)</code> divides the total wait by <code>len(times)</code>, the number of requests.</p>',
 inlineMath:'<h3>Counting the observations</h3><p>Each wait is a value <math><msub><mi>x</mi><mi>i</mi></msub></math>. In this example, the sample size is <math><mi>n</mi><mo>=</mo><mn>10</mn></math>, and the longest wait is one second.</p>',
 equation:'<h3>Checking the result by hand</h3><p>Nine requests took 20 milliseconds each. One took a full second. The mean is 118 milliseconds.</p><div class="equation"><math display="block" aria-label="Nine times twenty plus one thousand, divided by ten, equals one hundred eighteen milliseconds"><mfrac><mrow><mn>9</mn><mo>×</mo><mn>20</mn><mo>+</mo><mn>1000</mn></mrow><mn>10</mn></mfrac><mo>=</mo><mn>118</mn><mspace width=".25em"/><mtext>ms</mtext></math></div>',
 table:'<h3>Choosing a useful summary</h3><p>Compare the median wait with the mean and the longest wait.</p><table><thead><tr><th>Measure</th><th>Wait time</th></tr></thead><tbody><tr><td>Median</td><td>20 ms</td></tr><tr><td>Mean</td><td>118 ms</td></tr><tr><td>Maximum</td><td>1,000 ms</td></tr></tbody></table>',
 links:'<h3>Revisiting the result</h3><p>Compare the <a href="#timings">original timings</a> with the <a href="#summary-table">summary table</a>. Which number would you report?</p>',
 bold:'<h3>Which number matters?</h3><p>The <strong>median wait</strong> describes a typical request. The <strong>maximum</strong> tells you how long the unluckiest reader waited.</p>',
 list:'<h3>Before sharing a number</h3><p>Check what your summary leaves out.</p><ul><li>Look at the slowest request.</li><li>Compare the mean with the median.</li><li>Explain how you collected the sample.</li></ul>'
}
function story(){
  return '<h1>How long did people wait?</h1><p>Nine requests finished in 20 milliseconds. The last took a full second. How fast would you say the service was?</p>'+
    '<h2>What the average hides</h2>'+sections.code.replace('<h3>','<h3 id="timings">')+
    '<p>The function <code>mean(times)</code> divides the total wait by <code>len(times)</code>, the number of requests.</p>'+
    sections.inlineMath+sections.equation+'<h2>Reading the results</h2>'+sections.table.replace('<h3>','<h3 id="summary-table">')+
    sections.bold+sections.list+sections.links
}
const themes={
  Paper:['#fbfaf7','#1c1d1b','#383834','#deddd7','#e6f0eb','#f0f1ed'],
  White:['#fff','#151821','#31343b','#d9dfe2','#e5eef3','#f6f8fa'],
  Parchment:['#faf1dd','#31281a','#463827','#d5c8b1','#f2e4c8','#f4e9d3'],
  Night:['#192222','#f3f5f1','#dde2df','#475554','#2b4040','#253333']
}
function family(name,o){
  if(name==='Rill Arc')return '"ROND" 50'
  if(name==='Rill Display')return '"XHGT" 990, "ROND" 100, "IDOT" 100, "DTLS" 100'
  if(name==='Source Sans 3')return 'normal'
  return '"opsz" '+o
}
function style(node,s){
  const dark=s.paper==='Night'
  const [bg,ink,text,line,tint,rail]=themes[s.paper]
  const accent=(dark?{Teal:'#83ded0',Indigo:'#c5c2ff',Rust:'#ffbf9b',Olive:'#d2df91'}:
    {Teal:'#126960',Indigo:'#4d4da0',Rust:'#933b19',Olive:'#486020'})[s.accent]
  const [kw,fn,num,str,op,comment,codebg,codeink]=light[s.palette]
  const vars={
    bg,ink,text,line,tint,rail,accent,kw,fn,num,str,op,comment,codebg,codeink,
    body:'"'+s.bodyFamily+'",sans-serif',bodyAxes:family(s.bodyFamily,s.bodyFamily==='Rill Optical'?s.bodyOpsz:14),
    size:s.bodySize+'px',weight:s.weight,leading:s.leading,measure:s.width+'%',
    title:'"'+s.titleFamily+'",sans-serif',titleAxes:family(s.titleFamily,s.titleFamily==='Rill Optical'?s.h1:28),
    h1:s.titleSize+'px',h2:s.h2Size+'px',h3:s.h3Size+'px',h2axis:s.h2,h3axis:s.h3,headWeight:s.headingWeight,
    track:s.tracking+'em',bold:s.emphasis,mono:s.face==='System mono'?'ui-monospace,monospace':'"'+s.face+'",monospace',
    codeSize:(parseInt(s.codeSize)||14)+'px',density:{Course:1.5,Open:1.62,Airy:1.85,Compact:1.25}[s.density],
    eqSize:({Small:15.5,Course:17,Large:18.5,'Extra large':20}[s.equationSize])+'px',
    inlineMath:s.inlineMath,tableSize:(parseInt(s.tableSize)||14)+'px',
    padding:({Compact:'6px 10px',Regular:'10px 12px',Roomy:'15px 14px'})[s.padding],
    marker:({Course:ink,Teal:accent,Muted:dark?'#b9c7bd':'#807d75',Amber:dark?'#ffbe70':'#a05e0f'})[s.lists],
    listGap:({Course:'.45em',Tight:'.15em',Relaxed:'.85em'})[s.listSpace],
    nums:s.numbers==='Tabular'?'tabular-nums':'proportional-nums'
  }
  for(const [k,v] of Object.entries(vars))node.style.setProperty('--'+k,v)
  for(const k of ['inline','display','tableStyle','links'])node.dataset[k]=s[k]
}
function render(node,key,s,page=false){
  style(node,s)
  const a=axes[key]
  node.classList.toggle('proof',!page&&a.kind==='proof')
  node.classList.toggle('complete',page)
  if(page){node.innerHTML=story();return}
  if(a.kind!=='proof'){
    node.innerHTML=sections[a.kind]
    node.querySelectorAll('a').forEach(link=>link.onclick=e=>e.preventDefault())
    return
  }
  const which=a.values.indexOf(s[key])
  const name=a.axis?a.files[0]:a.files[which]
  const el=document.createElement('p')
  el.textContent=a.sample;el.className='glyphs'
  el.style.fontFamily='"'+name+'"'
  el.style.fontWeight=a.weight||380
  el.style.fontVariationSettings=a.axis?'"'+a.axis+'" '+s[key]:a.opsz?'"opsz" '+a.opsz:'normal'
  node.replaceChildren(el)
}
function target(node,key){
  const sel=axes[key].selector
  return sel==='.sheet'?node:node.querySelector(sel)
}
function signature(node,key){
  const a=axes[key],t=target(node,key)
  if(!t||!t.textContent.trim()||!t.getBoundingClientRect().height)throw Error('Missing comparison target')
  if(a.required&&!t.textContent.includes(a.required))throw Error('Missing letter pair')
  if(key==='density'&&!t.textContent.includes('\n'))throw Error('Missing code lines')
  if(a.kind==='table'&&t.closest('table').querySelectorAll('tbody tr').length<2)throw Error('Missing table rows')
  const css=getComputedStyle(t)
  if(a.property==='marker')return getComputedStyle(t,'::marker').color
  if(a.property==='frame')return [css.backgroundColor,css.borderTop,css.borderLeft].join()
  if(a.property==='link')return [css.color,css.textDecorationLine,css.textDecorationStyle].join()
  if(a.property==='tableStyle'){
    return ['th','tbody tr:nth-child(2)','tbody tr:nth-child(2) td','td'].map(q=>{
      const c=getComputedStyle(t.querySelector(q))
      return c.backgroundColor+c.borderTop+c.borderLeft
    }).join()
  }
  if(key==='inline')return css.backgroundColor+css.boxShadow+css.padding+css.color
  return css[a.property]
}

export { $, all, sections, render, style, target, signature }

import { axes, keys } from './settings.js'

// Independent fits use only the new choices. Earlier results supply the baseline.
function fit(key,records){
  const a=axes[key], rows=records.filter(v=>v.key===key&&v.choice!=="Skip")
  if(!rows.length)return {winner:null,value:a.start,total:0,ranking:[]}
  const levels=a.values.map((_,i)=>({i,score:0,wins:0,seen:0}))
  const pairs=rows.map(v=>{
    const i=a.values.indexOf(v.A), j=a.values.indexOf(v.B)
    levels[i].seen++; levels[j].seen++
    if(v.choice!=='Same') levels[v.choice==='A'?i:j].wins++
    return [i,j,v.choice==='Same'?.5:Number(v.choice==='A')]
  })
  // Unit L2 penalty. Same contributes half a win on each side.
  for(let step=0;step<80;step++){
    const g=levels.map(l=>-l.score)
    for(const [i,j,y] of pairs){
      const d=y-1/(1+Math.exp(levels[j].score-levels[i].score))
      g[i]+=d; g[j]-=d
    }
    levels.forEach((l,i)=>l.score+=g[i]/(1+pairs.length/2))
  }
  const ranking=levels.filter(r=>r.seen).map(r=>{
    const value=a.values[r.i]
    const same=rows.filter(v=>v.choice==='Same'&&[v.A,v.B].includes(value)).length
    return {value,score:+r.score.toFixed(5),wins:r.wins,same,losses:r.seen-r.wins-same}
  }).sort((a,b)=>b.score-a.score)
  const [first,next]=ranking
  const winner=first.wins&&first.score>next.score?first.value:null
  return {winner,value:winner??a.start,total:rows.length,ranking}
}
function pair(key,records,seed){
  const a=axes[key], rows=records.filter(v=>v.key===key)
  const leader=fit(key,records).value
  const others=[a.first,a.start,...a.values].filter((v,i,values)=>v!==leader&&values.indexOf(v)===i)
  const matches=(x,y)=>rows.filter(v=>[v.A,v.B].includes(x)&&[v.A,v.B].includes(y))
  const seen=v=>rows.filter(r=>r.A===v||r.B===v).length
  const score=v=>matches(leader,v).length*100+seen(v)
  others.sort((x,y)=>score(x)-score(y))
  const rival=others[0], last=matches(leader,rival).at(-1)
  const swap=last?last.A===leader:(seed+keys.indexOf(key)*17+rows.length)%2
  return {key,A:swap?rival:leader,B:swap?leader:rival}
}

export { fit, pair }

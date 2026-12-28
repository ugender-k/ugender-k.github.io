// Add confirmed public product URLs here.
const products = {isat:'', bikas:''}
const $ = id => document.getElementById(id)
for(const [id,url] of Object.entries(products)) if(url) $(id).innerHTML='<a href="'+url+'">'+$(id).textContent+' ↗︎</a>'
const studies = [
{slug:'meterlatch',name:'MeterLatch',tint:'#d3e8c4',figure:overhead,art:'gateway',intro:'Route model requests and trace each call across providers.',
question:'What does a gateway add to response time?',
body:'I built an OpenAI-compatible gateway that checks shared token budgets before dispatch and reconciles usage after streaming. To isolate its overhead, I paired direct requests with requests through the gateway.',
context:'With a local mock provider at 40 requests per second per path, the median trial P95 difference was 3.556 ms across 60,000 successful pairs. Real inference changed the picture.',
metrics:[['Normalized matches out of 600 prompts, higher is better',['Matched random','Fixed 7B','Frozen policy'],[484,545,549],600],['Simulated cost in units, lower is better',['Fixed 7B','Frozen policy'],[1200,1012]]],
note:'In offline replay, the policy routed 188 sentiment prompts to 1.5B. The accuracy interval against fixed 7B included zero. The cost comparison assumes one unit per small call and two per large call. GPU savings remain unmeasured.',
result:'All 80 live inference pairs completed, but P95 overhead ranged from 34.99 to 56.59 ms across four conditions. Each exceeded the 20 ms target.'},
{slug:'llm-serving-platform',name:'LLM Serving Platform',tint:'#fbe2a6',figure:waiting,art:'batch',intro:'Explore how continuous batching changes inference performance in vLLM.',
question:'Who waits when four clients share two CPU cores?',
body:'I served Qwen2.5-1.5B-Instruct through vLLM and changed the maximum active sequences from one to four. Each configuration completed 200 requests and generated 1,586 tokens.',
context:'With four sequences, more requests could make progress at once. That reduced queueing for short prompts, while each stream had to share compute.',
metrics:[['Output tokens per second, higher is better',['One slot','Four slots'],[1.294,1.752]],['Median seconds to first text, lower is better',['One slot','Four slots'],[22.27,4.58]],['Median seconds per subsequent token (estimated), lower is better',['One slot','Four slots'],[0.287,1.782]]],
note:'These are local CPU measurements. Subsequent token time is estimated. Longer outputs and GPU deployments need separate measurements.',
result:'Four active sequences raised output throughput by 35.4% and cut median time to first text from 22.27 to 4.58 seconds. Subsequent tokens arrived more slowly.'},
{slug:'ratchet-agent',name:'Ratchet',tint:'#cbe4e6',figure:tasks,art:'agent',intro:'Follow a coding agent as it reads, edits and tests a repository.',
question:'Does a separate planner help a local coding model?',
body:'I built a LangGraph CLI agent with SQLite checkpoints after each node. When a session resumes, the agent checks logged tool results before repeating a write. A gate handles approval for sensitive actions.',
context:'I ran Qwen2.5-Coder 7B on 20 bug fixes across four small repositories. Each task had one run at temperature zero and a 25-step limit. I compared a planner plus coder with the coder alone.',
metrics:[['Total tokens used, lower is better',['Planner + coder','Coder only'],[1008003,915112]]],
note:'Both variants passed two of nine medium tasks and none of three hard tasks. A single run on small repositories gives limited evidence about larger codebases.',
result:'The coder alone passed 8 of 20 tasks and used 915,112 tokens. Adding a planner cost another 92,891 tokens and solved one fewer task.'}]
const pct=(v,max)=>100*v/max+'%'
const row=(cls,label,value,inner)=>`<div class="row ${cls}"><span>${label}<b>${value}</b></span>${inner}</div>`
const axis=(ticks,max,unit)=>`<div class="axis" aria-hidden="true">${ticks.map(t=>`<span style="left:${pct(t,max)}">${t} ${unit}</span>`).join('')}</div>`

// A typical eight-token reply (1,586 tokens / 200 requests), laid out from the measured medians.
function waiting(){
const max=26,line=(cls,label,wait,gap)=>row(cls,label,`${wait} s wait, then ${gap} s per token`,
`<div class="track" aria-hidden="true"><div class="run"><i class="wait" style="left:0;width:${pct(wait,max)}"></i>${Array.from({length:8},(_,i)=>`<i class="token" style="left:${pct(wait+i*gap,max)}"></i>`).join('')}</div></div>`)
return `<figure><p class="fig-title">One eight-token reply, from request to last token</p>
${line('a','One slot',22.27,.287)}${line('b','Four slots',4.58,1.782)}
${axis([0,5,10,15,20,25],max,"s")}
<div class="key"><span><i></i>Waiting</span><span><i class="t"></i>Token arrives</span></div>
<button class="replay" type="button">Replay at 4× speed</button>
<figcaption>Reconstructed from median wait and estimated median token time on a local CPU. It is not a trace of a single request.</figcaption></figure>`
}
function overhead(){
const max=60,target=`<i class="target" style="left:${pct(20,max)}"></i>`
return `<figure><p class="fig-title">P95 time added by the gateway, lower is better</p>
${row('a','Local mock provider','3.556 ms',`<div class="track" aria-hidden="true"><i class="dot" style="left:${pct(3.556,max)}"></i>${target}</div>`)}
${row('b','Live inference, four conditions','34.99 to 56.59 ms',`<div class="track" aria-hidden="true"><i style="left:${pct(34.99,max)};width:${pct(56.59-34.99,max)}"></i>${target}</div>`)}
${axis([0,20,40],max,"ms")}
<figcaption>The dashed line is the 20 ms target. The mock figure is the median trial difference across 60,000 pairs; live inference is 80 pairs.</figcaption></figure>`
}
function tasks(){
const groups=[['Easy',8],['Medium',9],['Hard',3]]
const line=(cls,label,passed)=>row(cls,label,passed.reduce((a,b)=>a+b)+' of 20 passed',
`<div class="cells" aria-hidden="true">${groups.map(([,n],g)=>`<div style="--n:${n}">${Array.from({length:n},(_,i)=>`<i class="${i<passed[g]?'on':''}"></i>`).join('')}</div>`).join('')}</div>`)
return `<figure><p class="fig-title">Bug fixes passed, one box per task</p>
${line('a','Planner + coder',[5,2,0])}${line('b','Coder only',[6,2,0])}
<div class="groups">${groups.map(([name,n])=>`<span style="--n:${n}">${name} (${n})</span>`).join('')}</div>
<figcaption>One run per task at temperature zero, with a 25-step limit. Filled boxes count passes and do not identify specific tasks.</figcaption></figure>`
}
const bars=([title,keys,values,max=Math.max(...values)])=>`<figure><p class="fig-title">${title}</p>${keys.map((key,i)=>
row(i===keys.length-1?'b':'a',key,values[i].toLocaleString('en-US',{maximumFractionDigits:3}),`<div class="track" aria-hidden="true"><i style="left:0;width:${pct(values[i],max)}"></i></div>`)).join('')}</figure>`

// The shared transition name lets the browser morph the artwork between list and case study.
const picture=s=>`<img alt="" src="assets/${s.art}.webp" style="view-transition-name:${s.art}">`
$('projects').innerHTML=studies.map((s,i)=>`<div class="study" id="card-${s.slug}"><a class="cover" style="--tint:${s.tint}" href="#${s.slug}"><span class="label">0${i+1} / ${["AI gateway","Inference","Coding agent"][i]}</span><span class="name">${s.name}</span>${picture(s)}<span class="go">Read case study →</span></a>
<div><h3><a href="#${s.slug}">${s.question}</a></h3><p>${s.result}</p>${s.figure()}</div></div>`).join('')
$('summary').innerHTML=studies.map(s=>`<h3>${s.name}</h3><p>${s.result}</p>`).join('')

function study(s){
const next=studies[(studies.indexOf(s)+1)%studies.length]
$('detail').innerHTML=`<div class="top wrap" style="--tint:${s.tint}"><a href="#work">Back to all work</a><div><div><h1>${s.question}</h1><p><strong>${s.name}.</strong> ${s.intro}</p>
<div class="actions"><a href="https://github.com/ugender-k/${s.slug}">Source code ↗︎</a><a href="https://ugender-k.github.io/${s.slug}/">Experiment details and demo ↗︎</a></div></div>${picture(s)}</div></div>
<div class="read wrap"><p class="result">${s.result}</p><p>${s.body}</p>${s.figure()}<p>${s.context}</p>${s.metrics.map(bars).join('')}<p>${s.note}</p></div>
<a class="next wrap" style="--tint:${next.tint}" href="#${next.slug}">Next project: ${next.name}<span class="name">${next.question}</span></a>`
}
document.addEventListener('click',e=>{
if(!e.target.matches('.replay'))return
for(const run of e.target.closest('figure').querySelectorAll('.run')){
run.getAnimations().forEach(a=>a.cancel())
run.animate({clipPath:['inset(0 100% 0 0)','inset(0)']},26000/4)
}
})
document.querySelector('.skip').onclick=e=>{e.preventDefault();$('main').focus()}

function theme(dark){
document.documentElement.dataset.theme=dark?'dark':'light'
$('theme').setAttribute('aria-pressed',dark)
}
theme(document.documentElement.dataset.theme==='dark')
$('theme').onclick=()=>{theme(document.documentElement.dataset.theme!=='dark');try{localStorage.theme=document.documentElement.dataset.theme}catch{}}

let view,homeY=0,viaLink=false
document.addEventListener('click',e=>{
const a=e.target.closest('a[href^="#"]')
if(a&&a.hash!==location.hash&&!e.metaKey&&!e.ctrlKey)viaLink=true
})
function route(){
const id=location.hash.slice(1),s=studies.find(x=>x.slug===id)
const from=view,first=from===undefined,back=!viaLink
viaLink=false
view=s||id==='resume'?id:''
const changed=from!==view
if(from==='')homeY=scrollY
function render(){
$('detail').hidden=!s
$('resume').hidden=id!=='resume'
$('home').hidden=!!view
if(s)study(s)
document.title=(s?.name||(id==='resume'?'Résumé':'Applied AI Engineer'))+' — K. Ugender'
const card=from&&id==='work'&&$('card-'+from)
if(back&&changed&&!first&&!view)scrollTo(0,homeY) // browser back or forward to home
else if(card)card.scrollIntoView()
else if(['work','experience','about'].includes(id))$(id).scrollIntoView()
else scrollTo(0,0)
if(changed&&!first)$('main').focus({preventScroll:true})
}
if(changed&&!first&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(render).ready.catch(()=>{}) // fast navigation cancels the previous morph
else render()
}
window.onhashchange=route
route()

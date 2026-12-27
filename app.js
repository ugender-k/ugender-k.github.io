// Add confirmed public product URLs here.
const products = {isat:'', bikas:''}
const $ = id => document.getElementById(id)
for(const [id,url] of Object.entries(products)) if(url) $(id).innerHTML='<a href="'+url+'">'+$(id).textContent+' ↗</a>'
const studies = [
{slug:'meterlatch',name:'MeterLatch',art:'gateway',intro:'Route model requests and trace each call across providers.',
question:'What does a gateway add to response time?',
body:'I built an OpenAI-compatible gateway that checks shared token budgets before dispatch and reconciles usage after streaming. To isolate its overhead, I paired direct requests with requests through the gateway.',
context:'With a local mock provider at 40 requests per second per path, the median trial P95 difference was 3.556 ms across 60,000 successful pairs. Real inference changed the picture.',
metrics:[['Normalized matches · 600 prompts',['Matched random','Fixed 7B','Frozen policy'],[484,545,549]],['Simulated cost · units',['Fixed 7B','Frozen policy'],[1200,1012]]],
note:'In offline replay, the policy routed 188 sentiment prompts to 1.5B. The accuracy interval against fixed 7B included zero. The cost comparison assumes one unit per small call and two per large call. GPU savings remain unmeasured.',
result:'All 80 live inference pairs completed, but P95 overhead ranged from 34.99 to 56.59 ms across four conditions. Each exceeded the 20 ms target.'},
{slug:'llm-serving-platform',name:'LLM Serving Platform',art:'batch',intro:'Explore how continuous batching changes inference performance in vLLM.',
question:'Who waits when four clients share two CPU cores?',
body:'I served Qwen2.5-1.5B-Instruct through vLLM and changed the maximum active sequences from one to four. Each configuration completed 200 requests and generated 1,586 tokens.',
context:'With four sequences, more requests could make progress at once. That reduced queueing for short prompts, while each stream had to share compute.',
metrics:[['Output tokens / second',['One slot','Four slots'],[1.294,1.752]],['Median first text · s',['One slot','Four slots'],[22.27,4.58]],['Median time per subsequent token · s',['One slot','Four slots'],[0.287,1.782]]],
note:'These are local CPU measurements. Subsequent token time is estimated. Longer outputs and GPU deployments need separate measurements.',
result:'Four active sequences raised output throughput by 35.4% and cut median time to first text from 22.27 to 4.58 seconds. Subsequent tokens arrived more slowly.'},
{slug:'ratchet-agent',name:'Ratchet',art:'agent',intro:'Follow a coding agent as it reads, edits and tests a repository.',
question:'Does a separate planner help a local coding model?',
body:'I built a LangGraph CLI agent with SQLite checkpoints after each node. When a session resumes, the agent checks logged tool results before repeating a write. A gate handles approval for sensitive actions.',
context:'I ran Qwen2.5-Coder 7B on 20 bug fixes across four small repositories. Each task had one run at temperature zero and a 25-step limit. I compared a planner plus coder with the coder alone.',
metrics:[['Tasks passed · out of 20',['Planner + coder','Coder only'],[7,8]],['Total tokens',['Planner + coder','Coder only'],[1008003,915112]]],
note:'Both variants passed two of nine medium tasks and none of three hard tasks. A single run on small repositories gives limited evidence about larger codebases.',
result:'The coder alone passed 8 of 20 tasks and used 915,112 tokens. Adding a planner cost another 92,891 tokens and solved one fewer task.'}]
const picture=s=>'<img class="art" alt="" src="assets/'+s.art+'.webp">'
studies.forEach((s,i)=>{
$('projects').innerHTML+=`<a class="project" href="#${s.slug}"><div><small>0${i+1}</small><h2>${s.name}</h2><p>${s.intro}</p><strong>Read case study ↗</strong></div><figure>${picture(s)}</figure></a>`
$('summary').innerHTML+='<strong>'+s.name+'</strong><p>'+s.result+'</p>'
})
function chart(s,i){
const [label,keys,values]=s.metrics[i]
$('chart').innerHTML='<small>'+label+'</small>'+keys.map((key,j)=>`<div class="bar">${key}<b>${values[j].toLocaleString('en-US')}</b><div style="width:${100*values[j]/Math.max(...values)}%"></div></div>`).join('')
}
function study(s){
const next=studies[(studies.indexOf(s)+1)%3]
$('detail').innerHTML=`<a href="#work">← All work</a><div class="project"><div><h2>${s.name}</h2><p>${s.intro}</p><a href="https://github.com/ugender-k/${s.slug}">Source code ↗</a></div><figure>${picture(s)}</figure></div>
<div class="read"><h2>${s.question}</h2><p>${s.body}</p><p>${s.context}</p><strong>${s.result}</strong>
<section><label for="metric">Compare measurements</label><select id="metric">${s.metrics.map(m=>'<option>'+m[0]+'</option>').join('')}</select><div id="chart" aria-live="polite"></div></section>
<p>${s.note}</p><a href="https://ugender-k.github.io/${s.slug}/">Experiment details and demo ↗</a><hr><a href="#${next.slug}">Next project · ${next.name} →</a></div>`
$('metric').onchange=e=>chart(s,e.target.selectedIndex)
chart(s,0)
}
function menuOpen(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open)}
$('menu').onclick=()=>menuOpen(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menuOpen(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)})
function theme(dark){
document.documentElement.dataset.theme=dark?'dark':'light'
$('theme').textContent=dark?'☼':'☾'
$('theme').setAttribute('aria-pressed',dark)
}
theme(document.documentElement.dataset.theme==='dark')
$('theme').onclick=()=>{theme(document.documentElement.dataset.theme!=='dark');try{localStorage.theme=document.documentElement.dataset.theme}catch{}}
function route(){
const id=location.hash.slice(1),s=studies.find(x=>x.slug===id)
menuOpen(false)
$('detail').hidden=!s
$('resume').hidden=id!=='resume'
$('home').hidden=!!s||id==='resume'
if(s)study(s)
document.title=(s?.name||(id==='resume'?'Résumé':'Applied AI Engineer'))+' — K. Ugender'
if(['work','experience','about','main'].includes(id))$(id).scrollIntoView()
else window.scrollTo(0,0)
}
window.onhashchange=route
route()

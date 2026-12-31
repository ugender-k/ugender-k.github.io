// Add confirmed public product URLs here.
const products = {isat:'', bikas:''}
const $ = id => document.getElementById(id)
for(const [id,url] of Object.entries(products)) if(url) $(id).innerHTML='<a href="'+url+'">'+$(id).textContent+'</a>'
const studies = [
{slug:'meterlatch',name:'MeterLatch',figure:overhead,art:'gateway',intro:'Route model requests and trace each call across providers.',
question:'What does a gateway add to response time?',
body:'I built an OpenAI-compatible gateway that checks shared token budgets before dispatch and reconciles usage after streaming. To isolate its overhead, I paired direct requests with requests through the gateway.',
context:'With a local mock provider at 40 requests per second per path, the median trial P95 difference was 3.556 ms across 60,000 successful pairs. Real inference changed the picture.',
metrics:[['Normalized matches out of 600 prompts, higher is better',['Matched random','Fixed 7B','Frozen policy'],[484,545,549],600],['Simulated cost in units, lower is better',['Fixed 7B','Frozen policy'],[1200,1012]]],
note:'In offline replay, the policy routed 188 sentiment prompts to 1.5B. The accuracy interval against fixed 7B included zero. The cost comparison assumes one unit per small call and two per large call. GPU savings remain unmeasured.',
result:'All 80 live inference pairs completed, but P95 overhead ranged from 34.99 to 56.59 ms across four conditions. Each exceeded the 20 ms target.'},
{slug:'llm-serving-platform',name:'LLM Serving Platform',figure:waiting,art:'batch',intro:'Explore how continuous batching changes inference performance in vLLM.',
question:'Who waits when four clients share two CPU cores?',
body:'I served Qwen2.5-1.5B-Instruct through vLLM and changed the maximum active sequences from one to four. Each configuration completed 200 requests and generated 1,586 tokens.',
context:'With four sequences, more requests could make progress at once. That reduced queueing for short prompts, while each stream had to share compute.',
metrics:[['Output tokens per second, higher is better',['One slot','Four slots'],[1.294,1.752]],['Median seconds to first text, lower is better',['One slot','Four slots'],[22.27,4.58]],['Median seconds per subsequent token (estimated), lower is better',['One slot','Four slots'],[0.287,1.782]]],
note:'These are local CPU measurements. Subsequent token time is estimated. Longer outputs and GPU deployments need separate measurements.',
result:'Four active sequences raised output throughput by 35.4% and cut median time to first text from 22.27 to 4.58 seconds. Subsequent tokens arrived more slowly.'},
{slug:'ratchet-agent',name:'Ratchet',figure:tasks,art:'agent',intro:'Follow a coding agent as it reads, edits and tests a repository.',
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

// Each illustration assembles once per visit, the first time it is seen.
// Parts are outlines in a 260-unit-wide drawing: [points, keyframe it starts from, delay, duration].
const box=(x,y,X,Y)=>[x,y,X,y,X,Y,x,Y]
const left={clipPath:'inset(0 100% 0 0)'},shown={clipPath:'inset(0 0 0 0)'}
// One outline made of several: an outline inside another becomes a hole, and one inside that is solid again.
const rings=(first,...rest)=>[first,...rest].flatMap(p=>[...p,p[0],p[1],first[0],first[1]])
const cube=[83.6,0,162,0,162,78,174,78,174,104.2,65,104.2,65,80,83.6,80]
const strands=[[86,49,100,51.5,118,54.5,118,57.5,100,60.5,86,63.5],[128,54.4,140,51.6,150,46.6,160,44.6,160,50.2,150,52.4,140,55,128,56],[129,56.2,150,55.4,160,55.4,160,60.2,150,59.8,129,57.2],[128,57.4,140,59.8,150,62.8,160,64.4,160,70,150,67.2,140,62.6,128,58.6]]
const pages=[[9,19,37,58],[76,8,101,41],[99,54,124,83],[123,1,146,32],[149,31,173,62],[188,8,214,41],[223,35,250,73]]
const builds={
 // the gateway is set down, then every strand runs left to right, through it and out to three providers
 gateway:[104.2,[
  [rings(cube,...strands),{opacity:0,transform:'translateY(-14%)'},0,800],
  [rings([0,0,260,0,260,104.2,0,104.2],cube,...strands),left,750,2100,shown]]],
 // the base settles, then the two layers land on it
 batch:[135.1,[
  [[0,69,41,69,127,99.5,214,65,260,65,260,135.1,0,135.1],{opacity:0,transform:'translateY(10%)'},0,700],
  [[41,31,46,33,128,62,211,29,214,27,214,65,127,99.5,41,69],{opacity:0,transform:'translateY(-26%)'},450,800],
  [[41,30,133,0,214,26,211,29,128,62,46,33],{opacity:0,transform:'translateY(-38%)'},950,850]]],
 // the route is drawn, and each file rises from its stop as the line reaches it
 agent:[121.4,[
  [[0,0,...pages.flatMap(p=>[...box(...p),p[0],p[1],0,0]),260,0,260,121.4,0,121.4],left,0,2000,shown],
  ...pages.map(p=>[box(...p),{opacity:0,transform:'translateY(14%) scale(.7)',transformOrigin:`${(p[0]+p[2])/5.2}% ${p[3]/1.214}%`},150+p[0]*7.7,550])]]
}
const built=new Set(),calm=matchMedia('(prefers-reduced-motion: reduce)')
const picture=({art})=>`<span class="art ${built.has(art)||calm.matches?'built':''}" data-art="${art}" aria-hidden="true" style="--src:url(assets/${art}.webp);aspect-ratio:260/${builds[art][0]};view-transition-name:${art}"><i></i></span>`
function build(el){
 const {art}=el.dataset,[h,parts]=builds[art]
 const finish=()=>document.querySelectorAll(`[data-art=${art}]`).forEach(x=>x.classList.add('built'))
 if(built.has(art)||calm.matches)return finish()
 built.add(art)
 Promise.all(parts.map(([points,from,delay,duration,to={}])=>{
  const part=document.createElement('b'),ink=document.createElement('i'),{transformOrigin='',...start}=from
  const corners=[];for(let i=0;i<points.length;i+=2)corners.push(points[i]/2.6+'% '+points[i+1]/h*100+'%')
  ink.style.clipPath=`polygon(evenodd,${corners})`
  part.style.transformOrigin=transformOrigin
  part.append(ink);el.append(part)
  return part.animate([start,to],{delay,duration,fill:'both',easing:from===left?'cubic-bezier(.45,.1,.35,1)':'cubic-bezier(.2,.7,.2,1)'}).finished
 })).catch(()=>{}).then(()=>{finish();el.querySelectorAll('b').forEach(b=>b.remove())})
}
const seen=new IntersectionObserver(entries=>{for(const {target,isIntersecting} of entries)if(isIntersecting){seen.unobserve(target);build(target)}},{threshold:.45})
$('projects').innerHTML=studies.map(s=>`<div class="study wrap ${s.art}" id="card-${s.slug}"><a class="cover" href="#${s.slug}"><span class="name">${s.name}</span>${picture(s)}<span class="go">Read the case study</span></a>
<h3><a href="#${s.slug}">${s.question}</a></h3><p>${s.result}</p>${s.figure()}</div>`).join('')

function study(s){
const next=studies[(studies.indexOf(s)+1)%studies.length]
$('detail').innerHTML=`<div class="top wrap"><a href="#work">Back to all work</a><div><div><h1>${s.question}</h1><p><strong>${s.name}.</strong> ${s.intro}</p>
<div class="actions"><a href="https://github.com/ugender-k/${s.slug}">Source code</a><a href="https://ugender-k.github.io/${s.slug}/">Experiment details and demo</a></div></div>${picture(s)}</div></div>
<div class="read wrap"><p class="result">${s.result}</p><p>${s.body}</p>${s.figure()}<p>${s.context}</p>${s.metrics.map(bars).join('')}<p>${s.note}</p></div>
<a class="next wrap" href="#${next.slug}">Next project: ${next.name} <span class="name">${next.question}</span></a>`
}
document.addEventListener('click',e=>{
if(!e.target.matches('.replay'))return
for(const run of e.target.closest('figure').querySelectorAll('.run')){
run.getAnimations().forEach(a=>a.cancel())
run.animate({clipPath:['inset(0 100% 0 0)','inset(0)']},26000/4)
}
})
document.querySelector('.skip').onclick=e=>{e.preventDefault();$('main').focus()}

const charts=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  charts.unobserve(target)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)continue
  target.querySelectorAll('.run,.track>i:not(.target),.cells .on').forEach((item,i)=>{
   item.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],
    {duration:item.matches('.run')?1600:650,delay:item.matches('.on')?i*45:0,fill:'backwards',easing:'ease-out'})
  })
 }
},{threshold:.2})
let view,homeY=0,viaLink=false
document.addEventListener('click',e=>{
const a=e.target.closest('a[href^="#"]')
if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
// Avoid the native anchor jump before the smooth scroll starts.
e.preventDefault()
if(a.hash!==location.hash)history.pushState(null,'',a.hash)
viaLink=true
route()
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
if(changed){charts.disconnect();seen.disconnect()}
if(s)study(s)
if(changed||s) document.querySelectorAll('main article:not([hidden]) figure,#home:not([hidden]) figure').forEach(el=>charts.observe(el))
document.querySelectorAll('main article:not([hidden]) .art,#home:not([hidden]) .art').forEach(el=>seen.observe(el))
document.title=(s?.name||(id==='resume'?'Résumé':'Applied AI Engineer'))+' — K. Ugender'
const smooth=!changed&&!first&&!matchMedia("(prefers-reduced-motion:reduce)").matches?"smooth":"instant"
const card=from&&id==='work'&&$('card-'+from)
if(back&&changed&&!first&&!view)scrollTo(0,homeY) // browser back or forward to home
else if(card)card.scrollIntoView()
else if(['work','experience','about'].includes(id))$(id).scrollIntoView({behavior:smooth})
else scrollTo({top:0,behavior:smooth})
if(changed&&!first)$('main').focus({preventScroll:true})
}
if(changed&&!first&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(render).ready.catch(()=>{}) // fast navigation cancels the previous morph
else render()
}
history.scrollRestoration="manual"
window.onhashchange=route
route()

// The hero plays three short scenes, one for each thing the headline names.
{
const stage=$('stage'),phrases=[...document.querySelectorAll('.hero h1 span')],pause=$('pause')
const settle='cubic-bezier(.2,.8,.2,1)'
const all=q=>[...stage.querySelectorAll(q)]
const rect=(x,y,w,h,rx,cls,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}" ${more}/>`
// The first move of an element also sets its state beforehand. Later moves only take over when they start.
function move(el,frames,delay,duration=500,easing=settle){
 const a=el.animate(frames,{delay,duration,easing,fill:el.moved?'forwards':'both'})
 el.moved=true
 if(calm.matches)a.finish()
}
const pop=(el,delay)=>move(el,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],delay,420)

// A question is compared with every document. The closest three are kept and become the answer.
function retrieval(){
 const hits={3:0,13:1,16:2},say=['Yes. Median time to first text','fell from 22.27 to 4.58 seconds.']
 const page=i=>{
  const x=44+i%6*88,y=104+Math.floor(i/6)*112
  const bars=cls=>[44,34,44,24].map((w,k)=>rect(x+14,y+20+k*16,w,6,3,cls)).join('')
  return `<g class="page">${rect(x,y,72,94,12,'pale')}${bars('mid')}<g>${rect(x,y,72,94,12,'solid')}${i in hits?bars('paper'):''}</g></g>`
 }
 stage.innerHTML=`<g class="q">${rect(44,8,512,68,34,'solid')}<text class="paper" x="300" y="51" text-anchor="middle">Does batching shorten the wait?</text></g>
 ${Array.from({length:24},(_,i)=>page(i)).join('')}
 <g class="a">${rect(44,344,512,176,28,'pale')}${say.map((line,k)=>`<text class="say" x="76" y="${420+k*50}">${line.split(' ').map(w=>`<tspan class="w">${w} </tspan>`).join('')}</text>`).join('')}</g>`
 pop(stage.querySelector('.q'),100)
 all('.page').forEach((g,i)=>{
  const col=i%6,row=Math.floor(i/6),match=g.lastElementChild,seen=1500+(col+row*1.4)*150
  pop(g,500+(col+row)*50)
  const hit=hits[i]
  move(match,[{opacity:0},{opacity:hit===undefined?.12+i*7%20/100:1}],seen,300)
  if(hit===undefined){
   move(match,{opacity:0},seen+300,500)
   move(g,{opacity:0,transform:'scale(.7)'},3500+(col+row)*30,450)
  }else{
   move(g,{transform:`translate(${124+hit*176-(80+col*88)}px,${206-(151+row*112)}px) scale(2)`},3900+hit*110,900)
  }
 })
 move(stage.querySelector('.a'),[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],5000,600)
 all('.w').forEach((w,i)=>move(w,[{fillOpacity:0},{fillOpacity:1}],5400+i*130,200))
 return 9200
}

// The agent reads a file, runs the tests, sees one fail, edits the code and runs them again.
function agent(){
 const code=['def median(values):','  values = sorted(values)','  mid = len(values) // 2'],old='  return values[mid]'
 const fixed=['  if len(values) % 2:','    return values[mid]','  return (values[mid - 1]','          + values[mid]) / 2']
 const line=(t,k,cls)=>`<text class="code ${cls}" x="52" y="${64+k*40}" xml:space="preserve">${t}</text>`
 const test=i=>{const x=20+i*115;return `<g class="test">${rect(x,436,100,84,18,'pale')}${rect(x,436,100,84,18,'solid')}<path class="tick" d="M${x+34} 480l11 12 22-26"/>${i===4?`<path class="cross" d="M${x+38} 466l24 24m0-24l-24 24"/>`:''}</g>`}
 stage.innerHTML=`<g class="file">${rect(20,8,560,334,28,'solid')}${rect(34,36,532,40,12,'paper focus','fill-opacity=".16"')}
 ${code.map((t,k)=>line(t,k,'')).join('')}${line(old,3,'old')}${fixed.map((t,k)=>line(t,k+3,'new')).join('')}</g>
 <text class="s1" x="20" y="404">Running tests</text><text class="s2" x="20" y="404">4 of 5 pass</text><text class="s3" x="20" y="404">5 of 5 pass</text>${[0,1,2,3,4].map(test).join('')}`
 const one=q=>stage.querySelector(q),show=(el,t)=>move(el,[{opacity:0},{opacity:1}],t,250),hide=(el,t)=>move(el,{opacity:0},t,200)
 move(one('.file'),[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],100,600)
 const focus=one('.focus')
 move(focus,[{opacity:0},{opacity:1}],600,200)
 for(let k=1;k<4;k++)move(focus,{transform:`translateY(${k*40}px)`},700+k*420,300)
 const status=[one('.s1'),one('.s2'),one('.s3')]
 show(status[0],2300);hide(status[0],3600);show(status[1],3700)
 all('.test').forEach((g,i)=>{
  const [,box,tick,cross]=g.children,done=2600+i*230,again=6900+i*180
  pop(g,2200+i*70)
  if(!cross){
   move(box,[{opacity:0},{opacity:1}],done,250);move(tick,[{opacity:0},{opacity:1}],done,250)
   move(box,{opacity:0},6500,200);move(tick,{opacity:0},6500,200)
  }else{
   for(const el of [box,tick])move(el,[{opacity:0},{opacity:0}],0,1)
   move(cross,[{opacity:0},{opacity:1}],done,250)
   move(g,{transform:['none','translateX(-8px)','translateX(7px)','translateX(-4px)','none']},done+100,420,'linear')
   move(cross,{opacity:0},6500,200)
  }
  move(box,{opacity:1},again,250);move(tick,{opacity:1},again,250)
 })
 move(one('.old'),{opacity:0,transform:'translateX(24px)'},4500,350)
 all('.new').forEach((t,k)=>{
  move(t,[{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],4850+k*340,400)
  if(k)move(focus,{transform:`translateY(${(3+k)*40}px)`},4850+k*340,300)
 })
 hide(status[1],6500);hide(focus,6500);show(status[2],7800)
 return 10200
}

// Four requests run together. As soon as one finishes, the next in the queue takes its place.
function serving(){
 const slots=[[4,6],[7,3],[3,4,3],[5,5]],beat=480,start=1500,runs=[]
 slots.forEach((list,row)=>{let at=0;list.forEach((n,k)=>{runs.push({row,at,n,tone:k%2?'mid':'solid'});at+=n})})
 runs.sort((a,b)=>a.at-b.at||a.row-b.row)
 const X=c=>34+c*54,Y=row=>168+row*92
 stage.innerHTML=`<text x="20" y="28">Waiting</text><text x="20" y="134">Running together</text>
 ${slots.map((_,row)=>rect(20,Y(row)-14,560,80,22,'pale slot')).join('')}
 ${runs.map(({row,at,n,tone})=>Array.from({length:n-1},(_,j)=>rect(X(at+j+1),Y(row),46,52,13,tone+' token',`data-at="${at+j+1}"`)).join('')).join('')}
 ${runs.map(({tone},i)=>`<g class="job">${rect(20+i*60,44,46,52,13,tone)}<text class="paper" x="${43+i*60}" y="79" text-anchor="middle">${i+1}</text></g>`).join('')}`
 all('.slot').forEach((el,i)=>move(el,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],100+i*80,500))
 all('.job').forEach((g,i)=>{
  const {row,at}=runs[i]
  pop(g,500+i*70)
  move(g,{transform:`translate(${X(at)-20-i*60}px,${Y(row)-44}px)`},start+at*beat-120,480)
 })
 all('.token').forEach(el=>pop(el,start+el.dataset.at*beat))
 return start+10*beat+1900
}

const scenes=[retrieval,agent,serving]
let now=0,clock,held=false,inView=true
function play(i){
 clock?.cancel()
 now=i
 const length=scenes[i]()
 phrases.forEach((p,k)=>{p.getAnimations().forEach(a=>a.cancel());p.setAttribute('aria-pressed',k===i)})
 stage.getAnimations().forEach(a=>a.cancel())
 clock=phrases[i].animate({backgroundSize:['0% 3px','100% 3px']},{duration:length,fill:'both'})
 if(calm.matches)return clock.finish()
 stage.animate({opacity:[1,0]},{delay:length-350,duration:350,fill:'forwards'})
 clock.onfinish=()=>play((i+1)%scenes.length)
 sync()
}
const sync=()=>[clock,...stage.getAnimations({subtree:true})].forEach(a=>{if(held||!inView)a.pause();else if(a.playState==='paused')a.play()})
const hold=on=>{held=on;pause.textContent=on?'Play':'Pause';sync()}
pause.hidden=calm.matches
pause.onclick=()=>hold(!held)
phrases.forEach((p,i)=>{
 const pick=()=>{held=false;pause.textContent='Pause';play(i)}
 p.onclick=pick
 p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}}
})
play(0)
if(!calm.matches)new IntersectionObserver(entries=>{
 const was=inView
 inView=entries.at(-1).isIntersecting
 if(inView&&!was&&!held)play(now) // coming back starts the scene again
 else sync()
}).observe(stage)
}

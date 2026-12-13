const $ = id => document.getElementById(id)
const input=$('src'), output=$('out'), levels=[...document.querySelectorAll('nav button')]
const scenes=[
 ['我不想上班。','我目前对上班这件事的意愿相对有限','我没有否定劳动的价值。我只是希望，今天的工位能独立完成它的工作','尤其需要区分的是，不想上班和不想领工资，是两个完全独立的命题'],
 ['我饿了。','我的身体似乎正在发出进食请求','我并没有质疑上一顿饭的贡献，只是它的支持可能已经到期了','至于还能不能再吃一碗，这取决于碗的实际大小'],
 ['你怎么还没回我消息？','我想确认一下，我的消息目前处于哪个处理阶段','我完全尊重你的回复节奏，只是想排除一下你和手机同时失联的可能','看到这里也不用有压力。回一个句号就可以，当然，最好现在回'],
 ['我想喝奶茶。','我现阶段比较倾向于摄入一杯奶茶','这里的“一杯”是对数量的描述，并没有排除超大杯','如果你愿意，我可以把这份需求进一步拆解为七分糖、少冰和双份珍珠'],
 ['我喜欢你。','在目前接触到的人类样本里，我对你有非常明显的偏好','这句话只代表我的感受，不会自动在你那边生成一份同等的义务','当然，如果你也喜欢我，我愿意立刻更新这份单方面的结论'],
 ['我想睡觉。','我可能需要暂时切换到低功耗状态','我依然重视这段对话，只是我的上下眼皮已经提前达成了共识','至于十分钟后能否恢复服务，我不想给你一个不负责任的承诺'],
 ['这锅我不背。','基于目前的证据，我暂时无法接受这口锅的归属','我愿意参与复盘，但参与复盘和成为锅架之间，仍然存在一定距离','如果有新的证据，我可以重新评估。锅请先放在桌上'],
 ['中午吃什么？','我想和你确认一下今天午餐的候选方案','我可以接受“随便”这个回答，但附近似乎没有一家餐厅叫这个名字','如果你愿意，我们可以先从排除昨天那家开始']
]
let level=1,version=0,last='',timer
const strip=s=>s.replace(/[。！？!?，,.～~]+$/u,'')
function translate(raw,l,v){
 const s=strip(raw)||raw
 const scene=scenes.find(a=>strip(a[0])===s)
 let body,extra,end
 if(scene){[,body,extra,end]=scene}
 else if(/[?？]$|[吗呢嘛]$|^(为什么|怎么|谁|能不能|可不可以)/.test(raw)){
   body='在不预设答案的前提下，我想问一下，'+s
   extra='我问这个问题，仅仅是希望获得信息。问号本身不附带任何质疑，也不代表我已经有了答案'
   end='如果你觉得我在追问，我很抱歉。为了避免误会，我再确认一下，刚才那个问题方便回答吗'
 }else if(/^(请|麻烦|帮我|给我|快|别|不要)/.test(s)){
   body='如果条件允许，我希望能这样安排——'+s
   extra='这里的语气可能略显直接，我先道个歉。我的本意是把需求说清楚，并没有替你排好今天的日程'
   end='当然，这个请求本身依然有效。我刚刚撤回的只有语气'
 }else{
   const softened=s.replace(/^我不想(.+)/,'我目前对「$1」这件事的意愿相对较低').replace(/^我想(.+)/,'我现阶段比较倾向于$1').replace(/^我喜欢(.+)/,'以个人偏好而言，我对「$1」的好感度相对较高').replace(/^我讨厌(.+)/,'我和「$1」的适配度可能没有那么高').replace(/^我不知道$/,'我暂时没有足够的信息给出可靠判断').replace(/^我好?累了?$/,'我的剩余精力可能已经不足以支撑下一轮对话')
   body=softened===s?'我目前能给出的表述是「'+raw+'」':softened
   extra='这里我想把话说得更严谨一点。这个表述只适用于眼下的语境，直接推广到明天，可能就有点冒进了'
   end='如果你愿意，我还可以把上面这段话压缩成一句人话。当然，那样就会回到最初的版本'
 }
 const question=!scene&&body.startsWith('在不预设')
 const core=['先说结论，','如果只看当前的情况，','我先把边界说清楚。就此时此刻而言，'][v]+body+(question?'？':'。')
 if(!l)return core
 const middle=[extra,'这句话里有一个很容易被忽略的细节。'+extra,'如果刚才的表达让你产生了误解，我先道歉。'+extra][v]
 return core+middle+'。'+(l===2?'\n\n但我也不想把话说得太满。'+end+(/[吗]$/.test(end)?'？':'。')+'以上澄清仅针对原句，不构成对澄清本身的进一步承诺。':'')
}
function update(){
 $('count').textContent=input.value.length+' / 300'
 output.textContent=''
 $('copy').disabled=true
 $('copy').querySelector('span').textContent='复制'
}
function run(again=false){
 const raw=input.value.trim()
 update()
 if(!raw){input.focus();output.textContent='先写一句人话吧。';return}
 version=again&&raw===last?(version+1)%3:0
 last=raw
 output.textContent=translate(raw,level,version)
 output.scrollTop=0
 $('copy').disabled=false
}
input.oninput=update
input.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')run()}
$('clear').onclick=()=>{input.value='';update();input.focus()}
$('go').onclick=()=>run(true)
$('again').onclick=()=>run(true)
$('example').onclick=()=>{
 const pool=scenes.filter(a=>a[0]!==input.value)
 input.value=pool[Math.floor(Math.random()*pool.length)][0]
 run()
}
levels.forEach((b,i)=>b.onclick=()=>{
 level=i
 levels.forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
 run()
})
$('copy').onclick=async()=>{
 const label=$('copy').querySelector('span')
 try{await navigator.clipboard.writeText(output.textContent);label.textContent='已复制'}
 catch{
   const range=document.createRange()
   range.selectNodeContents(output)
   getSelection().removeAllRanges()
   getSelection().addRange(range)
   label.textContent=document.execCommand('copy')?'已复制':'请手动复制'
 }
 clearTimeout(timer)
 timer=setTimeout(()=>label.textContent='复制',1800)
}
run()

'use strict'
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function enter(el,event){
 if(motion.matches||event?.detail===0||!el.animate)return
 el.getAnimations().filter(x=>x.id==='show').forEach(x=>x.cancel())
 el.animate([{opacity:.42,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'cubic-bezier(.2,.83,.26,1)',id:'show'})
}
function group(sel,cb){
 const buttons=$$(sel+' button')
 $(sel).setAttribute('role','group')
 buttons.forEach((b,i)=>b.onclick=e=>{
  buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  cb(i,b,e)
 })
}
const head=$('header'),menu=$('#menu'),nav=$$('#nav a')
function menuState(open){
 head.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=e=>{
 const opening=!head.classList.contains('open')
 menuState(opening)
 if(opening&&!e.detail)nav[0].focus({preventScroll:true})
}
head.addEventListener('focusout',e=>{
 if(e.relatedTarget&&head.classList.contains('open')&&!head.contains(e.relatedTarget))menuState(false)
})
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('open')){menuState(false);menu.focus()}})
function scrollState(){
 head.classList.toggle('scrolled',scrollY>34)
 const active=nav.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.38).at(-1)
 nav.forEach(a=>a.classList.toggle('current',a===active))
}
addEventListener('scroll',scrollState,{passive:true});scrollState()
addEventListener('resize',()=>{if(innerWidth>760)menuState(false);scrollState()})
const v=$('#film'),toggle=$('#toggle'),range=$('.transport input'),fallback=$('#fallback')
const playIcon='<svg><use href="#play"/></svg>',pauseIcon='<svg><path d="M9 5v14m6-14v14" stroke-width="3"/></svg>'
function progress(){
 const sec=Math.floor(v.currentTime||0)
 $('#time').value=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
 if(Number.isFinite(v.duration)&&v.duration)range.value=v.currentTime/v.duration*100
}
function playState(){
 toggle.innerHTML=v.paused?playIcon:pauseIcon
 toggle.setAttribute('aria-label',v.paused?'播放':'暂停')
}
function play(){v.play().catch(e=>{if(e.name==='NotSupportedError')fallback.hidden=false;playState()})}
toggle.onclick=v.onclick=()=>v.paused?play():v.pause()
range.oninput=()=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*Number(range.value)/100}
v.onplay=v.onpause=v.onended=playState;v.ontimeupdate=v.onloadedmetadata=progress
v.onerror=()=>{fallback.hidden=false}
if(v.error)fallback.hidden=false
group('.clips',(i,b,e)=>{
 v.pause();fallback.hidden=true
 v.poster='../../later-'+['today','create','plan'][i]+'.webp'
 v.src='../../later-'+b.dataset.clip+'.webm'
 v.setAttribute('aria-label',b.querySelector('strong').textContent+'，无声演示')
 range.value=0;enter(v,e);play()
 if(innerWidth<=760&&e.detail) $('.player').scrollIntoView({block:'center'})
})
$('.actions .ink').addEventListener('click',e=>{
 e.preventDefault()
 $('.player').scrollIntoView({block:'center',behavior:e.detail&&!motion.matches?'smooth':'instant'})
 toggle.focus({preventScroll:true})
 play()
})
const visibility=new IntersectionObserver(([e])=>{
 if(!e.isIntersecting&&v.currentTime>0)v.pause()
},{threshold:0})
visibility.observe($('.player'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()})
const clue=$('#clue'),notice=$('#notify')
function custom(){notice.textContent=clue.value.trim()||'你有一条待办提醒'}
clue.oninput=custom
group('.seg',(i,b,e)=>{
 $('.custom').classList.toggle('off',i!==2)
 clue.disabled=i!==2
 if(i===2)custom()
 else notice.textContent=i===0?'给医院打电话确认预约':'你有一条待办提醒'
 $('#explain').textContent=['完整显示事项，旁人也可能看到预约细节。','只显示一条提醒，需要打开 App 才能确认具体事项。','只保留动作，把预约细节留在 App 里。'][i]
 enter($('.note'),e)
})
const sample=$('#sample')
sample.onclick=()=>{
 const started=sample.getAttribute('aria-pressed')==='true'
 sample.setAttribute('aria-pressed',String(!started))
 sample.innerHTML=(started?playIcon:pauseIcon)+'<span>'+(started?'先做 2 分钟':'暂停专注')+'</span>'
}
const sets=[
 ['today','focusNow','memo','review'],['plan','cal_week','lists','projects'],
 ['create','cap_time','cap_alarm','privacy'],['life','mood','diet','annual'],
 ['me','notifications','permission','backup']
]
const catalog=$('#catalog'),view=$('#view'),big=$('#big'),section=$('#section'),query=$('#query')
const mediaMap={"r_pack1": 0, "r_party": 1, "walletForm": 2, "r_buy1": 3, "settingsFind": 4, "buyForm": 5, "detail": 6, "r_tmp": 7, "relations": 8, "trashBox": 0, "cycles": 1, "r_item1": 2, "end": 3, "goalForm": 4, "import": 5, "r_ric": 6, "setup": 7, "defaults": 8, "calendar8": 0, "personForm": 1, "feelForm": 2, "r_goal1": 3, "lendForm": 4, "items": 5, "trash": 6, "modes": 7, "jumpMonth": 8, "diagnosis": 0, "search": 1, "funds": 2, "schedule": 3, "billForm": 4, "alerts": 5, "eventForm": 6, "stockForm": 7, "cap_list": 8, "cap_repeat": 0, "r_tr": 1, "habit": 2, "logs": 3, "cycleStop": 4, "album": 5, "careForm": 6, "newList": 7, "archive": 8, "mealForm": 0, "splitForm": 1, "quick": 2, "foodForm": 3, "guide": 4, "bagForm": 5, "security": 6, "adjustForm": 7, "lifeInfo": 8, "space": 0, "done": 1, "custom": 2, "cycleInfo": 3, "stock": 4, "r_wh": 5, "profile": 6, "cal_month": 7, "itemForm": 8, "retention": 0, "r_bud": 1, "packForm": 2, "r_expense1": 3, "r_hr": 4, "people": 5, "late": 6, "placeForm": 7, "general": 8, "contactForm": 0, "inbox": 1, "share8": 2, "storage": 3, "recipeForm": 4, "money": 5, "r_stock1": 6, "memories": 7, "payForm": 8, "intro": 0, "look": 1, "r_count1": 2, "waterForm": 3, "planActions": 4, "r_sub": 5, "r_jn": 6, "sleepForm": 7, "convert": 8, "logForm": 0, "cap_more": 1, "lifeDate": 2, "task": 3, "invoiceForm": 4, "cal_agenda": 5, "tripForm": 6, "r_sl": 7, "valueForm": 8, "prep": 0, "order8": 1, "r_hg": 2, "budgetForm": 3, "r_care1": 4, "transferForm": 5, "tools": 6, "pack8": 7, "r_project1": 8, "blockForm": 0, "savingForm": 1, "energyForm": 2, "r_food1": 3, "templateForm": 4, "check": 5, "r_saving1": 6, "stats": 7, "giftForm": 8, "moveForm": 0, "refundForm": 1, "history8": 2, "projectForm": 3, "r_draft1": 4, "pause": 5, "habitForm": 6, "journalForm": 7, "menuForm": 8, "help": 0, "r_present": 1, "meetForm": 2, "r_menu1": 3, "prepare": 4, "pick": 5, "lifePrefs": 6, "stageForm": 7, "cancel": 8, "cal_day": 0, "suggest": 1, "r_bag1": 2, "capacity": 3, "layers": 4, "clean": 5, "all": 6, "measureForm": 7, "restoreFile": 8, "r_ev": 0, "r_pm": 1, "focus": 2, "r_payment": 3, "r_fee": 4, "edit": 5, "r_cont": 6, "lifeDay": 7, "health": 8, "access": 0, "settings": 1, "leaveForm": 2, "r_meal1": 3, "dues": 4, "transferOut": 5, "countForm": 6, "exerciseForm": 7, "lifeMetric": 8, "cycleForm": 0, "r_cash": 1, "manageLists": 2, "combo": 3};
const src=k=>mainAssets[k]
let thumbSet={}, loadingPacks={}
function bigImage(key){
 if(src(key)){big.src=src(key);return}
 big.src=thumbSet[key]
 let index=mediaMap[key]
 if(!loadingPacks[index])loadingPacks[index]=fetch('../../later-art'+index+'.json').then(r=>r.json()).then(data=>Object.assign(mainAssets,data))
 loadingPacks[index].then(()=>{if(page[pos]?.key===key)big.src=src(key)}).catch(()=>{delete loadingPacks[index]})
}
let page=[],pos=0
function paint(e){
 const f=page[pos]
 bigImage(f.key);big.alt=f.title+'界面'
 $('figcaption').textContent=f.title+'　'+(pos+1)+' / '+page.length
 $('#prev').disabled=$('#next').disabled=page.length<2
 enter(big,e)
}
function show(items,i,e){
 page=items;pos=i;paint(e);view.showModal()
}
function grid(target,items,summary){
 const wrap=$(target)
 wrap.replaceChildren(...items.map((item,i)=>{
  const b=document.createElement('button'),img=new Image()
  b.className=summary?'board':'thumb';img.loading='lazy';img.src=summary?src(item.key):thumbSet[item.key];img.alt=''
  const title=document.createElement(summary?'strong':'span');title.textContent=item.title
  b.append(img,title)
  if(!summary){const sub=document.createElement('small');sub.textContent=item.group;b.append(sub)}
  b.onclick=e=>show(items,i,e)
  return b
 }))
}
const guidance=['选出三张照片，从两分钟开始。被打断时，留下下一步要做的事。','先看这一周的负荷，再把有明确时间的事放进日历，长期事项放进项目。','只填一句话也能保存。需要提醒时，再设置时间和锁屏上的那句话。','从一次心情或一顿早餐开始，慢慢积累成自己的年度回顾。','从我的页面管理安静时段、数据使用权限和本机备份。']
function select(i){$('#guidance').textContent=guidance[i];grid('#boards',sets[i].map(k=>screens.find(s=>s.key===k)),true)}
group('.tabs',(i,b,e)=>{select(i);enter($('#boards'),e)})
select(0)
for(const text of new Set(screens.map(s=>s.group)))section.add(new Option(text,text))
function search(){
 const term=query.value.trim()
 const items=screens.filter(s=>(s.title+s.group).includes(term)&&(!section.value||section.value===s.group))
 $('#result').textContent=items.length?'共 '+items.length+' 个画面':'没有匹配的画面，请更换关键词或模块'
 grid('.thumbs',items,false);$('.thumbs').scrollTop=0
}
query.oninput=section.onchange=search
$('#all').onclick=async()=>{section.value='';query.value='';catalog.showModal();$('#result').textContent='正在载入画面…';try{if(!thumbSet.today)thumbSet=await fetch('../../later-thumbs.json').then(r=>r.json());search()}catch{$('#result').textContent='加载失败，请关闭后重试。'}}
function move(dir,e){pos=(pos+dir+page.length)%page.length;paint(e)}
$('#prev').onclick=e=>move(-1,e);$('#next').onclick=e=>move(1,e)
view.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1,e)}})
let start
big.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
big.addEventListener('touchend',e=>{if(!start||e.touches.length)return;const t=e.changedTouches[0],d=t.clientX-start.clientX;if(Math.abs(d)>54&&Math.abs(d)>Math.abs(t.clientY-start.clientY)*1.4)move(d<0?1:-1,e);start=null},{passive:true})
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
for(const d of [view,catalog])d.addEventListener('click',e=>{if(e.target===d&&(d===view||e.clientX<d.offsetLeft||e.clientX>d.offsetLeft+d.offsetWidth||e.clientY<d.offsetTop||e.clientY>d.offsetTop+d.offsetHeight))d.close()})

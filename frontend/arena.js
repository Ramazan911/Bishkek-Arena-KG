const $ = s => document.querySelector(s)
const modal = $('dialog')
const panel = $('#panel')
const read = key => JSON.parse(localStorage.getItem('arena.'+key) || 'null')
const save = (key,value) => localStorage.setItem('arena.'+key,JSON.stringify(value))
let lang = read('language') || (read('kg')?'ky':'ru')
let profile = read('profile')
let orders = read('orders') || []
let category = 0, slide = 0, current, sector, selected
const t = (ru,ky,en) => lang==='en'?en:lang==='ky'?ky:ru
const categories = () => [t('Все','Баары',"All"),t('Футбол','Футбол','Football'),t('Концерты','Концерттер',"Concerts"),t('Фестивали','Фестивалдар',"Festivals"),t('Шоу','Шоу','Shows'),t('Театр','Театр','Theatre')]
// Название RU, KG, категория, месяц-день, время, минимальная цена.
const events = [
 ['Кыргызстан — Узбекистан','Кыргызстан — Өзбекстан',1,'05-20','19:00',600],
 ['Кыргызстан — Оман','Кыргызстан — Оман',1,'05-27','19:00',500],
 ['Вечер музыки','Музыка кечеси',2,'05-30','20:00',900],
 ['Этно Фест','Этно Фест',3,'06-07','12:00',700],
 ['Түн Open Air','Түн Open Air',4,'06-14','21:00',800],
 ['Кубок Бишкека','Бишкек кубогу',1,'06-18','18:00',400],
 ['Симфония гор','Тоолор симфониясы',2,'06-25','19:30',850],
 ['Фестиваль огней','Жарык фестивалы',3,'07-02','21:30',450],
 ['Воздушное шоу','Абадагы шоу',4,'07-10','17:00',650]
]
const englishNames=['Kyrgyzstan — Uzbekistan','Kyrgyzstan — Oman','Evening of Music','Ethno Fest','Tün Open Air','Bishkek Cup','Symphony of the Mountains','Festival of Lights','Aerial Show']
// Учебная афиша Ticket.kg. Сохраняем индексы старых заказов.
events.push(
 ["Щелкунчик","Щелкунчик",5,"12-19","17:00",1000,77],
 ["Маугли","Маугли",5,"12-19","",500,78],
 ["Концерт Юрия Аскарова «Смеяться разрешается»","Юрий Аскаровдун концерти",2,"12-19","19:00",800,79],
 ["Сказка о мире","Дүйнө жөнүндө жомок",5,"12-19","",1000,80],
 ["Жамийла","Жамийла",5,"12-22","13:00",500,81],
 ["Кыз-күйөө","Кыз-күйөө",5,"12-26","18:00",300,82],
 ["Щелкунчик","Щелкунчик",5,"12-30","18:00",1000,83],
 ["Щелкунчик","Щелкунчик",5,"01-05","18:00",1000,84],
 ["Моя безумная свадьба","Менин жинди үйлөнүү тоюм",5,"01-29","19:00",1500,85],
 ["Двое в лифте","Лифтте экөө",5,"02-01","19:30",2200,86]
)
englishNames.push(...["The Nutcracker","Mowgli","Yuri Askarov Live","A Tale of the World","Jamilya","Kyz-Kuyoo","The Nutcracker","The Nutcracker","My Crazy Wedding","Two in an Elevator"])
const venue = i => highlight(i)?.place() ?? (events[i][6] ? "Ticket.kg · "+t("Демо","Демо","Demo") : t("Бишкек Арена","Бишкек Арена","Bishkek Arena"))
const year = i => events[i][3].startsWith('12-') ? 2026 : 2027
const nameOf = i => t(events[i][0],events[i][1],englishNames[i])
const when = i => {
 if(highlight(i)){
  const {event,until}=highlight(i)
  const days=event[3].slice(3)+(until?'–'+until:'')
  return t(days+' декабря',days+'-декабрь','December '+days)+(event[4]?', '+event[4]:'')
 }
 if(events[i][6]){
  const [,m,d]=[year(i),...events[i][3].split('-')]
  const month=new Intl.DateTimeFormat(lang,{day:'numeric',month:'short'}).format(new Date(year(i),m-1,+d))
  return events[i][4]?month+', '+events[i][4]:month.replace('19','19–20')
 }
 const [,m,d] = ('2027-'+events[i][3]).split('-')
 const month = t(['мая','июня','июля'],['май','июнь','июль'],['May','June','July'])[m-5]
 return Number(d)+(lang==='ky'?'-':' ')+month+', '+events[i][4]
}
const price = n => {
 const amount = n.toLocaleString('ru-RU') + ' KGZ'
 return lang==='en'?'from '+amount:lang==='ky' ? amount + ' баштап' : 'от ' + amount
}
const currency=()=>lang==="en"?"KGS":"сом"
const buy = () => t('Купить билет','Билет алуу',"Buy a ticket")
const tickets = () => t('Мои билеты','Билеттерим',"My tickets")
const demo = () => t('Учебный режим • Без оплаты и права входа','Окуу режими • Төлөмсүз, кирүүгө жараксыз',"Demo only • No payment or admission")
const imageRoot = new URL("images/", document.currentScript.src).href
const photos = [39876175,16014428,34528823,40506002,1190297,274506,7097457,1387577,32616619]
const positions = ['56% center','76% center','center 35%','center 65%','center','84% center','30% center','center','center 60%']

const style = i => highlight(i) ? `style="background-image:url(${imageRoot}${highlight(i).file});background-position:center"` : events[i][6] ? `style="background-image:url(${imageRoot}ticket/${events[i][6]}.webp);background-position:center"` : `style="background-image:url(${imageRoot}${photos[i]}.jpg);background-position:${positions[i]}"`
const button = (text,action,cls='red') => `<button class="${cls}" onclick="${action}">${text}</button>`
function show(html){
 panel.innerHTML=html
 if(!modal.open) modal.showModal()
 modal.scrollTop=0
 $('#close').focus()
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
}}
let bannerTimer, dragStart
const hero = $('#slide')
const bannerStart=events.length
const featured = [
 {
  file:'ticket/hero4.jpg',
  event:['Бағжан Октябрь — Терапия души','Бағжан Октябрь — Жан дүйнө терапиясы',2,'12-28','19:00',1600],
  en:'Bagzhan October — Soul Therapy',
  place:()=>t('Театр оперы и балета им. А. Малдыбаева','А. Малдыбаев атындагы опера жана балет театры','Maldybaev Opera and Ballet Theatre'),
  info:()=>t('Дополнительный концерт виолончелиста Бағжана Октября в Бишкеке.','Виолончелист Бағжан Октябрдын Бишкектеги кошумча концерти.','An additional Bishkek performance by cellist Bagzhan October.')
 },
 {
  file:'ticket/hero5.jpg',
  event:['Новая эра профессионального бокса','Профессионалдык бокстун жаңы доору',4,'12-17','',500],
  en:'A New Era of Professional Boxing',
  place:()=>t('Жаштык Арена','Жаштык Арена','Jashtyk Arena'),
  info:()=>t('Вечер профессионального бокса от MUUN Boxing Promotions.','MUUN Boxing Promotions уюштурган кесипкөй бокс кечеси.','A night of professional boxing presented by MUUN Boxing Promotions.')
 },
 {
  file:'ticket/hero6.jpg',
  event:['Снежная королева','Кар ханышасы',5,'12-16','',250],
  en:'The Snow Queen',until:30,
  place:()=>t('Русский театр драмы им. Ч. Айтматова','Ч. Айтматов атындагы орус драма театры','Chingiz Aitmatov Russian Drama Theatre'),
  info:()=>t('Сказка по мотивам Андерсена и новогоднее представление у ёлки. 3+','Андерсендин жомогу жана балаты жанындагы жаңы жылдык оюн-зоок. 3+','An Andersen fairy tale and a holiday show by the Christmas tree. Ages 3+.')
 },
 {
  file:'ticket/hero7.png',
  event:['Северное сияние — Новогодняя ярмарка','Түндүк жарыгы — Жаңы жылдык жарманке',3,'12-18','',450],
  en:'Northern Lights — New Year Fair',until:30,
  place:()=>t('Кой-Таш','Кой-Таш','Koy-Tash'),
  info:()=>t('Зимняя ярмарка для всей семьи с праздничными огнями и подарками.','Майрамдык жарыктар жана белектер менен үй-бүлөлүк кышкы жарманке.','A winter fair with festive lights and gifts for the whole family.')
 }
]
for(const item of featured){
 events.push(item.event)
 englishNames.push(item.en)
}
const highlight=i=>featured[i-bannerStart]
let swiped=false
hero.classList.add('frame')
function step(direction){
 banner((slide+direction+featured.length)%featured.length)
}
function banner(n){
 clearInterval(bannerTimer)
 const count=featured.length
 const direction=(n-slide+count)%count===1?1:-1
 const animate=n!==slide && !matchMedia('(prefers-reduced-motion: reduce)').matches
 slide=n
 hero.getAnimations().forEach(a=>a.cancel())
 hero.replaceChildren()
 for(const offset of [0,1,...(animate?[direction===1?-1:2]:[])]){
  const index=(slide+offset+count)%count
  const id=featured[index]
  const tile=document.createElement('button')
  tile.className='scene'
  const file=id.file
  tile.style.backgroundImage='url('+imageRoot+file+')'
  tile.classList.add('ticket-banner')
  tile.type='button'
  tile.onclick=e=>{if(!swiped||!e.detail)detail(bannerStart+index)}
  tile.setAttribute('aria-label',nameOf(bannerStart+index))
  if(offset<0||offset>1){
   tile.inert=true
   tile.classList.add(offset<0?'before':'after')
  }
  hero.append(tile)
 }
 if(animate){
  const distance=hero.children[1].offsetLeft
  const motion=hero.animate({transform:['translateX('+direction*distance+'px)','translateX(0)']},
    {duration:550,easing:'cubic-bezier(.4,0,.2,1)'})
  const extra=hero.lastElementChild
  motion.onfinish=()=>extra.remove()
 }
 $('#dots').innerHTML=featured.map((id,j)=>`<button aria-label="${nameOf(bannerStart+j)}" class="${n===j?'on':''}" onclick="banner(${j})"></button>`).join('')
 $('#prev').ariaLabel=t('Предыдущая афиша','Мурунку афиша',"Previous event")
 $('#next').ariaLabel=t('Следующая афиша','Кийинки афиша',"Next event")
 bannerTimer=setInterval(()=>{
  if(!document.hidden && !location.hash && !modal.open && !dragStart && !hero.querySelector(':focus-visible')) step(1)
 },4000)
}
hero.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return

 swiped=false
 e.target.setPointerCapture(e.pointerId)
 dragStart={x:e.clientX,y:e.clientY}
}
hero.onpointerup=e=>{
 if(!dragStart||!e.isPrimary)return
 const dx=e.clientX-dragStart.x, dy=e.clientY-dragStart.y
 swiped=Math.hypot(dx,dy)>10
 dragStart=null

 if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1)
}
hero.onlostpointercapture=()=>{dragStart=null}
function filter(n){category=n;renderGrid()}
const searchField = $('#query')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let hintTimer
function searchHints(){
 clearTimeout(hintTimer)
 const label=t('Поиск мероприятий','Иш-чараларды издөө','Search events')
 searchField.ariaLabel=label
 searchField.placeholder=label
 if(searchField.value || document.activeElement===searchField || reducedMotion.matches || document.hidden)return
 const phrases=[
  t('Футбольные матчи, турниры…','Футбол беттештери, турнирлер…','Football matches, tournaments…'),
  t('Концерты, любимые артисты…','Концерттер, сүйүктүү ырчылар…','Concerts, favourite artists…'),
  t('Фестивали, культурные события…','Фестивалдар, маданий иш-чаралар…','Festivals, cultural events…'),
  t('Спортивные мероприятия…','Спорттук иш-чаралар…','Sporting events…'),
  t('Найдите своё событие…','Өз иш-чараңызды табыңыз…','Find your event…')
 ]
 searchField.placeholder=t('Поиск…','Издөө…','Search…')
 let index=0, length=0
 function typeNext(){
  const phrase=phrases[index]
  searchField.placeholder=phrase.slice(0,++length)
  if(length===phrase.length){
   index=(index+1)%phrases.length
   length=0
   hintTimer=setTimeout(typeNext,2500)
  }else hintTimer=setTimeout(typeNext,110)
 }
 hintTimer=setTimeout(typeNext,2000)
}
searchField.addEventListener('focus',searchHints)
searchField.addEventListener('blur',searchHints)
searchField.addEventListener('input',searchHints)
document.addEventListener('visibilitychange',searchHints)
reducedMotion.addEventListener('change',searchHints)
function reset(){ $('#date').value=searchField.value='';filter(0);searchHints() }
function renderGrid(){
 const date=$('#date').value, q=$('#query').value.trim().toLowerCase()
 $('.calendar span').textContent=date?date.split('-').reverse().join('.'):t('Выбрать дату','Күндү тандоо',"Select date")
 $('nav').innerHTML=categories().map((c,i)=>button(c,'filter('+i+')',i===category?'on':'')).join('')+
 (date||q?button(t('Сбросить','Тазалоо',"Reset")+' ×','reset()',''):'')
 const ids=events.slice(0,bannerStart).map((e,i)=>i).sort((a,b)=>Number(!!events[b][6])-Number(!!events[a][6])).filter(i=>{
  const e=events[i]
  return (!category||e[2]===category)&&(!date||year(i)+'-'+e[3]===date)&&[e[0],e[1],englishNames[i]].some(s=>s.toLowerCase().includes(q))
 })

 $('#grid').innerHTML=ids.map(i=>`<button class="card" onclick="detail(${i})">
 <span class="photo" ${style(i)}></span>
 <strong title="${nameOf(i)}">${nameOf(i)}</strong><b class="card-price">${price(events[i][5])}</b><time>${when(i)}</time></button>`).join('')||t('Ничего не найдено','Эч нерсе табылган жок',"No events found")
 nightView()
}
function render(){
 updateCart()
 document.documentElement.lang=lang
 document.title='ArenaGo KG — '+t('Афиша','Афиша','Events')
 $('main h2').textContent=t('Афиша','Афиша',"Events")
 searchHints()
 $('#orders span').textContent=tickets()
 $('#orders').ariaLabel=tickets()
 $('#language span').textContent=t('RU','KG','EN')
 $('#language').title=t('Выбрать язык','Тил тандоо','Choose language')
 for(const option of menu.children) option.setAttribute('aria-pressed',option.lang===lang)
 $('#account').textContent=profile?t('Профиль','Профиль',"Profile"):t('Войти','Кирүү',"Sign in")
 footerView()
 route()
 banner(slide);renderGrid()
}
const menu = $('#languages')
const trigger = $('#language')
function positionMenu(){
 const rect=trigger.getBoundingClientRect()
 menu.style.top=rect.bottom+7+'px'
 menu.style.left=Math.max(8,Math.min(innerWidth-194,rect.right-178))+'px'
}
trigger.setAttribute('popovertarget','languages')
menu.addEventListener('beforetoggle',positionMenu)
window.addEventListener('resize',positionMenu)
menu.onclick=e=>{
 const option=e.target.closest('button')
 if(!option)return
 lang=option.lang
 save('language',lang)
 menu.hidePopover()
 render()
 trigger.focus()
}

$('#query').oninput=()=>{if(location.hash)home();renderGrid()}
$('#date').onchange=renderGrid
$('#orders').onclick=list
$('#account').onclick=()=>account()
function info(contact){
 show(`<h2 id="title">${contact?t('Контакты','Байланыш',"Contact"):t('О стадионе','Стадион жөнүндө',"About the stadium")}</h2>
 <p>${contact?(lang==='en'?'Bishkek':'Бишкек')+' • hello@arena.example':t('Бишкек Арена — стадион для футбола, концертов и фестивалей. В учебной схеме четыре сектора по 32 места.','Бишкек Арена — футбол, концерт жана фестивалдар үчүн стадион. Окуу схемасында 32 орундуу төрт сектор бар.',"Bishkek Arena hosts football, concerts and festivals. The demo seating plan has four sections with 32 seats each.")}</p><small>${demo()}</small>`)
}
const cost = (s,id=current) => events[id][5]+({A:0,B:300,C:500,D:200})[s]
const total = () => selected.reduce((n,s)=>n+cost(s[0]),0)
const seatLabel = s => s[0]+' · '+t('Ряд ','Катар ',"Row ")+Math.ceil(+s.slice(1)/8)+' · '+t('Место ','Орун ',"Seat ")+((s.slice(1)-1)%8+1)
function toggleSeat(s){
 selected=selected.includes(s)?selected.filter(x=>x!==s):[...selected,s]
 seats()
}
const blockedSeats=[4,12,19]
function seats(s=sector){
 sector=s
 const zone=z=>button(z+' · '+cost(z),'seats(&quot;'+z+'&quot;)',sector===z?'on':'')
 const taken=orders.filter(o=>o.event===current).flatMap(o=>o.places)
 const cells=Array.from({length:32},(_,i)=>{
  const key=s+(i+1), on=selected.includes(key)
  return (i%8===0?`<small>${i/8+1}</small>`:"")+`<button aria-label="${seatLabel(key)}" aria-pressed="${on}" class="${on?'on':''}" ${taken.includes(key)||blockedSeats.includes(i)?'disabled':''} onclick="toggleSeat('${key}')">${i%8+1}</button>`
 }).join('')
 show(`<h2 id="title">${nameOf(current)}</h2>
 <div class="pitch">${zone('A')}${zone('D')}<span>${events[current][2]===1?t('Поле','Талаа',"Pitch"):t('Сцена','Сахна',"Stage")}</span>${zone('B')}${zone('C')}</div>
 <p>${lang==="en"?"Section":"Сектор"} ${s} · ${cost(s)} ${currency()}</p><small>${t('Ряды 1–4 сверху вниз. Серые места заняты.','Катарлар жогорудан ылдый 1–4. Боз орундар бош эмес.',"Rows 1–4 from top to bottom. Grey seats are taken.")}</small>
 <div class="seats">${cells}</div>
 <div class="row">${selected.map(k=>button(k+' ×',"toggleSeat('"+k+"')",'pill')).join('')}</div>
 <p>${t('Выбрано','Тандалды',"Selected")}: ${selected.length} · ${total()} ${currency()}</p>
 <button class="red" onclick="addSeats()" ${selected.length?'':'disabled'}>${t('В корзину','Себетке','Add to cart')} →</button>`)
}
function logout(){profile=null;save('profile',null);modal.close();render()}
let cart=read('cart') || []
const cartTitle=()=>t('Корзина','Себет','Cart')
function updateCart(){
 const badge=$('#cart span')
 badge.hidden=!cart.length
 badge.textContent=cart.length
 $('#cart').title=cartTitle()
 $('#cart').ariaLabel=cartTitle()+' ('+cart.length+')'
}
function storeCart(){
 save('cart',cart)
 updateCart()
}
function addSeats(){
 cart=cart.filter(x=>x.event!==current)
 for(const seat of selected) cart.push({event:current,seat})
 storeCart()
 basket()
}
function removeSeat(index){
 cart.splice(index,1)
 storeCart()
 basket()
}
function editSeats(id){
 current=id
 selected=cart.filter(x=>x.event===id).map(x=>x.seat)
 seats(selected[0][0])
}
function basket(review=false){
 const title=review?t('Оформление заказа','Буйрутма берүү','Checkout'):cartTitle()
 let html=`<h2 id="title">${title}</h2>`
 if(!cart.length){
  show(html+'<p>'+t('Корзина пуста','Себет бош','Your cart is empty')+'</p>'+button(t('К афише','Афишага','Browse events'),'modal.close()'))
  return
 }
 let sum=0
 for(const id of new Set(cart.map(x=>x.event))){
  html+=`<article><div class="order-art" ${style(id)}></div><h3>${nameOf(id)}</h3><small>${when(id)} · ${year(id)}</small>`
  cart.forEach(({event,seat},index)=>{
   if(event!==id)return
   const amount=cost(seat[0],id)
   sum+=amount
   html+=`<div class="cart-line"><span>${seatLabel(seat)} · ${amount} ${currency()}</span>`
   if(!review)html+=`<button aria-label="${t('Удалить','Өчүрүү','Remove')} ${seatLabel(seat)}" onclick="removeSeat(${index})">×</button>`
   html+='</div>'
  })
  if(!review)html+=button(t('Изменить места','Орундарды өзгөртүү','Change seats'),'editSeats('+id+')','')
  html+='</article>'
 }
 html+=`<h3 class="sum">${t('Итого','Жалпы','Total')}: ${sum} ${currency()}</h3><p>${demo()}</p>`
 html+=review?button(t('Подтвердить заказ','Буйрутманы ырастоо','Confirm order'),'confirmOrder()'):button(t('Оформить заказ','Буйрутма берүү','Checkout'),'checkout()')
 html+=review?button(cartTitle(),'basket()',''):button(t('Продолжить выбор','Тандоону улантуу','Continue browsing'),'modal.close()','')
 show(html)
}
function checkout(){
 if(!profile)return account(false,true)
 basket(true)
}
function confirmOrder(){
 if(!profile||!cart.length)return
 orders=read('orders')||[]
 const free=cart.filter(x=>!orders.some(o=>o.event===x.event&&o.places.includes(x.seat)))
 if(free.length!==cart.length){
  cart=free
  storeCart()
  basket()
  $('#title').after(t('Занятые места удалены','Бош эмес орундар алынды','Unavailable seats removed'))
  return
 }
 let id=Date.now()
 for(const event of new Set(cart.map(x=>x.event))){
  const places=cart.filter(x=>x.event===event).map(x=>x.seat)
  const amount=places.reduce((n,s)=>n+cost(s[0],event),0)
  orders.unshift({event,owner:profile,places,amount,id:id++})
 }
 save('orders',orders)
 if(location.hash.startsWith('#event/'))route()
 cart=[]
 selected=[]
 storeCart()
 list()
}
const homeLabel=()=>t('Афиша','Афиша','Events')
const choose=()=>t('Выбрать места','Орун тандоо','Select seats')
const mine=()=>orders.filter(o=>o.owner===profile)
function detail(i){ location.hash='event/'+i }
function home(){
 modal.close()
 if(location.hash)location.hash=''
 else window.scrollTo(0,0)
}
function eventPlace(i){
 const opera=t('Театр оперы и балета им. А. Малдыбаева','А. Малдыбаев атындагы опера жана балет театры','Maldybaev Opera and Ballet Theatre')
 const youth=t('Театр юного зрителя','Жаш көрүүчүлөр театры','Youth Theatre')
 const drama=t('Русский театр драмы им. Ч. Айтматова','Ч. Айтматов атындагы орус драма театры','Aitmatov Russian Drama Theatre')
 return ({77:opera,78:youth,79:t('НЦДЮ «Сейтек»','«Сейтек» борбору','Seitek Centre'),80:t('Театр «Место Д»','«Место Д» театры','Mesto D Theatre'),81:youth,82:youth,83:opera,84:opera,85:drama,86:drama})[events[i][6]] || venue(i)
}
function browseEvents(n){
 $('#date').value=$('#query').value=''
 filter(n)
 window.addEventListener('hashchange',()=>$('.heading').scrollIntoView(),{once:true})
 home()
}
function zoomArt(i){
 const src=highlight(i)?.file || (events[i][6]?'ticket/'+events[i][6]+'.webp':photos[i]+'.jpg')
 show(`<h2 id="title">${nameOf(i)}</h2><img class="full-art" src="${imageRoot+src}" alt="${nameOf(i)}">`)
}
async function shareEvent(){
 const url=location.href
 try{
  if(navigator.share) return await navigator.share({title:document.title,url})
  await navigator.clipboard.writeText(url)
  $('.share-event span').textContent=t('Ссылка скопирована','Шилтеме көчүрүлдү','Link copied')
 }catch(err){
  if(err.name==='AbortError')return
  show(`<h2 id="title">${t('Скопируйте ссылку','Шилтемени көчүрүңүз','Copy link')}</h2><input readonly value="${url}">`)
  panel.querySelector('input').select()
 }
}
function eventView(i,description){
 const [, ,cat,md,time,price,poster]=events[i]
 const special=highlight(i)
 const date=new Date(year(i)+'-'+md+'T12:00:00')
 const part=key=>date.toLocaleDateString(lang,{[key]:'long'})
 const until=special?.until || ([78,80].includes(poster)?20:null)
 const place=eventPlace(i)
 const address=poster===79?t('ул. Абдумомунова, 197','Абдумомунов көчөсү, 197','197 Abdumomunov St'):poster===80?t('ул. Туголбай Ата, 51а, к2','Туголбай Ата көчөсү, 51а, к2','51a Tugolbay Ata St, bldg 2'):i===22?'':t('Бишкек','Бишкек','Bishkek')
 const query=encodeURIComponent(place+', '+address+', Kyrgyzstan')
 const free=4*(32-blockedSeats.length)-new Set(orders.filter(o=>o.event===i).flatMap(o=>o.places)).size
 const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`
 const pin=icon('M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0')
 const clock=icon('M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l4 2')
 const ticket=icon('M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2')
 const info=poster===79?t('Юрий Аскаров представляет программу «Смеяться разрешается». В коротких сценках о семье, друзьях и случайных встречах главным становится жест, пауза или едва заметная перемена интонации.','Юрий Аскаров «Смеяться разрешается» программасында үй-бүлө жана достор тууралуу күлкүлүү окуяларды көрсөтөт.','Yuri Askarov brings everyday encounters to life through gestures, pauses and comic timing.'):special?.info() || description[cat]
 return `<div class="crumbs"><button onclick="home()">${t('Главная','Башкы бет','Home')}</button> › <button onclick="browseEvents(0)">${homeLabel()}</button> › <button onclick="browseEvents(${cat})">${categories()[cat]}</button> › <strong>${nameOf(i)}</strong></div>
 <div class="event-intro">
 <button class="cover ${special?'landscape':''}" ${style(i)} onclick="zoomArt(${i})" aria-label="${t('Увеличить афишу','Афишаны чоңойтуу','Zoom poster')}"><span>${icon('M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6M7 10h6m-3-3v6')}</span></button>
 <div class="event-meta"><h1>${nameOf(i)}</h1>
 <div>${pin}${place}</div><div>${clock}${t('Продолжительность уточняется','Узактыгы такталууда','Duration to be confirmed')}</div>
 <div>${ticket}${t('Свободных мест','Бош орундар','Available seats')} · ${free}</div>
 <button class="share-event" onclick="shareEvent()">${icon('M12 15V2m-5 5 5-5 5 5M4 11v10h16V11')}<span>${t('Поделиться','Бөлүшүү','Share')}</span></button></div></div>
 <h2>${t('Расписание','Жадыбал','Schedule')}</h2>
 <div class="schedule"><b>${date.getDate()}${until?'–'+until:''}</b><div><strong>${part('month')}</strong><br>${until?year(i):part('weekday')}</div>
 <strong>${time||t('Время уточняется','Убактысы такталууда','Time TBA')}</strong><span>${place}</span>
 <small>${t('от ','','from ')}${price} ${currency()}${lang==='ky'?'дон':''}</small>
 <button onclick="startSeats()" ${free?'':'disabled'}>${t('Купить билет','Билет алуу','Buy ticket')}</button></div>
 <div class="event-info"><div><h2>${t('Описание','Сүрөттөмө','Description')}</h2>
 <p>${nameOf(i)} · ${place}</p><p>${info}</p>
 <details><summary>${t('Подробнее о билетах','Билеттер жөнүндө','Ticket details')}</summary>
 <p>${t('Выберите сектор и места на схеме. Цена указана за одно место.','Схемадан секторду жана орундарды тандаңыз. Баа бир орун үчүн көрсөтүлгөн.','Select a section and seats on the plan. Prices are per seat.')}</p>
 <div class="rates">${['A','B','C','D'].map(z=>`<button onclick="startSeats('${z}')"><b>${z}</b>${cost(z,i)} ${currency()}</button>`).join('')}</div></details><p><small>${demo()}</small></p></div>
 <div><h2>${t('Место проведения','Өтүүчү жер','Venue')}</h2><p>${place}</p>
 <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${query}">${pin}${address||place} ↗</a>
 <iframe title="${place}" loading="lazy" src="https://www.google.com/maps?q=${query}&output=embed"></iframe></div></div>`
}
function route(){
 const match=location.hash.match(/^#event\/(\d+)$/)
 const i=match?Number(match[1]):-1
 const page=$('#event-page')
 $('main').hidden=!!events[i]
 page.hidden=!events[i]
 if(!events[i]){
  document.title='ArenaGo KG — '+homeLabel()
  return
 }
 current=i
 sector='A'
 const description=[
  '',
  t('Приходите заранее, чтобы увидеть разминку команд перед матчем.','Командалардын машыгуусун көрүү үчүн эрте келиңиз.','Arrive early to see the teams warm up.'),
  t('Концертная программа с живым звуком.','Жандуу музыка менен концерттик программа.','A live concert performance.'),
  t('Фестиваль музыки и культуры для всей семьи.','Бүт үй-бүлө үчүн музыка жана маданият фестивалы.','A family festival of music and culture.'),
  t('Представление с музыкой и световыми эффектами.','Музыка жана жарык эффекттери менен шоу.','A show combining music and lighting effects.'),
  t('Театральная постановка. Выберите сектор и места для зрителей.','Театр коюлушу. Секторду жана орундарды тандаңыз.','A stage production. Choose a section and seats.')
 ]
 document.title=nameOf(i)+' — ArenaGo KG'
 page.innerHTML=eventView(i,description)
 window.scrollTo(0,0)
}
function startSeats(z="A"){
 current=Number(location.hash.split("/")[1])
 selected=cart.filter(x=>x.event===current).map(x=>x.seat)
 seats(z)
}
window.addEventListener('hashchange',()=>{modal.close();route()})
function footerView(){
 $('footer').innerHTML=`<section><h3>ArenaGo KG</h3><small>${demo()}</small></section>
 <section>${button(homeLabel(),'home()','')}${button(tickets(),'list()','')}</section>
 <section>${button(t('О стадионе','Стадион жөнүндө','About the stadium'),'info(0)','')}
 ${button(t('Как получить билет','Билет алуу жолу','Getting tickets'),'help()','')}</section>
 <section>${button(t('Контакты','Байланыш','Contact'),'info(1)','')}<small>© 2027 ArenaGo KG</small></section>`
}
function help(){
 show(`<h2 id="title">${tickets()}</h2><p>${t('Откройте событие, выберите сектор и места. Добавьте билеты в корзину и подтвердите учебный заказ. В разделе «Мои билеты» можно сохранить билет в PDF через печать.','Иш-чараны ачып, секторду жана орундарды тандаңыз. Билеттерди себетке кошуп, буйрутманы ырастаңыз. Билетти «Билеттерим» бөлүмүнөн PDF түрүндө сактай аласыз.','Choose an event, section and seats. Add tickets to your cart and confirm the demo order. Use Print in My tickets to save a PDF.')}</p><small>${demo()}</small>`)
}
function account(signup=false,next=false){
 const enter=t('Войти','Кирүү','Sign in'),join=t('Регистрация','Катталуу','Sign up')
 if(profile){
  const history=mine()
  show(`<h2 id="title">${t('Профиль','Профиль','Profile')}</h2><div class="identity"><b id="nickname"></b>
  <p>${t('Заказов','Буйрутмалар','Orders')}: ${history.length} · ${tickets()}: ${history.reduce((n,o)=>n+o.places.length,0)}</p></div>
  ${button(tickets(),'list()')}<h3>${t('История заказов','Буйрутмалар тарыхы','Order history')}</h3>
  ${history.map(o=>`<article>${nameOf(o.event)}<br><small>№ ${o.id} · ${o.amount} ${currency()}</small></article>`).join('')}
  ${button(t('Выйти','Чыгуу','Sign out'),'logout()','')}`)
  $('#nickname').textContent=profile
  return
 }
 const password=t('Пароль','Сырсөз','Password')
 show(`<h2 id="title">${signup?join:enter}</h2>
 <p class="notice">${t('Учебная форма. Используйте вымышленные данные. Вход по нику без проверки пароля.','Окуу формасы. Ойдон чыгарылган маалыматтарды колдонуңуз. Кирүү ник аркылуу, сырсөз текшерилбейт.','Demo only. Use fictional details. Sign-in uses the nickname without verifying a password.')}</p>
 <form id="login" autocomplete="off">
 <label>${t('Никнейм','Ысым','Nickname')}<input name="nick" required pattern="[A-Za-zА-Яа-яЁёҢңӨөҮү0-9_]{2,24}" placeholder="arena_07"></label>
 ${signup?`<label>Email<input type="email" placeholder="demo@example.com" required></label>`:''}
 <label>${password}<input type="password" id="pass" autocomplete="new-password" minlength="6" ${signup?'required':''} placeholder="••••••"></label>
 ${signup?`<label>${t('Повторите пароль','Сырсөздү кайталаңыз','Repeat password')}<input id="repeat" type="password" autocomplete="new-password" required></label>`:''}
 <button class="red">${signup?join:enter}</button></form>
 ${button(signup?enter:join,'account('+!signup+','+next+')','')}`)
 const form=$('#login')
 if(signup)form.oninput=()=>$('#repeat').setCustomValidity($('#pass').value===$('#repeat').value?'':t('Пароли не совпадают','Сырсөздөр дал келбейт','Passwords do not match'))
 form.onsubmit=e=>{
  e.preventDefault()
  profile=form.elements.nick.value.toLowerCase()
  form.reset()
  save('profile',profile)
  render()
  if(next) checkout()
  else {modal.close();account()}
 }
}
function list(){
 orders=read('orders')||[]
 const history=mine()
 show(`<h2 id="title">${tickets()}</h2><small>${demo()}</small>
 ${history.map((o,n)=>`<article><h3>${nameOf(o.event)}</h3><small>${when(o.event)} · ${year(o.event)}</small>
 ${o.places.map((s,j)=>button(seatLabel(s)+'  →','passView('+n+','+j+')','')).join('')}</article>`).join('')}
 ${!profile?button(t('Войти','Кирүү','Sign in'),'account()'):history.length?'':`<p>${t('Пока нет билетов','Азырынча билеттер жок','No tickets yet')}</p>`}
 ${button(homeLabel(),'home()','')}`)
}
function passView(n,j){
 const order=mine()[n],id=order.event,seat=order.places[j]
 const code='DEMO-'+order.id+'-'+seat
 const qr=qrcode(0,'M')
 qr.addData(code)
 qr.make()
 show(`<article class="pass"><b>ARENAGO KG　/　DEMO</b><h2 id="title">${nameOf(id)}</h2>
 ${when(id)} · ${year(id)}<p>${venue(id)}</p><h3>${seatLabel(seat)}</h3>
 <div class="qr">${qr.createSvgTag(4,16)}<br>${code}</div><small>${demo()}</small></article>
 ${button(t('Печать / PDF','Басып чыгаруу / PDF','Print / PDF'),'window.print()')}
 ${button(tickets(),'list()','')}`)
}



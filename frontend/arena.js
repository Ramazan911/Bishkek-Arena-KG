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
const venue = i => events[i][6] ? "Ticket.kg · "+t("Демо","Демо","Demo") : t("Бишкек Арена","Бишкек Арена","Bishkek Arena")
const year = i => events[i][3].startsWith('12-') ? 2026 : 2027
const nameOf = i => t(events[i][0],events[i][1],englishNames[i])
const when = i => {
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

const style = i => events[i][6] ? `style="background-image:url(${imageRoot}ticket/${events[i][6]}.webp);background-position:center"` : `style="background-image:url(${imageRoot}${photos[i]}.jpg);background-position:${positions[i]}"`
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
const featured = [
  {
    "title": "БАҒЖАН ОКТЯБРЬ ВОЗВРАЩАЕТСЯ В БИШКЕК!",

    "file": "ticket/hero4.jpg"
  },
  {
    "title": "Новая эра профессионального бокса",

    "file": "ticket/hero5.jpg"
  },
  {
    "title": "Снежная королева",

    "file": "ticket/hero6.jpg"
  },
  {
    "title": "Северное сияние",

    "file": "ticket/hero7.png"
  }
]
const slideTitle = id => id.title || nameOf(id)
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
  const tile=document.createElement('div')
  tile.className='scene'
  const file=id.file
  tile.style.backgroundImage='url('+imageRoot+file+')'
  tile.classList.add('ticket-banner')
  tile.setAttribute('role','img')
  tile.setAttribute('aria-label',id.title || nameOf(id)+' · '+when(id))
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
 $('#dots').innerHTML=featured.map((id,j)=>`<button aria-label="${slideTitle(id)}" class="${n===j?'on':''}" onclick="banner(${j})"></button>`).join('')
 $('#prev').ariaLabel=t('Предыдущая афиша','Мурунку афиша',"Previous event")
 $('#next').ariaLabel=t('Следующая афиша','Кийинки афиша',"Next event")
 bannerTimer=setInterval(()=>{
  if(!document.hidden && !modal.open && !dragStart && !hero.querySelector(':focus-visible')) step(1)
 },4000)
}
hero.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return

 e.target.setPointerCapture(e.pointerId)
 dragStart={x:e.clientX,y:e.clientY}
}
hero.onpointerup=e=>{
 if(!dragStart||!e.isPrimary)return
 const dx=e.clientX-dragStart.x, dy=e.clientY-dragStart.y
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
 const ids=events.map((e,i)=>i).sort((a,b)=>Number(!!events[b][6])-Number(!!events[a][6])).filter(i=>{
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
 $('footer').innerHTML='© 2027 ArenaGo KG'+button(t('О стадионе','Стадион жөнүндө',"About the stadium"),'info(0)','')+button(t('Контакты','Байланыш',"Contact"),'info(1)','')+
 '<a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram ↗</a><small>'+demo()+'</small>'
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

$('#query').oninput=renderGrid
$('#date').onchange=renderGrid
$('#orders').onclick=list
$('#account').onclick=()=>account()
function info(contact){
 show(`<h2 id="title">${contact?t('Контакты','Байланыш',"Contact"):t('О стадионе','Стадион жөнүндө',"About the stadium")}</h2>
 <p>${contact?(lang==='en'?'Bishkek':'Бишкек')+' • hello@arena.example':t('Бишкек Арена — стадион для футбола, концертов и фестивалей. В учебной схеме четыре сектора по 32 места.','Бишкек Арена — футбол, концерт жана фестивалдар үчүн стадион. Окуу схемасында 32 орундуу төрт сектор бар.',"Bishkek Arena hosts football, concerts and festivals. The demo seating plan has four sections with 32 seats each.")}</p><small>${demo()}</small>`)
}
function detail(i){
 current=i;selected=cart.filter(x=>x.event===i).map(x=>x.seat);sector='A'
 const descriptions=['',t('Футбольный матч под прожекторами арены. Приходите заранее, чтобы увидеть разминку команд.','Аренада футболдук беттеш. Командалардын машыгуусун көрүү үчүн эрте келиңиз.',"Football under the floodlights. Arrive early to watch the teams warm up."),t('Живая музыка на большой сцене под открытым небом.','Ачык асман алдында чоң сахнада жандуу музыка.',"Live music on the open-air stage."),t('Праздничная программа для всей семьи с музыкой и выступлениями артистов.','Музыка жана артисттердин чыгыштары менен үй-бүлөлүк майрам.',"A family festival with music and live performances."),t('Зрелищное представление со световыми эффектами и музыкой.','Жарык эффекттери жана музыка менен коштолгон шоу.',"A spectacular show with lights and music.")]
 show(`<div class="cover ${events[i][6]?'ticket-cover':''}" ${style(i)}></div><h2 id="title">${nameOf(i)}</h2>
 <b>${when(i)} · ${year(i)} · ${venue(i)}</b><p>${events[i][6]?demo():descriptions[events[i][2]]}</p>
 ${button(buy()+' · '+price(events[i][5]),'seats()')}`)
}
const cost = (s,id=current) => events[id][5]+({A:0,B:300,C:500,D:200})[s]
const total = () => selected.reduce((n,s)=>n+cost(s[0]),0)
const seatLabel = s => s[0]+' · '+t('Ряд ','Катар ',"Row ")+Math.ceil(+s.slice(1)/8)+' · '+t('Место ','Орун ',"Seat ")+((s.slice(1)-1)%8+1)
function toggleSeat(s){
 selected=selected.includes(s)?selected.filter(x=>x!==s):[...selected,s]
 seats()
}
function seats(s=sector){
 sector=s
 const zone=z=>button(z,'seats(&quot;'+z+'&quot;)',sector===z?'on':'')
 const taken=orders.filter(o=>o.event===current).flatMap(o=>o.places)
 const cells=Array.from({length:32},(_,i)=>{
  const key=s+(i+1), on=selected.includes(key)
  return `<button aria-label="${seatLabel(key)}" aria-pressed="${on}" class="${on?'on':''}" ${taken.includes(key)||[4,12,19].includes(i)?'disabled':''} onclick="toggleSeat('${key}')">${i%8+1}</button>`
 }).join('')
 show(`<h2 id="title">${nameOf(current)}</h2>
 <div class="pitch">${zone('A')}${zone('D')}<span>${events[current][2]===1?t('Поле','Талаа',"Pitch"):t('Сцена','Сахна',"Stage")}</span>${zone('B')}${zone('C')}</div>
 <p>${lang==="en"?"Section":"Сектор"} ${s} · ${cost(s)} ${currency()}</p><small>${t('Ряды 1–4 сверху вниз. Серые места заняты.','Катарлар жогорудан ылдый 1–4. Боз орундар бош эмес.',"Rows 1–4 from top to bottom. Grey seats are taken.")}</small>
 <div class="seats">${cells}</div>
 <div class="row">${selected.map(k=>button(k+' ×',"toggleSeat('"+k+"')",'pill')).join('')}</div>
 <p>${t('Выбрано','Тандалды',"Selected")}: ${selected.length} · ${total()} ${currency()}</p>
 <button class="red" onclick="addSeats()" ${selected.length?'':'disabled'}>${t('В корзину','Себетке','Add to cart')} →</button>`)
}
function account(signup=false,next=false){
 const enter=t('Войти','Кирүү',"Sign in"), join=t('Регистрация','Катталуу',"Sign up")
 if(profile){
  show(`<h2 id="title">${t('Профиль','Профиль',"Profile")}</h2><p id="nickname"></p>
  ${button(tickets(),'list()')}${button(t('Выйти','Чыгуу',"Sign out"),'logout()','')}`)
  $('#nickname').textContent=profile
  return
 }
 show(`<h2 id="title">${signup?join:enter}</h2>
 <p>${t('Демо-профиль на этом устройстве. Используйте вымышленный ник без пароля.','Бул түзмөктөгү демо-профиль. Сырсөзсүз ойдон чыгарылган атты колдонуңуз.',"Demo profile on this device. Use a fictional nickname without a password.")}</p>
 <form id="login"><label>${t('Никнейм','Ысым',"Nickname")}<input name="nick" required pattern="[A-Za-zА-Яа-яЁёҢңӨөҮү0-9_]{2,24}" placeholder="arena_07" title="2–24: A–Z, А–Я, 0–9, _"></label>
 <button class="red">${signup?join:enter}</button></form>
 ${button(signup?enter:join,'account('+!signup+','+next+')','')}`)
 $('#login').onsubmit=e=>{
  e.preventDefault()
  profile=e.target.nick.value.toLowerCase()
  save('profile',profile);render()
  if(next) checkout();else modal.close()
 }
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
  html+=`<article><h3>${nameOf(id)}</h3><small>${when(id)} · ${year(id)}</small>`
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
 html+=`<h3>${t('Итого','Жалпы','Total')}: ${sum} ${currency()}</h3><p>${demo()}</p>`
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
 cart=[]
 selected=[]
 storeCart()
 list()
}
function list(){
 orders=read('orders')||[]
 const mine=orders.filter(o=>o.owner===profile)
 show(`<h2 id="title">${tickets()}</h2><small>${demo()}</small>
 ${mine.map(o=>`<article><h3>${nameOf(o.event)}</h3>
 ${when(o.event)} · ${year(o.event)} · ${venue(o.event)}<br>№ ${o.id} · ${o.amount} ${currency()}
 <hr>${o.places.map(seatLabel).join('<br>')}</article>`).join('')}
 ${!profile?button(t('Войти','Кирүү',"Sign in"),'account();',''):mine.length?button(t('Печать / PDF','Басып чыгаруу / PDF',"Print / PDF"),'window.print()'):('<p>'+t('Пока нет билетов','Азырынча билеттер жок',"No tickets yet")+'</p>')}
 ${button(t('К афише','Афишага',"Back to events"),'modal.close()','')}`)
}















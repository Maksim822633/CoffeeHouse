"use client"
import {useEffect,useRef,useState} from 'react'
import {ShoppingBag,CalendarDays,Clock3,Plus,Minus,X,Menu,Check,Coffee,MapPin} from 'lucide-react'
const products=[
 ['Капучино',290,'Эспрессо и молоко с густой шелковистой пеной.'],
 ['Латте',320,'Мягкий молочный кофе с тонким слоем пены.'],
 ['Флэт уайт',310,'Двойной эспрессо с тонкой молочной пеной.'],
 ['Айс карамель',390,'Холодный латте со льдом и солёной карамелью.'],
 ['Фисташковый латте',420,'Эспрессо, фисташковый крем и дроблёные орехи.'],
 ['Эспрессо-тоник',360,'Тоник, апельсин, лёд и двойной эспрессо.'],
 ['Круассан',190,'Хрустящий круассан на сливочном масле.'],
 ['Баскский чизкейк',340,'Сливочный чизкейк с карамельной корочкой.']
] as const
const categories=['Всё меню','Классика','Авторские','Десерты']
const sizes=['250 мл','350 мл','450 мл'], milks=['Обычное','Овсяное','Кокосовое']
type Item={i:number,size:number,milk:number,q:number}
const price=(a:Item)=>products[a.i][1]+a.size*50+(a.milk?60:0)
const volume=(i:number,size=0)=>i>5?['85 г','140 г'][i-6]:sizes[size]
const date=(n=0)=>new Date(Date.now()+10800000+86400000*n).toISOString().slice(0,10)
const hours=(day:string)=>Array.from({length:13},(_,i)=>String(i+8).padStart(2,'0')).filter(h=>Date.parse(day+'T'+h+':00:00+03:00')>Date.now())
export default function Home(){
 const [cat,C]=useState(0),[cart,A]=useState<Item[]>([]),[panel,P]=useState(''),[nav,N]=useState(false),[active,S]=useState(0)
 const [item,I]=useState<Item>({i:0,size:0,milk:0,q:1}),[guests,G]=useState(2),[day,D]=useState(''),[hour,H]=useState(''),[table,T]=useState(0),[occupied,O]=useState<number[]|null>(null),[error,E]=useState(''),[busy,B]=useState(false),[receipt,R]=useState(''),[refresh,F]=useState(0)
 const dlg=useRef<HTMLDialogElement>(null)
 const {i,size,milk,q}=item,time=day+'T'+hour
 useEffect(()=>{
 A(JSON.parse(localStorage.coffeeCart||'[]'))
 const scroll=()=>S(document.querySelector('#about')!.getBoundingClientRect().top<innerHeight*.6?2:document.querySelector('#menu')!.getBoundingClientRect().top<180?1:0)
 window.addEventListener('scroll',scroll);return()=>window.removeEventListener('scroll',scroll)
 },[])
 function save(a:Item[]){A(a);localStorage.coffeeCart=JSON.stringify(a)}
 function open(p:string){N(false);E('');P(p);dlg.current?.showModal();dlg.current!.scrollTop=0}
 function book(){const d=date(hours(date()).length?0:1);D(d);H(hours(d)[0]);T(0);O(null);open('Бронирование')}
 useEffect(()=>{
 if(panel!=='Бронирование'||!hour)return
 let valid=true;O(null);T(0)
 fetch('/api?time='+time).then(r=>r.ok?r.json():Promise.reject()).then(o=>{if(valid)O(o)}).catch(()=>{if(valid)E('Не удалось загрузить зал. Попробуйте ещё раз.')})
 return()=>{valid=false}
 },[time,panel,refresh,hour])
 function add(){
 const found=cart.find(a=>a.i===i&&a.size===size&&a.milk===milk)
 save(found?cart.map(a=>a===found?{...a,q:a.q+q}:a):[...cart,item]);open('Корзина')
 }
 const total=cart.reduce((s,a)=>s+price(a)*a.q,0)
 async function submit(form:FormData){
 const booking=panel==='Бронирование'
 B(true);E('')
 try{
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:form.get('name'),...(booking?{table,time,guests}:{items:cart,total})})})
 if(r.status===409){E('Столик уже занят. Выберите другой.');F(refresh+1);return}
 if(!r.ok)throw Error()
 const id=(await r.json()).id.slice(0,6).toUpperCase()
 R(booking?'Столик №'+table+' · '+day.split('-').reverse().join('.')+' в '+hour+':00 МСК · 1 час':'Самовывоз · '+total+' ₽ · №'+id)
 if(!booking)save([])
 open(booking?'Столик забронирован':'Заказ сохранён')
 }catch{E('Проверьте данные и повторите попытку.')}finally{B(false)}
 }
 const step=(v:number,fn:(v:number)=>void)=><div className="step"><button type="button" aria-label="Уменьшить" onClick={()=>fn(v-1)}><Minus/></button>{v}<button type="button" aria-label="Увеличить" onClick={()=>fn(v+1)}><Plus/></button></div>
 const logo=<a href="#home" className="logo"><img src="/favicon.svg" alt=""/>CoffeeHouse</a>
 const reserve=<button className="outline" onClick={book}><CalendarDays/>Забронировать столик</button>
 return <>
 <header><div className="wrap row">{logo}<nav className={nav?'show':''}>{['Главная','Меню','О кофейне'].map((t,j)=><a key={t} className={active===j?'current':''} onClick={()=>N(false)} href={'#'+['home','menu','about'][j]}>{t}</a>)}<button onClick={book}>Бронирование</button></nav>
 <button className="bag" aria-label="Корзина" onClick={()=>open('Корзина')}><ShoppingBag/><span>Корзина</span><b>{cart.reduce((s,a)=>s+a.q,0)}</b></button>
 <button className="toggle" aria-label="Навигация" onClick={()=>N(!nav)}>{nav?<X/>:<Menu/>}</button></div></header>
 <main id="home"><section className="hero" onPointerMove={e=>{if(e.pointerType==='mouse')e.currentTarget.style.setProperty('--shift',(e.clientX/innerWidth-.5)*12+'px')}}>
 <div className="wrap intro"><div className="label">Спешелти кофейня</div>
 <h1>Искусство<br/><em>в каждой чашке</em></h1>
 <p>Кофе свежей обжарки, авторские напитки<br/>и десерты собственного приготовления.</p>
 <div className="actions"><a className="gold" href="#menu"><Coffee/>Смотреть меню</a>{reserve}</div>
 </div></section>
 <section className="wrap section" id="menu"><div className="row filters"><h2>Наше меню</h2><div className="tabs">{categories.map((t,j)=><button key={t} aria-pressed={cat===j} onClick={()=>C(j)}>{t}</button>)}</div></div>
 <div className="grid" key={cat}>{products.map(([name,p],j)=>cat&&cat!==(j<3?1:j<6?2:3)?null:<button key={name} className="card" onPointerMove={e=>{const el=e.currentTarget,r=el.getBoundingClientRect();if(e.pointerType==='mouse')el.style.transform='perspective(850px) rotateY('+((e.clientX-r.left)/r.width-.5)*10+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*10+'deg)'}} onPointerLeave={e=>e.currentTarget.style.transform=''} onClick={()=>{I({i:j,size:0,milk:0,q:1});open('Выбор')}}>
 <div className="photo"><img alt="" src={'/'+j+'.webp'}/></div><div className="info"><h3>{name}</h3><div className="row">{p} ₽ <small>{volume(j)}</small><span className="plus"><Plus/></span></div></div></button>)}</div></section>
 <section id="about" className="wrap section"><img src="/8.webp" alt="Зал с большими окнами"/><div><div className="label">О кофейне</div><h2>В гостях у CoffeeHouse</h2><p>Утром здесь пахнет тёплыми круассанами. К обеду у окна собираются друзья, а за дальними столиками читают и работают. Выберите своё место заранее.</p><p><Clock3/> Ежедневно с 08:00 до 21:00 МСК</p>{reserve}</div></section></main>
 <footer className="wrap row">{logo}<small>Демонстрационная кофейня</small></footer>
 <dialog ref={dlg} onClose={()=>P('')} onClick={e=>{if(e.target===dlg.current&&!busy)dlg.current.close()}} onCancel={e=>{if(busy)e.preventDefault()}}>
 <div className="inside"><button className="close" disabled={busy} aria-label="Закрыть" onClick={()=>dlg.current?.close()}><X/></button>
 {panel==='Выбор'?<><img className="detail" src={'/'+i+'.webp'} alt=""/><h2>{products[i][0]}</h2><p>{products[i][2]}</p>
 {i<6?<><p>Объём</p><div className="tabs">{sizes.map((s,k)=><button key={s} aria-pressed={size===k} onClick={()=>I({...item,size:k})}>{s}</button>)}</div>
 {i!==5&&<><p>Молоко <small>Растительное +60 ₽</small></p><div className="tabs">{milks.map((s,k)=><button key={s} aria-pressed={milk===k} onClick={()=>I({...item,milk:k})}>{s}</button>)}</div></>}</>:<small>{volume(i)}</small>}
 <div className="row bottom">{step(q,v=>I({...item,q:Math.max(1,v)}))}<button className="gold" onClick={add}>В корзину · {price(item)*q} ₽</button></div></>:<h2>{panel}</h2>}
 {panel==='Корзина'&&(cart.length?<>{cart.map((a,k)=><div className="row line" key={k}><img src={'/'+a.i+'.webp'} alt=""/><div>{products[a.i][0]}<small>{volume(a.i,a.size)} {a.i<5&&milks[a.milk]}</small>{price(a)*a.q} ₽</div>{step(a.q,v=>save(cart.map(b=>b===a?{...a,q:v}:b).filter(b=>b.q)))}</div>)}<p className="row">Итого <strong>{total} ₽</strong></p><button className="gold full" onClick={()=>open('Самовывоз')}>Оформить заказ</button></>:<p>Корзина пока пуста</p>)}
 {panel==='Корзина'&&<a href="#menu" className="more" onClick={()=>dlg.current?.close()}>Вернуться в меню</a>}
 {['Бронирование','Самовывоз'].includes(panel)&&<form onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
 {panel==='Бронирование'?<>
 <p>На 1 час · Московское время</p>
 <div className="fields"><label>Дата<input type="date" min={date(hours(date()).length?0:1)} max={date(30)} required value={day} onChange={e=>{D(e.target.value);H(hours(e.target.value)[0]||'');E('')}}/></label>
 <label>Время<select required value={hour} onChange={e=>{H(e.target.value);E('')}}>{hours(day).map(h=><option key={h} value={h}>{h}:00</option>)}</select></label>
 <label>Гости<select value={guests} onChange={e=>{G(+e.target.value);T(0)}}>{[1,2,3,4,5,6].map(g=><option key={g}>{g}</option>)}</select></label></div>
 <div className="room">{[2,2,4,4,6,6].map((cap,k)=><button type="button" key={k} disabled={cap<guests||!occupied||occupied.includes(k+1)} aria-pressed={table===k+1} onClick={()=>{T(k+1);E('')}}>{k+1}</button>)}</div>
 <p>{table?'Столик №'+table:!occupied?'Загрузка…':occupied.filter(n=>[2,2,4,4,6,6][n-1]>=guests).length===[2,2,4,4,6,6].filter(n=>n>=guests).length?'Нет мест. Выберите другое время.':'Выберите доступный столик'}</p></>:<p>К оплате при получении · {total} ₽</p>}
 <label>Ваше имя<input name="name" required maxLength={50} pattern=".*\S.*" placeholder="Имя для заявки"/></label>
 <p><small>Демо. Заявка сохранится на сайте. Кофейня её не получит.</small></p>
 {error&&<p role="alert">{error}</p>}
 <button disabled={busy||(panel==='Бронирование'&&!table)} className="gold full">{busy?'Сохраняем…':panel==='Бронирование'?'Забронировать':'Подтвердить заказ'}</button></form>}
 {['Столик забронирован','Заказ сохранён'].includes(panel)&&<><p>{receipt}</p><button className="gold full" onClick={()=>dlg.current?.close()}><Check/>Готово</button></>}
 </div></dialog></>
}

import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Search, Menu, X, Mouse, Keyboard, Headphones, Gamepad2, ChevronRight, ArrowRight, Star, Plus, Minus, Trash2, Zap, Shield, Truck, RotateCcw, Check, Package, CreditCard, MapPin, User, ChevronDown } from 'lucide-react';

/* ─── FONT + GLOBAL STYLES ─── */
const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Barlow:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,700;1,800;1,900&family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;0,900;1,700;1,800;1,900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);
  return null;
};

const GlobalStyle = () => {
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
      :root {
        --g: #44D62C; --gd: #35aa22; --gdim: rgba(68,214,44,0.10);
        --bg: #0a0a0a; --bg2: #111; --bg3: #1a1a1a; --bg4: #222;
        --w: #fff; --t1: #e8e8e8; --t2: #999; --t3: #555;
        --brd: #2a2a2a; --brd2: #333; --red: #e53e3e;
      }
      html { scroll-behavior: smooth; }
      body { font-family:'Barlow',sans-serif; background:var(--bg); color:var(--t1); overflow-x:hidden; -webkit-font-smoothing:antialiased; }
      a { text-decoration:none; color:inherit; }
      button { font-family:'Barlow',sans-serif; cursor:pointer; }
      input, select, textarea { font-family:'Barlow',sans-serif; }
      @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
      @keyframes fadeIn { from{opacity:0} to{opacity:1} }
      @keyframes gfloat { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-14px) rotate(1deg)} }
      @keyframes mq { from{transform:translateX(0)} to{transform:translateX(-50%)} }
      @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      @keyframes checkPop { 0%{transform:scale(0)} 70%{transform:scale(1.2)} 100%{transform:scale(1)} }
      @keyframes pulseGreen { 0%,100%{box-shadow:0 0 0 0 rgba(68,214,44,.4)} 50%{box-shadow:0 0 0 8px rgba(68,214,44,0)} }
      .page-enter { animation: fadeUp 0.35s ease forwards; }
    `;
    document.head.appendChild(style);
  }, []);
  return null;
};

/* ─── CART CONTEXT ─── */
const CartCtx = createContext();
const useCart = () => useContext(CartCtx);
const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const add = (item) => setCart(c => { const ex = c.find(i => i.id === item.id); return ex ? c.map(i => i.id === item.id ? {...i, qty: i.qty+1} : i) : [...c, {...item, qty:1}]; });
  const remove = (id) => setCart(c => c.filter(i => i.id !== id));
  const change = (id, d) => setCart(c => c.map(i => i.id === id ? {...i, qty: Math.max(1, i.qty+d)} : i));
  const clear = () => setCart([]);
  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s,i) => s + i.qty, 0);
  return <CartCtx.Provider value={{cart, add, remove, change, clear, total, count, drawerOpen, setDrawerOpen}}>{children}</CartCtx.Provider>;
};

/* ─── ORDER CONTEXT ─── */
const OrderCtx = createContext();
const useOrders = () => useContext(OrderCtx);
const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const addOrder = (order) => setOrders(o => [order, ...o]);
  return <OrderCtx.Provider value={{orders, addOrder}}>{children}</OrderCtx.Provider>;
};

/* ─── PRODUCTS ─── */
const PRODUCTS = [
  {id:1,cat:'mice',brand:'RAZER',name:'DeathAdder V3 HyperSpeed',price:8490,badge:'new',stars:5,desc:'Беспроводная мышь. Сенсор Focus Pro 30K DPI, вес 63г.',specs:['30 000 DPI','63г','Wireless','90 ч. батарея']},
  {id:2,cat:'mice',brand:'RAZER',name:'Viper V3 Pro',price:14990,badge:'hot',stars:5,desc:'Симметричная мышь для киберспорта. Оптический переключатель Gen-3.',specs:['35 000 DPI','58г','Dual Wireless','95 ч. батарея']},
  {id:3,cat:'mice',brand:'RAZER',name:'Basilisk V3 X',price:6490,badge:'',stars:4,desc:'Эргономичная мышь с 11 кнопками и точным скроллом.',specs:['18 000 DPI','99г','Wireless','100 ч. батарея']},
  {id:4,cat:'keyboards',brand:'RAZER',name:'BlackWidow V4 Pro',price:18990,badge:'hot',stars:5,desc:'Механическая клавиатура Razer Yellow и беспроводное подключение.',specs:['Razer Yellow','Wireless','Chroma RGB','Display']},
  {id:5,cat:'keyboards',brand:'RAZER',name:'Huntsman V3 Pro',price:22490,badge:'new',stars:5,desc:'Аналоговые оптические переключатели с настройкой точки срабатывания.',specs:['Analog Optical','N-Key Rollover','Chroma RGB','USB-A']},
  {id:6,cat:'keyboards',brand:'RAZER',name:'DeathStalker V2 Pro',price:15990,badge:'',stars:4,desc:'Тонкий беспроводной профиль с оптическими Linear свитчами.',specs:['Optical Linear','Low-profile','Wireless','40 ч. батарея']},
  {id:7,cat:'headsets',brand:'RAZER',name:'BlackShark V2 Pro',price:16490,badge:'new',stars:5,desc:'Беспроводная гарнитура с 50мм TriForce Titanium драйверами.',specs:['50мм TriForce','THX Spatial','Wireless 2.4','70 ч. батарея']},
  {id:8,cat:'headsets',brand:'RAZER',name:'Kraken V4 Pro',price:21990,badge:'hot',stars:5,desc:'OLED-дисплей и HyperSense тактильный фидбэк.',specs:['50мм Drivers','HyperSense','OLED Display','Wireless']},
  {id:9,cat:'headsets',brand:'RAZER',name:'Barracuda X',price:7990,badge:'',stars:4,desc:'Многоплатформенная гарнитура для ПК, PS и Nintendo.',specs:['40мм','Multiplatform','2.4GHz','50 ч. батарея']},
  {id:10,cat:'controllers',brand:'RAZER',name:'Wolverine V2 Chroma',price:11990,badge:'',stars:5,desc:'Профессиональный контроллер для Xbox/PC с Chroma RGB.',specs:['Remappable','Chroma RGB','Mecha-Tactile','Xbox/PC']},
  {id:11,cat:'controllers',brand:'RAZER',name:'Kishi V2 Pro',price:9990,badge:'new',stars:4,desc:'Мобильный геймпад с оптическими кнопками для Android.',specs:['Optical','USB-C','Android','Haptic']},
  {id:12,cat:'controllers',brand:'RAZER',name:'Raion Fightpad',price:8490,badge:'',stars:4,desc:'Файтинг-контроллер для PlayStation 4/5.',specs:['D-Pad','PS4/PS5','Macro','Touchpad']},
];

const EMOJIS = {mice:'🖱️', keyboards:'⌨️', headsets:'🎧', controllers:'🎮'};

/* ─── SHARED UI ─── */
const SLabel = ({children}) => <p style={{fontSize:'11px',fontWeight:700,letterSpacing:'4px',textTransform:'uppercase',color:'var(--g)',marginBottom:'10px'}}>{children}</p>;
const STitle = ({children, size='clamp(34px,5vw,64px)', style={}}) => <h2 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:size,fontWeight:900,textTransform:'uppercase',color:'var(--w)',lineHeight:1,...style}}>{children}</h2>;
const GreenSpan = ({children}) => <span style={{color:'var(--g)'}}>{children}</span>;

const BtnGreen = ({children, onClick, style={}, disabled=false}) => (
  <button onClick={onClick} disabled={disabled} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:'8px',fontFamily:"'Barlow Condensed',sans-serif",fontSize:'15px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:disabled?'#666':'#000',background:disabled?'var(--bg4)':'var(--g)',border:'none',padding:'13px 32px',transition:'all .2s',opacity:disabled?.6:1,...style}}
    onMouseEnter={e=>{if(!disabled)e.currentTarget.style.background='#55f03b';}}
    onMouseLeave={e=>{if(!disabled)e.currentTarget.style.background='var(--g)';}}>{children}</button>
);

const BtnOutline = ({children, onClick, green=false, style={}}) => (
  <button onClick={onClick} style={{display:'inline-flex',alignItems:'center',gap:'8px',fontFamily:"'Barlow Condensed',sans-serif",fontSize:'14px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:green?'var(--g)':'var(--w)',background:'transparent',border:`1px solid ${green?'var(--g)':'var(--brd2)'}`,padding:'11px 28px',transition:'all .2s',...style}}
    onMouseEnter={e=>{e.currentTarget.style.background=green?'var(--g)':'rgba(255,255,255,.05)';if(green)e.currentTarget.style.color='#000';}}
    onMouseLeave={e=>{e.currentTarget.style.background='transparent';if(green)e.currentTarget.style.color='var(--g)';}}>{children}</button>
);

/* ─── ADD TO CART BUTTON ─── */
const AddToCartBtn = ({ product }) => {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const handleClick = (e) => { e.stopPropagation(); add(product); setAdded(true); setTimeout(() => setAdded(false), 1500); };
  return (
    <button onClick={handleClick} style={{fontSize:'11px',fontWeight:700,letterSpacing:'1.5px',textTransform:'uppercase',color:'#000',background:added?'#fff':'var(--g)',border:'none',padding:'9px 14px',transition:'all .25s',whiteSpace:'nowrap',display:'flex',alignItems:'center',gap:'6px'}}>
      {added ? <><Check size={11}/>Добавлено</> : <>+ Купить</>}
    </button>
  );
};

/* ─── PRODUCT CARD ─── */
const ProductCard = ({ p, onClick }) => {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} onClick={()=>onClick&&onClick(p)}
      style={{background:hov?'var(--bg3)':'var(--bg2)',display:'flex',flexDirection:'column',cursor:'pointer',transition:'background .25s',position:'relative'}}>
      <div style={{height:'200px',display:'flex',alignItems:'center',justifyContent:'center',background:'#0d0d0d',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at center,rgba(68,214,44,.07) 0%,transparent 70%)',opacity:hov?1:0,transition:'opacity .35s'}}/>
        <span style={{fontSize:'72px',transition:'transform .35s',transform:hov?'scale(1.1) translateY(-4px)':'scale(1)'}}>{EMOJIS[p.cat]}</span>
        {p.badge&&<span style={{position:'absolute',top:'14px',left:'14px',fontSize:'10px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',padding:'4px 10px',background:p.badge==='hot'?'#e53e3e':'var(--g)',color:p.badge==='hot'?'#fff':'#000'}}>{p.badge==='hot'?'Хит':'Новинка'}</span>}
      </div>
      <div style={{padding:'20px 22px 22px',flex:1,display:'flex',flexDirection:'column',borderTop:'1px solid var(--brd)'}}>
        <p style={{fontSize:'10px',fontWeight:700,letterSpacing:'3px',textTransform:'uppercase',color:'var(--g)',marginBottom:'5px'}}>{p.brand}</p>
        <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'19px',fontWeight:700,textTransform:'uppercase',color:'var(--w)',marginBottom:'5px'}}>{p.name}</p>
        <div style={{display:'flex',gap:'2px',marginBottom:'8px'}}>{[...Array(5)].map((_,i)=><Star key={i} size={11} fill={i<p.stars?'#fbbf24':'none'} color={i<p.stars?'#fbbf24':'#555'}/>)}</div>
        <p style={{fontSize:'13px',color:'var(--t2)',lineHeight:1.6,flex:1,marginBottom:'16px'}}>{p.desc}</p>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'8px'}}>
          <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'26px',fontWeight:900,color:'var(--w)'}}>{p.price.toLocaleString('ru')} ₽</span>
          <AddToCartBtn product={p}/>
        </div>
      </div>
    </div>
  );
};

/* ─── MARQUEE ─── */
const Marquee = () => {
  const items = ['NEXUS GEAR','GAMING MICE','KEYBOARDS','HEADSETS','CONTROLLERS','CHROMA RGB','FOR GAMERS','BY GAMERS'];
  return (
    <div style={{background:'var(--bg2)',borderTop:'1px solid var(--brd)',borderBottom:'1px solid var(--brd)',overflow:'hidden',padding:'16px 0'}}>
      <div style={{display:'flex',animation:'mq 24s linear infinite',whiteSpace:'nowrap'}}>
        {[...items,...items].map((t,i)=>(
          <span key={i} style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'12px',fontWeight:700,letterSpacing:'4px',textTransform:'uppercase',color:'var(--t3)',padding:'0 40px',flexShrink:0,display:'flex',alignItems:'center',gap:'40px'}}>
            {t}<span style={{fontSize:'6px',color:'var(--g)'}}>◆</span>
          </span>
        ))}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   CART DRAWER
═══════════════════════════════════════════════════════ */
const CartDrawer = () => {
  const { cart, remove, change, total, count, drawerOpen, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  return (
    <>
      {drawerOpen&&<div onClick={()=>setDrawerOpen(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.6)',backdropFilter:'blur(4px)',zIndex:998}}/>}
      <div style={{position:'fixed',top:0,right:0,bottom:0,width:'420px',background:'var(--bg2)',borderLeft:'1px solid var(--brd)',zIndex:999,transform:drawerOpen?'translateX(0)':'translateX(100%)',transition:'transform .35s cubic-bezier(.4,0,.2,1)',display:'flex',flexDirection:'column'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 28px',borderBottom:'1px solid var(--brd)'}}>
          <div>
            <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'22px',fontWeight:900,textTransform:'uppercase',color:'var(--w)'}}>Корзина</p>
            <p style={{fontSize:'12px',color:'var(--t2)',marginTop:'2px'}}>{count} товаров</p>
          </div>
          <button onClick={()=>setDrawerOpen(false)} style={{background:'none',border:'none',color:'var(--t2)',padding:'4px'}}><X size={22}/></button>
        </div>
        <div style={{flex:1,overflowY:'auto'}}>
          {cart.length===0 ? (
            <div style={{textAlign:'center',padding:'80px 40px'}}>
              <ShoppingCart size={48} color='var(--t3)' style={{margin:'0 auto 16px',display:'block'}}/>
              <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'22px',fontWeight:800,textTransform:'uppercase',color:'var(--t3)'}}>Корзина пуста</p>
            </div>
          ) : cart.map(item=>(
            <div key={item.id} style={{display:'grid',gridTemplateColumns:'72px 1fr',gap:'16px',alignItems:'center',padding:'16px 28px',borderBottom:'1px solid var(--brd)'}}>
              <div style={{height:'64px',background:'var(--bg)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'32px'}}>{EMOJIS[item.cat]}</div>
              <div>
                <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'16px',fontWeight:700,textTransform:'uppercase',color:'var(--w)',marginBottom:'2px'}}>{item.name}</p>
                <p style={{fontSize:'12px',color:'var(--g)',marginBottom:'10px'}}>{item.price.toLocaleString('ru')} ₽ / шт.</p>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                    <button onClick={()=>change(item.id,-1)} style={{width:'26px',height:'26px',background:'none',border:'1px solid var(--brd2)',color:'var(--w)',display:'flex',alignItems:'center',justifyContent:'center'}}><Minus size={12}/></button>
                    <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'17px',fontWeight:700,minWidth:'20px',textAlign:'center'}}>{item.qty}</span>
                    <button onClick={()=>change(item.id,+1)} style={{width:'26px',height:'26px',background:'none',border:'1px solid var(--brd2)',color:'var(--w)',display:'flex',alignItems:'center',justifyContent:'center'}}><Plus size={12}/></button>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                    <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'18px',fontWeight:800}}>{(item.price*item.qty).toLocaleString('ru')} ₽</span>
                    <button onClick={()=>remove(item.id)} style={{background:'none',border:'none',color:'var(--t3)',padding:'2px'}}><Trash2 size={14}/></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        {cart.length>0&&(
          <div style={{padding:'24px 28px',borderTop:'1px solid var(--brd)'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:'16px'}}>
              <span style={{fontSize:'15px',color:'var(--t2)',fontWeight:600}}>Итого</span>
              <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'28px',fontWeight:900,color:'var(--g)'}}>{total.toLocaleString('ru')} ₽</span>
            </div>
            <BtnGreen style={{width:'100%',fontSize:'17px',padding:'15px'}} onClick={()=>{setDrawerOpen(false);navigate('/checkout');}}>Оформить заказ</BtnGreen>
          </div>
        )}
      </div>
    </>
  );
};

/* ═══════════════════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════════════════ */
const Navbar = () => {
  const { count, setDrawerOpen } = useCart();
  const location = useLocation();
  const links = [{to:'/',l:'Главная'},{to:'/catalog',l:'Каталог'},{to:'/about',l:'О нас'},{to:'/support',l:'Поддержка'},{to:'/orders',l:'Мои заказы'}];
  return (
    <nav style={{position:'fixed',inset:'0 0 auto 0',height:'64px',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 48px',background:'rgba(10,10,10,.96)',borderBottom:'1px solid var(--brd)',backdropFilter:'blur(12px)',zIndex:997}}>
      <Link to="/" style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:'22px',letterSpacing:'3px',textTransform:'uppercase',color:'var(--w)',display:'flex',alignItems:'center',gap:'7px',userSelect:'none'}}>
        <span style={{color:'var(--g)',fontSize:'26px',lineHeight:1}}>◆</span>NEXUS&nbsp;GEAR
      </Link>
      <div style={{display:'flex',gap:'2px'}}>
        {links.map(l=>{
          const isActive = l.to==='/' ? location.pathname==='/' : location.pathname.startsWith(l.to);
          return (
            <NavLink key={l.to} to={l.to} end={l.to==='/'} style={({isActive:a})=>({fontSize:'13px',fontWeight:600,letterSpacing:'1.5px',textTransform:'uppercase',color:a?'var(--g)':'var(--t2)',padding:'8px 14px',borderBottom:`2px solid ${a?'var(--g)':'transparent'}`,transition:'color .2s,border-color .2s'})}>{l.l}</NavLink>
          );
        })}
      </div>
      <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
        <button style={{background:'none',border:'none',color:'var(--t2)',padding:'8px'}}><Search size={18}/></button>
        <button onClick={()=>setDrawerOpen(true)} style={{position:'relative',background:'none',border:'1px solid var(--brd2)',color:'var(--w)',padding:'8px 18px',display:'flex',alignItems:'center',gap:'8px',fontSize:'13px',fontWeight:600,letterSpacing:'1px',textTransform:'uppercase',transition:'all .2s'}}
          onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--g)';e.currentTarget.style.background='var(--gdim)';}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--brd2)';e.currentTarget.style.background='none';}}>
          <ShoppingCart size={16}/>Корзина
          {count>0&&<span style={{position:'absolute',top:'-8px',right:'-8px',width:'18px',height:'18px',background:'var(--g)',color:'#000',borderRadius:'50%',fontSize:'10px',fontWeight:800,display:'flex',alignItems:'center',justifyContent:'center'}}>{count}</span>}
        </button>
      </div>
    </nav>
  );
};

/* ═══════════════════════════════════════════════════════
   CHECKOUT PAGE — multi-step with AI backend
═══════════════════════════════════════════════════════ */
const DELIVERY_OPTIONS = [
  {id:'standard',label:'Стандартная доставка',desc:'3–7 рабочих дней',price:0},
  {id:'express',label:'Экспресс доставка',desc:'1–2 рабочих дня',price:490},
  {id:'pickup',label:'Самовывоз',desc:'Москва, ул. Арбат 15',price:0},
];
const PAY_OPTIONS = [
  {id:'card',label:'Банковская карта',icon:'💳'},
  {id:'sbp',label:'СБП (Система быстрых платежей)',icon:'⚡'},
  {id:'cash',label:'Наличными при получении',icon:'💵'},
];

const Checkout = () => {
  const { cart, total, clear } = useCart();
  const { addOrder } = useOrders();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=contact, 2=delivery, 3=payment, 4=confirm, 5=success
  const [aiStatus, setAiStatus] = useState(''); // AI processing message
  const [aiLoading, setAiLoading] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    firstName:'', lastName:'', email:'', phone:'',
    city:'', address:'', apartment:'', zip:'',
    delivery:'standard', payment:'card',
    cardNumber:'', cardExpiry:'', cardCVC:'', cardName:'',
    comment:'',
  });

  const set = k => e => setForm(f=>({...f,[k]:e.target.value}));

  const deliveryCost = DELIVERY_OPTIONS.find(d=>d.id===form.delivery)?.price || 0;
  const orderTotal = total + deliveryCost;

  // Validate step fields
  const validate = () => {
    const e = {};
    if(step===1){
      if(!form.firstName.trim()) e.firstName='Введите имя';
      if(!form.lastName.trim()) e.lastName='Введите фамилию';
      if(!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email='Введите корректный email';
      if(!form.phone.match(/^\+?[\d\s\-()]{10,}$/)) e.phone='Введите корректный телефон';
    }
    if(step===2){
      if(form.delivery!=='pickup'){
        if(!form.city.trim()) e.city='Введите город';
        if(!form.address.trim()) e.address='Введите адрес';
      }
    }
    if(step===3 && form.payment==='card'){
      if(!form.cardNumber.replace(/\s/g,'').match(/^\d{16}$/)) e.cardNumber='Введите 16 цифр номера карты';
      if(!form.cardExpiry.match(/^\d{2}\/\d{2}$/)) e.cardExpiry='Формат MM/YY';
      if(!form.cardCVC.match(/^\d{3,4}$/)) e.cardCVC='3–4 цифры';
      if(!form.cardName.trim()) e.cardName='Введите имя на карте';
    }
    setErrors(e);
    return Object.keys(e).length===0;
  };

  // AI-powered order processing via Anthropic API
  const processWithAI = async () => {
    setAiLoading(true);
    setAiStatus('Проверяем данные заказа...');
    const id = 'NG-' + Date.now().toString(36).toUpperCase();
    setOrderId(id);

    const orderData = {
      orderId: id,
      customer: { firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone },
      delivery: { type: form.delivery, city: form.city, address: form.address, apartment: form.apartment },
      payment: form.payment,
      items: cart.map(i=>({name:i.name, qty:i.qty, price:i.price})),
      subtotal: total,
      deliveryCost,
      total: orderTotal,
    };

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          model:'claude-sonnet-4-20250514',
          max_tokens:1000,
          system: `Ты — умная система обработки заказов интернет-магазина NEXUS GEAR (игровое оборудование). Отвечай ТОЛЬКО в формате JSON без markdown.
Проанализируй заказ и верни JSON с полями:
- status: "approved" | "review" | "flagged"
- estimatedDelivery: строка с датой/периодом доставки на русском
- confirmMessage: короткое дружелюбное сообщение подтверждения для покупателя (2 предложения)
- processingNote: внутренняя заметка о заказе
- discount: число (0 если нет скидки, иначе сумма скидки в рублях — например 500 если есть промо для email @gmail.com)
- bonusPoints: число бонусных баллов (обычно 1% от суммы, округли)`,
          messages:[{role:'user',content:`Обработай заказ: ${JSON.stringify(orderData)}`}],
        }),
      });

      const data = await res.json();
      const text = data.content?.[0]?.text || '{}';

      let parsed;
      try { parsed = JSON.parse(text); }
      catch { parsed = {status:'approved', estimatedDelivery:'3–7 рабочих дней', confirmMessage:`Спасибо за заказ, ${form.firstName}! Мы свяжемся с вами в ближайшее время.`, processingNote:'', discount:0, bonusPoints:Math.round(orderTotal*0.01)}; }

      setAiStatus('Заказ подтверждён ✓');
      setAiLoading(false);

      const savedOrder = {
        id, date: new Date().toISOString(), status: 'confirmed',
        items: cart.map(i=>({...i})),
        form: {...form}, deliveryCost, total: orderTotal - (parsed.discount||0),
        estimatedDelivery: parsed.estimatedDelivery,
        confirmMessage: parsed.confirmMessage,
        bonusPoints: parsed.bonusPoints || 0,
        discount: parsed.discount || 0,
        aiStatus: parsed.status,
      };
      addOrder(savedOrder);
      clear();
      setStep(5);
    } catch(err) {
      setAiStatus('Ошибка соединения');
      setAiLoading(false);
      // fallback: confirm anyway
      const saved = {
        id, date: new Date().toISOString(), status:'confirmed',
        items:[...cart], form:{...form}, deliveryCost, total:orderTotal,
        estimatedDelivery: DELIVERY_OPTIONS.find(d=>d.id===form.delivery)?.desc||'',
        confirmMessage:`Спасибо за заказ, ${form.firstName}! Подтверждение отправлено на ${form.email}.`,
        bonusPoints: Math.round(orderTotal*0.01), discount:0, aiStatus:'approved',
      };
      addOrder(saved);
      clear();
      setStep(5);
    }
  };

  const nextStep = () => { if(validate()) { if(step===4) processWithAI(); else setStep(s=>s+1); } };

  if(cart.length===0 && step<5) return (
    <div className="page-enter" style={{paddingTop:'64px',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:'20px'}}>
      <ShoppingCart size={64} color='var(--t3)'/>
      <STitle size="36px">Корзина пуста</STitle>
      <BtnGreen onClick={()=>navigate('/catalog')}>Перейти в каталог</BtnGreen>
    </div>
  );

  // INPUT style factory
  const inp = (hasErr) => ({background:'var(--bg3)',border:`1px solid ${hasErr?'var(--red)':'var(--brd2)'}`,color:'var(--w)',padding:'12px 16px',fontSize:'15px',width:'100%',outline:'none',transition:'border-color .2s',fontFamily:"'Barlow',sans-serif"});
  const labelS = {fontSize:'11px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t2)',display:'block',marginBottom:'6px'};
  const errS = {fontSize:'12px',color:'var(--red)',marginTop:'4px'};

  // STEP INDICATOR
  const STEPS = ['Контакты','Доставка','Оплата','Подтверждение'];

  return (
    <div className="page-enter" style={{paddingTop:'64px',minHeight:'100vh',background:'var(--bg)'}}>
      {step < 5 && (
        <div style={{borderBottom:'1px solid var(--brd)',padding:'28px 60px',display:'flex',alignItems:'center',gap:'0'}}>
          {STEPS.map((s,i)=>{
            const n = i+1;
            const done = step > n;
            const active = step === n;
            return (
              <React.Fragment key={s}>
                <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                  <div style={{width:'28px',height:'28px',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'12px',fontWeight:800,background:done?'var(--g)':active?'var(--bg)':'var(--bg4)',border:`2px solid ${done||active?'var(--g)':'var(--brd2)'}`,color:done?'#000':active?'var(--g)':'var(--t3)',flexShrink:0,transition:'all .3s'}}>
                    {done ? <Check size={14}/> : n}
                  </div>
                  <span style={{fontSize:'13px',fontWeight:600,color:active?'var(--w)':done?'var(--g)':'var(--t3)',textTransform:'uppercase',letterSpacing:'1px'}}>{s}</span>
                </div>
                {i<STEPS.length-1 && <div style={{flex:1,height:'1px',background:done?'var(--g)':'var(--brd)',margin:'0 16px',transition:'background .3s'}}/>}
              </React.Fragment>
            );
          })}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'1fr 380px',gap:'0',maxWidth:'1200px',margin:'0 auto',padding:'48px 60px',gap:'48px',alignItems:'start'}}>

        {step<5 && (
        <div>

          {/* STEP 1: CONTACTS */}
          {step===1 && (
            <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>
              <div><SLabel>Шаг 1</SLabel><STitle size="clamp(28px,3vw,44px)">Контактные <GreenSpan>данные</GreenSpan></STitle></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'16px'}}>
                <div>
                  <label style={labelS}>Имя *</label>
                  <input style={inp(errors.firstName)} value={form.firstName} onChange={set('firstName')} placeholder="Алексей"/>
                  {errors.firstName&&<p style={errS}>{errors.firstName}</p>}
                </div>
                <div>
                  <label style={labelS}>Фамилия *</label>
                  <input style={inp(errors.lastName)} value={form.lastName} onChange={set('lastName')} placeholder="Петров"/>
                  {errors.lastName&&<p style={errS}>{errors.lastName}</p>}
                </div>
              </div>
              <div>
                <label style={labelS}>Email *</label>
                <input style={inp(errors.email)} value={form.email} onChange={set('email')} type="email" placeholder="alex@example.com"/>
                {errors.email&&<p style={errS}>{errors.email}</p>}
              </div>
              <div>
                <label style={labelS}>Телефон *</label>
                <input style={inp(errors.phone)} value={form.phone} onChange={set('phone')} type="tel" placeholder="+7 (999) 123-45-67"/>
                {errors.phone&&<p style={errS}>{errors.phone}</p>}
              </div>
              <div>
                <label style={labelS}>Комментарий к заказу</label>
                <textarea style={{...inp(false),height:'80px',resize:'none'}} value={form.comment} onChange={set('comment')} placeholder="Позвоните за час до доставки..."/>
              </div>
            </div>
          )}

          {/* STEP 2: DELIVERY */}
          {step===2 && (
            <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>
              <div><SLabel>Шаг 2</SLabel><STitle size="clamp(28px,3vw,44px)">Способ <GreenSpan>доставки</GreenSpan></STitle></div>
              <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
                {DELIVERY_OPTIONS.map(d=>(
                  <label key={d.id} style={{display:'flex',alignItems:'center',gap:'16px',padding:'18px 20px',background:form.delivery===d.id?'rgba(68,214,44,.06)':'var(--bg2)',border:`1px solid ${form.delivery===d.id?'var(--g)':'var(--brd2)'}`,cursor:'pointer',transition:'all .2s'}}>
                    <input type="radio" name="delivery" value={d.id} checked={form.delivery===d.id} onChange={set('delivery')} style={{accentColor:'var(--g)',width:'16px',height:'16px'}}/>
                    <div style={{flex:1}}>
                      <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'17px',fontWeight:700,textTransform:'uppercase',color:'var(--w)',marginBottom:'2px'}}>{d.label}</p>
                      <p style={{fontSize:'13px',color:'var(--t2)'}}>{d.desc}</p>
                    </div>
                    <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'18px',fontWeight:800,color:d.price===0?'var(--g)':'var(--w)'}}>{d.price===0?'Бесплатно':`${d.price} ₽`}</span>
                  </label>
                ))}
              </div>
              {form.delivery!=='pickup' && (
                <div style={{display:'flex',flexDirection:'column',gap:'16px',padding:'20px',background:'var(--bg2)',border:'1px solid var(--brd)'}}>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'16px'}}>
                    <div>
                      <label style={labelS}>Город *</label>
                      <input style={inp(errors.city)} value={form.city} onChange={set('city')} placeholder="Москва"/>
                      {errors.city&&<p style={errS}>{errors.city}</p>}
                    </div>
                    <div>
                      <label style={labelS}>Индекс</label>
                      <input style={inp(false)} value={form.zip} onChange={set('zip')} placeholder="123456"/>
                    </div>
                  </div>
                  <div>
                    <label style={labelS}>Улица, дом *</label>
                    <input style={inp(errors.address)} value={form.address} onChange={set('address')} placeholder="ул. Ленина, д. 5"/>
                    {errors.address&&<p style={errS}>{errors.address}</p>}
                  </div>
                  <div>
                    <label style={labelS}>Квартира / офис</label>
                    <input style={inp(false)} value={form.apartment} onChange={set('apartment')} placeholder="Кв. 42"/>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: PAYMENT */}
          {step===3 && (
            <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>
              <div><SLabel>Шаг 3</SLabel><STitle size="clamp(28px,3vw,44px)">Способ <GreenSpan>оплаты</GreenSpan></STitle></div>
              <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
                {PAY_OPTIONS.map(p=>(
                  <label key={p.id} style={{display:'flex',alignItems:'center',gap:'16px',padding:'16px 20px',background:form.payment===p.id?'rgba(68,214,44,.06)':'var(--bg2)',border:`1px solid ${form.payment===p.id?'var(--g)':'var(--brd2)'}`,cursor:'pointer',transition:'all .2s'}}>
                    <input type="radio" name="payment" value={p.id} checked={form.payment===p.id} onChange={set('payment')} style={{accentColor:'var(--g)',width:'16px',height:'16px'}}/>
                    <span style={{fontSize:'22px'}}>{p.icon}</span>
                    <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'17px',fontWeight:700,textTransform:'uppercase',color:'var(--w)'}}>{p.label}</span>
                  </label>
                ))}
              </div>
              {form.payment==='card' && (
                <div style={{display:'flex',flexDirection:'column',gap:'16px',padding:'20px',background:'var(--bg2)',border:'1px solid var(--brd)'}}>
                  <div>
                    <label style={labelS}>Номер карты *</label>
                    <input style={inp(errors.cardNumber)} value={form.cardNumber} onChange={e=>{const v=e.target.value.replace(/\D/g,'').substring(0,16);const f=v.match(/.{1,4}/g)?.join(' ')||v;setForm(x=>({...x,cardNumber:f}));}} placeholder="0000 0000 0000 0000"/>
                    {errors.cardNumber&&<p style={errS}>{errors.cardNumber}</p>}
                  </div>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:'16px'}}>
                    <div>
                      <label style={labelS}>Срок *</label>
                      <input style={inp(errors.cardExpiry)} value={form.cardExpiry} onChange={e=>{let v=e.target.value.replace(/\D/g,'');if(v.length>=2)v=v.substring(0,2)+'/'+v.substring(2,4);setForm(x=>({...x,cardExpiry:v}));}} placeholder="MM/YY" maxLength={5}/>
                      {errors.cardExpiry&&<p style={errS}>{errors.cardExpiry}</p>}
                    </div>
                    <div>
                      <label style={labelS}>CVV *</label>
                      <input style={inp(errors.cardCVC)} value={form.cardCVC} onChange={e=>setForm(x=>({...x,cardCVC:e.target.value.replace(/\D/g,'').substring(0,4)}))} placeholder="123" maxLength={4} type="password"/>
                      {errors.cardCVC&&<p style={errS}>{errors.cardCVC}</p>}
                    </div>
                    <div>
                      <label style={labelS}>Имя на карте *</label>
                      <input style={inp(errors.cardName)} value={form.cardName} onChange={set('cardName')} placeholder="ALEXEY PETROV"/>
                      {errors.cardName&&<p style={errS}>{errors.cardName}</p>}
                    </div>
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'8px',padding:'10px 14px',background:'rgba(68,214,44,.06)',border:'1px solid rgba(68,214,44,.2)'}}>
                    <Shield size={14} color='var(--g)'/>
                    <p style={{fontSize:'12px',color:'var(--t2)'}}>Данные карты защищены шифрованием SSL. Мы не храним данные карт.</p>
                  </div>
                </div>
              )}
              {form.payment==='sbp' && (
                <div style={{padding:'24px',background:'var(--bg2)',border:'1px solid var(--brd)',textAlign:'center'}}>
                  <p style={{fontSize:'48px',marginBottom:'12px'}}>⚡</p>
                  <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'18px',fontWeight:700,color:'var(--w)',marginBottom:'8px'}}>После подтверждения заказа вы получите QR-код для оплаты через СБП</p>
                  <p style={{fontSize:'13px',color:'var(--t2)'}}>Поддерживаются все банки РФ</p>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: REVIEW */}
          {step===4 && (
            <div style={{display:'flex',flexDirection:'column',gap:'24px'}}>
              <div><SLabel>Шаг 4</SLabel><STitle size="clamp(28px,3vw,44px)">Подтверждение <GreenSpan>заказа</GreenSpan></STitle></div>
              {[
                {icon:<User size={16}/>, title:'Получатель', lines:[`${form.firstName} ${form.lastName}`, form.email, form.phone]},
                {icon:<MapPin size={16}/>, title:'Доставка', lines:[DELIVERY_OPTIONS.find(d=>d.id===form.delivery)?.label, form.delivery==='pickup'?'Самовывоз из офиса':form.city&&`${form.city}, ${form.address}${form.apartment?', кв.'+form.apartment:''}`, DELIVERY_OPTIONS.find(d=>d.id===form.delivery)?.desc]},
                {icon:<CreditCard size={16}/>, title:'Оплата', lines:[PAY_OPTIONS.find(p=>p.id===form.payment)?.label, form.payment==='card'&&form.cardNumber?`Карта ****${form.cardNumber.replace(/\s/g,'').slice(-4)}`:'']},
              ].map(({icon,title,lines})=>(
                <div key={title} style={{background:'var(--bg2)',border:'1px solid var(--brd)',padding:'18px 22px',display:'flex',gap:'14px'}}>
                  <div style={{color:'var(--g)',marginTop:'2px',flexShrink:0}}>{icon}</div>
                  <div>
                    <p style={{fontSize:'11px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--g)',marginBottom:'6px'}}>{title}</p>
                    {lines.filter(Boolean).map((l,i)=><p key={i} style={{fontSize:'14px',color:i===0?'var(--w)':'var(--t2)',fontWeight:i===0?600:400,marginBottom:'2px'}}>{l}</p>)}
                  </div>
                </div>
              ))}
              {form.comment&&(
                <div style={{background:'var(--bg2)',border:'1px solid var(--brd)',padding:'16px 22px'}}>
                  <p style={{fontSize:'11px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t2)',marginBottom:'6px'}}>Комментарий</p>
                  <p style={{fontSize:'14px',color:'var(--t1)'}}>{form.comment}</p>
                </div>
              )}
            </div>
          )}

          {/* NAVIGATION BUTTONS */}
          <div style={{display:'flex',justifyContent:'space-between',marginTop:'32px'}}>
            {step>1 ? <BtnOutline onClick={()=>setStep(s=>s-1)}>← Назад</BtnOutline> : <div/>}
            <BtnGreen onClick={nextStep} disabled={aiLoading} style={{minWidth:'200px'}}>
              {aiLoading ? (
                <><span style={{width:'16px',height:'16px',border:'2px solid #000',borderTopColor:'transparent',borderRadius:'50%',animation:'spin .8s linear infinite',display:'inline-block'}}/>{aiStatus}</>
              ) : step===4 ? 'Оформить заказ ✓' : 'Продолжить →'}
            </BtnGreen>
          </div>
        </div>
        )}

        {/* SUCCESS STATE */}
        {step===5 && (
          <div style={{textAlign:'center',padding:'60px 40px',gridColumn:'1'}}>
            <div style={{width:'80px',height:'80px',background:'var(--g)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 24px',animation:'checkPop .5s cubic-bezier(0.34,1.56,0.64,1) forwards'}}>
              <Check size={40} color='#000'/>
            </div>
            <STitle size="clamp(32px,4vw,56px)" style={{marginBottom:'12px'}}>Заказ <GreenSpan>оформлен!</GreenSpan></STitle>
            <p style={{fontSize:'16px',color:'var(--t2)',marginBottom:'6px'}}>Номер заказа: <span style={{color:'var(--g)',fontWeight:700,fontFamily:"'Barlow Condensed',sans-serif",fontSize:'18px'}}>{orderId}</span></p>
            <p style={{fontSize:'15px',color:'var(--t2)',maxWidth:'480px',margin:'0 auto 32px',lineHeight:1.7}}>{aiStatus}</p>
            <div style={{display:'flex',gap:'12px',justifyContent:'center',flexWrap:'wrap'}}>
              <BtnGreen onClick={()=>navigate('/orders')}>Мои заказы</BtnGreen>
              <BtnOutline onClick={()=>navigate('/catalog')}>Продолжить покупки</BtnOutline>
            </div>
          </div>
        )}

        {/* ORDER SUMMARY SIDEBAR */}
        {step<5 && (
          <div style={{background:'var(--bg2)',border:'1px solid var(--brd)',padding:'24px',position:'sticky',top:'84px'}}>
            <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'18px',fontWeight:900,textTransform:'uppercase',color:'var(--w)',borderBottom:'1px solid var(--brd)',paddingBottom:'14px',marginBottom:'16px'}}>Ваш заказ</p>
            <div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'16px'}}>
              {cart.map(item=>(
                <div key={item.id} style={{display:'flex',gap:'12px',alignItems:'center'}}>
                  <div style={{width:'44px',height:'44px',background:'var(--bg)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'22px'}}>{EMOJIS[item.cat]}</div>
                  <div style={{flex:1}}>
                    <p style={{fontSize:'13px',fontWeight:600,color:'var(--w)',lineHeight:1.3}}>{item.name}</p>
                    <p style={{fontSize:'11px',color:'var(--t2)'}}>×{item.qty}</p>
                  </div>
                  <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'16px',fontWeight:700,color:'var(--w)',whiteSpace:'nowrap'}}>{(item.price*item.qty).toLocaleString('ru')} ₽</p>
                </div>
              ))}
            </div>
            <div style={{borderTop:'1px solid var(--brd)',paddingTop:'14px',display:'flex',flexDirection:'column',gap:'8px'}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'14px'}}><span style={{color:'var(--t2)'}}>Товары</span><span>{total.toLocaleString('ru')} ₽</span></div>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'14px'}}><span style={{color:'var(--t2)'}}>Доставка</span><span style={{color:deliveryCost===0?'var(--g)':'var(--w)'}}>{deliveryCost===0?'Бесплатно':`${deliveryCost} ₽`}</span></div>
              <div style={{display:'flex',justifyContent:'space-between',fontFamily:"'Barlow Condensed',sans-serif",fontSize:'22px',fontWeight:900,borderTop:'1px solid var(--brd)',paddingTop:'12px',marginTop:'4px'}}>
                <span>К оплате</span><span style={{color:'var(--g)'}}>{orderTotal.toLocaleString('ru')} ₽</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   ORDERS PAGE
═══════════════════════════════════════════════════════ */
const Orders = () => {
  const { orders } = useOrders();
  const navigate = useNavigate();
  const STATUS_LABELS = {confirmed:'Подтверждён',processing:'В обработке',shipped:'Отправлен',delivered:'Доставлен'};
  const STATUS_COLORS = {confirmed:'var(--g)',processing:'#fbbf24',shipped:'#3498db',delivered:'var(--g)'};

  return (
    <div className="page-enter" style={{paddingTop:'64px',minHeight:'100vh',background:'var(--bg)'}}>
      <div style={{padding:'60px 60px 40px',borderBottom:'1px solid var(--brd)'}}>
        <SLabel>Личный кабинет</SLabel>
        <STitle>Мои <GreenSpan>заказы</GreenSpan></STitle>
      </div>
      <div style={{padding:'48px 60px 80px'}}>
        {orders.length===0 ? (
          <div style={{textAlign:'center',padding:'80px',background:'var(--bg2)',border:'1px solid var(--brd)'}}>
            <Package size={56} color='var(--t3)' style={{margin:'0 auto 16px',display:'block'}}/>
            <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'28px',fontWeight:800,textTransform:'uppercase',color:'var(--t3)',marginBottom:'8px'}}>Заказов пока нет</p>
            <p style={{fontSize:'14px',color:'var(--t3)',marginBottom:'24px'}}>Оформите первый заказ в нашем каталоге</p>
            <BtnGreen onClick={()=>navigate('/catalog')}>Перейти в каталог</BtnGreen>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:'1px',background:'var(--brd)'}}>
            {orders.map(order=>(
              <div key={order.id} style={{background:'var(--bg2)',padding:'24px 28px'}}>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:'16px',flexWrap:'wrap',gap:'12px'}}>
                  <div>
                    <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'4px'}}>
                      <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'20px',fontWeight:800,textTransform:'uppercase',color:'var(--w)'}}>Заказ {order.id}</p>
                      <span style={{fontSize:'11px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:STATUS_COLORS[order.status]||'var(--g)',background:`${STATUS_COLORS[order.status]||'var(--g)'}22`,padding:'4px 10px'}}>{STATUS_LABELS[order.status]||order.status}</span>
                    </div>
                    <p style={{fontSize:'13px',color:'var(--t2)'}}>{new Date(order.date).toLocaleString('ru',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}</p>
                    {order.estimatedDelivery&&<p style={{fontSize:'13px',color:'var(--t2)',marginTop:'2px'}}>Доставка: {order.estimatedDelivery}</p>}
                  </div>
                  <div style={{textAlign:'right'}}>
                    <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'28px',fontWeight:900,color:'var(--g)'}}>{order.total.toLocaleString('ru')} ₽</p>
                    {order.bonusPoints>0&&<p style={{fontSize:'12px',color:'var(--t2)',marginTop:'2px'}}>+{order.bonusPoints} бонусных баллов</p>}
                  </div>
                </div>
                {order.confirmMessage&&<p style={{fontSize:'14px',color:'var(--t1)',marginBottom:'16px',padding:'12px 16px',background:'rgba(68,214,44,.06)',borderLeft:'2px solid var(--g)'}}>{order.confirmMessage}</p>}
                <div style={{display:'flex',gap:'1px',background:'var(--brd)',flexWrap:'wrap'}}>
                  {order.items.map(item=>(
                    <div key={item.id} style={{background:'var(--bg3)',padding:'12px 16px',display:'flex',gap:'12px',alignItems:'center',flex:'1 0 240px'}}>
                      <span style={{fontSize:'24px'}}>{EMOJIS[item.cat]}</span>
                      <div>
                        <p style={{fontSize:'13px',fontWeight:600,color:'var(--w)'}}>{item.name}</p>
                        <p style={{fontSize:'12px',color:'var(--t2)'}}>×{item.qty} · {(item.price*item.qty).toLocaleString('ru')} ₽</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer/>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   HOME
═══════════════════════════════════════════════════════ */
const Home = () => {
  const navigate = useNavigate();
  const featured = PRODUCTS.filter(p=>p.badge).slice(0,6);
  return (
    <div className="page-enter">
      <section style={{paddingTop:'64px',minHeight:'100vh',display:'grid',gridTemplateColumns:'1fr 1fr',background:'var(--bg)',overflow:'hidden'}}>
        <div style={{display:'flex',flexDirection:'column',justifyContent:'center',padding:'80px 60px',borderRight:'1px solid var(--brd)'}}>
          <p style={{fontSize:'11px',fontWeight:700,letterSpacing:'4px',textTransform:'uppercase',color:'var(--g)',marginBottom:'20px',display:'flex',alignItems:'center',gap:'12px'}}>
            <span style={{width:'32px',height:'1px',background:'var(--g)',display:'inline-block'}}/>Топ-1 игровой магазин 2025
          </p>
          <h1 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'clamp(56px,7vw,104px)',fontWeight:900,lineHeight:.9,textTransform:'uppercase',letterSpacing:'-1px',color:'var(--w)',marginBottom:'28px'}}>
            ИГРОВОЕ<br/><em style={{fontStyle:'italic',color:'var(--g)'}}>СНАРЯЖЕНИЕ</em><br/>НОВОГО УРОВНЯ
          </h1>
          <p style={{fontSize:'16px',color:'var(--t2)',lineHeight:1.7,maxWidth:'420px',marginBottom:'40px'}}>Геймпады, гарнитуры, мыши и клавиатуры от ведущих мировых брендов.</p>
          <div style={{display:'flex',gap:'12px',flexWrap:'wrap',marginBottom:'56px'}}>
            <BtnGreen onClick={()=>navigate('/catalog')}>Смотреть каталог</BtnGreen>
            <BtnOutline onClick={()=>navigate('/about')}>О компании</BtnOutline>
          </div>
          <div style={{display:'flex',borderTop:'1px solid var(--brd)',paddingTop:'32px'}}>
            {[['500+','Товаров'],['50K','Клиентов'],['4.9★','Рейтинг'],['24/7','Поддержка']].map(([n,l],i,a)=>(
              <div key={l} style={{flex:1,paddingRight:i<a.length-1?'28px':0,borderRight:i<a.length-1?'1px solid var(--brd)':0,marginRight:i<a.length-1?'28px':0}}>
                <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'38px',fontWeight:900,color:'var(--w)',lineHeight:1,marginBottom:'4px'}}>{n}</div>
                <div style={{fontSize:'11px',fontWeight:600,letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--t2)'}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{position:'relative',background:'#0d0d0d',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
          <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse 70% 60% at 50% 50%,rgba(68,214,44,.08) 0%,transparent 70%)'}}/>
          {[{t:'Новинка',v:'BlackWidow V4 Pro',pos:{top:'20%',left:'5%'}},{t:'В наличии',v:'18 990 ₽',pos:{bottom:'22%',right:'4%'}}].map(({t,v,pos})=>(
            <div key={t} style={{position:'absolute',...pos,background:'rgba(17,17,17,.92)',border:'1px solid var(--brd2)',padding:'10px 16px',backdropFilter:'blur(8px)',zIndex:3}}>
              <p style={{fontSize:'10px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--g)',marginBottom:'3px'}}>{t}</p>
              <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'18px',fontWeight:800,color:'var(--w)'}}>{v}</p>
            </div>
          ))}
          <div style={{position:'relative',zIndex:2,width:'460px',animation:'gfloat 5s ease-in-out infinite'}}>
            <svg viewBox="0 0 560 420" style={{width:'100%',height:'auto',filter:'drop-shadow(0 24px 60px rgba(0,0,0,.8)) drop-shadow(0 0 40px rgba(68,214,44,.12))'}}>
              <defs>
                <radialGradient id="rg1b" cx="50%" cy="40%" r="55%"><stop offset="0%" stopColor="#2e2e2e"/><stop offset="100%" stopColor="#111"/></radialGradient>
                <radialGradient id="rggb" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#44D62C" stopOpacity=".14"/><stop offset="100%" stopColor="#44D62C" stopOpacity="0"/></radialGradient>
                <filter id="sfb"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <filter id="blur6b"><feGaussianBlur stdDeviation="6"/></filter>
              </defs>
              <ellipse cx="280" cy="210" rx="220" ry="170" fill="url(#rggb)"/>
              <ellipse cx="280" cy="386" rx="170" ry="22" fill="rgba(0,0,0,.45)" filter="url(#blur6b)"/>
              <path d="M 108 196 Q 86 170 86 220 Q 86 298 142 318 Q 170 328 197 316 L 222 270 L 338 270 L 363 316 Q 390 328 418 318 Q 474 298 474 220 Q 474 170 452 196 L 386 180 Q 354 136 280 136 Q 206 136 174 180 Z" fill="url(#rg1b)" stroke="#3e3e3e" strokeWidth="1.5"/>
              <rect x="150" y="204" width="13" height="40" rx="3" fill="#44D62C" opacity=".85" filter="url(#sfb)"/>
              <rect x="134" y="219" width="44" height="13" rx="3" fill="#44D62C" opacity=".85" filter="url(#sfb)"/>
              <circle cx="377" cy="192" r="11" fill="none" stroke="#e74c3c" strokeWidth="1.8"/>
              <circle cx="401" cy="211" r="11" fill="none" stroke="#44D62C" strokeWidth="1.8"/>
              <circle cx="352" cy="211" r="11" fill="none" stroke="#f39c12" strokeWidth="1.8"/>
              <circle cx="377" cy="229" r="11" fill="none" stroke="#3498db" strokeWidth="1.8"/>
              <text x="377" y="196" textAnchor="middle" fontSize="11" fill="#e74c3c" dy=".35em">▲</text>
              <text x="401" y="215" textAnchor="middle" fontSize="11" fill="#44D62C" dy=".35em">●</text>
              <text x="352" y="215" textAnchor="middle" fontSize="11" fill="#f39c12" dy=".35em">■</text>
              <text x="377" y="233" textAnchor="middle" fontSize="11" fill="#3498db" dy=".35em">✕</text>
              <circle cx="210" cy="240" r="24" fill="#1e1e1e" stroke="#3e3e3e" strokeWidth="1.5"/>
              <circle cx="210" cy="240" r="15" fill="#252525"/>
              <circle cx="210" cy="240" r="8" fill="#44D62C" opacity=".55"/>
              <circle cx="330" cy="240" r="24" fill="#1e1e1e" stroke="#3e3e3e" strokeWidth="1.5"/>
              <circle cx="330" cy="240" r="15" fill="#252525"/>
              <circle cx="330" cy="240" r="8" fill="#44D62C" opacity=".55"/>
              <rect x="248" y="190" width="64" height="40" rx="4" fill="#1a1a1a" stroke="#333" strokeWidth="1"/>
              <path d="M 108 196 Q 128 158 170 163" stroke="#44D62C" strokeWidth="1.8" fill="none" opacity=".45"/>
              <path d="M 452 196 Q 432 158 390 163" stroke="#44D62C" strokeWidth="1.8" fill="none" opacity=".45"/>
              <path d="M 205 280 Q 280 292 355 280" stroke="#44D62C" strokeWidth="2.5" fill="none" opacity=".65"/>
              <circle cx="210" cy="240" r="4" fill="#44D62C" opacity=".9"><animate attributeName="opacity" values=".9;.3;.9" dur="2.2s" repeatCount="indefinite"/></circle>
              <circle cx="330" cy="240" r="4" fill="#44D62C" opacity=".6"><animate attributeName="opacity" values=".6;.2;.6" dur="1.8s" repeatCount="indefinite" begin=".5s"/></circle>
            </svg>
          </div>
        </div>
      </section>
      <Marquee/>
      <section style={{padding:'96px 60px',background:'var(--bg2)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',marginBottom:'44px'}}>
          <div><SLabel>Популярное</SLabel><STitle>Хиты <GreenSpan>недели</GreenSpan></STitle></div>
          <BtnOutline green onClick={()=>navigate('/catalog')}>Весь каталог →</BtnOutline>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'1px',background:'var(--brd)'}}>
          {featured.map(p=><ProductCard key={p.id} p={p} onClick={()=>navigate(`/product/${p.id}`)}/>)}
        </div>
      </section>
      <section style={{padding:'96px 60px',background:'var(--bg)'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'1px',background:'var(--brd)'}}>
          {[{icon:<Truck size={32}/>,t:'Быстрая доставка',d:'Экспресс за 24 ч в Москве и СПб.'},{icon:<Shield size={32}/>,t:'Гарантия 1–3 года',d:'Только оригинальные товары.'},{icon:<Zap size={32}/>,t:'Экспертный выбор',d:'Протестировано нашей командой.'},{icon:<RotateCcw size={32}/>,t:'Возврат 14 дней',d:'Без вопросов, если не подошло.'}].map(({icon,t,d})=>{
            const [hov,setHov]=useState(false);
            return (
              <div key={t} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
                style={{background:hov?'var(--bg3)':'var(--bg2)',padding:'40px 32px',transition:'background .25s',position:'relative',overflow:'hidden'}}>
                <div style={{position:'absolute',bottom:0,left:0,right:0,height:'2px',background:'var(--g)',transform:hov?'scaleX(1)':'scaleX(0)',transformOrigin:'left',transition:'transform .35s'}}/>
                <div style={{color:'var(--g)',marginBottom:'18px'}}>{icon}</div>
                <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'20px',fontWeight:700,textTransform:'uppercase',color:'var(--w)',marginBottom:'8px'}}>{t}</p>
                <p style={{fontSize:'14px',color:'var(--t2)',lineHeight:1.7}}>{d}</p>
              </div>
            );
          })}
        </div>
      </section>
      <Footer/>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   CATALOG
═══════════════════════════════════════════════════════ */
const Catalog = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initCat = new URLSearchParams(location.search).get('cat')||'all';
  const [cat,setCat]=useState(initCat);
  const [sort,setSort]=useState('default');
  useEffect(()=>{const c=new URLSearchParams(location.search).get('cat');if(c)setCat(c);},[location.search]);
  let list = cat==='all'?PRODUCTS:PRODUCTS.filter(p=>p.cat===cat);
  if(sort==='asc') list=[...list].sort((a,b)=>a.price-b.price);
  if(sort==='desc') list=[...list].sort((a,b)=>b.price-a.price);
  const cats=[{v:'all',l:'Все'},{v:'mice',l:'🖱️ Мыши'},{v:'keyboards',l:'⌨️ Клавиатуры'},{v:'headsets',l:'🎧 Гарнитуры'},{v:'controllers',l:'🎮 Контроллеры'}];
  return (
    <div className="page-enter" style={{paddingTop:'64px'}}>
      <div style={{padding:'60px 60px 40px',background:'var(--bg)',borderBottom:'1px solid var(--brd)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',marginBottom:'28px'}}>
          <div><SLabel>Магазин</SLabel><STitle>Каталог <GreenSpan>товаров</GreenSpan></STitle></div>
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            <span style={{fontSize:'13px',color:'var(--t2)'}}>Показано: {list.length}</span>
            <select value={sort} onChange={e=>setSort(e.target.value)} style={{background:'var(--bg3)',border:'1px solid var(--brd2)',color:'var(--w)',padding:'8px 12px',fontSize:'13px',outline:'none'}}>
              <option value="default">По умолчанию</option>
              <option value="asc">Сначала дешевле</option>
              <option value="desc">Сначала дороже</option>
            </select>
          </div>
        </div>
        <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
          {cats.map(c=><button key={c.v} onClick={()=>setCat(c.v)} style={{fontSize:'12px',fontWeight:700,letterSpacing:'1.5px',textTransform:'uppercase',padding:'8px 18px',background:cat===c.v?'var(--g)':'transparent',color:cat===c.v?'#000':'var(--t2)',border:`1px solid ${cat===c.v?'var(--g)':'var(--brd2)'}`,transition:'all .2s'}}>{c.l}</button>)}
        </div>
      </div>
      <div style={{padding:'48px 60px 80px',background:'var(--bg2)'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:'1px',background:'var(--brd)'}}>
          {list.map(p=><ProductCard key={p.id} p={p} onClick={()=>navigate(`/product/${p.id}`)}/>)}
        </div>
      </div>
      <Footer/>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   PRODUCT DETAIL
═══════════════════════════════════════════════════════ */
const ProductDetail = () => {
  const location = useLocation();
  const id = parseInt(location.pathname.split('/').pop());
  const navigate = useNavigate();
  const p = PRODUCTS.find(x=>x.id===id);
  const { add } = useCart();
  const [added,setAdded]=useState(false);
  const related = PRODUCTS.filter(x=>x.cat===p?.cat&&x.id!==p?.id).slice(0,3);
  if(!p) return <div style={{padding:'200px',textAlign:'center',paddingTop:'200px'}}>Не найдено</div>;
  return (
    <div className="page-enter" style={{paddingTop:'64px'}}>
      <div style={{padding:'64px 60px',background:'var(--bg)',display:'grid',gridTemplateColumns:'1fr 1fr',gap:'80px',alignItems:'center',borderBottom:'1px solid var(--brd)'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'400px',background:'#0d0d0d',position:'relative'}}>
          <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at center,rgba(68,214,44,.08) 0%,transparent 70%)'}}/>
          <span style={{fontSize:'140px',position:'relative',zIndex:1}}>{EMOJIS[p.cat]}</span>
        </div>
        <div>
          <button onClick={()=>navigate('/catalog')} style={{background:'none',border:'none',color:'var(--g)',fontSize:'13px',fontWeight:600,letterSpacing:'1px',textTransform:'uppercase',cursor:'pointer',marginBottom:'24px',display:'flex',alignItems:'center',gap:'6px',padding:0}}>← Назад</button>
          <SLabel>{p.brand}</SLabel>
          <h1 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'clamp(36px,4vw,56px)',fontWeight:900,textTransform:'uppercase',color:'var(--w)',lineHeight:1,marginBottom:'16px'}}>{p.name}</h1>
          <div style={{display:'flex',gap:'3px',marginBottom:'16px'}}>{[...Array(5)].map((_,i)=><Star key={i} size={14} fill={i<p.stars?'#fbbf24':'none'} color={i<p.stars?'#fbbf24':'#555'}/>)}</div>
          <p style={{fontSize:'16px',color:'var(--t2)',lineHeight:1.75,marginBottom:'28px'}}>{p.desc}</p>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1px',background:'var(--brd)',marginBottom:'32px'}}>
            {p.specs.map(s=>(
              <div key={s} style={{background:'var(--bg2)',padding:'12px 16px',display:'flex',alignItems:'center',gap:'8px'}}>
                <span style={{width:'6px',height:'6px',background:'var(--g)',borderRadius:'50%',flexShrink:0}}/>
                <span style={{fontSize:'14px',fontWeight:500,color:'var(--t1)'}}>{s}</span>
              </div>
            ))}
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'24px'}}>
            <span style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'48px',fontWeight:900,color:'var(--w)'}}>{p.price.toLocaleString('ru')} ₽</span>
            <BtnGreen onClick={()=>{add(p);setAdded(true);setTimeout(()=>setAdded(false),1600);}} style={{fontSize:'16px',padding:'15px 36px'}}>
              {added?<><Check size={16}/>Добавлено!</>:<>В корзину</>}
            </BtnGreen>
          </div>
        </div>
      </div>
      {related.length>0&&(
        <section style={{padding:'80px 60px',background:'var(--bg2)'}}>
          <div style={{marginBottom:'40px'}}><SLabel>Похожие</SLabel><STitle>Также <GreenSpan>рекомендуем</GreenSpan></STitle></div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'1px',background:'var(--brd)'}}>
            {related.map(p=><ProductCard key={p.id} p={p} onClick={()=>navigate(`/product/${p.id}`)}/>)}
          </div>
        </section>
      )}
      <Footer/>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   ABOUT
═══════════════════════════════════════════════════════ */
const About = () => {
  return (
    <div className="page-enter" style={{paddingTop:'64px'}}>
      <div style={{minHeight:'58vh',background:'var(--bg)',display:'grid',gridTemplateColumns:'1fr 1fr',borderBottom:'1px solid var(--brd)'}}>
        <div style={{padding:'80px 60px',display:'flex',flexDirection:'column',justifyContent:'center',borderRight:'1px solid var(--brd)'}}>
          <SLabel>О компании</SLabel>
          <h1 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'clamp(48px,7vw,92px)',fontWeight:900,textTransform:'uppercase',letterSpacing:'-1px',lineHeight:.9,color:'var(--w)',marginBottom:'28px'}}>
            МЫ —<br/><em style={{fontStyle:'italic',color:'var(--g)'}}>NEXUS</em><br/>GEAR
          </h1>
          <p style={{fontSize:'16px',color:'var(--t2)',lineHeight:1.75,maxWidth:'480px'}}>Основанная в 2018 году, NEXUS GEAR выросла из небольшого магазина в Москве до одного из крупнейших онлайн-ритейлеров игрового оборудования в России.</p>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1px',background:'var(--brd)'}}>
          {[['7+','Лет на рынке'],['50K','Клиентов'],['500+','Товаров'],['4.9★','Рейтинг']].map(([n,l])=>{
            const [hov,setHov]=useState(false);
            return <div key={l} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{background:hov?'var(--bg3)':'var(--bg2)',padding:'48px 40px',display:'flex',flexDirection:'column',justifyContent:'flex-end',transition:'background .25s'}}>
              <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'60px',fontWeight:900,color:'var(--w)',lineHeight:1,marginBottom:'8px'}}>{n.slice(0,-1)}<span style={{color:'var(--g)'}}>{n.slice(-1)}</span></div>
              <p style={{fontSize:'11px',fontWeight:700,letterSpacing:'2px',textTransform:'uppercase',color:'var(--t2)'}}>{l}</p>
            </div>;
          })}
        </div>
      </div>
      <section style={{padding:'96px 60px',background:'var(--bg)',display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'1px',background:'var(--brd)'}}>
        {['2018 — Открытие первого магазина геймпадов в Москве. 20 SKU, 3 человека.','2019 — Запуск сайта. Первый месяц: 500 заказов, 150 товаров.','2021 — Официальный дилер Sony и Microsoft. Новинки в день релиза.','2025 — NEXUS PRO, 500+ товаров и выход на рынки СНГ.'].map((t,i)=>{
          const [hov,setHov]=useState(false);
          return <div key={i} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{background:hov?'var(--bg3)':'var(--bg2)',padding:'40px 32px',transition:'background .25s',position:'relative',overflow:'hidden'}}>
            <div style={{position:'absolute',bottom:0,left:0,right:0,height:'2px',background:'var(--g)',transform:hov?'scaleX(1)':'scaleX(0)',transformOrigin:'left',transition:'transform .35s'}}/>
            <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'52px',fontWeight:900,color:'var(--g)',lineHeight:1,marginBottom:'12px'}}>{[2018,2019,2021,2025][i]}</p>
            <p style={{fontSize:'14px',color:'var(--t2)',lineHeight:1.7}}>{t.split(' — ')[1]}</p>
          </div>;
        })}
      </section>
      <Footer/>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   SUPPORT
═══════════════════════════════════════════════════════ */
const Support = () => {
  const [sent,setSent]=useState(false);
  const [form,setForm]=useState({name:'',email:'',topic:'',msg:''});
  const inp = {background:'var(--bg2)',border:'1px solid var(--brd2)',color:'var(--w)',padding:'12px 15px',fontSize:'15px',width:'100%',outline:'none',fontFamily:"'Barlow',sans-serif"};
  const lbl = {fontSize:'10px',fontWeight:700,letterSpacing:'3px',textTransform:'uppercase',color:'var(--g)',display:'block',marginBottom:'6px'};
  return (
    <div className="page-enter" style={{paddingTop:'64px'}}>
      <div style={{background:'var(--bg2)',borderBottom:'1px solid var(--brd)',padding:'80px 60px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:'80px',alignItems:'start'}}>
        <div>
          <SLabel>Поддержка</SLabel>
          <h1 style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'clamp(44px,6vw,80px)',fontWeight:900,textTransform:'uppercase',letterSpacing:'-1px',lineHeight:.95,color:'var(--w)',marginBottom:'20px'}}>СВЯЖИТЕСЬ<br/><em style={{fontStyle:'italic',color:'var(--g)'}}>С НАМИ</em></h1>
          <p style={{fontSize:'16px',color:'var(--t2)',lineHeight:1.7,marginBottom:'32px'}}>Есть вопросы по товарам, доставке или просто хотите поговорить об игровом снаряжении? Мы на связи 24/7.</p>
          <div style={{display:'flex',flexDirection:'column',gap:'1px',background:'var(--brd)'}}>
            {[['📍','Адрес','Москва, ул. Арбат, 15, офис 304'],['📞','Телефон','+7 (495) 123-45-67'],['✉️','Email','support@nexusgear.ru'],['⏱️','Часы','Онлайн 24/7 · Офис Пн–Пт 9–21']].map(([ic,l,v])=>(
              <div key={l} style={{background:'var(--bg)',padding:'18px 22px',display:'flex',gap:'16px',alignItems:'flex-start'}}>
                <span style={{fontSize:'22px',flexShrink:0}}>{ic}</span>
                <div><p style={{fontSize:'10px',fontWeight:700,letterSpacing:'3px',textTransform:'uppercase',color:'var(--g)',marginBottom:'3px'}}>{l}</p><p style={{fontSize:'15px',fontWeight:600,color:'var(--w)'}}>{v}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div>
          {sent ? (
            <div style={{textAlign:'center',padding:'60px',background:'var(--bg)',border:'1px solid var(--brd)'}}>
              <div style={{width:'56px',height:'56px',background:'var(--g)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}><Check size={28} color='#000'/></div>
              <p style={{fontFamily:"'Barlow Condensed',sans-serif",fontSize:'26px',fontWeight:800,textTransform:'uppercase',color:'var(--w)',marginBottom:'8px'}}>Отправлено!</p>
              <p style={{fontSize:'14px',color:'var(--t2)'}}>Ответим в течение нескольких часов.</p>
            </div>
          ) : (
            <div style={{display:'flex',flexDirection:'column',gap:'14px'}}>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
                <div><label style={lbl}>Имя</label><input style={inp} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Алексей"/></div>
                <div><label style={lbl}>Email</label><input style={inp} type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="alex@mail.com"/></div>
              </div>
              <div><label style={lbl}>Тема</label><input style={inp} value={form.topic} onChange={e=>setForm(f=>({...f,topic:e.target.value}))} placeholder="Вопрос о товаре"/></div>
              <div><label style={lbl}>Сообщение</label><textarea style={{...inp,height:'130px',resize:'none'}} value={form.msg} onChange={e=>setForm(f=>({...f,msg:e.target.value}))} placeholder="Опишите вопрос..."/></div>
              <BtnGreen onClick={()=>{if(form.name&&form.email&&form.msg)setSent(true);}} style={{alignSelf:'flex-start'}}>Отправить</BtnGreen>
            </div>
          )}
        </div>
      </div>
      <Footer/>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════════════════ */
const Footer = () => (
  <footer style={{background:'var(--bg)',borderTop:'1px solid var(--brd)',padding:'60px 60px 28px'}}>
    <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr',gap:'56px',marginBottom:'44px'}}>
      <div>
        <div style={{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:'22px',letterSpacing:'3px',textTransform:'uppercase',color:'var(--w)',display:'flex',alignItems:'center',gap:'7px',marginBottom:'14px'}}>
          <span style={{color:'var(--g)',fontSize:'24px'}}>◆</span>NEXUS&nbsp;GEAR
        </div>
        <p style={{fontSize:'14px',color:'var(--t2)',lineHeight:1.7,maxWidth:'280px'}}>Премиальный магазин игрового оборудования. Геймпады, гарнитуры, мыши и клавиатуры для настоящих геймеров.</p>
      </div>
      {[{h:'Навигация',links:[{to:'/',l:'Главная'},{to:'/catalog',l:'Каталог'},{to:'/about',l:'О нас'},{to:'/support',l:'Поддержка'},{to:'/orders',l:'Мои заказы'}]},{h:'Категории',links:[{to:'/catalog?cat=mice',l:'Мыши'},{to:'/catalog?cat=keyboards',l:'Клавиатуры'},{to:'/catalog?cat=headsets',l:'Гарнитуры'},{to:'/catalog?cat=controllers',l:'Контроллеры'}]},{h:'Сервис',links:[{l:'Доставка и оплата'},{l:'Гарантия'},{l:'Возврат'},{l:'FAQ'}]}].map(({h,links})=>(
        <div key={h}>
          <p style={{fontSize:'10px',fontWeight:700,letterSpacing:'3px',textTransform:'uppercase',color:'var(--g)',marginBottom:'16px'}}>{h}</p>
          <div style={{display:'flex',flexDirection:'column',gap:'9px'}}>
            {links.map(({to,l})=>to?<Link key={l} to={to} style={{fontSize:'14px',fontWeight:500,color:'var(--t2)',transition:'color .2s'}} onMouseEnter={e=>e.currentTarget.style.color='var(--w)'} onMouseLeave={e=>e.currentTarget.style.color='var(--t2)'}>{l}</Link>:<span key={l} style={{fontSize:'14px',color:'var(--t2)'}}>{l}</span>)}
          </div>
        </div>
      ))}
    </div>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:'1px solid var(--brd)',paddingTop:'22px'}}>
      <p style={{fontSize:'12px',color:'var(--t3)'}}>© 2025 NEXUS GEAR. Все права защищены.</p>
      <div style={{display:'flex',gap:'8px'}}>
        {['VK','TG','YT','TW'].map(s=><a key={s} style={{width:'32px',height:'32px',border:'1px solid var(--brd2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',fontWeight:700,color:'var(--t2)',cursor:'pointer',transition:'all .2s',fontFamily:"'Barlow',sans-serif"}} onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--g)';e.currentTarget.style.color='var(--g)';}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--brd2)';e.currentTarget.style.color='var(--t2)';}}>
          {s}
        </a>)}
      </div>
    </div>
  </footer>
);

/* ═══════════════════════════════════════════════════════
   APP
═══════════════════════════════════════════════════════ */
export default function App() {
  return (
    <Router>
      <FontLoader/>
      <GlobalStyle/>
      <OrderProvider>
        <CartProvider>
          <Navbar/>
          <CartDrawer/>
          <Routes>
            <Route path="/" element={<Home/>}/>
            <Route path="/catalog" element={<Catalog/>}/>
            <Route path="/product/:id" element={<ProductDetail/>}/>
            <Route path="/about" element={<About/>}/>
            <Route path="/support" element={<Support/>}/>
            <Route path="/checkout" element={<Checkout/>}/>
            <Route path="/orders" element={<Orders/>}/>
            <Route path="*" element={<Home/>}/>
          </Routes>
        </CartProvider>
      </OrderProvider>
    </Router>
  );
}
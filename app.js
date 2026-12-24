const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const DB=Store.get(),P=DB.products,C=esc(DB.s.cur);
P.forEach(p=>{p.p=+p.p||0;p.sale=+p.sale||0});
const touch=()=>{try{if(localStorage.elowner)localStorage.eldirty=1}catch(e){}};
const price=p=>p.sale>0&&p.sale<p.p?p.sale:p.p,out=p=>p.tags.includes('SOLD OUT')||!ALL_SIZES.some(s=>p.stock[s]>0);
const tag=p=>price(p)<p.p?`${C}${price(p)} <s>${C}${p.p}</s> <small style="color:var(--red)">${Math.round(100-price(p)/p.p*100)}% OFF</small>`:C+p.p;
const pick=p=>sel[p.id]||(p.stock.M>0?'M':ALL_SIZES.find(s=>p.stock[s]>0));
const ALL_SIZES=window.SIZES||['S','M','L','XL','2XL'],get=id=>P.find(x=>x.id==id)||null;
const formatBar=s=>String(s.bar||'').replace(/\{THRESHOLD\}/g,`${s.cur||'$'}${s.ship??250}`);
function renderChrome(activePage){const s=DB.s;
if(s.color)document.documentElement.style.setProperty('--red',s.color);
$('#site-header').innerHTML=`${s.barOn?`<div class="bar" style="border-color:${esc(s.color)}">${esc(formatBar(s))}</div>`:''}${s.maint?'<div class="bar">COMING SOON: A NEW DROP IS BEING PREPARED</div>':''}
<nav>
<a class="brand" href="index.html"><img src="img/logo.jpg" alt="ELITE dragon logo">ELITE</a>
<div class="links"><a href="shop.html">NEW ARRIVALS</a><a href="shop.html">COLLECTIONS</a><a href="shop.html#outerwear">OUTERWEAR</a><a href="shop.html#hoodies">STREETWEAR</a><a href="shop.html#accessories">ACCESSORIES</a><a href="editorial.html">EDITORIAL</a><a href="about.html">ABOUT</a></div>
<div class="icons"><button id="lang" type="button" aria-label="Language / Dil" style="font-weight:600;font-size:12px">TR</button><button data-act="search" aria-label="Search"><i data-lucide="search">⌕</i></button><button class="acct" data-act="acct" aria-label="Account"><i data-lucide="user">☺</i><span id="who"></span></button><button data-act="wish" aria-label="Wishlist"><i data-lucide="heart">♡</i></button><button data-act="bag" aria-label="Shopping bag"><i data-lucide="shopping-bag">Bag</i><span class="badge" id="count">0</span></button><button id="burger" data-act="menu" aria-label="Menu"><i data-lucide="menu">☰</i></button></div>
</nav>`;
$('#site-footer').innerHTML=`<div><a class="brand" href="index.html"><img src="img/logo.jpg" alt="">ELITE</a></div>
<div><h3>Join the inner circle</h3><form class="news" id="news"><input type="email" required placeholder="Email address" aria-label="Email address"><button aria-label="Subscribe">→</button></form></div>
<div><a href="shop.html">Shop</a><a href="editorial.html">Editorial</a><a href="about.html">About</a></div>
<div><a href="#" data-say="Instagram link coming soon">Instagram</a><a href="#" data-say="TikTok link coming soon">TikTok</a><a href="privacy.html">Privacy Policy</a><a href="terms.html">Terms, Delivery &amp; Returns</a><small>© 2026 ELITE</small></div>`;
$$('.links a').forEach(a=>a.getAttribute('href')==activePage&&a.setAttribute('aria-current','page'))}
renderChrome((location.pathname.split('/').pop()||'index.html')+location.hash);

const load=(k,d)=>{try{const v=JSON.parse(localStorage[k]);if(Array.isArray(d))return Array.isArray(v)?v:d;return v??d}catch(e){return d}},save=()=>{try{localStorage.elbag=JSON.stringify(bag);localStorage.elwish=JSON.stringify(wish)}catch(e){}cloudPush()};
let bag=load('elbag',[]),wish=load('elwish',[]),sel={},filter='ALL',view='',timer;
const icons=()=>window.lucide&&lucide.createIcons();
function say(m){const t=$('#toast');($('#veil').open?$('#veil'):document.body).append(t);t.textContent=m;t.className='on';clearTimeout(timer);timer=setTimeout(()=>t.className='',2200)}
const pills=id=>{const p=get(id);if(!p)return'';return`<div class="sizes">${ALL_SIZES.filter(s=>s in p.stock).map(s=>`<button class="pill ${pick(p)==s?'a':''}" data-size="${s}" data-id="${esc(id)}" ${p.stock[s]>0?'':'disabled style="opacity:.3"'}>${s}</button>`).join('')}</div>`};
const heart=id=>`<button class="heart ${wish.includes(id)?'a':''}" data-heart="${esc(id)}" aria-label="Wishlist">${wish.includes(id)?'♥':'♡'}</button>`;
// Swipeable photo gallery. Card photos open the quick view; large ones do not.
function gal(p,card){const l=p.img?.length?p.img:[''],t=card?'button':'div';
return`<div class="gal ${card?'pic':'big'}"><div class="track">${l.map((u,i)=>`<${t} class="slide" ${card?`type="button" data-view="${esc(p.id)}" aria-label="Quick view ${esc(p.n)}"`:''}><img src="${esc(u)}" alt="${esc(p.n)}, photo ${i+1}" draggable="false"></${t}>`).join('')}</div>${l.length>1?`<button type="button" class="arr prev" data-gal="-1" aria-label="Previous photo">‹</button><button type="button" class="arr next" data-gal="1" aria-label="Next photo">›</button><span class="num">1 / ${l.length}</span>`:''}</div>`}
const slideTo=(t,i)=>t.scrollTo({left:((i+t.children.length)%t.children.length)*t.clientWidth,behavior:'smooth'});
document.addEventListener('scroll',e=>{const t=e.target;if(!t.classList?.contains('track'))return;const n=t.parentNode.querySelector('.num');if(n)n.textContent=`${Math.round(t.scrollLeft/t.clientWidth)+1} / ${t.children.length}`},true);
function grid(){if(!$('#grid'))return;$('#tabs').innerHTML=['ALL','OUTERWEAR','HOODIES','BOTTOMS','ACCESSORIES'].map(f=>`<button class="${f==filter?'a':''}" data-f="${f}">${f}</button>`).join('');
const l=P.filter(p=>filter=='ALL'||p.c==filter);
$('#grid').innerHTML=l.map(p=>`<article class="card">${gal(p,true)}<span class="new">${out(p)?'SOLD OUT':esc(p.tags.join(' · '))}</span>${heart(p.id)}<h3><a lang="en" href="product.html#${esc(p.id)}">${esc(p.n)}</a></h3>${tag(p)}${pills(p.id)}<button class="btn wide" data-add="${esc(p.id)}" ${out(p)?'disabled':''}><i data-lucide="shopping-bag"></i> QUICK ADD</button></article>`).join('')||'<p>Accessories are coming soon. Choose ALL to see current pieces.</p>';icons()}
const row=p=>p?`<div class="row"><img src="${esc(p.img?.[0]||'')}" alt=""><button data-view="${esc(p.id)}" style="text-align:left">${esc(p.n)}<br>${tag(p)}</button></div>`:'';
function find(q){$('#results').innerHTML=P.filter(p=>(p.n+p.c).toLowerCase().includes(q.toLowerCase())).map(row).join('')||'<p>No matches. Try “hoodie”.</p>'}
const detail=p=>p?`<div class="qv">${gal(p)}<div><h2 lang="en">${esc(p.n)}</h2><h3>${tag(p)}</h3><p>${esc(p.d)}</p><p><small>${esc(p.fab)}<br>${esc(p.fit)}</small></p><div class="thumbs">${(p.img?.length>1?p.img:[]).map((u,i)=>`<button type="button" data-go="${i}" aria-label="Show photo ${i+1}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>${pills(p.id)}<details><summary>Size guide (sample, cm)</summary><table><tr><th>Size<th>S<th>M<th>L<th>XL<th>2XL<tr><td>${p.c=='BOTTOMS'?'Waist<td>76<td>81<td>86<td>91<td>97':'Chest<td>112<td>118<td>124<td>130<td>136'}</table></details><button class="btn red wide" data-add="${esc(p.id)}" ${out(p)?'disabled':''}>ADD TO BAG</button></div></div>`:'<h2>Product not found</h2>';
function open(v){view=v;const el=$('#panel'),x='<button class="x" data-act="close" aria-label="Close">×</button>';el.className='panel';
if(v=='bag'){sync();const t=subtotal(),need=DB.s.ship;
const r=evalPromo(applied,t),off=r.discount;
el.innerHTML=x+`<h2>Your Bag</h2><p>${t>=need?'You have free express shipping.':`${C}${(need-t).toFixed(2)} away from free express shipping.`}</p><div class="meter"><i style="width:${Math.min(100,t/(need||1)*100)}%"></i></div>`+(bag.map((i,n)=>{const p=get(i.id);if(!p)return'';return`<div class="row"><img src="${esc(p.img?.[0]||'')}" alt=""><div>${esc(p.n)}<br>${C}${price(p)*i.q}<br><select data-n="${n}" aria-label="Size">${ALL_SIZES.filter(s=>p.stock[s]>0).map(s=>`<option ${s==i.s?'selected':''}>${s}</option>`).join('')}</select><button class="pill" data-q="-1" data-n="${n}">−</button> ${i.q} <button class="pill" data-q="1" data-n="${n}">+</button> <button class="pill" data-rm="${n}">Remove</button></div></div>`}).join('')||'<p>Your bag is empty. Add a piece to get started.</p>')+(t?`<form id="code" class="news"><input placeholder="Promo code" value="${r.valid?esc(applied):''}" aria-label="Promo code"><button>→</button></form>${off?`<p>Discount: −${C}${off.toFixed(2)}</p>`:''}<h3>Subtotal ${C}${(t-off).toFixed(2)}</h3><button class="btn red wide" data-act="checkout">CHECKOUT</button>`:'')}
else if(v=='search'){el.innerHTML=x+'<h2>Search</h2><input id="search" placeholder="Name or category" aria-label="Search products"><div id="results"></div>';find('')}
else if(v=='acct'){el.innerHTML=x+account();if(user)showOrders()}
else if(v=='wish'){el.innerHTML=x+'<h2>Wishlist</h2>'+(P.filter(p=>wish.includes(p.id)).map(row).join('')||'<p>Tap a heart on any piece to save it here.</p>')}
else{const p=get(v);if(!p)return;el.className='panel mid';el.innerHTML=x+detail(p)+`<a class="btn wide" href="product.html#${esc(v)}">VIEW FULL DETAILS</a>`}
const h2=el.querySelector('h2');if(h2)h2.id='ptitle';if(!$('#veil').open)$('#veil').showModal();document.body.style.overflow='hidden';if(v=='search')$('#search').focus();else el.querySelector('.x').focus()}
const close=()=>{view='';if($('#veil').open)$('#veil').close();document.body.style.overflow=''};
$('#veil').addEventListener('close',()=>{if(!$('#veil').open)close()});
function sync(){bag=bag.filter(i=>{const p=get(i.id);return p&&p.stock?.[i.s]>0}).map(i=>({...i,q:Math.min(i.q,get(i.id).stock[i.s])}));$('#count').textContent=bag.reduce((a,i)=>a+i.q,0);save()}
document.addEventListener('click',e=>{if(e.target.id=='veil')return close();const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
if(d.gal){const t=b.parentNode.querySelector('.track');slideTo(t,Math.round(t.scrollLeft/t.clientWidth)+ +d.gal)}
if(d.go)slideTo(b.closest('.qv').querySelector('.track'),+d.go);
if(d.say){e.preventDefault();say(d.say)}
if(d.f){filter=d.f;if($('#tabs'))history.replaceState(null,'',filter=='ALL'?location.pathname:'#'+filter.toLowerCase());grid();$('.links').classList.remove('on')}
if(b.closest('.links'))$('.links').classList.remove('on');
if(d.act=='menu')$('.links').classList.toggle('on');else if(d.act=='close')close();else if(d.act=='checkout')checkout();else if(d.act=='mode'){signup=!signup;open('acct')}else if(d.act=='reset'){const m=$('#auth [name=email]').value,put=t=>{const el=$('#err');el?el.textContent=t:say(t)};m?Auth.reset(m).then(()=>put('If that account exists, a reset link is on its way.'),x=>put(msg(x))):put('Enter your email first.')}else if(d.act=='google')Auth.google().catch(x=>{const el=$('#err');if(el)el.textContent=msg(x)});else if(d.act=='signout')Auth.signOut();else if(d.act)open(d.act);
if(d.view)open(d.view);
if(d.size){sel[d.id]=d.size;$$(`[data-size][data-id="${d.id}"]`).forEach(c=>{const on=c.dataset.size==d.size;c.classList.toggle('a',on);c.setAttribute('aria-pressed',on)})}
if(d.add){const p=get(d.add);if(!p)return;const s=pick(p),i=bag.find(i=>i.id==d.add&&i.s==s);if(i&&i.q>=p.stock[s])return say('No more stock in that size');i?i.q++:bag.push({id:d.add,s,q:1});touch();sync();open('bag');say(`Added to bag: ${p.n}, size ${s}`)}
if(d.heart){const h=d.heart,on=!wish.includes(h);wish=on?[...wish,h]:wish.filter(x=>x!=h);touch();save();grid();say(on?'Saved to wishlist':'Removed from wishlist')}
if(d.q){const i=bag[d.n],p=i&&get(i.id);if(!p)return;i.q=Math.max(1,Math.min(p.stock[i.s],i.q+ +d.q));touch();sync();open('bag')}
if(d.rm){bag.splice(d.rm,1);touch();sync();open('bag')}});
document.addEventListener('change',e=>{if(e.target.matches('select[data-n]')){const i=bag[e.target.dataset.n],p=i&&get(i.id);if(!p)return;i.s=e.target.value;const m=bag.find(o=>o!=i&&o.id==i.id&&o.s==i.s);if(m){m.q=Math.min(p.stock[i.s],m.q+i.q);bag.splice(bag.indexOf(i),1)}else i.q=Math.min(i.q,p.stock[i.s]);touch();sync();open('bag')}});
document.addEventListener('input',e=>{if(e.target.id=='search')find(e.target.value);if(e.target.closest('#auth')&&$('#err'))$('#err').textContent=''});
document.addEventListener('keydown',e=>{if(e.key=='Escape')close()});
if($('#news'))$('#news').onsubmit=e=>{e.preventDefault();e.target.reset();say('Demo: sign-up is not connected yet')};
let fade;function slide(n){const list=DB.s.slides,h=list[n],el=$('.hero');if(!h||!el)return;el.classList.add('fade');clearTimeout(fade);
fade=setTimeout(()=>{$('#hero').src=h.img;$('#hero').alt=h.head;$('h1').textContent=h.head;$('.sub').textContent=h.sub;$('.hero p').textContent=h.tag;$('.hero .btn.red').textContent=h.cta;el.classList.remove('fade')},250);
$('#dots').innerHTML=list.map((_,i)=>`<button class="${i==n?'a':''}" data-s="${i}" aria-label="Slide ${i+1}"></button>`).join('')+` 0${n+1} / 0${list.length}`}
if($('#dots'))$('#dots').onclick=e=>e.target.dataset.s&&slide(+e.target.dataset.s);
addEventListener('scroll',()=>{$('nav').classList.toggle('on',scrollY>30);$('.mark')&&($('.mark').style.transform=`translateY(${scrollY*.15}px)`)},{passive:true});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!still&&$('.mark'))addEventListener('mousemove',e=>$('.mark').style.transform=`translate(${(e.clientX/innerWidth-.5)*-30}px,${(e.clientY/innerHeight-.5)*-20}px)`);
const io=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting&&x.target.classList.add('in')),{threshold:.1});$$('.rv').forEach(x=>io.observe(x));
const cv=$('canvas'),g=cv.getContext('2d'),size=()=>{cv.width=innerWidth;cv.height=innerHeight};size();addEventListener('resize',size);
const em=Array.from({length:innerWidth<700?30:65},(_,i)=>({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.4,v:Math.random()*.0007+.0002,o:Math.random()*6,c:i%5?'#ff2a35':'#fff'}));
(function tick(t=0){g.clearRect(0,0,cv.width,cv.height);for(const p of em){p.y=(p.y-p.v+1)%1;g.globalAlpha=Math.sin(p.y*Math.PI)*(.35+.25*Math.sin(t/700+p.o));g.fillStyle=p.c;g.beginPath();g.arc(p.x*cv.width+Math.sin(t/1500+p.o)*14,p.y*cv.height,p.r,0,7);g.fill()}if(!still)requestAnimationFrame(tick)})();
function route(){close();const h=location.hash.slice(1);
if($('#product')){const p=h?get(h):P[0];$('#product').innerHTML=p?detail(p):'<h2>Product not found</h2><a class="btn red" href="shop.html">Back to shop</a>';document.title=(p?p.n:'Product not found')+' | ELITE'}
else if($('#tabs')){const f=h.toUpperCase();if(['OUTERWEAR','HOODIES','BOTTOMS','ACCESSORIES'].includes(f))filter=f}
grid();icons()}
addEventListener('hashchange',route);
if($('#editorial img'))$('#editorial img').src=DB.s.hero;
if($('#hero'))slide(0);route();sync();

const subtotal=()=>bag.reduce((a,i)=>{const p=get(i.id);return p?a+price(p)*i.q:a},0);
let promo=null;
const loadPromo=async()=>{const want=applied;try{const c=want?await Codes.get(want):null;if(want==applied)promo=c}catch(e){console.warn(e);promo=null}};
function evalPromo(codeStr,t){const c=promo&&promo.code==String(codeStr).trim().toUpperCase()?promo:null,no=reason=>({valid:false,discount:0,reason});
if(!c||!c.on)return no('Invalid code');if(c.exp&&new Date(c.exp+'T23:59:59')<new Date())return no('Code expired');if(t<c.min)return no('Minimum order not met');
return{valid:true,discount:Math.round(Math.min(t,c.type=='%'?t*c.val/100:+c.val)*100)/100,reason:'Code applied'}}
let applied=localStorage.elcode||'';
loadPromo().then(()=>view=='bag'&&open('bag'));
sync();
document.addEventListener('submit',async e=>{if(e.target.id!='code')return;e.preventDefault();applied=localStorage.elcode=e.target.querySelector('input').value.trim().toUpperCase();touch();cloudPush();await loadPromo();open('bag');say(applied?evalPromo(applied,subtotal()).reason:'Promo code removed')});
const adminButton=()=>$('#adm')||document.body.insertAdjacentHTML('beforeend','<a id="adm" class="btn red" href="admin.html" style="position:fixed;left:12px;bottom:12px;z-index:25;background:var(--bg)">✎ Admin mode: open dashboard</a>');
addEventListener('storage',e=>e.key=='eldb'&&location.reload());

var user=null,ready=false,busy=false,signup=false,queue=Promise.resolve();
function cloudPush(){if(!ready)return;localStorage.eldirty=1;UserState.saveCloudState(user.uid,{bag,wish,appliedCode:applied}).then(()=>localStorage.removeItem('eldirty'),()=>say('Could not sync your bag'))}
const msg=e=>({'auth/invalid-credential':'Wrong email or password.','auth/wrong-password':'Wrong password.','auth/email-already-in-use':'That email already has an account.','auth/weak-password':'Use at least 6 characters.','auth/unauthorized-domain':'Add this domain under Authentication settings in Firebase.','auth/invalid-email':'Enter a valid email.','auth/popup-closed-by-user':'Google sign-in was cancelled.','auth/popup-blocked':'Allow pop-ups, then try again.','auth/too-many-requests':'Too many attempts. Try again later.'}[e.code]||e.message);
function account(){if(!user)return`<h2>${signup?'Create account':'Sign in'}</h2><form id="auth" novalidate>${signup?'<input class="field" name="name" maxlength="100" placeholder="Full name (optional)">':''}<input class="field" name="email" type="email" placeholder="Email" required><input class="field" name="pw" type="password" placeholder="Password" required><p id="err" role="alert" style="color:var(--red)"></p><button class="btn red wide">${signup?'CREATE ACCOUNT':'SIGN IN'}</button></form>${signup?'<p><small>See our <a href="privacy.html" style="text-decoration:underline">Privacy Policy</a>.</small></p>':'<button class="btn wide" data-act="reset">Forgot password?</button>'}<button class="btn wide" data-act="mode">${signup?'I already have an account':'Create an account'}</button>`;
return`<h2>Account</h2><p>${esc(user.fullName)}<br>${esc(user.email)}<br>Saved pieces: ${wish.length}</p><h3>Order history</h3><div id="orders">Loading…</div>${user.role=='admin'?'<a class="btn red wide" href="admin.html">ADMIN DASHBOARD</a>':''}<button class="btn wide" data-act="signout">SIGN OUT</button>`}
function showOrders(){const set=h=>{const el=$('#orders');if(el)el.innerHTML=h};Orders.listMyOrders(user.uid).then(l=>set(l.map(o=>`<div class="row">${esc(o.createdAt?.toDate().toLocaleDateString()||'Just now')} · ${esc(o.items.reduce((a,i)=>a+i.q,0))} items · ${C}${esc((+o.total).toFixed(2))} · ${esc(o.status)}</div>`).join('')||'<p>No orders yet.</p>'),()=>set('<p>Orders could not load. Try again shortly.</p>'))}
function checkout(){if(!bag.length)return;view='order';const f=(n,l,v='',t='text')=>`<input class="field" name="${n}" type="${t}" placeholder="${l}" aria-label="${l}" value="${esc(v)}" maxlength="200" required>`;
$('#panel').innerHTML=`<button class="x" data-act="close" aria-label="Close">×</button><h2 id="ptitle">Your details</h2><form id="order">${f('name','Full name',user?.fullName)}${f('phone','Phone number','','tel')}${f('wilaya','City (il)')}${f('address','District and full address')}<input class="field" name="note" placeholder="Note (optional)" maxlength="300"><input name="hp_field" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px"><label style="display:flex;gap:8px;font-size:13px;margin:8px 0"><input type="checkbox" name="terms" value="yes" required><span>I accept the <a href="terms.html" target="_blank" style="text-decoration:underline">Terms &amp; Conditions</a>. My data is handled as described in the <a href="privacy.html" target="_blank" style="text-decoration:underline">Privacy Policy</a>.</span></label><p>No online payment. We will contact you to confirm your order.</p><p id="err" role="alert" style="color:var(--red)"></p><button class="btn red wide">PLACE ORDER</button></form>`}
async function placeOrder(form){if(busy||!bag.length)return;const err=m=>{const el=$('#err');el?el.textContent=m:say(m)};
if(!ORDERS_URL.startsWith('https://'))return err('Ordering is not connected yet.');
const v=Object.fromEntries(new FormData(form));const rawPhone=String(v.phone||'').trim();
if(!/^[+\d\s\-()]{8,20}$/.test(rawPhone)||rawPhone.replace(/\D/g,'').length<8)return err('Enter a valid phone number.');
busy=true;const btn=form.querySelector('button');btn.disabled=true;btn.textContent='SENDING…';
await loadPromo();const subtotalNow=subtotal(),r=evalPromo(applied,subtotalNow),items=bag.filter(i=>get(i.id)).map(i=>({...i,name:get(i.id).n,price:price(get(i.id))}));
const sig=JSON.stringify([v,bag]);let last={};try{last=JSON.parse(localStorage.elorder)}catch(e){}
const id=last.sig==sig?last.id:'EL-'+Date.now().toString(36).toUpperCase();
try{localStorage.elorder=JSON.stringify({sig,id});
const res=await fetch(ORDERS_URL,{method:'POST',signal:AbortSignal.timeout(30000),body:JSON.stringify({...v,id,email:user?.email||'',lines:bag.map(({id,s,q})=>({id,s,q})),items:items.map(i=>`${i.name} (${i.s}) x${i.q}`).join(', '),subtotal:subtotalNow,discount:r.discount,total:subtotalNow-r.discount,code:r.valid?applied:''})});
const out_=await res.json();if(!out_.ok)throw Error(out_.error);
if(user)Orders.createDemoOrder({userId:user.uid,items,subtotal:subtotalNow,discount:r.discount,promoCode:r.valid?applied:''}).catch(e=>{console.warn(e);say('Order sent, but it was not added to your history')});
touch();bag=[];applied='';['elcode','elorder'].forEach(k=>localStorage.removeItem(k));sync();
$('#panel').innerHTML=`<button class="x" data-act="close" aria-label="Close">×</button><h2 id="ptitle">Order received</h2><p>Your order number is ${esc(id)}. We will contact you to confirm it.</p>`}
catch(e){console.warn(e);err(e.message=='rate'?'Please wait a minute, then try again.':e.message=='limit'?'Maximum 5 of each item per order.':e.message=='Out of stock'?'One or more items are out of stock.':'Your order was not sent. Check your bag and connection, then try again.');btn.disabled=false;btn.textContent='PLACE ORDER'}finally{busy=false}}
document.addEventListener('submit',e=>{if(e.target.id=='order'){e.preventDefault();placeOrder(e.target)}});
document.addEventListener('submit',async e=>{if(e.target.id!='auth')return;e.preventDefault();const el=$('#err');if(el)el.textContent='';const v=Object.fromEntries(new FormData(e.target));
if(!v.email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)){if(el)el.textContent='Enter a valid email.';return}
if(!v.pw||v.pw.length<6){if(el)el.textContent='Use at least 6 characters.';return}
if(signup&&v.pw.length<8){if(el)el.textContent='Use at least 8 characters.';return}
try{signup?await Auth.signUp(v.email,v.pw,v.name||''):await Auth.signIn(v.email,v.pw)}catch(x){if(el)el.textContent=msg(x)}});
async function onUser(p){user=p;ready=false;$('#who').textContent=p?(p.fullName||p.email)[0].toUpperCase():'';
if(p){const s=await UserState.mergeGuestStateOnLogin(p.uid);bag=s.bag;wish=s.wish;applied=localStorage.elcode=s.appliedCode;bag=bag.filter(i=>{const pr=get(i.id);return pr&&!out(pr)&&pr.stock?.[i.s]>0}).map(i=>({...i,q:Math.min(i.q,get(i.id).stock[i.s])}));ready=true;await loadPromo();sync();if(p.role=='admin')adminButton()}
else{$('#adm')?.remove();if(localStorage.elowner){['elowner','elcode','eldirty'].forEach(k=>localStorage.removeItem(k));bag=[];wish=[];applied='';sync()}}
grid();if(view=='acct')open('acct')}
Store.sync().then(changed=>{if(changed===true)return location.reload();if(changed=='mem'){Object.assign(DB.s,Store.mem.s);P.splice(0,P.length,...Store.mem.products);renderChrome('');route();if($('#hero'))slide(0)}Auth.onAuthChange(p=>queue=queue.then(()=>onUser(p)).catch(e=>say(msg(e))))});
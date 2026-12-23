// Paste your Google Apps Script web app URL between the quotes (it ends with /exec)
const ORDERS_URL='https://script.google.com/macros/s/AKfycbwQ1nwZgsLVf563AcP_jSu_gUv8lb7DaT3eNBVVcqoPgqOyFJOk5AZ2-EcwfY-HudPB/exec';
// Data layer. Replace these functions with API calls when you add a backend.
const SIZES=['S','M','L','XL','2XL'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.SIZES=SIZES;window.esc=esc;
const mk=(id,n,c,p,d)=>({id,n,c,p,sale:0,d,fab:'Heavyweight cotton blend',fit:'Oversized fit',img:[`img/${id}.jpg`],stock:{S:8,M:8,L:8,XL:8,'2XL':3},tags:['NEW']});
const DEF={products:[mk('bomber','Elite Dragon Bomber Jacket','OUTERWEAR',420,'Black shell with twin crimson dragon embroidery.'),mk('hoodie','Kaiju Oversized Hoodie — Crimson','HOODIES',260,'Dropped shoulders and a deep hood.'),mk('cargo','Urban Cargo Pants — Onyx','BOTTOMS',210,'Utility pockets and a tapered tactical fit.')],
codes:[{code:'ELITE20',type:'%',val:20,min:0,exp:'',on:true}],
s:{bar:'FREE EXPRESS SHIPPING ON ORDERS OVER $250 — WORLDWIDE DELIVERY',barOn:true,color:'#e60012',head:'The Dragon Reborn',sub:'WINTER / SPRING 2027 COLLECTION',tag:'High-end streetwear forged in tradition. Elite craftsmanship meets untamed urban aesthetics.',cta:'SHOP THE COLLECTION →',hero:'img/hero.jpg',ship:250,cur:'$',maint:false}};
const first=s=>({img:s.hero,head:s.head,sub:s.sub,tag:s.tag,cta:s.cta});
DEF.s.slides=[first(DEF.s),{img:'img/hero2.jpg',head:'Crimson Rising',sub:'NEW ARRIVALS',tag:'Heavyweight layers in deep crimson and onyx.',cta:'SHOP THE COLLECTION →'}];
const Store={
 get(){let db;try{db=JSON.parse(localStorage.eldb)}catch(e){}if(!db)return structuredClone(DEF);if(!db.s.slides?.length)db.s.slides=[first(db.s)];return db},
 set(db){localStorage.eldb=JSON.stringify(db)},
 saveSlides(a){const h=a[0];this.saveSettings({slides:a,hero:h.img,head:h.head,sub:h.sub,tag:h.tag,cta:h.cta})},
 edit(fn){const db=this.get();fn(db);this.set(db)},
 updateProduct(p){this.edit(d=>{const i=d.products.findIndex(x=>x.id==p.id);i<0?d.products.push(p):d.products[i]=p})},
 deleteProduct(id){this.edit(d=>d.products=d.products.filter(x=>x.id!=id))},
 savePromo(c){this.edit(d=>{d.codes=d.codes.filter(x=>x.code!=c.code);d.codes.push(c)})},
 saveSettings(o){this.edit(d=>Object.assign(d.s,o))},
 reset(){localStorage.removeItem('eldb')},
 uploadImage(file){return new Promise((ok,no)=>{const i=new Image(),src=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(src);const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.drawImage(i,0,0,c.width,c.height);let alpha=false;if(/png|webp/.test(file.type)){const d=g.getImageData(0,0,c.width,c.height).data;for(let n=3;n<d.length;n+=4)if(d[n]<255){alpha=true;break}}ok(c.toDataURL(alpha?file.type:'image/jpeg',.82))};i.onerror=no;i.src=src})}
};

// ---- Firebase layer ----
const Cloud=import('./firebase-config.js').then(m=>m.default,e=>(console.warn(e),null));
const need=async()=>{const f=await Cloud;if(!f)throw Error('Accounts are not connected yet (check firebase-config.js).');return f};
let profile=null;
const readProfile=async(f,u)=>{if(!u)return null;const d=(await f.getDoc(f.doc(f.db,'users',u.uid))).data()||{};return{uid:u.uid,email:u.email,fullName:d.fullName||'',role:d.role||'customer'}};
const Auth={
 async signUp(email,pw,fullName){const f=await need(),{user}=await f.createUserWithEmailAndPassword(f.auth,email,pw);await f.setDoc(f.doc(f.db,'users',user.uid),{email,fullName,role:'customer'});profile=await readProfile(f,user);this.cb?.(profile)},
 async signIn(email,pw){const f=await need();await f.signInWithEmailAndPassword(f.auth,email,pw)},
 async signInWithGoogle(){const f=await need(),{user}=await f.signInWithPopup(f.auth,new f.GoogleAuthProvider()),ref=f.doc(f.db,'users',user.uid);if(!(await f.getDoc(ref)).data())await f.setDoc(ref,{email:user.email,fullName:user.displayName||'',role:'customer'});profile=await readProfile(f,user);this.cb?.(profile)},
 async signOut(){const f=await need();await f.signOut(f.auth)},
 onAuthChange(cb){this.cb=cb;return need().then(f=>f.onAuthStateChanged(f.auth,async u=>{profile=await readProfile(f,u);cb(profile)}),()=>{})},
 getProfile:()=>profile};
const local=k=>{try{return JSON.parse(localStorage[k])||[]}catch(e){return[]}};
const UserState={
 async loadCloudState(uid){const f=await need();return(await f.getDoc(f.doc(f.db,'userState',uid))).data()||{}},
 async saveCloudState(uid,{bag,wish,appliedCode}){const f=await need();await f.setDoc(f.doc(f.db,'userState',uid),{bag,wish,appliedCode,updatedAt:f.serverTimestamp()})},
 async mergeGuestStateOnLogin(uid){let{bag=[],wish=[],appliedCode=''}=await this.loadCloudState(uid);const own=localStorage.elowner;
  if(own==uid&&localStorage.eldirty){bag=local('elbag');wish=local('elwish');appliedCode=localStorage.elcode||''}
  else if(!own){for(const i of local('elbag')){const x=bag.find(o=>o.id==i.id&&o.s==i.s);x?x.q=Math.max(x.q,i.q):bag.push(i)}wish=[...new Set([...wish,...local('elwish')])];appliedCode=localStorage.elcode||appliedCode}
  await this.saveCloudState(uid,{bag,wish,appliedCode});['elbag','elwish','elcode','eldirty'].forEach(k=>localStorage.removeItem(k));localStorage.elowner=uid;return{bag,wish,appliedCode}}};
const Orders={
 async createDemoOrder({userId,items,subtotal,discount,promoCode}){const f=await need();await f.addDoc(f.collection(f.db,'orders'),{userId,items,subtotal,discount,promoCode,total:subtotal-discount,status:'demo',createdAt:f.serverTimestamp()})},
 async listMyOrders(uid){const f=await need();return(await f.getDocs(f.query(f.collection(f.db,'orders'),f.where('userId','==',uid),f.orderBy('createdAt','desc')))).docs.map(d=>({id:d.id,...d.data()}))}};
Store.set=function(db){db.rev=Date.now();const json=JSON.stringify(db);localStorage.eldb=json;this.pending=need().then(f=>f.setDoc(f.doc(f.db,'storeConfig','main'),JSON.parse(json)))};
Store.reset=function(){this.set(structuredClone(DEF))};
Store.sync=async()=>{try{const f=await need(),r=(await f.getDoc(f.doc(f.db,'storeConfig','main'))).data();if(r&&r.rev!==Store.get().rev){localStorage.eldb=JSON.stringify(r);return true}}catch(e){console.warn(e)}return false};
const compress=Store.uploadImage;
Store.uploadImage=async file=>{const f=await Cloud,data=await compress(file);if(!f)return data;if(profile?.role!='admin')throw Error('Owner access required');const r=f.ref(f.storage,`product-media/${Date.now()}-${file.name}`);await f.uploadBytes(r,await(await fetch(data)).blob());return f.getDownloadURL(r)};

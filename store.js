// Paste your Google Apps Script web app URL between the quotes (it ends with /exec)
const ORDERS_URL='https://script.google.com/macros/s/AKfycbxkejUOm_q-nQwQefvKuv1JrmsafiFgTjXqbHcCgOKc9v7UJhhnj1EGuX42IKgShPzn/exec';
// Data layer. Replace these functions with API calls when you add a backend.
const SIZES=['S','M','L','XL','2XL'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.SIZES=SIZES;window.esc=esc;
const mk=(id,n,c,p,d)=>({id,n,c,p,sale:0,d,fab:'Heavyweight cotton blend',fit:'Oversized fit',img:[`img/${id}.jpg`],stock:{S:8,M:8,L:8,XL:8,'2XL':3},tags:['NEW']});
const DEF={products:[mk('bomber','Elite Dragon Bomber Jacket','OUTERWEAR',420,'Black shell with twin crimson dragon embroidery.'),mk('hoodie','Kaiju Oversized Hoodie — Crimson','HOODIES',260,'Dropped shoulders and a deep hood.'),mk('cargo','Urban Cargo Pants — Onyx','BOTTOMS',210,'Utility pockets and a tapered tactical fit.')],
s:{bar:'FREE EXPRESS SHIPPING ON ORDERS OVER {THRESHOLD} — WORLDWIDE DELIVERY',barOn:true,color:'#e60012',head:'The Dragon Reborn',sub:'WINTER / SPRING 2027 COLLECTION',tag:'High-end streetwear forged in tradition. Elite craftsmanship meets untamed urban aesthetics.',cta:'SHOP THE COLLECTION →',hero:'img/hero.jpg',ship:250,cur:'$',maint:false}};
const first=s=>({img:s.hero,head:s.head,sub:s.sub,tag:s.tag,cta:s.cta});
DEF.s.slides=[first(DEF.s),{img:'img/hero2.jpg',head:'Crimson Rising',sub:'NEW ARRIVALS',tag:'Heavyweight layers in deep crimson and onyx.',cta:'SHOP THE COLLECTION →'}];
const Store={
 get(){if(this.mem)return structuredClone(this.mem);let db;try{db=JSON.parse(localStorage.eldb)}catch(e){}if(!db)return structuredClone(DEF);if(!db.s.slides?.length)db.s.slides=[first(db.s)];return db},
 set(db){localStorage.eldb=JSON.stringify(db)},
 saveSlides(a){const h=a[0];this.saveSettings({slides:a,hero:h.img,head:h.head,sub:h.sub,tag:h.tag,cta:h.cta})},
 edit(fn){const db=this.get();fn(db);this.set(db)},
 updateProduct(p){this.edit(d=>{const i=d.products.findIndex(x=>x.id==p.id);i<0?d.products.push(p):d.products[i]=p})},
 deleteProduct(id){this.edit(d=>d.products=d.products.filter(x=>x.id!=id))},
 saveSettings(o){this.edit(d=>Object.assign(d.s,o))},
 reset(){this.set({...structuredClone(DEF),rev:this.get().rev})},
 uploadImage(file){return new Promise((ok,no)=>{const i=new Image(),src=URL.createObjectURL(file);i.onload=()=>{URL.revokeObjectURL(src);const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.drawImage(i,0,0,c.width,c.height);let alpha=false;if(/png|webp/.test(file.type)){const d=g.getImageData(0,0,c.width,c.height).data;for(let n=3;n<d.length;n+=4)if(d[n]<255){alpha=true;break}}ok(c.toDataURL(alpha?file.type:'image/jpeg',.82))};i.onerror=()=>{URL.revokeObjectURL(src);no(Error('Unsupported image file'))};i.src=src})}
};

// ---- Firebase layer ----
const Cloud=import('./firebase-config.js').then(m=>m.default,e=>(console.warn(e),null));
const need=async()=>{const f=await Cloud;if(!f)throw Error('Accounts are not connected yet (check firebase-config.js).');return f};
let profile=null;
const readProfile=async(f,u)=>{if(!u)return null;let d={};try{const ref=f.doc(f.db,'users',u.uid),s=await f.getDoc(ref);if(s.exists())d=s.data();else await f.setDoc(ref,{email:u.email,role:'customer'},{merge:true})}catch(e){console.warn(e)}return{uid:u.uid,email:u.email,fullName:d.fullName||u.displayName||'',role:d.role||'customer'}};
const Codes={
 async get(code){if(!/^[A-Z0-9_-]{1,30}$/.test(code))return null;const f=await need();return(await f.getDoc(f.doc(f.db,'codes',code))).data()||null},
 async list(){const f=await need();return(await f.getDocs(f.collection(f.db,'codes'))).docs.map(d=>d.data())},
 async save(c){const f=await need();await f.setDoc(f.doc(f.db,'codes',c.code),c)},
 async remove(code){const f=await need();await f.deleteDoc(f.doc(f.db,'codes',code))}};
const Auth={
 async reset(email){const f=await need();await f.sendPasswordResetEmail(f.auth,email)},
 async signUp(email,pw,fullName){const f=await need(),{user}=await f.createUserWithEmailAndPassword(f.auth,email,pw);await f.setDoc(f.doc(f.db,'users',user.uid),{email,fullName,role:'customer'});await f.updateProfile(user,{displayName:fullName});profile=await readProfile(f,user);this.cb?.(profile)},
 async signIn(email,pw){const f=await need();await f.signInWithEmailAndPassword(f.auth,email,pw)},
 async google(){const f=await need();await f.signInWithPopup(f.auth,new f.GoogleAuthProvider())},
 async signOut(){const f=await need();await f.signOut(f.auth)},
 onAuthChange(cb){this.cb=cb;return need().then(f=>f.onAuthStateChanged(f.auth,async u=>{profile=await readProfile(f,u);cb(profile)}),()=>{})},
 getProfile:()=>profile};
const local=k=>{try{const v=JSON.parse(localStorage[k]);return Array.isArray(v)?v:[]}catch(e){return[]}};
const UserState={
 async loadCloudState(uid){const f=await need();return(await f.getDoc(f.doc(f.db,'userState',uid))).data()||{}},
 async saveCloudState(uid,{bag,wish,appliedCode}){const f=await need();await f.setDoc(f.doc(f.db,'userState',uid),{bag,wish,appliedCode,updatedAt:f.serverTimestamp()})},
 async mergeGuestStateOnLogin(uid){let{bag=[],wish=[],appliedCode=''}=await this.loadCloudState(uid);if(!Array.isArray(bag))bag=[];if(!Array.isArray(wish))wish=[];const own=localStorage.elowner;
  if(own==uid&&localStorage.eldirty){bag=local('elbag');wish=local('elwish');appliedCode=localStorage.elcode||''}
  else if(!own){for(const i of local('elbag')){const x=bag.find(o=>o.id==i.id&&o.s==i.s);x?x.q=Math.max(x.q,i.q):bag.push(i)}wish=[...new Set([...wish,...local('elwish')])];appliedCode=localStorage.elcode||appliedCode}
  await this.saveCloudState(uid,{bag,wish,appliedCode});['elbag','elwish','elcode','eldirty'].forEach(k=>localStorage.removeItem(k));localStorage.elowner=uid;return{bag,wish,appliedCode}}};
const Orders={
 async createDemoOrder({userId,items,subtotal,discount,promoCode}){const f=await need();await f.addDoc(f.collection(f.db,'orders'),{userId,items,subtotal,discount,promoCode,total:subtotal-discount,status:'pending',createdAt:f.serverTimestamp()})},
 async listMyOrders(uid){const f=await need();return(await f.getDocs(f.query(f.collection(f.db,'orders'),f.where('userId','==',uid),f.orderBy('createdAt','desc')))).docs.map(d=>({id:d.id,...d.data()}))}};
Store.set=function(db){const base=db.rev,next={...db,rev:Date.now()};delete next.codes;const json=JSON.stringify(next);this.pending=need().then(async f=>{const ref=f.doc(f.db,'storeConfig','main');await f.runTransaction(f.db,async t=>{const s=await t.get(ref);if(s.exists()&&s.data().rev!==base)throw Error('The store changed elsewhere. Reload and try again.');t.set(ref,JSON.parse(json))});try{localStorage.eldb=json;this.mem=null}catch(e){this.mem=JSON.parse(json)}})};
Store.sync=async()=>{try{const f=await need(),r=(await f.getDoc(f.doc(f.db,'storeConfig','main'))).data();if(r&&r.rev!==Store.get().rev){try{localStorage.eldb=JSON.stringify(r)}catch(e){Store.mem=r;return'mem'}return true}return false}catch(e){console.warn(e);return null}};
const compress=Store.uploadImage;
Store.uploadImage=async file=>{const f=await Cloud,data=await compress(file);if(!f)return data;if(profile?.role!='admin')throw Error('Owner access required');const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');const r=f.ref(f.storage,`product-media/${Date.now()}-${safeName}`);await f.uploadBytes(r,await(await fetch(data)).blob());return f.getDownloadURL(r)};

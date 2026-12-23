// PASTE YOUR KEYS (Firebase console > Project settings > Your apps > Web app)
export const firebaseConfig={apiKey:'AIzaSyB9ipZDCm5pUjXvsmBvlV3n3oHlHF_JuE4',authDomain:'elite-collection-86f28.firebaseapp.com',projectId:'elite-collection-86f28',storageBucket:'elite-collection-86f28.firebasestorage.app',messagingSenderId:'857009571306',appId:'1:857009571306:web:700312a1dc9a7c0c1e5e93'};
// Optional bot protection: paste a reCAPTCHA v3 site key registered under Firebase App Check.
const APPCHECK_KEY='';
let fb=null;
if(!firebaseConfig.apiKey.startsWith('PASTE')){
 const [A,a,f,s]=await Promise.all(['app','auth','firestore','storage'].map(n=>import(`https://www.gstatic.com/firebasejs/10.14.1/firebase-${n}.js`)));
 const app=A.initializeApp(firebaseConfig);
 if(APPCHECK_KEY){const c=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-check.js');c.initializeAppCheck(app,{provider:new c.ReCaptchaV3Provider(APPCHECK_KEY),isTokenAutoRefreshEnabled:true})}
 fb={...a,...f,...s,auth:a.getAuth(app),db:f.getFirestore(app),storage:s.getStorage(app)};
}
export default fb;

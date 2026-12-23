// PASTE YOUR KEYS (Firebase console > Project settings > Your apps > Web app)
export const firebaseConfig={apiKey:'PASTE_API_KEY',authDomain:'PASTE.firebaseapp.com',projectId:'PASTE_PROJECT_ID',storageBucket:'PASTE_BUCKET',messagingSenderId:'PASTE_ID',appId:'PASTE_APP_ID'};
let fb=null;
if(!firebaseConfig.apiKey.startsWith('PASTE')){
 const [A,a,f,s]=await Promise.all(['app','auth','firestore','storage'].map(n=>import(`https://www.gstatic.com/firebasejs/10.14.1/firebase-${n}.js`)));
 const app=A.initializeApp(firebaseConfig);
 fb={...a,...f,...s,auth:a.getAuth(app),db:f.getFirestore(app),storage:s.getStorage(app)};
}
export default fb;

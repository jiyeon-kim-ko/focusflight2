// Firebase Console > 프로젝트 설정 > 내 앱 > 웹 앱 구성
const firebaseConfig = {
  apiKey: "AIzaSyBR-rPDqD99Gh2BcfudD5ZKDwCFx99DOpk",
  authDomain: "focusflight-a9f29.firebaseapp.com",
  projectId: "focusflight-a9f29",
  storageBucket: "focusflight-a9f29.firebasestorage.app",
  messagingSenderId: "204249966546",
  appId: "1:204249966546:web:51a7c071749784c2be8a0b"
};
const status = text => document.getElementById('cloud-status').textContent=text;
if(!firebaseConfig.apiKey){window.cloudLogin=()=>alert('firebase-sync.js에 Firebase 설정을 입력하세요.');}
else {
try {
const base='https://www.gstatic.com/firebasejs/13.4.0/';
const {initializeApp}=await import(base+'firebase-app.js');
const {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged}=await import(base+'firebase-auth.js');
const {getFirestore,doc,getDoc,setDoc}=await import(base+'firebase-firestore.js');
const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
let uid=null, queue=Promise.resolve();
window.cloudLogin=async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider());}catch(e){status('로그인 실패: '+e.code);}};
window.cloudLogout=async()=>{await queue;await signOut(auth);};
onAuthStateChanged(auth,async user=>{uid=null;if(!user){window.ffProfile(null);status('로컬 학습 모드');return;}try{const snap=await getDoc(doc(db,'users',user.uid));if(auth.currentUser?.uid!==user.uid)return;window.ffProfile(user.uid,snap.exists()?JSON.parse(snap.data().payload):null);uid=user.uid;status('Google 로그인 · '+user.email);}catch(e){status('기록 불러오기 실패: '+e.code);}});
window.cloudSave=state=>{if(!uid)return;const target=uid,payload=JSON.stringify(state);if(new TextEncoder().encode(payload).length>900000){status('기록 용량 한도 초과: 로컬에만 저장');return;}queue=queue.catch(()=>{}).then(async()=>{if(auth.currentUser?.uid!==target)return;await setDoc(doc(db,'users',target),{payload});status('클라우드 저장 완료');}).catch(e=>status('클라우드 저장 실패: '+e.code));};
}catch(e){status('Firebase 초기화 실패 · 로컬 학습 가능');}
}

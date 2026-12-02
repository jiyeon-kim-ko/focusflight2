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
const {getFirestore,doc,getDoc,runTransaction}=await import(base+'firebase-firestore.js');
const app=initializeApp(firebaseConfig), auth=getAuth(app), db=getFirestore(app);
let uid=null, queue=Promise.resolve(), timer=null, pending=null, baseline=null, conflict=false;
function flush(){clearTimeout(timer);timer=null;if(!uid||!pending||conflict)return queue;const target=uid,payload=pending;pending=null;queue=queue.catch(()=>{}).then(async()=>{if(auth.currentUser?.uid!==target||conflict)return;try{await runTransaction(db,async tx=>{const ref=doc(db,'users',target),snap=await tx.get(ref),remote=snap.exists()?snap.data().payload:null;if(remote!==baseline)throw Error('FF_CONFLICT');tx.set(ref,{payload});});baseline=payload;status(pending?'클라우드 저장 대기 중':'클라우드 저장 완료');}catch(e){if(e.message==='FF_CONFLICT'){conflict=true;status('다른 기기 기록 변경 감지 · 덮어쓰기 차단 · 기록 백업 후 새로고침');}else{pending=pending||payload;status('클라우드 저장 실패: '+(e.code||e.message));}}});return queue;}
window.cloudFlush=flush;
window.cloudLogin=async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider());}catch(e){status('로그인 실패: '+e.code);}};
window.cloudLogout=async()=>{await flush();if(conflict||pending){alert('저장되지 않은 기록이 있습니다. 먼저 기록 백업을 해 주세요.');return;}await signOut(auth);};
onAuthStateChanged(auth,async user=>{uid=null;clearTimeout(timer);pending=null;conflict=false;baseline=null;if(!user){window.ffProfile(null);status('로컬 학습 모드');return;}try{const snap=await getDoc(doc(db,'users',user.uid));if(auth.currentUser?.uid!==user.uid)return;baseline=snap.exists()?snap.data().payload:null;const localRaw=localStorage.getItem('ff4:'+user.uid);if(localRaw&&baseline&&localRaw!==baseline){const local=JSON.parse(localRaw),remote=JSON.parse(baseline);const differs=JSON.stringify(local.records)!==JSON.stringify(remote.records)||JSON.stringify(local.daily5)!==JSON.stringify(remote.daily5)||JSON.stringify(local.rounds)!==JSON.stringify(remote.rounds)||JSON.stringify(local.custom)!==JSON.stringify(remote.custom)||JSON.stringify(local.extra6)!==JSON.stringify(remote.extra6);if(differs){const recoveryKey='ff5-recovery:'+user.uid;localStorage.setItem(recoveryKey,localRaw);if(confirm('이 기기의 저장 기록과 클라우드 기록이 다릅니다. 이 기기 기록을 유지할까요? 취소를 누르면 클라우드 기록을 사용합니다. 기존 기기 기록은 복구용으로 별도 보존합니다.')){window.ffProfile(user.uid,local);uid=user.uid;status('기기 기록 유지 · 클라우드 저장 전 백업 권장');return;}}}window.ffProfile(user.uid,baseline?JSON.parse(baseline):null);uid=user.uid;status('Google 로그인 · '+user.email);}catch(e){status('기록 불러오기 실패: '+(e.code||e.message));}});
window.cloudSave=state=>{if(!uid||conflict)return;const payload=JSON.stringify(state);if(new TextEncoder().encode(payload).length>900000){status('기록 용량 한도 초과: 로컬에만 저장');return;}pending=payload;status('클라우드 저장 대기 중');if(!timer)timer=setTimeout(flush,4000);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
window.addEventListener('pagehide',flush);
}catch(e){status('Firebase 초기화 실패 · 로컬 학습 가능');}
}

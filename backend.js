import {firebaseConfig,firebaseEnabled} from './firebase-config.js';

const DEMO_KEY='ds-poll-demo-v1';
function demoBackend(){
 const channel=new BroadcastChannel(DEMO_KEY);
 const state=()=>JSON.parse(localStorage.getItem(DEMO_KEY)||'{"public":{"state":"idle","questions":[]},"responses":{},"private":{}}');
 const emit=()=>{localStorage.setItem(DEMO_KEY,JSON.stringify(current));channel.postMessage('changed');window.dispatchEvent(new Event('poll-change'));};
 let current=state();channel.onmessage=()=>{current=state();window.dispatchEvent(new Event('poll-change'));};
 window.addEventListener('storage',e=>{if(e.key===DEMO_KEY){current=state();window.dispatchEvent(new Event('poll-change'));}});
 let uid=sessionStorage.getItem('poll-demo-id');if(!uid){uid=crypto.randomUUID();sessionStorage.setItem('poll-demo-id',uid);}
 const subscribe=(selector,fn)=>{const handler=()=>fn(selector(current));window.addEventListener('poll-change',handler);handler();return()=>window.removeEventListener('poll-change',handler);};
 return {mode:'demo',uid, signIn:async()=>{}, signOut:async()=>{},onPublic:fn=>subscribe(s=>s.public,fn),onOwn:fn=>subscribe(s=>s.responses[uid]||{},fn),onAll:fn=>subscribe(s=>s.responses,fn),
  async saveDraft(questions,correct){current=state();current.private={correct};current.public={state:'idle',questions,round:crypto.randomUUID()};current.responses={};emit();},
  async setState(v){current=state();current.public.state=v;emit();},
  async vote(question,value){current=state();if(current.public.state!=='open')throw Error('The poll is closed.');current.responses[uid]??={};current.responses[uid][question]=value;emit();},
  async loadResponses(){return state().responses;},async loadKeys(){return state().private.correct||{};},async loadPublished(){return state().public.results||null;},
  async publish(results){current=state();current.public.results=results;current.public.state='results';emit();}
 };
}
async function firebaseBackend(){
 if(!firebaseEnabled)throw Error('Firebase is not configured. See the setup instructions or use demo mode.');
 const [{initializeApp},{getAuth,signInAnonymously,signInWithEmailAndPassword,signOut,onAuthStateChanged},{getDatabase,ref,onValue,set,get,update}]=await Promise.all([
  import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js')]);
 const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
 const isAdmin=location.pathname.endsWith('/admin.html');
 const restored=await new Promise(resolve=>{let unsub;unsub=onAuthStateChanged(auth,u=>{resolve(u);queueMicrotask(()=>unsub?.());});});
 if(!isAdmin&&!restored)await signInAnonymously(auth);
 const listen=(path,fn)=>onValue(ref(db,path),snapshot=>fn(snapshot.val()),err=>console.error(err));
 return {mode:'firebase',get uid(){return auth.currentUser?.uid},get user(){return auth.currentUser},
  signIn:async(email,password)=>signInWithEmailAndPassword(auth,email,password),signOut:async()=>signOut(auth),
  onPublic:fn=>listen('session/public',fn),onOwn:fn=>listen(`session/responses/${auth.currentUser.uid}`,fn),onAll:fn=>listen('session/responses',fn),
  async saveDraft(questions,correct){const round=crypto.randomUUID();await update(ref(db),{'session/public':{state:'idle',questions,round},'session/private':{correct},'session/responses':null,'session/results':null});},
  async setState(state){await set(ref(db,'session/public/state'),state);},
  async vote(question,value){await set(ref(db,`session/responses/${auth.currentUser.uid}/${question}`),value);},
  async loadResponses(){return (await get(ref(db,'session/responses'))).val()||{}},async loadKeys(){return (await get(ref(db,'session/private/correct'))).val()||{}},
  async loadPublished(){return (await get(ref(db,'session/results'))).val()},
  async publish(results){await update(ref(db),{'session/results':results,'session/public/state':'results'});},
  onResults:fn=>listen('session/results',fn)
 };
}
export async function connect(){return new URLSearchParams(location.search).get('demo')==='1'?demoBackend():firebaseBackend();}

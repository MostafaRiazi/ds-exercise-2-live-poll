import {connect} from './backend.js';
import {LETTERS} from './sample.js';
const app=document.querySelector('#app'),connection=document.querySelector('#connection');
let backend,pub=null,own={},position=0,busy=false,unsubOwn=null;
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
function render(){
 app.replaceChildren();let card=el('section','card');app.append(card);
 if(!pub||pub.state==='idle'){card.append(el('p','eyebrow','EXERCISE 2.1'),el('h1','','You’re in.'),el('p','muted','Keep this page open. Your instructor will start the poll when it is time.'));let w=el('div','waiting');w.append(el('span','pulse'),el('span','','Waiting for the instructor'));card.append(w);return;}
 if(pub.state==='closed'||pub.state==='results'){card.append(el('p','eyebrow','POLL CLOSED'),el('h1','','Thanks for taking part.'),el('p','muted','The instructor will share the results with the class.'));return;}
 const questions=pub.questions||[];if(questions.length!==3){card.append(el('h1','','Poll is being prepared.'));return;}
 let q=questions[position];const saved=own[`q${position+1}`];
 card.append(el('p','eyebrow',`EXERCISE 2.1  /  QUESTION ${position+1} OF 3`),el('h1','',`Question ${position+1}`),el('p','muted','Read the question on the classroom slide, then choose one answer.'));
 const progress=el('div','progress');for(let i=0;i<3;i++){let p=el('span',i===position?'active':own[`q${i+1}`]?'done':'');progress.append(p)}card.append(progress);
 const list=el('div','choices');q.options.forEach((value,i)=>{const button=el('button','choice'+(saved===LETTERS[i]?' selected':''));button.type='button';button.disabled=busy;button.setAttribute('aria-pressed',String(saved===LETTERS[i]));button.append(el('span','letter',LETTERS[i]),el('span','choice-text',value));button.onclick=async()=>{if(busy)return;busy=true;render();try{await backend.vote(`q${position+1}`,LETTERS[i]);own[`q${position+1}`]=LETTERS[i];if(position<2)position++;else position=3;}catch(e){alert(e.message||'Could not submit. Please try again.')}finally{busy=false;render();}};list.append(button)});card.append(list);
 const foot=el('div','student-foot');if(position>0){const prev=el('button','text-button','← Previous');prev.onclick=()=>{position--;render()};foot.append(prev)}if(saved&&position<2){const next=el('button','text-button','Next question →');next.onclick=()=>{position++;render()};foot.append(next)}card.append(foot);
}
function renderDone(){app.replaceChildren();let card=el('section','card');card.append(el('p','eyebrow','ALL DONE'),el('h1','','Answers submitted.'),el('p','muted','Your responses were saved. You can review or change them while the poll remains open.'));let b=el('button','secondary','Review answers');b.onclick=()=>{position=0;render()};card.append(b);app.append(card)}
const draw=render;render=function(){if(pub?.state==='open'&&position===3)renderDone();else draw();};
try{backend=await connect();connection.textContent=backend.mode==='demo'?'Demo · this browser only':'Connected';backend.onPublic(value=>{const previousRound=pub?.round;pub=value;if(previousRound&&pub?.round!==previousRound){position=0;own={};}render()});unsubOwn=backend.onOwn(value=>{own=value||{};if(!busy)render()});}catch(e){connection.textContent='Unavailable';app.replaceChildren();let c=el('section','card');c.append(el('h1','','Unable to connect'),el('p','muted',e.message));app.append(c)}

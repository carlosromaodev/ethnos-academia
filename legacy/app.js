import { featured, ico, poster } from './ui.js';
import { login, shell, home, catalogue, results, detail, lesson, community, profile } from './views.js';

const app = document.querySelector('#app');
const alertBox = document.querySelector('#announcement');
const stateKey = 'ethnos.academia.v1';
let data, state, index = 0, filter = 'Todos', query = '', noticeTimer;
function announce(text) {
  clearTimeout(noticeTimer);
  alertBox.textContent = text;
  noticeTimer = setTimeout(() => { alertBox.textContent=''; }, 3200);
}
function readState() {
  const defaults = { saved: [], likes: [], comments: [], progress: { fotografia: [0] } };
  try {
    const stored = JSON.parse(localStorage.getItem(stateKey));
    if (!stored) return defaults;
    const ids = data.courses.map(c=>c.id);
    const strings = a => Array.isArray(a) ? [...new Set(a.filter(v=>typeof v==='string'))] : [];
    const comments = Array.isArray(stored.comments) ? stored.comments.filter(c=>c && ids.includes(c.course) && ['id','name','text','age','initials','tint'].every(k=>typeof c[k]==='string') && Number.isFinite(c.likes)) : [];
    return { saved:strings(stored.saved).filter(id=>ids.includes(id)), likes:strings(stored.likes), comments,
      progress:Object.fromEntries(data.courses.map(c=>[c.id,Array.isArray(stored.progress?.[c.id])?[...new Set(stored.progress[c.id].filter(i=>Number.isInteger(i)&&i>=0&&i<c.lessons.length))]:[]])) };
  } catch { return defaults; }
}
function persist() {
  try { localStorage.setItem(stateKey, JSON.stringify(state)); } catch { announce('A memória deste navegador está cheia ou indisponível.'); }
}
const route = () => location.hash.slice(1).split('/');
function display(moveFocus=false) {
  if (!data) {
    app.innerHTML=login(index);
    document.title='Entrar — ETHNOS';
    return;
  }
  const [raw,id,n]=route();
  const page=['cursos','curso','aula','comunidade','perfil'].includes(raw)?raw:'inicio';
  const course=data.courses.find(c=>c.id===id);
  let content, title;
  if (page==='cursos') { content=catalogue(data,state,filter,query);title='Cursos'; }
  else if(page==='curso'&&course) {content=detail(course,state);title=course.title;}
  else if(page==='aula'&&course&&/^\d+$/.test(n)&&course.lessons[Number(n)]) {content=lesson(course,Number(n),state);title=course.lessons[Number(n)][0];}
  else if(page==='comunidade') {content=community(data,state,course?.id);title='Comunidade';}
  else if(page==='perfil') {content=profile(data,state);title='Perfil';}
  else if(page==='inicio') {content=home(data,state,index);title='Início';}
  else {location.replace('#cursos');return;}
  app.innerHTML=shell(page,content,data.student);
  document.title=title+' — ETHNOS';
  if(moveFocus) {document.querySelector('#main')?.focus({preventScroll:true});window.scrollTo(0,0);}
}
function rerenderFocus(selector) {
  display();
  const target=document.querySelector(selector);
  target?.focus({preventScroll:true});
}
async function request(body) {
  const res=await fetch('/api/portal',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
  const json=await res.json();
  return {ok:res.ok,status:res.status,json};
}
function enter(json) { data=json;state=readState();display(true); }
async function start() {
  try {
    const response=await request();
    if(response.ok) return enter(response.json);
    if(response.status!==401) throw Error();
    display();
  } catch { display();document.querySelector('#login-error').textContent='Não foi possível contactar a academia. Tenta entrar novamente.'; }
}
app.addEventListener('submit',async e=>{
  e.preventDefault();
  if(e.target.id==='login-form') {
    const form=e.target, button=form.querySelector('[type=submit]'), error=document.querySelector('#login-error');
    if(button.disabled) return;
    button.disabled=true;button.textContent='A entrar…';error.textContent='';
    try {
      const res=await request({action:'login',phone:form.phone.value,password:form.password.value,remember:form.remember.checked});
      if(!res.ok) {error.textContent=res.json.error||'Não foi possível entrar.';return;}
      enter(res.json);
    } catch {error.textContent='Não foi possível ligar à academia. Tenta novamente.';}
    finally {button.disabled=false;button.innerHTML='Entrar na academia '+ico('right',18);}
  }
  if(e.target.id==='post-form') {
    const input=document.querySelector('#post-text'), value=input.value.trim();
    if(!value) {input.setCustomValidity('Escreve um comentário antes de publicar.');input.reportValidity();return;}
    const course=document.querySelector('#post-course').value;
    state.comments.unshift({id:crypto.randomUUID(),course,name:data.student.name,initials:data.student.initials,tint:'apricot',age:'nesta sessão',text:value,likes:0});
    persist();
    const current=route()[1];
    if(current && current!==course) location.hash='comunidade/'+course;
    else display();
    announce('Comentário publicado.');
  }
});
app.addEventListener('input',e=>{
  if(e.target.id==='query') {query=e.target.value;document.querySelector('#results').innerHTML=results(data,state,filter,query);}
  if(e.target.id==='post-text') e.target.setCustomValidity('');
});
app.addEventListener('change',e=>{if(e.target.id==='feed-course') location.hash='comunidade'+(e.target.value?'/'+e.target.value:'');});
app.addEventListener('click',async e=>{
  const b=e.target.closest('button');
  if(!b) return;
  const d=b.dataset;
  if(d.slide) {
    index=(index+Number(d.slide)+featured.length)%featured.length;
    document.querySelector('#poster').innerHTML=poster(index,!!data);
    document.querySelector('[data-slide="'+d.slide+'"]').focus({preventScroll:true});
    announce(featured[index].category+' · '+featured[index].name);return;
  }
  if(d.action==='password') {
    const input=document.querySelector('#password'), show=input.type==='password';
    input.type=show?'text':'password';b.setAttribute('aria-pressed',String(show));
    b.setAttribute('aria-label',show?'Ocultar palavra-passe':'Mostrar palavra-passe');
    b.innerHTML=ico(show?'hidden':'eye');return;
  }
  if(!data) return;
  if(d.filter) {filter=d.filter;rerenderFocus('[data-filter="'+filter+'"]');}
  if(d.action==='clear-filter') {filter='Todos';query='';rerenderFocus('#query');}
  if(d.action==='saved') {filter='Guardados';query='';location.hash='cursos';}
  if(d.save) {
    const saved=state.saved.includes(d.save);
    state.saved=saved?state.saved.filter(id=>id!==d.save):[...state.saved,d.save];persist();
    rerenderFocus('[data-save="'+d.save+'"]');
    if(!document.querySelector('[data-save="'+d.save+'"]')) document.querySelector('[data-filter="Guardados"]')?.focus({preventScroll:true});
    announce(saved?'Curso removido dos guardados.':'Curso guardado.');
  }
  if(d.complete) {
    const done=state.progress[d.complete]||[], n=Number(d.lesson);
    if(!done.includes(n)) {state.progress[d.complete]=[...done,n];persist();}
    display();document.querySelector('.reader .text-link')?.focus({preventScroll:true});announce('Aula concluída.');
  }
  if(d.like) {
    state.likes=state.likes.includes(d.like)?state.likes.filter(id=>id!==d.like):[...state.likes,d.like];
    persist();rerenderFocus('[data-like="'+d.like+'"]');
  }
  if(d.action==='logout') {
    b.disabled=true;
    try {
      const response=await request({action:'logout'});if(!response.ok) throw Error();
      data=null;state=null;index=0;filter='Todos';query='';history.replaceState(null,'',location.pathname);display();
      window.scrollTo(0,0);document.querySelector('#main').focus({preventScroll:true});
    } catch {b.disabled=false;announce('Não foi possível terminar a sessão. Tenta novamente.');}
  }
});
window.addEventListener('hashchange',()=>display(true));
window.addEventListener('storage',e=>{if(data && e.key===stateKey){state=readState();display();}});
window.addEventListener('pageshow',e=>{if(e.persisted) start();});
start();


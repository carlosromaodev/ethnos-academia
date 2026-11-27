const app = document.querySelector('#app');
const navigation = document.querySelector('dialog');
const smallScreen = matchMedia('(max-width:939px)');
const screens = Array.from(document.querySelectorAll('template[data-page]'));
const pageNames = new Map(Array.from(navigation.querySelectorAll('nav a'), a => [a.hash.slice(1), a.textContent]));

function activateFields() {
  const values = new Map([
    ['ana.exemplo@email.ao', ['Email ou telemóvel','text']],
    ['Ana Exemplo', ['Nome completo','text']], ['nome@email.ao',['Email','email']],
    ['923 000 312',['Telemóvel','tel']], ['923 000 31',['Telemóvel','tel']]
  ]);
  for (const node of app.querySelectorAll('span,div')) {
    if (node.childElementCount || !node.parentElement || !['entrar','registo'].includes(app.dataset.page)) continue;
    const sample = node.textContent.trim();
    const config = /^•{4,}$/.test(sample) ? ['Palavra-passe','password'] : values.get(sample);
    if (!config) continue;
    const field = document.createElement('input');
    field.className = 'field';
    field.type = config[1];
    field.setAttribute('aria-label',config[0]);
    field.placeholder = sample;
    node.replaceChildren(field);
  }
  for (const node of app.querySelectorAll('span,b')) {
    if (node.textContent.trim() !== 'Mostrar') continue;
    const button = document.createElement('button');
    button.textContent = 'Mostrar';
    button.onclick = () => {
      const field = app.querySelector('input[aria-label="Palavra-passe"]');
      if (!field) return;
      field.type = field.type === 'password' ? 'text' : 'password';
      button.textContent = field.type === 'password' ? 'Mostrar' : 'Ocultar';
    };
    node.replaceWith(button);
  }
}

function render() {
  homeResize?.disconnect();
  const requested = location.hash.slice(1);
  logout.hidden=!account;
  if (/^(cursos|comunidade)(\/|$)|^(curso|aula)\//.test(requested)) {location.replace('/legacy/#'+requested);return;}
  document.querySelector('#student-bar').hidden=!account;
  if (/^curso-[1-5]$/.test(requested)) {showCourse(Number(requested.slice(-1)));return;}
  const social=['mural','agenda','colegas'].includes(requested) || (requested.startsWith('pessoa-') && Object.hasOwn(members,requested.slice(7))) || requested.startsWith('conversa-');
  let key = social || screens.some(screen=>screen.dataset.page===requested) ? requested : 'inicio';
  if((social || privatePages.has(key)) && !account){afterLogin=key;location.replace('#entrar');return;}
  if(social){setupCommunity(key);navigation.close();app.focus({preventScroll:true});return;}
  const layouts = smallScreen.matches ? ['mobile','compact','wide'] : ['wide','mobile','compact'];
  const candidates = screens.filter(screen => screen.dataset.page === key);
  const source = layouts.map(layout => candidates.find(item => item.dataset.layout === layout)).find(Boolean);
  app.replaceChildren(source.content.cloneNode(true));
  app.dataset.page = key;
  activateFields();
  if(key==='painel')setupHomeRails();
  setupAccess(key);
  if(account && app.querySelector('.frame.mobile>div:first-child img[alt^="ETHNOS"]')) app.querySelector('.frame.mobile>div:first-child').hidden=true;
  if(key==='certificados')setupCertificates();
  if(key==='catalogo')setupCatalogue();
  const logo = app.querySelector('img[alt^="ETHNOS"]');
  if (logo && !logo.closest('a')) {
    const home = document.createElement('a');
    home.href = '#inicio';
    home.setAttribute('aria-label','ETHNOS Angola · Início');
    logo.replaceWith(home);
    home.append(logo);
  }
  document.title = (pageNames.get(key) || app.querySelector('h1,h2')?.textContent || 'Academia') + ' · ETHNOS Angola';
  navigation.close();
  app.focus({preventScroll:true});

}
document.addEventListener('click', event => {
  if (event.target.closest('[data-menu]')) navigation.showModal();
  if (event.target.closest('[data-close], dialog a') || event.target === navigation) navigation.close();
});
app.addEventListener('input', event => {
  if (!event.target.matches('.digit')) return;
  event.target.value = event.target.value.replace(/\D/g,'');
  if (event.target.value) event.target.nextElementSibling?.focus();
});
smallScreen.addEventListener('change',render);
history.scrollRestoration='manual';
const positions=new Map();
let currentEntry=window.navigation?.currentEntry?.key || location.hash;
let pendingTransition;
window.addEventListener('hashchange',()=>{
  const nextEntry=window.navigation?.currentEntry?.key || location.hash;
  const restore=positions.get(nextEntry);
  positions.set(currentEntry,{y:scrollY,rails:Array.from(app.querySelectorAll('.home-rail ul'),track=>[track.id,track.scrollLeft])});
  currentEntry=nextEntry;
  const draw=()=>{
    if(currentEntry!==nextEntry)return;
    render();
    connectMotion();
    if(restore)for(const [id,x] of restore.rails){const track=document.getElementById(id);if(track)track.scrollLeft=x;}
    window.scrollTo({top:restore?.y || 0,behavior:'instant'});
  };
  pendingTransition?.skipTransition();
  if(document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches){
    const transition=document.startViewTransition(draw);
    pendingTransition=transition;
    transition.ready.catch(error=>{if(error.name!=='AbortError')console.warn('Transição visual indisponível',error);});
    transition.finished.then(()=>{if(pendingTransition===transition)pendingTransition=null;});
  }else draw();
});
let account = null;
let academyCourses = [];
let afterLogin = 'painel';
const privatePages = new Set(['certificados','painel','mural','meus-cursos','aula','atividade','progresso','sala','pagamento','referencia','confirmacao','turma']);
const otherCourses = [
  null,
  ['Inteligência Cultural nas Organizações','Marta Kiala','Online · 6 semanas','Trabalhe a escuta intercultural, a leitura de contextos e a comunicação em equipas angolanas.','organizacoes'],
  ['Introdução ao Documentário Etnográfico','João Manuel','Presencial · 10 semanas','Da preparação da entrevista à montagem, acompanhe uma história de campo e construa uma curta documental.','documentario'],
  ['Património, Memória e Comunidades','Luísa Kiala','Híbrido · 12 semanas','Recolha histórias orais, organize um arquivo comunitário e desenhe um projecto de memória com os moradores.','patrimonio'],
  ['Fundamentos de Consultoria Sociocultural','Marta Kiala','Online · 6 semanas','Explore o diagnóstico participativo e construa uma proposta de intervenção com uma comunidade.','consultoria'],
  ['Escrita de Relatórios de Investigação','Paulo Neto','Online · 4 semanas','Transforme notas de campo em argumentos claros, com fontes, contexto e exemplos.','escrita']
];
function showCourse(index) {
  const [title,teacher,format,description,photo] = otherCourses[index];
  app.innerHTML = '<article class="course-detail"><a href="#catalogo">← Catálogo</a><h1></h1><img alt=""><p class="course-format"></p><p class="summary"></p><a href="#mural">Conhecer a comunidade →</a></article>';
  const jacket=screens.find(item=>item.dataset.page==='catalogo').content.querySelector('[data-course="'+index+'"]').cloneNode(true);
  jacket.removeAttribute('href');jacket.removeAttribute('data-course');
  const heading=document.createElement('h1');heading.textContent=title;jacket.querySelector('strong').replaceWith(heading);
  app.querySelector('h1').remove();app.querySelector('.course-detail img').replaceWith(jacket);
  app.querySelector('.course-format').textContent=format+' · '+teacher;
  app.querySelector('.summary').textContent=description;
  app.dataset.page='curso-'+index;
  document.title=title+' · ETHNOS Angola';
  navigation.close();

}
function comments() {
  try {return JSON.parse(localStorage.getItem('ethnos.mural.v2') || '[]');} catch {return [];}
}
async function sessionRequest(body) {
  const options = body ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {cache:'no-store'};
  return fetch('/api/portal',options);
}
app.addEventListener('submit',async event=>{
  if(event.target.id!=='access')return;
  event.preventDefault();
  const form=event.target, button=app.querySelector('[data-login]');
  button.disabled=true;
  try {
    const response=await sessionRequest({action:'login',phone:form.elements.phone.value,password:form.elements.password.value,remember:!!form.elements.remember?.checked});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error || 'Não foi possível entrar.');
    account=result.student;academyCourses=result.courses;location.hash=afterLogin;
  } catch(error) {form.querySelector('[role=alert]').textContent=error.message;}
  finally{button.disabled=false;}
});
const logout=navigation.querySelector('[data-action=logout]');
logout.textContent='Terminar sessão';

logout.onclick=async()=>{
  if(!(await sessionRequest({action:'logout'})).ok)return;
  account=null;afterLogin='painel';location.hash='entrar';render();
};
async function startPortal() {
  try {const response=await sessionRequest();if(response.ok){const data=await response.json();account=data.student;academyCourses=data.courses;}} catch {}
  render();
}
let homeResize;
function setupHomeRails() {
  const list = app.querySelector('#continuar-lista');
  const lessons = [{title:'Métodos de Investigação Etnográfica', lesson:'Registar o que se observa', completed:8, total:14, photo:'assets/etnografia.jpg', url:'#aula'}];
  let progress = {fotografia:[0]};
  try {
    const stored = JSON.parse(localStorage.getItem('ethnos.academia.v1'));
    if (stored?.progress) progress = stored.progress;
  } catch {}
  for (const course of academyCourses) {
    const done = new Set((Array.isArray(progress[course.id]) ? progress[course.id] : []).filter(n => Number.isInteger(n) && n >= 0 && n < course.lessons.length));
    const next = course.lessons.findIndex((_, index) => !done.has(index));
    if (!done.size || next === -1) continue;
    lessons.push({title:course.title, lesson:course.lessons[next][0], completed:done.size, total:course.lessons.length, photo:'/legacy/images/'+course.id+'.webp', url:'/legacy/#aula/'+course.id+'/'+next});
  }
  for (const course of lessons) {
    const item = document.createElement('li');
    item.innerHTML = '<a class="resume-card"><img alt=""><div><small></small><strong></strong><span></span><progress aria-label="Aulas concluídas"></progress></div><b aria-hidden="true">↗</b></a>';
    const link = item.querySelector('a');
    link.href = course.url;
    link.querySelector('img').src = course.photo;
    link.querySelector('small').textContent = course.title;
    link.querySelector('strong').textContent = course.lesson;
    link.querySelector('span').textContent = course.completed+' de '+course.total+' aulas concluídas';
    const meter = link.querySelector('progress');
    meter.max = course.total; meter.value = course.completed;
    list.append(item);
  }
  homeResize = new ResizeObserver(entries => entries.forEach(entry => entry.target.dispatchEvent(new Event('scroll'))));
  for (const rail of app.querySelectorAll('.home-rail')) {
    const track = rail.querySelector('ul');
    const [previous, next] = rail.querySelectorAll('header button');
    function update() {
      const end = track.scrollWidth - track.clientWidth;
      previous.disabled = track.scrollLeft < 2;
      next.disabled = track.scrollLeft >= end - 2;
      previous.parentElement.hidden = end < 2;
    }
    function move(direction) {
      const start = track.firstElementChild.getBoundingClientRect().left;
      const stops = Array.from(track.children, item => item.getBoundingClientRect().left - start);
      const x = track.scrollLeft;
      const left = direction > 0 ? stops.find(stop => stop > x+2) ?? track.scrollWidth : stops.reverse().find(stop => stop < x-2) ?? 0;
      track.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
    previous.onclick = () => move(-1);
    next.onclick = () => move(1);
    track.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      if(event.key==='Home' || event.key==='End') track.scrollLeft = event.key==='Home' ? 0 : track.scrollWidth;
      else move(event.key==='ArrowLeft' ? -1 : 1);
    };
    track.addEventListener('scroll',update,{passive:true});
    homeResize.observe(track);
    update();
  }
}

startPortal();

function setupCatalogue() {
  const mobile = app.querySelector('.mobile');
  const formats=['Híbrido','Online','Presencial','Híbrido','Online','Online'];
  const weeks=[8,6,10,12,6,4];
  const cards=Array.from(app.querySelectorAll('[data-course]'));
  let filter='',theme='',duration='';
  const controls=[];
  const scope=app.querySelector('[data-filter-panel]') || app;
  const themes=['Investigação','Organizações','Audiovisual','Cultura e património','Organizações','Investigação'];
  const searchText=mobile?'Pesquisar cursos':'Pesquisar por tema, formador ou palavra-chave';
  const searchLabel=Array.from(app.querySelectorAll('div,span')).find(el=>Array.from(el.childNodes).some(n=>n.nodeType===3 && n.textContent.trim()===searchText));
  const input=document.createElement('input');input.type='search';input.className='field';input.placeholder=searchText;input.setAttribute('aria-label','Pesquisar cursos');
  if(searchLabel) {const node=Array.from(searchLabel.childNodes).find(n=>n.nodeType===3 && n.textContent.trim()===searchText);node.replaceWith(input);}
  const status=mobile?Array.from(app.querySelectorAll('span')).find(el=>el.textContent.trim()==='6 cursos · Investigação'):Array.from(app.querySelectorAll('span')).find(el=>el.textContent.includes('4 resultados')&&!el.children.length);
  function update(){
    let count=0;
    cards.forEach((card,index)=>{
      const match=(!filter||formats[index]===filter)&&(!theme||themes[index]===theme)&&(!duration||(duration==='Até 4 sem.' && weeks[index]<=4)||(duration==='4–12' && weeks[index]>=4 && weeks[index]<=12)||(duration==='12+' && weeks[index]>12))&&card.textContent.toLocaleLowerCase().includes(input.value.trim().toLocaleLowerCase());
      card.style.setProperty('display',match?'':'none',match?'':'important');if(match){card.style.removeProperty('display');count++;}
    });
    for(const [label,control] of controls) {
      const selected=label===filter||label===theme||label===duration||(label==='Todos'&&!filter);
      control.setAttribute('aria-pressed',String(selected));
      if(control.firstElementChild && formats.includes(label)){
        Object.assign(control.firstElementChild.style,{border:'1px solid #1a1611',background:selected?'#1a1611':'transparent'});
      }else if(label!=='limpar'){
        Object.assign(control.style,{background:selected?'#1a1611':'transparent',color:selected?'#faf6ef':'#1a1611',border:'1px solid #d8cfbf'});
      }
    }
    const total=[filter,theme,duration].filter(Boolean).length;
    const indicator=app.querySelector('[data-filter-count]');
    if(indicator){indicator.textContent=mobile?String(total):total+' filtros ativos · ';indicator.hidden=mobile&&!total;}
    if(status)status.textContent=count+' '+(count===1?'curso':'cursos');
  }
  if(searchLabel && !mobile)searchLabel.style.flex='1';
  input.oninput=update;
  const toggle=app.querySelector('[data-filter-toggle]');
  if(toggle){
    const strip=Array.from(app.querySelectorAll('span')).find(el=>el.textContent==='Todos')?.parentElement;
    if(strip){toggle.setAttribute('aria-expanded','true');toggle.onclick=()=>{
      const expanded=toggle.getAttribute('aria-expanded')==='true';
      strip.style.display=expanded?'none':'flex';toggle.setAttribute('aria-expanded',String(!expanded));
    };}
  }
  for(const label of ['Todos','Online','Híbrido','Presencial','Gratuitos','limpar',...new Set(themes),'Até 4 sem.','4–12','12+']) {
    const control=Array.from(scope.querySelectorAll('span,div')).find(el=>el.textContent.trim()===label && !el.closest('[data-course]') && !Array.from(el.children).some(c=>c.textContent.trim()===label));
    if(!control)continue;
    control.setAttribute('role','button');control.tabIndex=0;control.style.cursor='pointer';
    controls.push([label,control]);
    control.onclick=()=>{
      if(label==='limpar'){filter=theme=duration='';input.value='';}
      else if(themes.includes(label)){theme=theme===label?'':label;}
      else if(['Até 4 sem.','4–12','12+'].includes(label)){duration=duration===label?'':label;}
      else filter=label==='Todos'||label===filter?'':label;
      update();
    };
    control.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();control.click();}};
  }
  update();
}


function setupCertificates(){
  const paper=app.querySelector('.certificate-paper');
  const progress=app.querySelector('.certificate-progress');
  const accountName=account?.name || 'Alex Manuel';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  progress.after(status);
  for(const button of app.querySelectorAll('[data-certificate]')){
    button.onclick=async()=>{
      const action=button.dataset.certificate;
      if(action==='PDF'){window.print();return;}
      if(action==='Verificar'){status.textContent='ETH-C-2291 · Certificado de demonstração emitido em nome de '+accountName+'.';return;}
      if(action==='Partilhar'){
        const text='ETHNOS Angola · Workshop de Inteligência Cultural · '+accountName+' · ETH-C-2291';
        try{if(navigator.share)await navigator.share({title:'Certificado ETHNOS',text});else{await navigator.clipboard.writeText(text);status.textContent='Dados do certificado copiados.';}}
        catch(error){if(error.name!=='AbortError')status.textContent=text;}
        return;
      }
      const target=action.startsWith('Emitidos')?paper:progress;
      target.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      target.tabIndex=-1;target.focus({preventScroll:true});
    };
  }
}



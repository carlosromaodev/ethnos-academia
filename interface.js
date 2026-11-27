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
  const requested = location.hash.slice(1);
  logout.hidden=!account;
  if (/^(cursos|comunidade)(\/|$)|^(curso|aula)\//.test(requested)) {location.replace('/legacy/#'+requested);return;}
  if (/^curso-[1-3]$/.test(requested)) {showCourse(Number(requested.slice(-1)));return;}
  let key = screens.some(screen=>screen.dataset.page===requested) ? requested : 'inicio';
  if(privatePages.has(key) && !account){afterLogin=key;location.replace('#entrar');return;}
  const layouts = smallScreen.matches ? ['mobile','compact','wide'] : ['wide','mobile','compact'];
  const candidates = screens.filter(screen => screen.dataset.page === key);
  const source = layouts.map(layout => candidates.find(item => item.dataset.layout === layout)).find(Boolean);
  app.replaceChildren(source.content.cloneNode(true));
  app.dataset.page = key;
  activateFields();
  if(key==='mural')showPosts();
  if(key==='catalogo')setupCatalogue();
  const logo = app.querySelector('img[alt^="ETHNOS"]');
  if (logo && !logo.closest('a')) {
    const home = document.createElement('a');
    home.href = '#inicio';
    home.setAttribute('aria-label','ETHNOS Angola · Início');
    logo.replaceWith(home);
    home.append(logo);
  }
  document.title = pageNames.get(key) + ' · ETHNOS Angola';
  navigation.close();
  app.focus({preventScroll:true});
  window.scrollTo(0,0);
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
window.addEventListener('hashchange',render);
let account = null;
let afterLogin = 'painel';
const privatePages = new Set(['painel','mural','meus-cursos','aula','atividade','progresso','sala','pagamento','referencia','confirmacao','turma']);
const otherCourses = [
  null,
  ['Inteligência Cultural nas Organizações','Marta Kiala','Online · 6 semanas','Trabalhe a escuta intercultural, a leitura de contextos e a comunicação em equipas angolanas.','organizacoes'],
  ['Introdução ao Documentário Etnográfico','João Manuel','Presencial · 10 semanas','Da preparação da entrevista à montagem, acompanhe uma história de campo e construa uma curta documental.','documentario'],
  ['Património, Memória e Comunidades','Luísa Kiala','Híbrido · 12 semanas','Recolha histórias orais, organize um arquivo comunitário e desenhe um projecto de memória com os moradores.','patrimonio']
];
function showCourse(index) {
  const [title,teacher,format,description,photo] = otherCourses[index];
  app.innerHTML = '<article class="course-detail"><a href="#catalogo">← Catálogo</a><h1></h1><img alt=""><p class="course-format"></p><p class="summary"></p><a href="#mural">Conhecer a comunidade →</a></article>';
  app.querySelector('h1').textContent=title;
  app.querySelector('img').src='assets/'+photo+'.jpg';
  app.querySelector('.course-format').textContent=format+' · '+teacher;
  app.querySelector('.summary').textContent=description;
  app.dataset.page='curso-'+index;
  document.title=title+' · ETHNOS Angola';
  navigation.close();
  window.scrollTo(0,0);
}
function comments() {
  try {return JSON.parse(localStorage.getItem('ethnos.mural.v2') || '[]');} catch {return [];}
}
function showPosts() {
  const field=app.querySelector('#message');
  if (!field) return;
  const panel=field.parentElement.parentElement;
  const section=document.createElement('section');
  section.setAttribute('aria-label','Mensagens da turma');
  section.setAttribute('aria-live','polite');
  panel.after(section);
  function refresh() {
    section.replaceChildren();
    const rows=[...comments(),{name:'Teresa Costa',text:'Testei o guia no Kikolo. Pedir autorização antes de abrir o caderno fez toda a diferença na conversa.'},{name:'Nuno Silva',text:'Partilhei com a turma as perguntas que usei na entrevista sobre memória do bairro.'}];
    for(const row of rows) {
      const article=document.createElement('article');article.className='post';
      const name=document.createElement('strong');name.textContent=row.name;
      const body=document.createElement('p');body.textContent=row.text;
      article.append(name,body);section.append(article);
    }
    app.querySelector('#char-count').textContent=field.value.length+'/500';
  }
  field.oninput=()=>{app.querySelector('#char-count').textContent=field.value.length+'/500';};
  app.querySelector('[data-post]').onclick=()=>{
    const text=field.value.trim();if(!text){field.focus();return;}
    localStorage.setItem('ethnos.mural.v2',JSON.stringify([{name:account.name,text},...comments()].slice(0,100)));
    field.value='';refresh();
  };
  refresh();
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
    const response=await sessionRequest({action:'login',phone:form.elements.phone.value,password:form.elements.password.value,remember:form.elements.remember.checked});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error || 'Não foi possível entrar.');
    account=result.student;location.hash=afterLogin;
  } catch(error) {form.querySelector('[role=alert]').textContent=error.message;}
  finally{button.disabled=false;}
});
const logout=document.createElement('button');
logout.textContent='Terminar sessão';
navigation.querySelector('nav').append(logout);
logout.onclick=async()=>{
  if(!(await sessionRequest({action:'logout'})).ok)return;
  account=null;afterLogin='painel';location.hash='entrar';render();
};
async function startPortal() {
  try {const response=await sessionRequest();if(response.ok)account=(await response.json()).student;} catch {}
  render();
}
startPortal();

function setupCatalogue() {
  const mobile = app.querySelector('.mobile');
  const titles=['Métodos de Investigação Etnográfica',...otherCourses.slice(1).map(course=>course[0])];
  const formats=['Híbrido','Online','Presencial','Híbrido'];
  const exact=(root,text)=>Array.from(root.querySelectorAll('span,div,a,b')).find(el=>el.textContent.trim()===text && !el.children.length);
  if(mobile) {
    const first=app.querySelector('#capa-4').parentElement.parentElement.parentElement;
    const second=app.querySelector('#capa-5').parentElement.parentElement.parentElement;
    first.dataset.course='0';second.dataset.course='1';
    for(let i=2;i<4;i++) {
      const card=second.cloneNode(true);card.dataset.course=String(i);
      const cover=card.querySelector('.cover');cover.removeAttribute('id');cover.style.backgroundImage='url(assets/'+otherCourses[i][4]+'.jpg)';
      for(const [from,to] of [[titles[1],titles[i]],['Marta Kiala',otherCourses[i][1]],['Organizações',i===2?'Audiovisual':'Património'],['6 semanas',i===2?'10 semanas':'12 semanas'],['ONLINE',formats[i].toUpperCase()],['MK',i===2?'JM':'LK']]) {
        const el=exact(card,from);if(el)el.textContent=to;
      }
      second.parentElement.append(card);
    }
    for(const card of app.querySelectorAll('[data-course]')){
      const index=Number(card.dataset.course), title=exact(card,titles[index]);
      if(title && title.tagName!=='A'){
        const a=document.createElement('a');a.href='#curso-'+index;a.textContent=title.textContent;title.replaceChildren(a);
      }
    }
  }
  const cards=Array.from(app.querySelectorAll('[data-course]'));
  let filter='',theme='',duration='';
  const controls=[];
  const themes=['Investigação','Organizações','Audiovisual','Cultura e património'];
  const searchText=mobile?'Pesquisar cursos':'Pesquisar por tema, formador ou palavra-chave';
  const searchLabel=Array.from(app.querySelectorAll('div,span')).find(el=>Array.from(el.childNodes).some(n=>n.nodeType===3 && n.textContent.trim()===searchText));
  const input=document.createElement('input');input.type='search';input.className='field';input.placeholder=searchText;input.setAttribute('aria-label','Pesquisar cursos');
  if(searchLabel) {const node=Array.from(searchLabel.childNodes).find(n=>n.nodeType===3 && n.textContent.trim()===searchText);node.replaceWith(input);}
  const status=mobile?Array.from(app.querySelectorAll('span')).find(el=>el.textContent.trim()==='6 cursos · Investigação'):Array.from(app.querySelectorAll('span')).find(el=>el.textContent.includes('4 resultados')&&!el.children.length);
  function update(){
    let count=0;
    cards.forEach((card,index)=>{
      const match=(!filter||formats[index]===filter)&&(!theme||themes[index]===theme)&&(!duration||duration==='4–12')&&card.textContent.toLocaleLowerCase().includes(input.value.trim().toLocaleLowerCase());
      card.style.setProperty('display',match?'':'none',match?'':'important');if(match){card.style.display=mobile?'flex':'grid';count++;}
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
    if(status)status.textContent=count+' '+(count===1?'curso':'cursos');
  }
  if(searchLabel && !mobile)searchLabel.style.flex='1';
  input.oninput=update;
  for(const label of ['Todos','Online','Híbrido','Presencial','Gratuitos','limpar',...themes,'Até 4 sem.','4–12','12+']) {
    const control=Array.from(app.querySelectorAll('span,div')).find(el=>el.textContent.trim()===label && !el.closest('[data-course]') && !Array.from(el.children).some(c=>c.textContent.trim()===label));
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


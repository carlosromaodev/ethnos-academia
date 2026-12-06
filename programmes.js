const programmes = {
  1: {
    teacher:'Marta Kiala', portrait:'marta-kiala', format:'Online', duration:'6 semanas', price:'Kz 35.000',
    intro:'Aprenda a reconhecer diferenças culturais no trabalho e a conduzir conversas difíceis entre equipas.',
    outcome:'Preparar um plano de comunicação para uma equipa com experiências culturais distintas.',
    modules:[
      ['Ler a cultura de uma organização','Mapear hábitos, regras informais e valores com entrevistas curtas.'],
      ['Escuta e comunicação intercultural','Experimentar perguntas abertas e comparar interpretações do mesmo diálogo.'],
      ['Mediação de conflitos','Analisar um desacordo entre equipas e ensaiar uma conversa mediada.'],
      ['Plano de intervenção','Apresentar um plano de comunicação e propor formas de acompanhar os resultados.']
    ], cohort:'Turma B', schedule:'Sessões online em directo e exercícios ao seu ritmo.'
  },
  2: {
    teacher:'João Manuel', portrait:'joao-manuel', format:'Presencial', duration:'10 semanas', price:'Kz 80.000',
    intro:'Acompanhe uma história de campo em Luanda, da primeira conversa com os participantes à montagem da curta.',
    outcome:'Realizar uma curta documental com uma entrevista, som de ambiente e uma sequência de observação.',
    modules:[
      ['Pesquisa e argumento','Escolher uma situação filmável e negociar o consentimento dos participantes.'],
      ['Imagem e som no terreno','Planificar enquadramentos, gravar som directo e construir uma sequência.'],
      ['Entrevista documental','Preparar e filmar uma entrevista mantendo a continuidade visual e sonora.'],
      ['Montagem e visionamento','Organizar o material, editar a curta e discutir as escolhas com a turma.']
    ], cohort:'Turma de Luanda', schedule:'Oficinas presenciais e prática de rodagem aos sábados.'
  },
  3: {
    teacher:'Luísa Kiala', portrait:'luisa-kiala', format:'Híbrido', duration:'12 semanas', price:'Kz 60.000',
    intro:'Trabalhe com fotografias, objectos e histórias orais para documentar a memória de uma comunidade.',
    outcome:'Organizar um pequeno arquivo comunitário com fichas de inventário e condições de acesso.',
    modules:[
      ['Memória e território','Identificar lugares de memória e construir um mapa com os participantes.'],
      ['História oral','Preparar uma entrevista, recolher autorização e descrever o contexto da gravação.'],
      ['Arquivo comunitário','Digitalizar fotografias, criar fichas e definir critérios de conservação.'],
      ['Devolução à comunidade','Seleccionar materiais e apresentar uma proposta de exposição ou escuta pública.']
    ], cohort:'Turma de património', schedule:'Encontros online e recolha de materiais no terreno.'
  },
  4: {
    teacher:'Marta Kiala', portrait:'marta-kiala', format:'Online', duration:'6 semanas', price:'Kz 40.000',
    intro:'Conduza um diagnóstico participativo e transforme os resultados numa proposta de intervenção sociocultural.',
    outcome:'Entregar uma proposta com prioridades acordadas, cronograma e indicadores de acompanhamento.',
    modules:[
      ['Do pedido à pergunta','Clarificar o problema com a organização e definir o âmbito do diagnóstico.'],
      ['Mapeamento de intervenientes','Identificar os grupos envolvidos e preparar uma oficina de escuta.'],
      ['Diagnóstico participativo','Cruzar entrevistas e mapas colectivos para estabelecer prioridades.'],
      ['Proposta e avaliação','Orçamentar actividades e definir como a comunidade avaliará a intervenção.']
    ], cohort:'Turma de consultoria', schedule:'Oficinas online e análise orientada de um caso.'
  },
  5: {
    teacher:'Paulo Neto', portrait:'paulo-neto', format:'Online', duration:'4 semanas', price:'Sob consulta',
    intro:'Passe das notas de campo a um relatório que apresente uma pergunta clara, evidências e conclusões sustentadas.',
    outcome:'Entregar um relatório curto revisto a partir dos comentários do formador.',
    modules:[
      ['Pergunta e estrutura','Definir o leitor e organizar o argumento num índice comentado.'],
      ['Das notas às evidências','Seleccionar excertos, contextualizar observações e anonimizar participantes.'],
      ['Redacção e referências','Articular descrição e análise, citar fontes e construir uma bibliografia.'],
      ['Revisão editorial','Rever o texto em pares e preparar a versão final do relatório.']
    ], cohort:'Turma única', schedule:'Oficina online com escrita semanal e revisão de textos.'
  }
};
function courseJacket(id) {
  return screens.find(screen=>screen.dataset.page==='catalogo').content.querySelector('[data-course="'+id+'"]');
}
function registrationFor(id) {
  try {return JSON.parse(localStorage.getItem('ethnos.inscricoes.v1') || '{}')[id]===true;} catch {return false;}
}
const screenNumber={curso:'23',programa:'24',turma:'31',pagamento:'32',referencia:'33',confirmacao:'34'};
const paymentMethods=['Multicaixa Express','Pagamento por referência','Transferência bancária'];
function courseRoute(page,id){return '#'+page+(Number(id)?'-'+id:'');}
function checkoutState(id){
  let saved={};try{saved=JSON.parse(sessionStorage.getItem('ethnos.checkout.'+id))||{};}catch{}
  return {group:saved.group===1?1:0,method:[1,2].includes(saved.method)?saved.method:0};
}
function showCourseScreen(id,page){
  const jacket=courseJacket(id),title=jacket.querySelector('strong').textContent;
  const course=programmes[id]||{teacher:'Paulo Neto',role:'Antropólogo · Formador ETHNOS',format:'Híbrido',duration:'8 semanas',price:'Kz 45.000',intro:'Aprender a ver, ouvir e registar o quotidiano.',schedule:'Qui 18:00 online',outcome:'Planear e conduzir trabalho de campo.'};
  const frame=document.getElementById('course-screen-'+screenNumber[page]).content.firstElementChild.cloneNode(true);
  const state=checkoutState(id),area=jacket.querySelector('small').textContent.split(' · ')[0];
  const groupNames=['Turma A · '+course.format,'Turma B · '+(id?course.format:'Online')];
  const group=state.group?'Turma B':'Turma A';
  const date=state.group?'3 fev':'13 jan';
  const values={
    title,photo:jacket.querySelector('.jacket-image').getAttribute('src'),price:course.price,
    area:area.toLocaleUpperCase('pt'),mode:course.format.toLocaleUpperCase('pt'),crumb:'Cursos › '+area,
    intro:course.intro,initials:course.teacher.split(' ').map(s=>s[0]).join(''),teacher:course.teacher,
    role:course.role||area+' · Formação ETHNOS',duration:course.duration,group0:groupNames[0],group1:groupNames[1],
    groupSummary:group+' · início '+date,welcome:'Boas-vindas à '+group+'.',session:date+' · '+course.schedule,
    paid:course.price+' · '+paymentMethods[state.method],receiptCourse:group+' · '+title
  };
  if(id){
    const endDate=(month,day)=>{
      const end=new Date(Date.UTC(2027,month,day+parseInt(course.duration,10)*7-1));
      return end.getUTCDate()+' '+['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][end.getUTCMonth()];
    };
    Object.assign(values,{datesA:'13 jan – '+endDate(0,13),datesB:'3 fev – '+endDate(1,3),scheduleA:course.format,practiceA:course.schedule,cents:course.price==='Sob consulta'?'':',00'});
    Object.assign(values,{rating:['','4,8','4,7','4,9','4,8','—'][id],reviews:'Avaliações · ',students:'Turma da Academia',lessons:course.modules.length+' módulos',lessonNote:'Consultar programa',materials:'Trabalho final',materialNote:'Aplicação prática',terms:course.price==='Sob consulta'?'Valor a confirmar':'Valor do curso'});
  }
  for(const node of frame.querySelectorAll('[data-field]')){
    const key=node.dataset.field;
    if(key==='photo')node.src=values.photo;
    else if(key==='programmeLink')node.href=courseRoute('programa',id);
    else if(key==='enrol'){node.href=courseRoute(registrationFor(id)?'confirmacao':'turma',id);if(registrationFor(id))node.textContent='Ver inscrição';}
    else if(key in values)node.textContent=values[key];
  }
  for(const link of frame.querySelectorAll('[data-route]')){
    const route=link.dataset.route;
    link.href=route==='destination'?(id?'#meus-cursos':'#mural'):courseRoute(route,id);
  }
  if(page==='curso'){
    const badge=frame.querySelector('[data-detail-action=save]');
    const savedKey='ethnos.curso.guardado.'+id;
    function paint(){badge.setAttribute('aria-pressed',String(localStorage.getItem(savedKey)==='1'));}
    badge.onclick=()=>{localStorage.setItem(savedKey,badge.getAttribute('aria-pressed')==='true'?'0':'1');paint();};paint();
    const profile=frame.querySelector('[data-detail-action=teacher]');
    profile.onclick=()=>{
      const dialog=document.createElement('dialog');dialog.className='trainer-dialog';
      const portrait=makeNode('img','profile-photo');portrait.src='assets/'+(course.portrait||'paulo-neto')+'.jpg';portrait.alt='';
      const close=makeNode('button','', 'Fechar');close.onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();
      dialog.append(portrait,makeNode('h2','',course.teacher),makeNode('p','',values.role),close);document.body.append(dialog);dialog.showModal();
    };
  }
  if(page==='programa'){
    const body=frame.querySelector('[data-programme-body]'),rows=Array.from(body.children);
    if(id){
      rows[0].textContent=course.modules.length+' módulos · '+course.duration;
      const model=rows[2].cloneNode(true);
      for(const row of rows.slice(1,5))row.remove();
      course.modules.forEach(([module,description],index)=>{
        const row=model.cloneNode(true);row.firstElementChild.textContent=String(index+1).padStart(2,'0');
        const labels=row.children[1].children;labels[0].textContent=module;labels[1].textContent='Módulo '+(index+1);
        const detail=makeNode('p','module-note',description);detail.hidden=index!==0;
        row.tabIndex=0;row.setAttribute('role','button');const toggle=()=>{row.lastElementChild.textContent=detail.hidden?'+':'−';row.setAttribute('aria-expanded',String(!detail.hidden));};toggle();
        row.onclick=()=>{detail.hidden=!detail.hidden;toggle();};
        row.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();row.click();}};
        rows[5].before(row,detail);
      });
      rows[5].replaceChildren(makeNode('strong','','Avaliações'),makeNode('span','',values.rating==='—'?'Sem avaliações publicadas':values.rating+' / 5'));rows[6].replaceChildren(makeNode('p','',course.outcome));
    }
    frame.querySelector('[data-act=reviews]').onclick=()=>rows[5].scrollIntoView({block:'center'});
  }
  function select(kind,value){
    state[kind]=value;
    sessionStorage.setItem('ethnos.checkout.'+id,JSON.stringify(state));
    for(const option of frame.querySelectorAll('[data-choice="'+kind+'"]')){
      const chosen=Number(option.dataset.value)===value;
      option.setAttribute('aria-checked',String(chosen));
      if(kind==='method'&&Number(option.dataset.value)===0)for(const detail of Array.from(option.children).slice(1))detail.hidden=!chosen;
    }
  }
  for(const option of frame.querySelectorAll('[data-choice]')){
    const kind=option.dataset.choice;
    select(kind,state[kind]);
    option.onclick=()=>select(kind,Number(option.dataset.value));
    option.onkeydown=e=>{if(e.target===option&&[' ','Enter'].includes(e.key)){e.preventDefault();option.click();}};
  }
  function confirm(){
    let records={};try{records=JSON.parse(localStorage.getItem('ethnos.inscricoes.v1'))||{};}catch{}
    records[id]=true;localStorage.setItem('ethnos.inscricoes.v1',JSON.stringify(records));
    location.hash=courseRoute('confirmacao',id);
  }
  const act=(key,fn)=>{const node=frame.querySelector('[data-act="'+key+'"]');if(node)node.onclick=()=>fn(node);return node;};
  const pay=act('pay',()=>{if(state.method===1)location.hash=courseRoute('referencia',id);else confirm();});
  if(pay)pay.textContent=course.price==='Sob consulta'?'Confirmar pedido':'Pagar '+course.price;
  act('confirm',confirm);act('print',()=>window.print());
  for(const [key,value] of [['copy-entity','10452'],['copy-reference','928114507']])act(key,async node=>{try{await navigator.clipboard.writeText(value);node.textContent='Copiado';}catch{node.textContent=value;}});
  act('discount',node=>{if(!node.nextElementSibling?.classList.contains('discount-code')){const input=makeNode('input','discount-code');input.placeholder='Código de desconto';input.setAttribute('aria-label',input.placeholder);node.after(input);input.focus();input.onchange=()=>{input.setCustomValidity(input.value?'Código não reconhecido.':'');input.reportValidity();};}});
  act('calendar',()=>{
    const start=state.group?'20270203':'20270113';
    const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ETHNOS//Academia//PT','BEGIN:VEVENT','UID:curso-'+id+'-'+start+'@ethnos','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART;VALUE=DATE:'+start,'SUMMARY:'+title.replace(/,/g,'\\,'),'END:VEVENT','END:VCALENDAR'].join('\r\n');
    const url=URL.createObjectURL(new Blob([data],{type:'text/calendar'}));const a=document.createElement('a');a.href=url;a.download='ethnos-turma.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  document.querySelector('#student-bar').hidden=true;
  app.replaceChildren(frame);app.dataset.page=courseRoute(page,id).slice(1);navigation.close();document.title=title+' · ETHNOS Angola';app.focus({preventScroll:true});
}

function appendEnrolledCourses() {
  const tabs=app.querySelectorAll('[data-learning-tab]');
  function selectGroup(group){
    for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.learningTab===group));
    for(const item of app.querySelectorAll('[data-learning-group]'))item.hidden=item.dataset.learningGroup!==group;
  }
  for(const tab of tabs)tab.onclick=()=>selectGroup(tab.dataset.learningTab);
  selectGroup('current');
  const enrolled=Object.keys(programmes).filter(registrationFor);
  if(!enrolled.length)return;
  const list=makeNode('section','enrolled-courses');list.dataset.learningGroup='current';list.append(makeNode('h2','','As minhas inscrições'));
  for(const id of enrolled)list.append(courseJacket(id).cloneNode(true));
  app.querySelector('.frame').append(list);
}

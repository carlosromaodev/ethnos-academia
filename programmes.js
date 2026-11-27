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
function showProgramme(id,stage) {
  const course=programmes[id];
  const jacket=courseJacket(id).cloneNode(true);
  const title=jacket.querySelector('strong').textContent;
  const article=makeNode('article','programme');
  const back=makeNode('a','programme-back',stage==='curso'?'← Catálogo de cursos':'← '+title);
  back.href=stage==='curso'?'#catalogo':'#curso-'+id;
  article.append(back);
  if(stage==='curso'){
    const hero=makeNode('div','jacket programme-hero');
    hero.append(...jacket.childNodes);
    const heading=makeNode('h1','',title);
    hero.querySelector('strong').replaceWith(heading);
    article.append(hero);
    const columns=makeNode('div','programme-columns'),content=makeNode('div','programme-content');
    content.append(makeNode('h2','','Sobre o curso'),makeNode('p','',course.intro),makeNode('h2','','O que vai aprender'),makeNode('p','',course.outcome),makeNode('h2','','Programa'));
    course.modules.forEach(([name,description],index)=>{
      const module=makeNode('details','module');
      module.open=index===0;
      const summary=makeNode('summary');
      summary.append(makeNode('small','','M'+(index+1)),makeNode('strong','',name));
      module.append(summary,makeNode('p','',description));content.append(module);
    });
    const side=makeNode('aside','programme-info');
    side.append(makeNode('h2','','Formador'));
    const byline=makeNode('div','programme-author'),pic=makeNode('img','avatar');
    pic.src='assets/'+course.portrait+'.jpg';pic.alt='';byline.append(pic,makeNode('strong','',course.teacher));
    side.append(byline,makeNode('h2','','Turma e inscrição'),makeNode('strong','',course.cohort),makeNode('p','',course.schedule));
    const facts=makeNode('dl');
    for(const [name,value] of [['Modalidade',course.format],['Duração',course.duration],['Valor',course.price],['Certificado','Após conclusão do trabalho final']]){
      facts.append(makeNode('dt','',name),makeNode('dd','',value));
    }
    const registered=registrationFor(id);
    const cta=makeNode('a','programme-cta',registered?'Ver a minha inscrição →':'Inscrever-me →');
    cta.href='#'+(registered?'inscricao':'turma')+'-'+id;
    side.append(facts,cta);columns.append(content,side);article.append(columns);
  }else{
    const confirmed=stage==='inscricao' && registrationFor(id);
    article.append(makeNode('small','profile-role','ACADEMIA · INSCRIÇÃO'),makeNode('h1','',confirmed?'Inscrição confirmada':'Inscrição na turma'),makeNode('h2','',title),makeNode('p','',course.cohort+' · '+course.format+' · '+course.duration),makeNode('p','',course.schedule),makeNode('strong','',course.price),makeNode('p','',confirmed?'Inscrição de demonstração guardada neste navegador.':'Nesta demonstração, a inscrição fica guardada neste navegador e não gera cobrança.'));
    if(confirmed){
      const link=makeNode('a','programme-cta','Abrir os meus cursos →');link.href='#meus-cursos';article.append(link);
    }else{
      const button=makeNode('button','programme-cta','Confirmar inscrição');
      button.onclick=()=>{
        let records={};try{records=JSON.parse(localStorage.getItem('ethnos.inscricoes.v1'))||{};}catch{}
        records[id]=true;localStorage.setItem('ethnos.inscricoes.v1',JSON.stringify(records));
        location.replace('#inscricao-'+id);
        if(stage==='inscricao')render();
      };article.append(button);
    }
  }
  app.replaceChildren(article);app.dataset.page=stage+'-'+id;
  document.title=title+' · ETHNOS Angola';navigation.close();app.focus({preventScroll:true});
}
function appendEnrolledCourses() {
  const enrolled=Object.keys(programmes).filter(registrationFor);
  if(!enrolled.length)return;
  const list=makeNode('section','enrolled-courses');list.append(makeNode('h2','','As minhas inscrições'));
  for(const id of enrolled)list.append(courseJacket(id).cloneNode(true));
  app.querySelector('.frame').append(list);
}

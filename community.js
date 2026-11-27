const members = {
  alex: ['Alex Manuel','Estudante','Investigação etnográfica','Luanda','Estou a aprender a construir um diário de campo a partir de conversas no mercado.'],
  teresa: ['Teresa Costa','Estudante','Memória e património','Viana','Recolho histórias de comerciantes e famílias para um arquivo de bairro.'],
  nuno: ['Nuno Silva','Estudante','Documentário','Benguela','Trabalho com som directo e entrevistas para documentar o quotidiano.'],
  luana: ['Luana Pedro','Estudante','Escrita de campo','Talatona','Interessa-me a passagem das notas de observação para o texto final.'],
  paulo: ['Paulo Neto','Formador','Etnografia','Luanda','Acompanho a Turma A nos exercícios de observação participante e ética de campo.']
};
const portraitOf = id => 'assets/'+(id==='paulo'?'paulo-neto':'estudante-'+id)+'.jpg';
const initialThreads = [
  {id:'guia',author:'paulo',text:'Antes da sessão de hoje, escolham um lugar para observar durante dez minutos. Que detalhe gostariam de registar?',time:'Antes da aula',replies:[{author:'luana',text:'Quero anotar como muda o ritmo da conversa quando chega um novo cliente.'}]},
  {id:'kikolo',author:'teresa',text:'No Kikolo pedi autorização antes de abrir o caderno. A conversa ficou mais natural. Como fazem o primeiro contacto?',time:'Diário de campo',replies:[{author:'nuno',text:'Apresento a pergunta primeiro e só depois preparo o gravador.'}]},
  {id:'audio',author:'nuno',text:'Experimentei transcrever trinta segundos de ambiente. Os sons ajudaram-me a lembrar detalhes que ficaram fora das notas.',time:'Prática da turma',replies:[]}
];
function readDiscussion() {
  try {const state=JSON.parse(localStorage.getItem('ethnos.turma.a.v3'));if(state)return state;} catch {}
  const messages=comments().filter(row=>typeof row.text==='string').map((row,i)=>({id:'anterior-'+i,author:'alex',time:'Do meu diário',text:row.text,replies:[]}));
  return {threads:[...messages,...structuredClone(initialThreads)],liked:{}};
}
function makeNode(tag,cls,text) {
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
}
function memberLink(id,compact=false) {
  const link=makeNode('a','member-link');link.href='#pessoa-'+id;
  const pic=makeNode('img','avatar');pic.alt='';pic.src=portraitOf(id);link.append(pic);
  if(!compact)link.append(makeNode('strong','',members[id][0]));
  link.setAttribute('aria-label','Ver perfil de '+members[id][0]);return link;
}
function setupCommunity(key) {
  const state=readDiscussion();
  const shell=makeNode('section','community');
  app.replaceChildren(shell);app.dataset.page=key;
  const heading=makeNode('header','community-heading');
  heading.append(makeNode('small','','TURMA A · HÍBRIDO'),makeNode('h1','','Métodos de Investigação Etnográfica'));
  const tabs=makeNode('nav','community-tabs');
  for(const [route,title] of [['mural','Mural'],['meus-cursos','Aulas'],['agenda','Agenda'],['colegas','Colegas']]){
    const a=makeNode('a','',title);a.href='#'+route;if(route===key)a.setAttribute('aria-current','page');tabs.append(a);
  }
  shell.append(heading,tabs);
  const body=makeNode('div','community-body');shell.append(body);
  function save(){localStorage.setItem('ethnos.turma.a.v3',JSON.stringify(state));}
  function compose(label,onPost,reply=false,draftKey="mural"){
    const form=makeNode('form','composer');
    const field=makeNode('textarea');field.maxLength=500;field.required=true;field.rows=reply?2:3;field.placeholder=label;field.setAttribute('aria-label',label);
    if(!reply)field.id='message';
    const actions=makeNode('div','composer-actions');const count=makeNode('small','','0/500');if(!reply)count.id='char-count';
    const submit=makeNode('button','solid',reply?'Enviar resposta':'Publicar');submit.type='submit';if(!reply)submit.dataset.post='';
    actions.append(count,submit);form.append(field,actions);
    const draft='ethnos.rascunho.'+draftKey;field.value=sessionStorage.getItem(draft)||'';count.textContent=field.value.length+'/500';
    field.oninput=()=>{sessionStorage.setItem(draft,field.value);count.textContent=field.value.length+'/500';field.setCustomValidity('');};
    form.onsubmit=event=>{event.preventDefault();const text=field.value.trim();if(!text){field.setCustomValidity('Escreva uma mensagem.');field.reportValidity();return;}onPost(text);sessionStorage.removeItem(draft);field.value='';count.textContent='0/500';};
    return form;
  }
  if(key==='colegas'){
    body.append(makeNode('h2','','Colegas da turma'));
    for(const [id,person] of Object.entries(members)){const row=makeNode('div','directory-row');row.append(memberLink(id),makeNode('small','',person[2]));body.append(row);}
  }else if(key==='agenda'){
    body.append(makeNode('h2','','Agenda da turma'));
    for(const [day,event,route] of [['Hoje · 18:00','Observação participante','sala'],['Sábado · 09:00','Preparar o diário de campo','atividade']]){
      const row=makeNode('a','agenda-row');row.href='#'+route;row.append(makeNode('small','',day),makeNode('strong','',event+' →'));body.append(row);
    }
  }else if(key.startsWith('pessoa-')){
    const id=key.slice(7),person=members[id];const pic=makeNode('img','profile-photo');pic.src=portraitOf(id);pic.alt=person[0];
    body.append(pic,makeNode('small','profile-role',person[1]+' · '+person[3]),makeNode('h2','',person[0]),makeNode('strong','',person[2]),makeNode('p','',person[4]));
    const contributions=state.threads.filter(t=>t.author===id||t.replies.some(r=>r.author===id));
    if(contributions.length)body.append(makeNode('h3','','Participações no mural'));
    for(const thread of contributions){const a=makeNode('a','agenda-row',thread.text);a.href='#conversa-'+thread.id;body.append(a);}
  }else{
    const detail=key.startsWith('conversa-');
    const selected=detail?state.threads.filter(t=>t.id===key.slice(9)):state.threads;
    const list=makeNode('div','thread-list');
    function threadView(thread){
      const article=makeNode('article','discussion');article.id='post-'+thread.id;
      const head=makeNode('header','discussion-head');head.append(memberLink(thread.author),makeNode('small','',thread.time));
      article.append(head,makeNode('p','',thread.text));
      const actions=makeNode('div','thread-actions');
      const like=makeNode('button'),reply=makeNode('button','','Responder');
      function liked(){like.setAttribute('aria-pressed',String(!!state.liked[thread.id]));like.textContent=state.liked[thread.id]?'✓ Útil':'Marcar como útil';}
      like.onclick=()=>{state.liked[thread.id]=!state.liked[thread.id];save();liked();};liked();
      const threadLink=makeNode('a','',thread.replies.length+' respostas');threadLink.href='#conversa-'+thread.id;
      actions.append(like,threadLink,reply);article.append(actions);
      const conversation=makeNode('div','replies');
      function addReply(row){const item=makeNode('div','reply');item.append(memberLink(row.author),makeNode('p','',row.text));conversation.append(item);}
      for(const row of (detail?thread.replies:thread.replies.slice(-1)))addReply(row);
      article.append(conversation);
      reply.onclick=()=>{
        let form=article.querySelector('form');
        if(!form){form=compose('Responder a '+members[thread.author][0],text=>{
          const row={author:'alex',text};thread.replies.push(row);save();addReply(row);threadLink.textContent=thread.replies.length+' respostas';form.remove();reply.focus();
        },true,thread.id);article.append(form);}
        form.querySelector('textarea').focus();
      };
      return article;
    }
    if(!detail)body.append(compose('Partilhe uma pergunta com a turma…',text=>{
      const t={id:crypto.randomUUID(),author:'alex',text,time:'Agora',replies:[]};state.threads.unshift(t);save();list.prepend(threadView(t));
    }));
    else{const back=makeNode('a','', '← Mural da turma');back.href='#mural';body.append(back);}
    body.append(list);
    for(const thread of selected)list.append(threadView(thread));
    if(detail&&!selected.length)list.append(makeNode('p','','Esta conversa não está disponível neste navegador.'));
  }
  document.title=(key.startsWith('pessoa-')?members[key.slice(7)][0]:key==='mural'?'Mural da turma':key==='colegas'?'Colegas':key==='agenda'?'Agenda':'Conversa')+' · ETHNOS Angola';
}

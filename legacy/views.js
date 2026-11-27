import { esc, ico, wordmark, poster } from './ui.js';

export function login(index) {
  return '<div class="auth-layout"><header class="auth-top"><div class="brand-group">'+wordmark+'<span class="brand-descriptor">Academia criativa</span></div><span class="access-label">'+ico('user',15)+' Área do aluno</span></header><main id="main" tabindex="-1" class="auth-main"><section id="poster" aria-label="Cursos em destaque">'+poster(index)+'</section><section class="auth-form-area"><div class="auth-form-inner"><div class="welcome-mark" aria-hidden="true">'+ico('star',30)+'</div><h1>Bem-vindo <br>de volta<span class="period">.</span></h1><p class="subtitle">Entra na tua conta e continua a aprender.</p><form id="login-form"><label for="phone">Número de telemóvel</label><div class="input-shell">'+ico('phone')+'<span class="prefix">+244</span><input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="username" placeholder="940 000 000" required maxlength="22"></div><label for="password">Palavra-passe</label><div class="input-shell">'+ico('lock')+'<input id="password" name="password" type="password" autocomplete="current-password" placeholder="A tua palavra-passe" required maxlength="128"><button type="button" class="eye" data-action="password" aria-label="Mostrar palavra-passe" aria-pressed="false">'+ico('eye')+'</button></div><label class="remember"><input type="checkbox" name="remember"> Manter sessão iniciada</label><p id="login-error" class="error" role="alert"></p><button class="primary full" type="submit">Entrar na academia '+ico('right',18)+'</button></form></div></section></main><footer class="auth-footer"><span>ETHNOS © '+new Date().getFullYear()+'</span><span>Luanda, Angola</span></footer></div>';
}

const nav = [['inicio','Início','grid'],['cursos','Cursos','book'],['comunidade','Comunidade','people']];
export function shell(page, body, student) {
  const active = ['curso','aula'].includes(page) ? 'cursos' : page;
  const items = nav.map(([id,label,icon])=>'<a href="#'+id+'" '+(active===id?'aria-current="page"':'')+'>'+ico(icon,18)+'<span>'+label+'</span></a>').join('');
  return '<header class="app-top"><div class="app-top-inner"><a href="#inicio" aria-label="ETHNOS, início">'+wordmark+'</a><nav class="top-nav" aria-label="Menu principal">'+items+'</nav><a class="profile-link" href="#perfil" aria-label="Perfil de '+esc(student.name)+'" '+(active==='perfil'?'aria-current="page"':'')+'><span class="avatar apricot">'+student.initials+'</span><span>'+esc(student.name)+'</span></a></div></header><main id="main" tabindex="-1" class="page">'+body+'</main><nav class="bottom-nav" aria-label="Menu no telemóvel">'+items+'<a href="#perfil" '+(page==='perfil'?'aria-current="page"':'')+'>'+ico('user',18)+'<span>Perfil</span></a></nav>';
}

const duration = c => c.lessons.length+' aulas <span aria-hidden="true">·</span> '+c.minutes+' min';
const image = c => '<img loading="lazy" class="course-image photo-'+c.id+'" src="/legacy/images/'+c.id+'.webp" alt="'+esc(c.alt)+'">';
function save(c, saved) { return '<button class="save '+(saved?'chosen':'')+'" data-save="'+c.id+'" aria-pressed="'+saved+'" aria-label="'+(saved?'Remover dos guardados':'Guardar curso')+' — '+esc(c.title)+'">'+ico('bookmark',18)+'</button>'; }
export function card(c,state) {
  return '<article class="course-card"><a class="card-link" href="#curso/'+c.id+'"><div class="card-photo">'+image(c)+'</div><div class="card-body"><span class="tag '+c.color+'">'+c.category+'</span><h3>'+c.title+'</h3><p>'+c.instructor+'</p><div class="card-meta">'+ico('book',15)+' '+duration(c)+'</div></div></a>'+save(c,state.saved.includes(c.id))+'</article>';
}
export function home(data,state,index) {
  const started = data.courses.filter(c=>state.progress[c.id]?.length && state.progress[c.id].length<c.lessons.length);
  const current = started[0];
  return '<div class="page-heading"><p class="kicker">A tua academia</p><h1>Olá, '+esc(data.student.name.split(' ')[0])+'<span class="period">.</span></h1></div><div class="home-feature"><section id="poster" aria-label="Cursos em destaque">'+poster(index,true)+'</section><section class="continue"><span class="feature-tag">'+ico('book',16)+' O teu percurso</span><h2>'+(current?'Continua de <br>onde paraste.':'Explora a tua <br>próxima aula.')+'</h2>'+(current?'<div class="next-course">'+image(current)+'<div><small>'+current.category+'</small><strong>'+current.title+'</strong></div></div>'+progress(current,state)+'<a class="primary" href="#aula/'+current.id+'/'+nextLesson(current,state)+'">Continuar aula '+ico('play',16)+'</a>':'<a class="primary" href="#cursos">Ver cursos '+ico('right',16)+'</a>')+'</section></div><div class="section-heading"><h2>Explora os cursos<span class="period">.</span></h2><a href="#cursos">Ver todos '+ico('right',16)+'</a></div><div class="card-grid">'+data.courses.map(c=>card(c,state)).join('')+'</div>';
}
export function nextLesson(c,s) {
  const done=s.progress[c.id]||[];
  const i=c.lessons.findIndex((_,n)=>!done.includes(n));
  return i===-1?0:i;
}
function progress(c,s) {
  const n=(s.progress[c.id]||[]).length;
  return '<div class="progress"><div><span>'+n+' de '+c.lessons.length+' aulas concluídas</span><strong>'+Math.round(100*n/c.lessons.length)+'%</strong></div><progress value="'+n+'" max="'+c.lessons.length+'" aria-label="Progresso em '+esc(c.title)+'"></progress></div>';
}
export function catalogue(data,s,filter,q) {
  const cats=['Todos','Guardados',...new Set(data.courses.map(c=>c.category))];
  return '<div class="page-heading"><p class="kicker">Academia criativa</p><h1>Cursos<span class="period">.</span></h1></div><div class="tools-row"><div class="input-shell search">'+ico('search',19)+'<input type="search" id="query" value="'+esc(q)+'" aria-label="Pesquisar cursos" placeholder="Pesquisar cursos ou formadores"></div></div><div class="filter-list" aria-label="Filtrar cursos">'+cats.map(cat=>'<button class="pill" data-filter="'+cat+'" aria-pressed="'+(cat===filter)+'">'+cat+'</button>').join('')+'</div><div id="results">'+results(data,s,filter,q)+'</div>';
}
export function results(data,s,filter,q) {
  const fold=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const found=data.courses.filter(c=>(filter==='Todos'||c.category===filter||(filter==='Guardados'&&s.saved.includes(c.id)))&&fold(c.title+' '+c.category+' '+c.instructor).includes(fold(q.trim())));
  return found.length?'<div class="card-grid">'+found.map(c=>card(c,s)).join('')+'</div>':'<div class="empty"><h2>'+(filter==='Guardados'&&!q?'Ainda não guardaste cursos.':'Nenhum curso encontrado.')+'</h2><p>'+(filter==='Guardados'&&!q?'Toca no marcador de um curso para o encontrares aqui.':'Experimenta outro termo ou filtro.')+'</p><button class="secondary" data-action="clear-filter">Ver todos os cursos</button></div>';
}
export function detail(c,s) {
  const done=s.progress[c.id]||[];
  return '<a class="back" href="#cursos">'+ico('left',15)+' Cursos</a><div class="detail-hero"><div class="detail-copy"><span class="tag '+c.color+'">'+c.category+'</span><h1>'+c.title+'<span class="period">.</span></h1><p class="lead">'+c.description+'</p><p>Com <strong>'+c.instructor+'</strong></p><div class="details-meta">'+ico('clock',17)+c.minutes+' min <span>·</span>'+c.level+'</div><div class="action-row"><a class="primary" href="#aula/'+c.id+'/'+nextLesson(c,s)+'">'+(done.length===c.lessons.length?'Rever curso':done.length?'Continuar curso':'Começar curso')+' '+ico('play',15)+'</a>'+save(c,s.saved.includes(c.id))+'</div></div><div class="detail-image">'+image(c)+'</div></div><div class="two-columns"><section><h2>Programa do curso</h2><div class="lesson-list">'+c.lessons.map(([t,m],i)=>'<a href="#aula/'+c.id+'/'+i+'"><span class="lesson-index '+(done.includes(i)?'done':'')+'">'+(done.includes(i)?ico('check',16):String(i+1).padStart(2,'0'))+'</span><strong>'+t+'</strong><span>'+m+' min</span>'+ico('right',15)+'</a>').join('')+'</div></section><aside class="side-card"><h2>O teu progresso</h2>'+progress(c,s)+'<a class="text-link" href="#comunidade/'+c.id+'">'+ico('bubble',17)+' Conversa do curso</a></aside></div>';
}
export function lesson(c,i,s) {
  const [title,min,body,exercise]=c.lessons[i], done=(s.progress[c.id]||[]).includes(i);
  return '<a class="back" href="#curso/'+c.id+'">'+ico('left',15)+c.title+'</a><div class="reader"><span class="tag '+c.color+'">'+c.category+'</span><p class="kicker">Aula '+(i+1)+' de '+c.lessons.length+' · '+min+' min</p><h1>'+title+'<span class="period">.</span></h1><p class="reading">'+body+'</p><div class="exercise"><h2>'+ico('star',21)+' Exercício</h2><p>'+exercise+'</p></div><div class="action-row"><button class="'+(done?'secondary':'primary')+'" data-complete="'+c.id+'" data-lesson="'+i+'" '+(done?'disabled':'')+'>'+ico('check',16)+(done?'Aula concluída':'Marcar como concluída')+'</button>'+(i+1<c.lessons.length?'<a class="text-link" href="#aula/'+c.id+'/'+(i+1)+'">Próxima aula '+ico('right',16)+'</a>':'<a class="text-link" href="#curso/'+c.id+'">Voltar ao curso '+ico('right',16)+'</a>')+'</div></div>';
}
export function community(data,s,course) {
  const all=[...s.comments,...data.discussions], items=course?all.filter(c=>c.course===course):all;
  const options=data.courses.map(c=>'<option value="'+c.id+'" '+(course===c.id?'selected':'')+'>'+c.title+'</option>').join('');
  return '<div class="page-heading"><p class="kicker">Conversa entre alunos</p><h1>Comunidade<span class="period">.</span></h1></div><div class="community-layout"><div><div class="feed-filter"><label for="feed-course">Conversas</label><select id="feed-course"><option value="">Todos os cursos</option>'+options+'</select></div><div class="feed">'+items.map(p=>{const c=data.courses.find(c=>c.id===p.course);return '<article class="post"><div class="post-top"><span class="avatar '+esc(p.tint)+'">'+esc(p.initials)+'</span><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.age)+'</small></div></div><a class="post-course" href="#curso/'+c.id+'">'+c.title+'</a><p>'+esc(p.text)+'</p><button class="like" data-like="'+esc(p.id)+'" aria-label="Gostar do comentário de '+esc(p.name)+'" aria-pressed="'+s.likes.includes(p.id)+'">'+ico('heart',16)+' '+(p.likes+Number(s.likes.includes(p.id)))+'</button></article>'}).join('')+'</div></div><aside class="side-card composer"><h2>Partilhar uma ideia</h2><form id="post-form"><label for="post-course">Curso</label><select id="post-course" required>'+options+'</select><label for="post-text">Comentário</label><textarea id="post-text" maxlength="600" placeholder="O que descobriste na aula?" required rows="4"></textarea><button class="primary full" type="submit">Publicar comentário</button><p class="footnote">A comunidade inclui perfis fictícios. As tuas participações ficam neste navegador.</p></form></aside></div>';
}
export function profile(data,s) {
  const total=Object.values(s.progress).reduce((n,v)=>n+v.length,0);
  return '<div class="page-heading"><p class="kicker">Área do aluno</p><h1>O meu perfil<span class="period">.</span></h1></div><div class="profile-card"><span class="avatar large apricot">'+data.student.initials+'</span><div><h2>'+esc(data.student.name)+'</h2><p>+244 940 000 000</p></div></div><div class="stats"><div><b>'+total+'</b><span>Aulas concluídas</span></div><button data-action="saved"><b>'+s.saved.length+'</b><span>Cursos guardados '+ico('right',14)+'</span></button></div><p class="footnote">Conta de demonstração. O progresso e os guardados ficam neste navegador.</p><button class="secondary" data-action="logout">'+ico('exit',17)+' Terminar sessão</button>';
}


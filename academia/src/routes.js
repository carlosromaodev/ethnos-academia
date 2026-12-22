// Rotas da Academia, seguindo a folha «H4 · Ecrãs e rotas» do desenho.
// O endereço usa # para funcionar em qualquer alojamento estático
// (Vercel ou VPS) sem regras de reescrita: academia.html#/cursos/escrita.

export const courses = [
  { slug: 'etnografia', curso: undefined, title: 'Métodos de Investigação Etnográfica' },
  { slug: 'escrita', curso: '1', title: 'Escrita de Relatórios de Investigação' },
  { slug: 'inteligencia-cultural', curso: '2', title: 'Inteligência Cultural nas Organizações' },
  { slug: 'patrimonio', curso: '3', title: 'Património, Memória e Comunidades' },
  { slug: 'documentario', curso: '4', title: 'Introdução ao Documentário Etnográfico' },
  { slug: 'consultoria', curso: '5', title: 'Fundamentos de Consultoria Sociocultural' },
];
const byFile = { 'Curso': 'etnografia', 'Curso-escrita': 'escrita', 'Curso-cultural': 'inteligencia-cultural', 'Curso-patrimonio': 'patrimonio', 'Curso-documentario': 'documentario', 'Curso-consultoria': 'consultoria' };

// área: publico (todos), aluno (com sessão), inscrito (com inscrição confirmada),
// educador, admin (com código), equipa (educador ou admin). O servidor volta a
// verificar tudo em cada pedido: esconder o ecrã não chega (folha H4).
export const routes = [
  { path: '/entrar', screen: 'Acesso', props: { fluxo: 'entrar' }, title: 'Entrar', area: 'publico', files: ['Main', 'Entrar'] },
  { path: '/recuperar', screen: 'Acesso', props: { fluxo: 'recuperar' }, title: 'Recuperar o acesso', area: 'publico', files: ['Recuperar'] },
  { path: '/criar-conta', screen: 'CriarConta', title: 'Criar conta', area: 'publico', files: ['Criar-conta'] },
  { path: '/cursos', screen: 'Catalogo', title: 'Cursos', area: 'publico', files: ['Catalogo'] },
  { path: '/cursos/:curso', screen: 'Curso', title: 'Curso', area: 'publico' },
  { path: '/cursos/:curso/inscrever', screen: 'Pagar', title: 'Inscrição e pagamento', area: 'aluno' },
  { path: '/pesquisa', screen: 'Pesquisa', title: 'Pesquisa', area: 'publico', files: ['Pesquisa'] },
  { path: '/painel', screen: 'Painel', title: 'Painel', area: 'aluno', files: ['Painel'] },
  { path: '/aula', screen: 'Aula', title: 'Aula', area: 'inscrito', files: ['Aula'] },
  { path: '/aula/ao-vivo', screen: 'SalaAula', title: 'Sala ao vivo', area: 'inscrito', files: ['SalaAula'] },
  { path: '/tarefa', screen: 'Tarefa', title: 'Tarefa', area: 'inscrito', files: ['Tarefa'] },
  { path: '/questionario', screen: 'Questionario', title: 'Questionário', area: 'inscrito', files: ['Questionario'] },
  { path: '/turma', screen: 'Turma', title: 'Turma', area: 'inscrito', files: ['Turma'] },
  { path: '/agenda', screen: 'Agenda', title: 'Agenda', area: 'aluno', files: ['Agenda'] },
  { path: '/avisos', screen: 'Avisos', title: 'Avisos e apoio', area: 'aluno', files: ['Avisos'] },
  { path: '/meus-cursos', screen: 'OsMeusCursos', title: 'Os meus cursos', area: 'aluno', files: ['OsMeusCursos'] },
  { path: '/certificados', screen: 'Certificado', title: 'Certificado', area: 'aluno', files: ['Certificado'] },
  { path: '/compras', screen: 'Compras', title: 'Compras e reembolso', area: 'aluno', files: ['Compras'] },
  { path: '/perfil', screen: 'Perfil', title: 'Perfil', area: 'aluno', files: ['Perfil'] },
  { path: '/ensinar', screen: 'PedidoEducador', title: 'Pedido de conta de educador', area: 'aluno', files: ['PedidoEducador'] },
  { path: '/educador', screen: 'EducadorPainel', title: 'Painel do educador', area: 'educador', files: ['EducadorPainel'] },
  { path: '/educador/tarefas', screen: 'Correccoes', title: 'Corrigir tarefas', area: 'educador', files: ['Correccoes'] },
  { path: '/educador/turmas', screen: 'TurmaEducador', title: 'Turma', area: 'educador', files: ['TurmaEducador'] },
  { path: '/educador/videos', screen: 'EducadorVideos', title: 'Vídeos', area: 'educador', files: ['EducadorVideos'] },
  { path: '/educador/cursos', screen: 'CriarCurso', title: 'Criar curso', area: 'educador', files: ['CriarCurso'] },
  { path: '/educador/ao-vivo', screen: 'SalaAula', props: { estado: 'educador' }, title: 'Sala ao vivo', area: 'educador', files: ['SalaEducador'] },
  { path: '/admin/entrar', screen: 'AdminEntrar', title: 'Entrar · equipa', area: 'publico', files: ['AdminEntrar'] },
  { path: '/admin', screen: 'AdminInicio', title: 'Visão geral', area: 'admin', files: ['AdminInicio'] },
  { path: '/admin/pagamentos', screen: 'AdminPagamentos', title: 'Comprovativos', area: 'admin', files: ['Admin-pagamentos'] },
  { path: '/admin/reembolsos', screen: 'AdminReembolsos', title: 'Reembolsos', area: 'admin', files: ['AdminReembolsos'] },
  { path: '/admin/turmas', screen: 'AdminTurmas', title: 'Turmas', area: 'admin', files: ['AdminTurmas'] },
  { path: '/admin/cursos', screen: 'AdminCursos', title: 'Rever cursos', area: 'admin', files: ['AdminCursos'] },
  { path: '/admin/educadores', screen: 'AdminEducadores', title: 'Educadores', area: 'admin', files: ['AdminEducadores'] },
  { path: '/admin/cupoes', screen: 'AdminCupoes', title: 'Cupões', area: 'admin', files: ['Admin-cupoes'] },
  { path: '/sistema', screen: 'Sistema', title: 'Design system', area: 'equipa' },
  { path: '/sistema/:folha', screen: 'Sistema', title: 'Design system', area: 'equipa' },
  { path: '/sair', screen: 'Sair', title: 'A sair', area: 'publico' },
];

// Rotas da primeira versão da Academia, usadas pela página inicial.
const legacy = { '': '/cursos', curso: '/cursos/etnografia', 'curso-1': '/cursos/inteligencia-cultural', 'curso-5': '/cursos/escrita', catalogo: '/cursos', entrar: '/entrar', painel: '/painel', mural: '/turma', certificados: '/certificados', inicio: '/cursos' };

const fileRoute = {};
for (const r of routes) for (const f of r.files || []) fileRoute[f] = r.path;
for (const [f, slug] of Object.entries(byFile)) {
  fileRoute[f] = '/cursos/' + slug;
  fileRoute[f.replace('Curso', 'Pagar')] = '/cursos/' + slug + '/inscrever';
}
fileRoute['Pagar'] = '/cursos/etnografia/inscrever';

export function hrefToRoute(href) {
  const m = /^(?:\.\/)?([A-Za-z0-9_-]+?)(?:-(desktop|telemovel))?\.dc\.html(\?.*)?$/.exec(href);
  if (!m) return null;
  const to = fileRoute[m[1]];
  return to ? '#' + to : '#/cursos';
}

export function match(hash) {
  let p = (hash || '').replace(/^#/, '');
  const q = p.indexOf('?');
  const query = q >= 0 ? new URLSearchParams(p.slice(q + 1)) : new URLSearchParams();
  if (q >= 0) p = p.slice(0, q);
  if (!p.startsWith('/')) {
    if (p in legacy) p = legacy[p];
    else if (courses.some(c => c.slug === p)) p = '/cursos/' + p;
    else return null;
  }
  p = p.replace(/\/+$/, '') || '/cursos';
  for (const r of routes) {
    const names = [];
    const re = new RegExp('^' + r.path.replace(/:([a-z]+)/g, (_, n) => { names.push(n); return '([^/]+)'; }) + '$');
    const m = re.exec(p);
    if (!m) continue;
    const params = Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1])]));
    const props = { ...(r.props || {}) };
    let title = r.title;
    if (params.curso) {
      const c = courses.find(x => x.slug === params.curso);
      if (!c) return { route: null, path: p };
      if (c.curso) props.curso = c.curso;
      title = (r.screen === 'Pagar' ? 'Inscrição · ' : '') + c.title;
    }
    if (query.get('estado')) props.estado = query.get('estado');
    if (query.get('curso')) props.cursoId = query.get('curso');
    if (query.get('aula')) props.aulaId = query.get('aula');
    return { route: r, path: p, params, props, title };
  }
  return { route: null, path: p };
}

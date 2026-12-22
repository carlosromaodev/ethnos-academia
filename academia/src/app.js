// Entrada da Academia: escolhe o ecrã pela rota e o desenho pela largura.
// Abaixo de 1024 px usa-se o desenho de telemóvel; daí para cima, o de desktop
// (folha «H3 · Medidas»).

import { createElement as h, useEffect, useLayoutEffect, useRef, useState, Component, Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import { Carregar, useDesign } from './lazy.js';
import { match } from './routes.js';
import Sistema from './sistema.js';
import { carregar, guardarVolta, sair, tirarVolta, useSessao } from './sessao.js';

const FRONTEIRA = 1024;
const compactQuery = typeof matchMedia === 'function' ? matchMedia('(max-width: ' + (FRONTEIRA - 1) + 'px)') : null;
const reducedQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

function useCompact() {
  const [compact, set] = useState(() => !!compactQuery?.matches);
  useEffect(() => {
    if (!compactQuery) return;
    const on = () => set(compactQuery.matches);
    compactQuery.addEventListener('change', on);
    return () => compactQuery.removeEventListener('change', on);
  }, []);
  return compact;
}

function useHash() {
  const [hash, set] = useState(() => location.hash);
  useEffect(() => {
    const on = () => set(location.hash);
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return hash;
}

// Uma falha num ecrã não derruba a Academia inteira.
class Guard extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error(error); }
  componentDidUpdate(prev) { if (prev.k !== this.props.k && this.state.error) this.setState({ error: null }); }
  render() {
    if (!this.state.error) return this.props.children;
    return h('div', { className: 'ea-falha', role: 'alert' },
      h('h1', null, 'Este ecrã não abriu.'),
      h('p', null, 'O que escreveu noutros ecrãs continua guardado. Tente de novo ou volte aos cursos.'),
      h('div', { className: 'ea-falha-accoes' },
        h('button', { type: 'button', onClick: () => this.setState({ error: null }) }, 'Tentar de novo'),
        h('a', { href: '#/cursos' }, 'Ver cursos')));
  }
}

function NotFound() {
  return h('div', { className: 'ea-falha' },
    h('h1', null, 'Esta página não existe.'),
    h('p', null, 'O endereço pode ter mudado. Os cursos continuam no catálogo.'),
    h('div', { className: 'ea-falha-accoes' }, h('a', { href: '#/cursos' }, 'Ver cursos')));
}

function Screen({ found, compact }) {
  const { route, props } = found;
  const name = route.screen === 'Sistema' ? null : route.screen === 'Acesso' ? (compact ? 'AcessoTelemovel' : 'AcessoDesktop') : route.screen;
  const C = useDesign(name);
  if (route.screen === 'Sistema') return h(Sistema, { folha: found.params.folha, compact });
  if (!C) return h(Carregar);
  // Entrada da equipa: discreta, no canto do ecrã de entrar.
  if (route.screen === 'Acesso') return h(Fragment, null, h(C, { ...C.defaults, ...props, quieto: !!reducedQuery?.matches }),
    props.fluxo === 'entrar' ? h('a', { className: 'ea-equipa', href: '#/admin/entrar' }, 'Equipa') : null);
  return h(C, { ...C.defaults, ...props, compacto: compact });
}

// Página de recurso para quem não pode abrir um ecrã.
function Fechado({ titulo, texto, accoes }) {
  return h('div', { className: 'ea-falha', role: 'alert' },
    h('h1', null, titulo), h('p', null, texto),
    h('div', { className: 'ea-falha-accoes' }, ...accoes.map(([rot, href]) => h('a', { href, key: href }, rot))));
}

// Casa de cada conta: o educador vai para o painel do educador, o admin com
// sessão de administração para a administração, o aluno para o seu painel.
const casa = u => !u ? '#/cursos' : u.papel === 'educador' ? '#/educador' : u.papel === 'admin' && u.admin ? '#/admin' : '#/painel';

// Quem pode abrir cada área (folha H4). Devolve null quando pode,
// { ir } para mandar para outro ecrã, ou { fechado } para mostrar porquê.
function decidir(found, s) {
  const area = found.route?.area || 'publico';
  const u = s.utilizador;
  if (found.route?.screen === 'Sair') return null;
  if (area === 'publico') {
    if (u && found.path === '/entrar') return { ir: casa(u) };
    if (u?.admin && found.path === '/admin/entrar') return { ir: '#/admin' };
    return null;
  }
  if (!s.pronto) return { esperar: true };
  if (!u) {
    if (s.falha) return { fechado: { titulo: 'Não conseguimos confirmar a sua sessão.', texto: 'Verifique a ligação e tente de novo. O que escreveu continua guardado.', accoes: [['Tentar de novo', location.hash || '#/painel'], ['Ver cursos', '#/cursos']] } };
    return { ir: area === 'admin' ? '#/admin/entrar' : '#/entrar', volta: true };
  }
  if (area === 'admin' && !(u.papel === 'admin' && u.admin)) return u.papel === 'admin' ? { ir: '#/admin/entrar', volta: true } : { fechado: SEM_ACESSO };
  if (area === 'educador' && !['educador', 'admin'].includes(u.papel)) return { fechado: { titulo: 'Esta área é para educadores.', texto: 'Se quer ensinar na ETHNOS, faça o pedido de conta de educador.', accoes: [['Pedir conta de educador', '#/ensinar'], ['Voltar ao painel', '#/painel']] } };
  // O painel do aluno não é a casa do educador.
  if (found.path === '/painel' && u.papel === 'educador') return { ir: '#/educador' };
  if (area === 'equipa' && !['educador', 'admin'].includes(u.papel)) return { fechado: SEM_ACESSO };
  if (area === 'inscrito' && u.papel === 'aluno') {
    const curso = found.props?.cursoId;
    const ok = (s.inscricoes || []).some(i => i.estado === 'confirmada' && (!curso || i.curso === curso));
    if (!ok) {
      const pend = (s.inscricoes || []).some(i => i.estado === 'pendente');
      return { fechado: { titulo: pend ? 'A sua inscrição está a ser confirmada.' : 'Esta parte abre com a inscrição.', texto: pend ? 'Assim que a equipa confirmar o pagamento, as aulas, a turma e as tarefas abrem aqui.' : 'Escolha um curso e inscreva-se. Depois da confirmação, abre as aulas, a turma e as tarefas.', accoes: [['Ver cursos', '#/cursos'], ['Os meus cursos', '#/meus-cursos']] } };
    }
  }
  return null;
}
const SEM_ACESSO = { titulo: 'Esta área não está disponível para a sua conta.', texto: 'Se precisa de acesso, fale com quem gere a equipa ETHNOS.', accoes: [['Voltar ao painel', '#/painel'], ['Ver cursos', '#/cursos']] };

function Sair() {
  useEffect(() => { sair().then(() => location.replace('#/cursos')); }, []);
  return h(Carregar);
}

function App() {
  const hash = useHash();
  const compact = useCompact();
  const s = useSessao();
  const lastGood = useRef(null);
  useEffect(() => { carregar(); }, []);

  // Início da Academia: o catálogo para quem visita, a casa da conta para quem entrou.
  const inicio = !hash || hash === '#' || hash === '#/' || hash === '#inicio';
  let found = match(inicio ? casa(s.utilizador) : hash);
  if (found === null) found = lastGood.current || match('#/cursos'); // #termos, #reembolso: âncoras dentro do ecrã
  else lastGood.current = found;
  // Quem visita vê o catálogo no modo «sem conta», com Entrar e Criar conta no topo.
  if (found.route?.screen === 'Catalogo' && !s.utilizador && !found.props.estado) found = { ...found, props: { ...found.props, estado: 'sem-conta' } };
  const decisao = found.route ? decidir(found, s) : null;
  const main = useRef(null);
  const key = found.route ? found.path + '?' + (found.props?.estado || '') : 'nada';

  useEffect(() => {
    if (inicio && s.pronto) history.replaceState(null, '', casa(s.utilizador));
  }, [inicio, s.pronto, s.utilizador]);

  useEffect(() => {
    if (!decisao?.ir) return;
    if (decisao.volta) guardarVolta(location.hash);
    location.replace(decisao.ir);
  }, [decisao?.ir]);

  // Depois de entrar, volta ao ecrã que pediu a entrada.
  useEffect(() => {
    if (!s.utilizador) return;
    const volta = tirarVolta();
    if (volta && volta !== location.hash && !/#\/(entrar|criar-conta|admin\/entrar)/.test(volta)) location.replace(volta);
  }, [s.utilizador?.id, s.utilizador?.admin]);

  useLayoutEffect(() => {
    document.title = (found.route ? found.title : 'Página não encontrada') + ' · ETHNOS Academia';
    document.documentElement.dataset.area = found.route?.area || 'publico';
    window.scrollTo(0, 0);
    const el = main.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (!reducedQuery?.matches && el.animate) {
      el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }, [key]);

  let corpo;
  if (!found.route) corpo = h(NotFound);
  else if (found.route.screen === 'Sair') corpo = h(Sair);
  else if (decisao?.fechado) corpo = h(Fechado, decisao.fechado);
  else if (decisao) corpo = h(Carregar);
  else {
    corpo = h(Screen, { key: key + (compact ? ':m' : ':d'), found, compact });
  }

  return h('main', { id: 'academia', ref: main, tabIndex: -1, className: compact ? 'ea-compacto' : 'ea-largo', 'data-ecra': found.route?.screen || '' },
    h(Guard, { k: key + compact }, corpo));
}

createRoot(document.getElementById('raiz')).render(h(App));

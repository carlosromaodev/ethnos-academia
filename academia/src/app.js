// Entrada da Academia: escolhe o ecrã pela rota e o desenho pela largura.
// Abaixo de 1024 px usa-se o desenho de telemóvel; daí para cima, o de desktop
// (folha «H3 · Medidas»).

import { createElement as h, useEffect, useLayoutEffect, useRef, useState, Component } from 'react';
import { createRoot } from 'react-dom/client';
import { Carregar, useDesign } from './lazy.js';
import { match } from './routes.js';
import Sistema from './sistema.js';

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
  if (route.screen === 'Acesso') return h(C, { ...C.defaults, ...props });
  return h(C, { ...C.defaults, ...props, compacto: compact });
}

function App() {
  const hash = useHash();
  const compact = useCompact();
  const lastGood = useRef(null);
  let found = match(hash);
  if (found === null) found = lastGood.current || match('#/cursos'); // #termos, #reembolso: âncoras dentro do ecrã
  else lastGood.current = found;
  const main = useRef(null);
  const key = found.route ? found.path + '?' + (found.props?.estado || '') : 'nada';

  useEffect(() => {
    if (!location.hash) history.replaceState(null, '', '#/cursos');
  }, []);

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

  return h('main', { id: 'academia', ref: main, tabIndex: -1, className: compact ? 'ea-compacto' : 'ea-largo' },
    h(Guard, { k: key + compact },
      found.route ? h(Screen, { key: key + (compact ? ':m' : ':d'), found, compact }) : h(NotFound)));
}

createRoot(document.getElementById('raiz')).render(h(App));

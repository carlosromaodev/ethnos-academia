// Mounts the exported Claude Design home (desktop or mobile) and runs its original motion code.
import desktopLogic from './home-desktop-logic.js';
import mobileLogic from './home-mobile-logic.js';
import { motion } from './academia-motion.js';

const oldAcademyRoute = /^(?:catalogo|entrar|registo|recuperar|verificacao|perfil|conta-criada|painel|mural|meus-cursos|certificados|colegas|pessoa-.+|conversa-.+|atividade|progresso|aula(?:\/.*)?|cursos(?:\/.*)?|comunidade(?:\/.*)?|curso(?:\/.*)?|(?:curso|programa|turma|pagamento|referencia|confirmacao|inscricao)(?:-[1-5])?)$/;
// Only the home is public for now: old Academia deep links just open the home.
if (oldAcademyRoute.test(location.hash.slice(1))) history.replaceState(null, '', location.pathname);

const host = document.getElementById('home');
const narrow = matchMedia('(max-width: 720px)');
let current;

function mount() {
  const name = narrow.matches ? 'mobile' : 'desktop';
  if (current?.name === name) return;
  current?.unmount();
  document.documentElement.dataset.layout = name;
  host.replaceChildren(document.getElementById('tpl-' + name).content.cloneNode(true));
  current = name === 'mobile' ? mountMobile() : mountDesktop();
  current.name = name;
}

function mountDesktop() {
  window.scrollTo(0, 0);
  const root = host.querySelector(':scope > div');
  const Home = desktopLogic();
  const home = new Home();
  home.rootRef.current = root;
  home.componentDidMount();
  const extra = motion(root);
  jump(id => root.querySelector('#' + CSS.escape(id)), el => el.scrollIntoView());
  return { unmount() { home.componentWillUnmount(); extra.off(); } };
}

// The reference shakes the unit deck and vibrates on each new unit; both are turned off
// at the owner's request (the shake via CSS in index.template.html).
try { navigator.vibrate = () => false; } catch { /* read-only in some browsers */ }

function mountMobile() {
  const phone = host.querySelector('[data-phone]');
  const scroller = [...phone.querySelectorAll('div')].find(el => el.style.overflowY === 'auto');
  const Home = mobileLogic();
  const home = new Home();
  home.scRef.current = scroller;
  scroller.addEventListener('scroll', home.onScroll, { passive: true });
  addEventListener('resize', home.onScroll);
  home.componentDidMount();
  jump(id => scroller.querySelector('#' + CSS.escape(id)) || scroller.querySelector('#m-' + CSS.escape(id.replace(/^u-/, ''))),
    el => { scroller.scrollTop += el.getBoundingClientRect().top - scroller.getBoundingClientRect().top; });
  return { unmount() { scroller.removeEventListener('scroll', home.onScroll); removeEventListener('resize', home.onScroll); home.componentWillUnmount(); } };
}

// Deep links such as /#agenda keep working on both layouts.
function jump(find, go) {
  const id = location.hash.slice(1);
  if (!id || oldAcademyRoute.test(id)) return;
  const el = find(decodeURIComponent(id));
  if (el) requestAnimationFrame(() => go(el));
}

narrow.addEventListener('change', mount);
mount();

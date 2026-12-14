import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { htmlToDOM, attributesToProps, domToReact } from 'html-react-parser';
import { routes, courses, links, destinations, portal, read, save, screen } from './data';
import { startLanding } from './landing';
import { Studio, VideoDesk } from './studio';
import { Calendar, Cohorts, LearningList } from './workspace';
import { Dialog, Messages, Player, Certificate, NewTicket } from './widgets';

import { Payment, Result, Documents, alternativeGroup, orderFor, orderRef } from './commerce';
import {
  EnrolmentClock,
  summaries,
  CourseTabs,
  LessonTabs,
  TeacherList,
  ProfileForm,
  Schedule,
  Refund,
} from './learning';
import { StaffNav, ClassPanel, Accounts, Invitation } from './roles';
import { Login, AccessSteps } from './access';
import { portraitOf, initials } from './portrait';
import {
  Catalogue,
  CourseRail,
  Highlights,
  Segments,
  subjects,
  levels,
  profiles,
  seats,
} from './discovery';
import { Menu, Search, ArrowRight, ClipboardList } from 'lucide-react';

const mobile = matchMedia('(max-width: 999px)');
const accountPages = new Set(['entrar', 'registo', 'verificar', 'recuperar']);
const publicPages = new Set(['inicio', 'catalogo', 'curso', ...accountPages, 'boasvindas', 'ajuda']);
const aliases = {
  verificacao: 'verificar',
  turma: 'pagamento',
  programa: 'curso',
  referencia: 'pedido',
  confirmacao: 'pedido',
  inscricao: 'pedido',
};
const fold = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
function content(node) {
  return node.data ?? node.children?.map(content).join('') ?? '';
}
function actionProps(action) {
  return {
    tabIndex: 0,
    role: 'button',
    onClick: (e) => {
      e.stopPropagation();
      action();
    },
    onKeyDown: (e) => {
      if (e.target === e.currentTarget && ['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        e.currentTarget.click();
      }
    },
  };
}
function route() {
  const hash = location.hash.slice(1) || 'inicio';
  const [, name, index] = hash.match(/^(.+?)(?:-([0-5]))?$/) || [];
  return { name: aliases[name] || name, index: Number(index || 0), hash };
}
function go(name, index = 0) {
  location.hash = name + (index ? '-' + index : '');
}

function Academy() {
  const [current, setCurrent] = useState(route);
  const [compact, setCompact] = useState(mobile.matches);
  const [student, setStudent] = useState(undefined);
  const [view, setView] = useState(null);
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [teacherQuery, searchTeacher] = useState('');
  const [liked, like] = useState(() => read('liked', false));
  const [profile, refresh] = useState(() => read('demoProfile', null));
  const [notice, setNotice] = useState('');
  const [issued, setIssued] = useState(() => read('issued', false));
  const [legalName, setLegalName] = useState(() =>
    read('certificateName', read('demoProfile', { name: 'Ana Manuel' }).name),
  );
  const [order, setOrder] = useState(() => read('order.' + current.index, null));
  const [favorites, setFavorites] = useState(() => read('favorites', []));
  const [format, setFormat] = useState('');
  const [sort, setSort] = useState('date');
  const [terms, setTerms] = useState(false);
  const [method, setMethod] = useState('Multicaixa Express');
  const [group, setGroup] = useState('');
  const [tab, setTab] = useState('Mural');
  const [list, setList] = useState(-1);
  const [filter, setFilter] = useState({ query: '', area: '', level: '' });
  const [expanded, setExpanded] = useState(0);
  const [busy, setBusy] = useState(false);

  const scrollPositions = useRef(new Map());
  const previousHash = useRef(current.hash);
  const returning = useRef(false);
  const { name, index } = current;
  const course = courses[index];
  const id = routes[name]?.[compact ? 0 : 1];
  const staff = id && /^(Ed|Ad)/.test(id);
  const close = () => setModal('');

  function toggleFavorite(n) {
    const marked = favorites.includes(n);
    const next = marked ? favorites.filter((x) => x !== n) : [...favorites, n];
    setFavorites(next);
    save('favorites', next);
    setNotice(marked ? 'Curso removido dos favoritos.' : 'Curso guardado nos favoritos.');
  }
  useEffect(() => {
    if (id === 'Top' && view?.id === 'Top') return startLanding(document.getElementById('academy'));
  }, [id, view]);
  useEffect(() => {
    const initial = routes[route().name]?.[mobile.matches ? 0 : 1];
    if (initial) screen(initial).catch(() => {});
    portal()
      .then((data) => setStudent((prev) => (prev === undefined ? data?.student || null : prev)))
      .catch(() => setStudent((prev) => prev ?? null));
    let sequence = 0;
    const navigate = async () => {
      const ticket = ++sequence;
      const next = route();
      const old = previousHash.current;
      scrollPositions.current.set(old, window.scrollY);
      returning.current = next.name === 'catalogo' && (old.startsWith('curso') || old === 'entrar');
      previousHash.current = next.hash;
      const nextId = routes[next.name]?.[mobile.matches ? 0 : 1];
      if (nextId) {
        try {
          const html = await screen(nextId);
          if (ticket !== sequence) return;
          setView({ id: nextId, html });
        } catch {
          if (ticket !== sequence) return;
        }
      }
      history.replaceState({ academy: true }, '');
      setCurrent(next);
      close();
      setNotice('');
      setTab('Mural');
      setList(-1);
      setExpanded(0);
    };
    const resize = () => setCompact(mobile.matches);
    window.addEventListener('hashchange', navigate);
    mobile.addEventListener('change', resize);
    return () => {
      window.removeEventListener('hashchange', navigate);
      mobile.removeEventListener('change', resize);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  useEffect(() => {
    if (student === undefined) return;
    if (!id) {
      location.replace('portal.html#' + current.hash);
      return;
    }
    if (!student && !publicPages.has(name)) {
      sessionStorage.setItem('ethnos.return', current.hash);
      location.replace('#entrar');
      return;
    }
    let active = true;
    setError('');
    setOrder(read('order.' + index, null));
    if (name === 'aula') save('lastLesson', index);
    setGroup(orderFor(index)?.group || read('group.' + index, course.group));
    if (name === 'certificados')
      setLegalName(read('certificateName', read('demoProfile', { name: 'Ana Manuel' }).name));
    screen(id)
      .then((html) => {
        if (!active) return;
        setView((previous) => (previous?.id === id ? previous : { id, html }));
        document.title =
          'ETHNOS Academia · ' + (name === 'curso' ? course.title : name.replaceAll('-', ' '));
        const scrollTop = returning.current ? scrollPositions.current.get(current.hash) || 0 : 0;
        requestAnimationFrame(() => {
          if (route().hash === current.hash) window.scrollTo(0, scrollTop);
        });
        if (!accountPages.has(name) || !document.activeElement.closest('form'))
          document.querySelector('#academy').focus({ preventScroll: true });
      })
      .catch(() => {
        if (active) setError('Não foi possível abrir esta página. Verifique a ligação.');
      });
    return () => {
      active = false;
    };
  }, [current, student, id]);
  async function login(credentials) {
    if (busy) return;
    setBusy(true);
    try {
      const result = await portal({ action: 'demo-login', ...credentials });
      const destination = sessionStorage.getItem('ethnos.return') || 'painel';
      sessionStorage.removeItem('ethnos.return');
      setStudent(result.student);
      go(destination);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    try {
      await portal({ action: 'logout' });
      sessionStorage.removeItem('ethnos.return');
      setStudent(null);
      go('entrar');
    } catch {
      setNotice('Não foi possível terminar a sessão. Tente outra vez.');
    }
  }
  function chooseGroup(value) {
    setGroup(value);
    save('group.' + index, value);
  }
  function updateOrder(state, hold = false) {
    const original = orderFor(index);
    if (
      original?.state === 'confirmado' ||
      original?.state === 'tardio' ||
      (state === 'analise' && original?.state === 'analise')
    ) {
      setOrder(original);
      close();
      go('pedido', index);
      return;
    }
    const next = {
      state,
      method: name === 'pedido' ? order?.method || method : method,
      group: name === 'pedido' ? order?.group || group : group,
      reference: orderRef(index),
    };
    save('order.' + index, next);
    setOrder(next);
    if (hold) return;
    close();
    go('pedido', index);
  }
  function pay(type) {
    if (name === 'curso') return act('enrol');
    if (order && order.state !== 'recusado') return go('pedido', index);
    setMethod(type);
    setModal('payment');
  }
  async function act(action, label = '') {
    if (!action) return;
    if (action === 'catalog' && name === 'boasvindas') {
      if (!sessionStorage.getItem('ethnos.return')) sessionStorage.setItem('ethnos.return', 'catalogo');
      return go('entrar');
    }
    if (action === 'like') {
      save('liked', !liked);
      return like(!liked);
    }
    if (action === 'refund') return go('reembolso', index);
    if (action === 'teacher' && name === 'curso') return setModal('tutor');
    if (action === 'teacher' && name === 'formadores') return go('mentoria');
    if (action === 'teacher' && name === 'certificados') return setModal('cert');
    if (action === 'toast:Documento guardado') return setModal('document');
    if (action === 'toast:A carregar os 24 membros') return setModal('members');
    if (action === 'toast:Idioma') return setModal('language');
    if (name === 'perfil' && action.startsWith('toast:')) return setModal('editProfile');
    if (name === 'boasvindas') refresh(read('demoProfile', null));
    if (action === 'login') return go('entrar');
    if (action === 'menu' && name === 'inicio') return setModal('landing');
    if (action === 'cohort' && name === 'turmas') return setModal('newCohort');
    if (action === 'accounts') return go('conciliacao');
    if (action === 'cohorts') return go('turmas');
    if (action === 'schedule') return go('calendario');
    if (action === 'purchases') return go('compras');
    if (action === 'shareLesson') {
      try {
        await navigator.clipboard.writeText(location.href);
        setNotice('Ligação da aula copiada.');
      } catch {
        setNotice('Use o endereço da página para partilhar a aula.');
      }
      return;
    }
    if (action.startsWith('instructor:')) return setModal(action);
    if (action === 'report' || action === 'export') return setModal('report');
    if (action === 'register' && name === 'verificar') return act('finish');
    if (action === 'register' && name === 'registo') return go('verificar');
    if (action === 'cert' && !legalName.trim())
      return setNotice('Confirme o nome no certificado antes de emitir.');
    if (action === 'shareDemo' || action === 'toast:A abrir o LinkedIn…')
      return setNotice('Este certificado de ensaio não tem validade para partilha pública.');
    if (action === 'copy' && issued) {
      try {
        await navigator.clipboard.writeText(location.origin + location.pathname + '#certificados');
        setNotice('Ligação da demonstração copiada.');
      } catch {
        setNotice('Use o endereço desta página para copiar a ligação.');
      }
      return;
    }
    if (action === 'session') return student ? go('meus-cursos') : go('entrar');
    if (action === 'finish') {
      if (compact && !terms) return setNotice('Confirme os termos da demonstração.');
      return go('boasvindas');
    }
    if (action === 'check') return setTerms(!terms);
    if (action === 'date') return setModal('date');
    if (action === 'save') return setNotice('Preferências guardadas neste dispositivo.');
    if (action === 'all' && name === 'mural') return setTab('Tarefas');
    if (action === 'all' && name === 'educador') return go('editor');
    if (name === 'boasvindas' && (action === 'go:M1' || action === 'home'))
      return go(student ? 'painel' : 'entrar');
    if (action === 'lesson' && name === 'painel') return go('aula', read('lastLesson', 0));
    if (action === 'cohort' && name === 'perfil') return go('recuperar');
    if (action === 'help' && (!student || name === 'curso' || name === 'entrar')) return setModal('help');
    if (action === 'profile' && !student) return go('entrar');
    if (action === 'logout' || label === 'Terminar sessão') return logout();
    if (action === 'back') return history.state?.academy ? history.back() : go('catalogo');
    if (action === 'enrol')
      return go(
        order?.state === 'confirmado'
          ? 'aula'
          : order && order.state !== 'recusado'
            ? 'pedido'
            : 'pagamento',
        index,
      );
    if (action === 'order') return name === 'pedido' ? setModal('order') : go('pedido', index);
    if (action === 'pay:ref' || action === 'pay1') return pay('Referência');
    if (action === 'pay2') return pay('Transferência');
    if (action.startsWith('pay')) return pay('Multicaixa Express');

    if (action === 'next')
      return go(
        name === 'registo'
          ? 'verificar'
          : name === 'meus-cursos'
            ? 'aula'
            : name === 'verificar'
              ? 'boasvindas'
              : 'painel',
      );
    if (action === 'cert' || action === 'pdf' || action === 'copy' || action.includes('Certificado'))
      return setModal('cert');
    if (action === 'qa' || action === 'reply' || label === 'Mensagens') return setModal('questions');
    if (action === 'done') {
      save('complete.' + index, true);
      return setNotice('Aula concluída neste navegador.');
    }
    if (action === 'file') return go('videos');
    if (action === 'remind') {
      save('remind', true);
      return setNotice('Lembrete guardado na agenda de demonstração.');
    }
    if (
      action === 'ticket' &&
      name === 'ajuda' &&
      document.querySelector('[data-widget=supportText]')?.value.length > 0 &&
      !document.querySelector('[data-widget=supportText]').value.trim()
    )
      return setNotice('Descreva o problema antes de enviar.');
    if (action === 'ticket' || action.includes('Pedido enviado')) {
      const field = document.querySelector('[data-widget=supportText]');
      if (field?.value.trim()) {
        save('ticket', [
          ...read('ticket', []),
          { author: 'Ana Manuel', text: field.value.trim(), time: Date.now() },
        ]);
        field.value = '';
      }
      return setModal('ticket');
    }
    if (action === 'modal:termos') return setModal('terms');
    if (action.startsWith('toast:A descarregar')) return setModal('materials');
    if (action === 'toast:Escolher outra turma') return setModal('cohort');
    if (action.startsWith('toast:')) return setModal('help');
    const dest = destinations[action.replace(/^go:/, '')];
    if (dest) return go(dest, ['aula', 'curso', 'pagamento', 'pedido'].includes(dest) ? index : 0);
    setModal(action);
  }
  function navigate(label) {
    if (label === 'Mensagens') return setModal('questions');
    if (staff) {
      const roleLinks = id.startsWith('Ed')
        ? { Início: 'educador', Painel: 'educador', 'Os meus cursos': 'editor', Turmas: 'calendario' }
        : { Pagamentos: 'conciliacao', Turmas: 'turmas', Cursos: 'turmas' };
      if (roleLinks[label]) return go(roleLinks[label]);
    }
    if (links[label]) return go(links[label]);
    setModal('menu');
  }

  const presentation = useMemo(() => {
    if (!view || view.id !== id) return '';
    if (!['curso', 'pagamento', 'pedido', 'aula'].includes(name)) return view.html;
    const base = courses[0];
    const substitutions = [
      [base.title, course.title],
      ['Iniciante', levels[index]],
      ['>Investigação<', '>' + subjects[index] + '<'],
      ['assets/paulo-neto.jpg', 'assets/' + profiles[index] + '.jpg'],
      [' Investigação <img', ' ' + subjects[index] + ' <img'],
      ['>Equipa Ethnos<', '>' + course.teacher + '<'],
      [
        'Equipa Ethnos · dúvidas respondidas pela equipa',
        course.teacher + ' · dúvidas respondidas pela equipa',
      ],
      [
        'Antropólogo · 12 anos de terreno',
        [
          'Antropologia e etnografia',
          'Inteligência cultural',
          'Cinema documental',
          'Património e memória',
          'Consultoria sociocultural',
          'Escrita de investigação',
        ][index],
      ],
      [
        'Luanda + online',
        course.format === 'Online'
          ? 'Aulas online'
          : course.format === 'Presencial'
            ? 'Luanda'
            : 'Luanda + online',
      ],
      ['13 Jan – 7 Mar', 'Início · ' + course.date],
      ['18:00 – 19:30', course.time + ' · Luanda'],
      ['9 de 24 livres', seats[index] + ' de 24 livres'],
      ['Planear e conduzir um estudo de campo curto.', summaries[index]],
      [
        '3.3 Leitura: Malinowski em Luanda?',
        index ? '3.3 Leitura de apoio' : '3.3 Leitura: Malinowski em Luanda?',
      ],
      [
        'O que muda quando se observa devagar. A primeira aula está aberta a todos.',
        index
          ? 'Introdução a ' + course.modules[0].toLowerCase() + '. A primeira aula está aberta a todos.'
          : 'O que muda quando se observa devagar. A primeira aula está aberta a todos.',
      ],
      ['Porquê etnografia?', index ? course.modules[0] : 'Porquê etnografia?'],
      ['O que se observa', index ? course.modules[1] : 'O que se observa'],
      ['O que observar num mercado', index ? course.modules[0] : 'O que observar num mercado'],
      ['Notas de campo no mercado', index ? course.modules[0] : 'Notas de campo no mercado'],
      ['Métodos de Investigação · Turma A', course.title + ' · Turma ' + (order?.group || group)],
      ['Escrita de Relatórios ·', course.title + ' ·'],
      ['EA-DEMO-1041', order?.reference || orderRef(index)],
      ['+244 9•• ••• 789', '+244 9•• ••• 000'],
      ['Termos (PDF)', 'Termos'],
      [
        'TURMA A · TER E QUI 18:00 · COMEÇA 13 JAN',
        'TURMA ' +
          group +
          ' · ' +
          (group === course.group ? course.days.toUpperCase() + ' ' + course.time : 'SÁB 09:00') +
          ' · COMEÇA ' +
          course.date.toUpperCase(),
      ],
      [
        'HÍBRIDO · 13 JAN',
        (name === 'pagamento' && group !== course.group ? 'ONLINE' : course.format.toUpperCase()) +
          ' · ' +
          course.date.toUpperCase(),
      ],
      ['45.000', course.price],
      ['Turma B', 'Turma ' + alternativeGroup(course)],
      ['Turma A', 'Turma ' + (id === 'AlD9' ? course.group : order?.group || group)],
      ['TURMA A', 'TURMA ' + (order?.group || group)],
      ['13 Jan', course.date],
      ['13 JAN', course.date.toUpperCase()],
      ['8 semanas', course.weeks + ' semanas'],
      ['Ter e Qui', course.days],
      ['TER E QUI', course.days.toUpperCase()],
      ['18:00', course.time],
      ['Paulo Neto', course.teacher],
      ['Híbrido', course.format],
      ['HÍBRIDO', course.format.toUpperCase()],
      [
        'assets/etnografia-destaque.jpg',
        'assets/' + (index ? course.photo : 'etnografia-destaque') + '.jpg',
      ],
      ['assets/etnografia.jpg', 'assets/' + course.photo + '.jpg'],
      ...base.modules.map((title, i) => [title, course.modules[i]]),
    ];
    let html = view.html;
    for (const [key, value] of substitutions) html = html.replaceAll(key, value);
    return html;
  }, [view, id, name, course, index, order, group]);

  // O DOM da prancha permanece estável durante pesquisa, mensagens e diálogos.
  React.useLayoutEffect(() => {
    const root = document.getElementById('academy');
    if (
      (accountPages.has(name) ||
        (view?.id === id && presentation && (student || publicPages.has(name)))) &&
      !error
    ) {
      root.dataset.page = current.hash;
    } else {
      delete root.dataset.page;
    }
  }, [current.hash, presentation, view, id, name, student, error]);
  const nodes = useMemo(() => htmlToDOM(presentation), [presentation]);
  const options = {
    replace(node) {
      if (node.type === 'text' && ['perfil', 'boasvindas', 'painel', 'certificados'].includes(name)) {
        const personal = profile || read('demoProfile', null);
        if (name === 'certificados' && node.data.includes('Ana Manuel'))
          return <>{node.data.replaceAll('Ana Manuel', legalName || 'O seu nome')}</>;
        if (personal && node.data.includes('Ana Manuel'))
          return <>{node.data.replaceAll('Ana Manuel', personal.name)}</>;
        if (personal && node.data.includes('Ana.'))
          return <>{node.data.replace('Ana.', personal.name.trim().split(' ')[0] + '.')}</>;
      }
      if (node.type !== 'tag') return;
      if (node.name === 'textarea' && node.attribs['data-widget'] === 'supportText')
        return <textarea data-widget="supportText" className="entry" placeholder="Descreva o problema" />;
      const a = node.attribs;
      const label = content(node).trim();
      let action = a['data-action'] || a['data-a'];
      if (id === 'Top' && node.name === 'span' && node.parent?.parent?.name === 'footer') {
        action =
          {
            Termos: 'terms',
            'Desistência e reembolso': 'withdrawal',
            'Privacidade e cookies': 'privacy',
            'Ajuda e contactos': 'help',
            Reclamações: 'ticket',
            Acessibilidade: 'accessibility',
          }[label] || action;
      }
      const nav = a['data-nav'];
      let props = {};
      if (a.src === 'assets/marta-kiala.jpg' && ['perfil', 'boasvindas', 'certificados'].includes(name)) {
        const personal = profile || read('demoProfile', null);
        const src = portraitOf(personal);
        const props = attributesToProps(a);
        if (!src)
          return (
            <span className="initials-photo" style={props.style} data-avatar="initials">
              {initials(personal.name)}
            </span>
          );
        return (
          <img
            {...props}
            src={src}
            alt="Foto de perfil"
            data-avatar={personal?.avatarData ? 'local' : 'sample'}
          />
        );
      }
      if (a['data-instructor'] != null) {
        const c = courses[Number(a['data-instructor'])];
        if (!fold(c.title + ' ' + c.teacher).includes(fold(teacherQuery))) return <></>;
      }
      if (
        a['data-teachers'] &&
        teacherQuery &&
        !courses.some((c) => fold(c.title + ' ' + c.teacher).includes(fold(teacherQuery)))
      )
        return node.next ? <></> : <p role="status">Nenhum formador encontrado.</p>;
      if (a['data-demo-bill'] && courses.some((c, i) => orderFor(i))) return <></>;
      if (a['data-choice'] != null) {
        const choice = a['data-choice'] === '0' ? course.group : alternativeGroup(course);
        if (choice === course.group && a['data-choice'] === '1') return <></>;
        props = { ...actionProps(() => chooseGroup(choice)), 'aria-pressed': group === choice };
        return (
          <div {...attributesToProps(a)} {...props}>
            {domToReact(node.children, options)}
          </div>
        );
      }
      if (action === 'like')
        return (
          <button className="post-like" aria-pressed={liked} onClick={() => act('like')}>
            {liked ? '♥ 25' : '♡ 24'}
          </button>
        );
      switch (a['data-widget']) {
        case 'clock':
          return <EnrolmentClock course={course} compact={compact} />;
        case 'seats':
          return (
            <div className="seat-meter" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <i key={i} data-taken={i < 24 - seats[index]} />
              ))}
            </div>
          );
        case 'videoDesk':
          return <VideoDesk />;
        case 'invitation':
          return <Invitation open={setModal} go={go} />;
        case 'teacherSearch':
          return (
            <label className="field">
              Pesquisar formadores
              <input
                type="search"
                value={teacherQuery}
                onChange={(e) => searchTeacher(e.target.value)}
                placeholder="Nome ou curso"
              />
            </label>
          );
        case 'newTicket':
          return <NewTicket submitted={() => setModal('ticket')} />;
        case 'certName':
          return (
            <input
              className="cert-name"
              aria-label="Nome no certificado"
              maxLength={52}
              value={legalName}
              readOnly={issued}
              onChange={(e) => setLegalName(e.target.value)}
            />
          );
        case 'transfer':
          return (
            <button className="secondary transfer" onClick={() => pay('Transferência')}>
              Transferência por IBAN <ArrowRight />
            </button>
          );
        case 'courseTabs':
          return (
            <CourseTabs
              index={index}
              open={setModal}
              programme={domToReact(node.children.slice(0, 1), options)}
              reviews={domToReact(node.children.slice(1), options)}
            />
          );
        case 'lessonTabs':
          return <LessonTabs index={index} materials={domToReact(node.children, options)} />;
        case 'schedule':
          return <Schedule open={setModal} />;
        case 'reply':
          return (
            <button className="reply-line" onClick={() => setModal('questions')}>
              Comentar no mural <ArrowRight />
            </button>
          );
        case 'directory':
          return (
            <Catalogue
              {...{ filter, setFilter, format, setFormat, sort, student, go, favorites }}
              toggle={toggleFavorite}
              open={setModal}
            />
          );
        case 'highlights':
          return <Highlights />;
        case 'recommended':
          return <CourseRail />;
        case 'learning':
          return <CourseRail learning />;
        case 'inscriptions':
          return name === 'compras' ? (
            <Documents index={index} go={go} open={setModal} />
          ) : (
            <LearningList open={go} />
          );
        case 'tickets':
          return (
            <button className="ticket-link" onClick={() => setModal('ticket')}>
              <ClipboardList />
              Pedidos de apoio ({records.length})<ArrowRight />
            </button>
          );
        case 'members':
          return <ClassPanel tab="Membros" open={setModal} />;
        case 'editProfile':
          return <ProfileForm close={close} refresh={refresh} />;
        case 'language':
          return <p>Português de Angola · idioma disponível nesta versão.</p>;
        case 'tutor':
          return (
            <p>
              {course.teacher} · {course.title}
            </p>
          );
        case 'document':
          return (
            <>
              <p>
                Confirmação de demonstração · {course.title} · Kz {course.price}
              </p>
              <small>Documento de exemplo sem validade fiscal.</small>
            </>
          );
        case 'search':
          return (
            <button className="open-search" onClick={() => setModal('search')}>
              <Search />
              Pesquisar cursos
            </button>
          );
        case 'classTabs':
          return (
            <Segments
              label="Turma"
              items={['Mural', 'Tarefas', 'Membros', 'Ficheiros'].map((k) => [k, k])}
              value={tab}
              select={setTab}
            />
          );
      }
      if (a['data-class-content'] && tab !== 'Mural') return <ClassPanel tab={tab} open={setModal} />;
      if (action === 'menu')
        return (
          <button
            className="menu-trigger"
            data-action="menu"
            aria-label="Menu"
            onClick={() => act('menu')}
          >
            <Menu />
          </button>
        );
      if (a['data-widget'] === 'player') return <Player courseId={index} />;

      if (a['data-widget'] === 'posts') return tab === 'Mural' ? <Messages channel="classroom" /> : <></>;
      if (action === 'favorite') {
        const number = Number(node.parent.parent.attribs?.['data-course'] ?? index);
        const marked = favorites.includes(number);
        props = {
          ...actionProps(() => {
            const next = marked ? favorites.filter((n) => n !== number) : [...favorites, number];
            setFavorites(next);
            save('favorites', next);
            setNotice(marked ? 'Curso removido dos favoritos.' : 'Curso guardado nos favoritos.');
          }),
          'aria-pressed': marked,
        };
        return (
          <span {...attributesToProps(a, node.name)} {...props}>
            {marked ? '♥' : domToReact(node.children, options)}
          </span>
        );
      }
      if (action === 'profile' && !student) return <></>;
      if (action === 'session')
        return (
          <button className="nav-trigger" onClick={() => act(action)}>
            {student ? 'Os meus cursos' : 'Entrar'}
          </button>
        );
      if (action === 'check')
        return (
          <label>
            <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /> Aceito
            os termos da demonstração
          </label>
        );
      if (action === 'seg' && name === 'ajuda')
        return (
          <button className="secondary" onClick={() => setModal('ticket')}>
            {label}
          </button>
        );

      if (a['data-issued'] !== undefined && !issued) return <></>;
      if (a['data-certdone']) props.style = { display: issued ? 'grid' : 'none' };
      if (a['data-list'] !== undefined && list !== -1 && Number(a['data-list']) !== list) return <></>;
      if (a['data-tabp']) props.style = { display: a['data-tabp'] === tab ? 'flex' : 'none' };
      if (a.type === 'search') {
        props = {
          value: filter.query,
          onChange: (e) => setFilter({ ...filter, query: e.target.value }),
        };
      } else if (nav) {
        const target =
          staff && id.startsWith('Ed')
            ? { Painel: 'educador', Turmas: 'calendario', 'Os meus cursos': 'editor' }[nav] || links[nav]
            : staff
              ? { Pagamentos: 'conciliacao', Turmas: 'turmas' }[nav] || links[nav]
              : links[nav];
        const active =
          target === name || (target === 'catalogo' && ['curso', 'aula', 'pagamento'].includes(name));
        props = { ...actionProps(() => navigate(nav)), 'aria-current': active ? 'page' : undefined };
      } else if (action === 'acc' || a['data-body']) {
        const moduleIndex = node.parent.parent.children
          .filter((item) => item.children?.some((el) => el.attribs?.['data-body']))
          .indexOf(node.parent);
        if (action === 'acc')
          props = {
            ...actionProps(() => setExpanded(expanded === moduleIndex ? -1 : moduleIndex)),
            'aria-expanded': expanded === moduleIndex,
          };
        else if (expanded !== moduleIndex) return <></>;
        else if (!label)
          return (
            <div className="message">
              {course.modules[moduleIndex]} · Material disponível após inscrição.
            </div>
          );
        else props.style = { display: 'flex' };
      } else if (action === 'tabm') {
        props = {
          ...actionProps(() => setTab(label)),
          'aria-pressed': tab === label,
          style: { borderBottom: tab === label ? '2px solid #8e2d1e' : '2px solid transparent' },
        };
      } else if (action === 'seg' && name === 'meus-cursos') {
        const n = node.parent.children.filter((el) => el.attribs?.['data-a'] === 'seg').indexOf(node);
        props = { ...actionProps(() => setList(list === n ? -1 : n)), 'aria-pressed': list === n };
      } else if (action === 'sw') {
        return (
          <input
            aria-label={content(node.parent)}
            type="checkbox"
            defaultChecked={read(content(node.parent), false)}
            onChange={(e) => save(content(node.parent), e.target.checked)}
          />
        );
      } else if (action) {
        if (action === 'go:M10' && name === 'catalogo' && student) return <></>;
        if (action === 'done' && read('complete.' + index, false))
          return <span className="message">✓ Aula concluída</span>;
        if (action === 'pay' && node.parent.attribs?.['data-action']?.startsWith('pay')) return;
        if (action === 'cert' && issued)
          return (
            <button className="primary" onClick={() => setModal('cert')}>
              Consultar certificado
            </button>
          );
        if (action === 'enrol' && order?.state === 'confirmado')
          return (
            <button className="primary" onClick={() => go('aula', index)}>
              Continuar a aula
            </button>
          );
        props = actionProps(() => act(action, label));
      } else if (!props.style) return;
      const original = attributesToProps(a, node.name);
      if (props.style) props.style = { ...original.style, ...props.style };
      return React.createElement(
        node.name,
        { ...original, ...props },
        node.name === 'input' ? undefined : domToReact(node.children, options),
      );
    },
  };

  const records = read('ticket', []);
  const heading = {
    work: 'Tarefa da turma',
    members: 'Participantes da turma',
    editProfile: 'Editar perfil',
    language: 'Idioma',
    tutor: 'Formador',
    document: 'Documento da compra',
    search: 'Pesquisar cursos',
    newCohort: 'Nova turma',
    report: 'Relatório de turmas',
    sessions: 'Sessões activas',
    filters: 'Filtrar por modalidade',
    sort: 'Ordenar cursos',
    date: 'Data de nascimento',
    payment: method,
    order: 'Pedido de demonstração',
    cohort: 'Escolher turma',
    review: 'Rever pagamento',
    menu: 'Navegação',
    terms: 'Condições da demonstração',
    privacy: 'Privacidade e cookies',
    withdrawal: 'Desistência e reembolso',
    accessibility: 'Acessibilidade',
    help: 'Ajuda',
    questions: 'Perguntas da turma',
    notes: 'Notas privadas',
    materials: 'Materiais da aula',
    preview: 'Pré-visualização · excerto',
    ticket: 'Apoio · EA-S-0418',

    program: 'Programa',
    about: 'Sobre a formação',
    roles: 'Áreas de demonstração',
  };
  function routeButton(target, title) {
    return (
      <button
        className="secondary"
        onClick={() => {
          close();
          go(target);
        }}
      >
        {title} <ArrowRight />
      </button>
    );
  }
  function overlay() {
    if (modal.startsWith('instructor:')) {
      const n = Number(modal.split(':')[1]);
      const person = courses[n].teacher;
      return (
        <>
          <div className="tutor">
            <img
              src={
                'assets/' +
                ['paulo-neto', 'luisa-kiala', 'joao-manuel', 'joao-manuel', 'luisa-kiala', 'marta-kiala'][
                  n
                ] +
                '.jpg'
              }
              alt=""
            />
            <h2>{person}</h2>
          </div>
          {courses.map((course, i) =>
            course.teacher === person ? (
              <button
                key={i}
                className="secondary"
                onClick={() => {
                  close();
                  go('curso', i);
                }}
              >
                {course.title}
                <ArrowRight />
              </button>
            ) : null,
          )}
        </>
      );
    }
    switch (modal) {
      case 'members':
        return <ClassPanel tab="Membros" open={setModal} />;
      case 'editProfile':
        return <ProfileForm close={close} refresh={refresh} />;
      case 'language':
        return <p>Português de Angola · idioma disponível nesta versão.</p>;
      case 'tutor':
        return (
          <p>
            {course.teacher} · {course.title}
          </p>
        );
      case 'document':
        return (
          <>
            <p>
              Confirmação de demonstração · {course.title} · Kz {course.price}
            </p>
            <small>Documento de exemplo sem validade fiscal.</small>
          </>
        );
      case 'search':
        return (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFilter({ area: '', level: '', query: e.target.query.value });
              setFormat('');
              close();
              go('catalogo');
            }}
          >
            <input
              name="query"
              type="search"
              autoFocus
              aria-label="Pesquisar cursos"
              placeholder="Tema, curso ou formador"
            />
            <button className="primary">Pesquisar</button>
          </form>
        );
      case 'landing':
        return (
          <>
            {routeButton('catalogo', 'Explorar cursos')}
            <button
              className="secondary"
              onClick={() => {
                close();
                document.getElementById('como')?.scrollIntoView();
              }}
            >
              Como funciona
            </button>
            {routeButton(student ? 'painel' : 'entrar', student ? 'Painel' : 'Entrar')}
          </>
        );
      case 'newCohort':
        return <Cohorts close={close} />;
      case 'sessions':
        return (
          <>
            <p>Este navegador · sessão de demonstração</p>
            <button
              className="secondary"
              onClick={() => {
                close();
                logout();
              }}
            >
              Terminar sessão
            </button>
          </>
        );
      case 'report':
        return (
          <>
            <p>Resumo das turmas de demonstração. O ficheiro inclui títulos e datas de abertura.</p>
            <a
              className="primary"
              download="turmas-ethnos.csv"
              href={
                'data:text/csv;charset=utf-8,' +
                encodeURIComponent(
                  [
                    'Curso;Turma;Início',
                    ...courses.map((c) => [c.title, c.group, c.date].join(';')),
                  ].join('\n'),
                )
              }
            >
              Descarregar CSV
            </a>
          </>
        );
      case 'filters':
        return ['', 'Online', 'Presencial', 'Híbrido'].map((value) => (
          <button
            className="secondary"
            key={value}
            aria-pressed={format === value}
            onClick={() => {
              setFormat(value);
              close();
            }}
          >
            {value || 'Todas as modalidades'}
          </button>
        ));
      case 'sort':
        return (
          <>
            <button
              className="secondary"
              onClick={() => {
                setSort('date');
                close();
              }}
            >
              Próximas turmas
            </button>
            <button
              className="secondary"
              onClick={() => {
                setSort('price');
                close();
              }}
            >
              Preço crescente
            </button>
          </>
        );
      case 'date':
        return (
          <input
            type="date"
            aria-label="Data de nascimento"
            onChange={(e) => save('demoDate', e.target.value)}
          />
        );
      case 'roles':
        return (
          <>
            {routeButton('painel', 'Aluno')}
            {routeButton('educador', 'Educador')}
            {routeButton('admin', 'Administração')}
            <small>Apenas dados fictícios. Sem acesso a serviços de produção.</small>
          </>
        );
      case 'menu':
        return (
          <>
            {student ? (
              <>
                <button className="secondary" onClick={() => setModal('roles')}>
                  Áreas de demonstração
                </button>
                {routeButton('painel', 'Painel')}
              </>
            ) : (
              routeButton('entrar', 'Entrar')
            )}
            {routeButton('catalogo', 'Explorar cursos')}
            {routeButton('meus-cursos', 'Os meus cursos')}
            {routeButton('formadores', 'Formadores')}
            {routeButton('agenda', 'Agenda')}
            {routeButton('compras', 'Compras')}
            {routeButton('certificados', 'Certificados')}
            {routeButton('ajuda', 'Avisos e apoio')}
            {routeButton('perfil', 'Perfil')}
            {student && (
              <button
                className="secondary"
                onClick={() => {
                  close();
                  logout();
                }}
              >
                Terminar sessão
              </button>
            )}
          </>
        );
      case 'payment':
        return <Payment {...{ method, course, index, group }} confirm={updateOrder} />;
      case 'order':
        return (
          <>
            <p>
              {order?.reference} · {course.title}
            </p>
            <p>Escolha o resultado do ensaio. Nenhum pagamento será realizado.</p>
            <button className="primary" onClick={() => updateOrder('confirmado')}>
              Simular confirmação com vaga
            </button>
            <button className="secondary" onClick={() => updateOrder('tardio')}>
              Simular pagamento sem vaga
            </button>
            <button className="secondary" onClick={() => updateOrder('recusado')}>
              Simular recusa
            </button>
          </>
        );
      case 'cohort':
        return [course.group, alternativeGroup(course)]
          .filter((item, i, all) => all.indexOf(item) === i)
          .map((item) => (
            <button
              key={item}
              aria-pressed={item === group}
              className="secondary"
              onClick={() => {
                chooseGroup(item);
                close();
              }}
            >
              Turma {item} · {item === course.group ? course.days : 'Sáb'}
            </button>
          ));
      case 'work':
        return <Messages channel="assignment" author={staff ? 'Equipa Ethnos' : 'Ana Manuel'} />;
      case 'questions':
        return <Messages channel="classroom" author={staff ? 'Equipa Ethnos' : 'Ana Manuel'} />;
      case 'notes':
        return <Messages channel={'notes.' + index} />;
      case 'ticket':
        return <Messages channel="ticket" author={staff ? 'Atendimento' : 'Ana Manuel'} />;
      case 'help':
        return (
          <>
            <p>
              Use o número 940000000 ou aluna@example.com com a palavra-passe 00000. Os dados de ensaio
              ficam neste navegador.
            </p>
            <button className="primary" onClick={() => setModal('ticket')}>
              Abrir pedido de apoio
            </button>
          </>
        );
      case 'accessibility':
        return (
          <p>
            Use Tab para percorrer os controlos, Enter para activar e Escape para fechar janelas. A
            Academia respeita a preferência de redução de movimento do dispositivo.
          </p>
        );
      case 'withdrawal':
        return (
          <>
            <p>
              Na demonstração pode acompanhar uma devolução na área de compras. Nenhum pagamento será
              processado.
            </p>
            {routeButton('compras', 'Ir para compras')}
          </>
        );
      case 'privacy':
        return (
          <>
            <p>
              Esta demonstração usa um cookie de sessão e guarda os dados de ensaio no navegador. A
              participação em estatísticas opcionais fica desligada.
            </p>
            <button
              className="secondary"
              onClick={() => {
                save('privacy', 'necessary');
                close();
                setNotice('Apenas o armazenamento necessário.');
              }}
            >
              Manter apenas o necessário
            </button>
          </>
        );
      case 'terms':
        return (
          <p>
            Use apenas dados fictícios. Este ensaio guarda o perfil, as mensagens e os pedidos neste
            navegador. A sessão de demonstração usa um cookie local. Não envie informações pessoais.
            Inscrição, pagamentos e certificados não têm validade comercial.
          </p>
        );
      case 'preview':
        return <Player courseId={index} />;
      case 'program':
        return (
          <ol>
            {course.modules.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ol>
        );
      case 'materials':
        return (
          <>
            <p>Guia de observação · Texto de apoio</p>
            <a
              className="primary"
              download="Guia-de-observacao.txt"
              href={
                'data:text/plain;charset=utf-8,' +
                encodeURIComponent(
                  'ETHNOS · Guia de observação\nRegiste o local, o momento e os participantes.\nDistinga a descrição do que observou da sua interpretação.\nProteja a identidade dos participantes.',
                )
              }
            >
              Descarregar guia de exemplo
            </a>
          </>
        );
      case 'about':
        return (
          <p>
            {course.title} · {course.format} · {course.weeks} semanas · {course.teacher}
          </p>
        );
      case 'review':
        return (
          <>
            <p>Conciliação de demonstração. Verifique o pedido e o valor antes de decidir.</p>
            {courses.map(
              (item, n) =>
                read('order.' + n, null)?.state === 'analise' && (
                  <button
                    className="secondary"
                    key={n}
                    onClick={() => {
                      close();
                      go('pedido', n);
                    }}
                  >
                    {item.title} · Kz {item.price}
                  </button>
                ),
            )}
            <p>Os comprovativos ilustrativos da lista não autorizam cobranças.</p>
          </>
        );
      default:
        return (
          <>
            <p>Esta operação ainda não está disponível na demonstração.</p>
            <button className="secondary" onClick={() => setModal('ticket')}>
              Pedir ajuda
            </button>
          </>
        );
    }
  }
  if (error)
    return (
      <div className="composer">
        {error}
        <button className="primary" onClick={() => location.reload()}>
          Tentar novamente
        </button>
      </div>
    );
  if ((!presentation && !accountPages.has(name)) || (!student && !publicPages.has(name)))
    return (
      <div className="loading" role="status">
        A carregar a Academia…
      </div>
    );
  return (
    <>
      {staff && <StaffNav {...{ id, go, name, compact }} open={setModal} />}
      {name === 'reembolso' ? (
        <Refund index={index} open={setModal} />
      ) : name === 'formadores' && compact ? (
        <TeacherList open={setModal} />
      ) : name === 'entrar' ? (
        <Login {...{ id, login, act, busy }} />
      ) : ['registo', 'verificar', 'recuperar'].includes(name) ? (
        <AccessSteps key={name} {...{ id, name, go, act, student, compact, refresh }} />
      ) : (compact && name === 'admin') || name === 'conciliacao' ? (
        <Accounts go={go} open={setModal} overview={name === 'admin'} />
      ) : name === 'editor' ? (
        <Studio go={go} />
      ) : compact && name === 'calendario' ? (
        <Calendar />
      ) : compact && name === 'turmas' ? (
        <Cohorts />
      ) : name === 'pedido' && order && order.state !== 'analise' ? (
        <Result {...{ order, course, index, go }} open={setModal} />
      ) : (
        <React.Fragment key={current.hash + id}>{domToReact(nodes, options)}</React.Fragment>
      )}
      {modal === 'cert' ? (
        <Certificate
          close={close}
          name={legalName.trim()}
          issued={issued}
          issue={() => {
            save('certificateName', legalName.trim());
            setIssued(true);
          }}
        />
      ) : (
        modal && (
          <Dialog
            key={modal}
            payment={modal === 'payment' && method !== 'Transferência'}
            title={modal.startsWith('instructor:') ? 'Perfil do formador' : heading[modal] || 'Academia'}
            close={() => {
              close();
              if (modal === 'payment' && orderFor(index)?.state === 'analise') go('pedido', index);
            }}
          >
            {overlay()}
          </Dialog>
        )
      )}
      {(notice || busy) && (
        <div className="notice" role="status">
          {busy ? 'A entrar…' : notice}
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('academy')).render(<Academy />);

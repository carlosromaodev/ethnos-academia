// Normaliza apenas as regiões interactivas das pranchas fornecidas.
export function adapt(view, id) {
  const block = (key) => {
    const el = document.createElement('div');
    el.dataset.widget = key;
    return el;
  };
  const bind = (el, action) => {
    if (el) el.dataset.action = action;
  };
  const body = view.querySelector('header')?.nextElementSibling;
  if (body) body.classList.add('screen-content');
  if (id === 'AlD2' || id === 'AlM2') {
    const stack = body || view.children[1];
    stack.replaceChildren(stack.firstElementChild, block('directory'));
    if (body) body.firstElementChild.lastElementChild.remove();
  }
  if (id === 'AlM1' || id === 'AlD1') {
    const stack = body ? body.firstElementChild.firstElementChild : view.children[1];
    stack.children[1].replaceWith(block('highlights'));
    stack.children[2].after(block('learning'));
    stack.append(block('recommended'));
    stack.classList.add('dashboard');
  }
  if (['AlDS', 'AlM18', 'AlDC', 'AlM15', 'AlDR', 'AlM16'].includes(id)) {
    const stack = body || view.children[1];
    const widget = block(['AlDS', 'AlM18'].includes(id) ? 'tickets' : 'inscriptions');
    if (body) stack.firstElementChild.after(widget);
    else stack.prepend(widget);
  }
  if (id === 'EdD17') body.lastElementChild.replaceWith(block('videoDesk'));
  if (id === 'EdM12') {
    const heading = view.firstElementChild;
    view.replaceChildren(heading, block('videoDesk'));
    heading.querySelector('[data-action=upload]')?.removeAttribute('data-action');
  }
  if (id === 'EdD15') {
    view.firstElementChild.lastElementChild.replaceWith(block('invitation'));
    view.firstElementChild.classList.add('invitation-page');
  }
  if (id === 'AlM3') {
    const days = [...view.querySelectorAll('span')].find((el) => el.textContent.trim() === 'dias');
    days?.parentElement.parentElement.replaceWith(block('clock'));
    const help = view.querySelector('.enrol-bar').firstElementChild;
    bind(help, 'help');
    help.setAttribute('aria-label', 'Ajuda com a inscrição');
  }
  if (id === 'AlD22') {
    const field = [...body.querySelectorAll('span')].find(
      (el) => el.style.height === '52px' && el.textContent.includes('Ana Manuel'),
    );
    const sharing = view.querySelector('[data-action=pdf]')?.parentElement;
    if (sharing) sharing.dataset.issued = '';
    if (field) field.replaceWith(block('certName'));
    for (const span of body.querySelectorAll('span')) {
      if (span.textContent.trim() === 'LinkedIn') span.dataset.action = 'shareDemo';
      if (span.textContent.includes('Descarregar PDF') && span.textContent.includes('Copiar link'))
        span.dataset.issued = '';
      if (span.textContent.trim().startsWith('Verificação pública:'))
        span.textContent = 'Verificação disponível apenas nesta demonstração.';
    }
  }
  if (id === 'AlM12') view.querySelector('input')?.parentElement.replaceWith(block('certName'));
  if (id === 'AlDS' || id === 'AlM18') {
    const card = view.querySelector('[data-action=ticket],[data-a=ticket]')?.parentElement;
    if (card) card.replaceWith(block('newTicket'));
    if (id === 'AlM18') view.querySelector('[data-a=seg]')?.parentElement.remove();
  }
  if (id === 'AlD12') {
    body.children[1].replaceWith(block('classTabs'));
    body.children[2].dataset.classContent = 'true';
  }
  if (id === 'AlM9') {
    const bar = view.querySelector('[data-a="tabm"]')?.parentElement;
    if (bar) bar.replaceWith(block('classTabs'));
  }
  if (id === 'AlD1' || id === 'AlD3' || id === 'AlD8' || id === 'AlD12')
    body.lastElementChild.classList.add('split-screen');
  if (id === 'AlD3' || id === 'AlD8')
    body.lastElementChild.firstElementChild.classList.add('course-main');
  if (id === 'AlD3') {
    const time = [...view.querySelectorAll('span')].find((el) => el.textContent.trim() === '6d 14:32:08');
    time?.replaceWith(block('clock'));
    const seats = [...view.querySelectorAll('span')].find(
      (el) => el.textContent.trim() === '9 de 24 livres',
    );
    if (seats) seats.parentElement.nextElementSibling?.replaceWith(block('seats'));
    const program = view.querySelector('[data-action="program"]')?.parentElement;
    if (program) program.classList.add('program-tabs');
  }
  if (id === 'AlD21') body.lastElementChild.classList.add('profile-grid');
  if (id === 'AlDC') body.lastElementChild.classList.add('learning-grid');
  for (const el of view.querySelectorAll('header>div:first-child')) {
    if (el.textContent.trim().startsWith('Pesquisar') && !el.querySelector('input'))
      el.dataset.widget = 'search';
  }

  if (id === 'AlD3') {
    const tabs = view.querySelector('.program-tabs');
    const region = block('courseTabs');
    tabs.after(region);
    while (region.nextElementSibling) region.append(region.nextElementSibling);
    tabs.remove();
    for (const [i, row] of [...region.firstElementChild.children].entries()) {
      row.dataset.mod = 1;
      row.firstElementChild.dataset.a = 'acc';
      if (row.children.length === 1) row.append(document.createElement('div'));
      row.lastElementChild.dataset.body = 1;
    }
  }
  if (id === 'AlM3') {
    const last = [...view.querySelectorAll('[data-mod]')].at(-1);
    const copy = last.cloneNode(true);
    copy.querySelector('[data-a]').children[0].lastElementChild.textContent = '06';
    copy.querySelector('[data-a]').children[1].firstElementChild.textContent = 'Da nota ao relatório';
    copy.querySelector('[data-a]').children[1].lastElementChild.textContent = 'Conclusão e avaliação';
    last.after(copy);
  }
  if (id === 'AlD8') {
    const parent = view.querySelector('[data-widget=player]').parentElement;
    const tabs = block('lessonTabs');
    parent.children[2].replaceWith(tabs);
    tabs.append(tabs.nextElementSibling);
    Array.from(tabs.firstElementChild.children).forEach((el) => bind(el, 'materials'));
  }
  if (id === 'AlD20') body.replaceChildren(block('schedule'));
  if (id === 'AlM6') view.replaceChildren(block('schedule'), view.querySelector('.bottom-nav'));
  if (id === 'AlDC') {
    const grid = body.lastElementChild;
    Array.from(grid.children).forEach((el, i) => (el.dataset.list = String(i)));
    Array.from(grid.previousElementSibling.children).forEach((el) => (el.dataset.a = 'seg'));
    grid.previousElementSibling.classList.add('my-course-filters');
  }
  if (id === 'AlM15')
    view.querySelector('[data-a=seg]')?.parentElement.classList.add('my-course-filters');
  if (id === 'AlD21') bind(body.firstElementChild.lastElementChild, 'editProfile');
  if (id === 'AdD14') body.lastElementChild.classList.add('table-scroll');
  if (id === 'AlM7') {
    const ref = view.querySelector('[data-a="pay:ref"]');
    if (ref) ref.after(block('transfer'));
  }
  if (id === 'AlD9') {
    const transfer = view.querySelector('[data-action=pay2]');
    if (transfer) transfer.style.display = 'flex';
    const cards = Array.from(view.querySelectorAll('[data-action=cohort]')).slice(1);
    cards.forEach((card, i) => {
      card.parentElement.dataset.choice = i;
      card.removeAttribute('data-action');
    });
  }
  if (id === 'AlM9' || id === 'AlD12') {
    for (const item of view.querySelectorAll('span')) {
      const text = item.textContent.trim();
      if (item.querySelector('img,svg') && /^([0-9]+ comentários|12|24)$/.test(text))
        bind(item, text === '24' ? 'like' : 'reply');
      if (text === 'Responder' || text === 'Comentar') bind(item, 'reply');
    }
    if (id === 'AlM9') {
      const pinned = view.querySelector('[data-tabp=Mural]').firstElementChild;
      pinned.after(block('reply'));
    }
  }
  if (id === 'AlDR' || id === 'AlM16') {
    for (const el of view.querySelectorAll('span,div')) {
      if (el.childElementCount > 1) continue;
      const text = el.textContent.trim();
      if (text === 'Abrir') bind(el, 'document');
      if (text === 'Desistência ou reembolso') bind(el, 'refund');
      if (text.startsWith('Ir para a formação')) bind(el, 'lesson');
      if (text === 'Reclamar') bind(el, 'ticket');
    }
  }
  const shortcuts = {
    AlD1: { 'Ver agenda': 'go:M6' },
    AlM1: { Agenda: 'go:M6' },
    AlD21: {
      'Dados pessoais': 'editProfile',
      Certificados: 'certificate',
      'Pagamentos e recibos': 'purchases',
      'Termos e privacidade': 'terms',
      'Ajuda e contactos': 'help',
      'Sessões ativas': 'sessions',
      Interesses: 'editProfile',
      Idioma: 'language',
    },
    AlD8: { Partilhar: 'shareLesson' },
    EdD16: { 'Ver todos': 'editor', Continuar: 'editor', 'Ver agenda': 'schedule' },
    EdM11: { 'Ver todos': 'editor' },
    AdD13: { Gerir: 'cohorts', Exportar: 'export', Relatório: 'report' },
  }[id];
  if (shortcuts)
    for (const item of view.querySelectorAll('span,div')) {
      const text = item.textContent.trim();
      const action = shortcuts[text];
      if (action && !item.closest('[data-nav]') && item.childElementCount <= 1) bind(item, action);
    }
  if (id === 'AdD13') {
    bind(body.children[1].children[2], 'accounts');
    const sample = body.lastElementChild.firstElementChild.lastElementChild;
    if (sample.textContent.includes('Pagamentos')) bind(sample, 'accounts');
  }
  if (id === 'AlD4') {
    body.children[1].replaceWith(block('teacherSearch'));
    [...body.children].slice(2).forEach((el) => (el.dataset.teachers = 'list'));
    for (const card of view.querySelectorAll('[data-action=teacher]')) {
      const text = card.parentElement.parentElement.textContent;
      const index = text.includes('Marta Kiala')
        ? 5
        : text.includes('João Manuel')
          ? 2
          : text.includes('Luísa Kiala')
            ? 1
            : 0;
      card.dataset.action = 'instructor:' + index;
      card.parentElement.parentElement.dataset.instructor = String(index);
    }
  }
  if (id === 'AlD4')
    for (const el of body.querySelectorAll('span'))
      if (el.textContent.trim() === 'Ver todos →') el.remove();
  if (id === 'AlDR' || id === 'AlM16') {
    const sample = body ? body.lastElementChild : view.children[1];
    if (body) sample.dataset.demoBill = '1';
    else for (const item of [...sample.children].slice(1)) item.dataset.demoBill = '1';
  }
  return view.outerHTML
    .replaceAll('EA-P-[nº]', 'EA-DEMO-1041')
    .replaceAll('EA-S-[nº]', 'EA-S-0418')
    .replaceAll('EA-R-[nº]', 'EA-R-1041')
    .replaceAll('[a validar pelo jurídico]', 'na demonstração')
    .replaceAll('[regime fiscal a validar D03]', 'exemplo sem validade fiscal')
    .replaceAll('versão [x]', 'versão de ensaio')
    .replaceAll(
      'Receba por Express ou transferência, todos os meses',
      'Acompanhe as tarefas e o progresso da turma',
    )
    .replaceAll('Tirar dúvidas no WhatsApp', 'Tirar dúvidas com a equipa');
}

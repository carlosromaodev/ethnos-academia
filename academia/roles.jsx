import React, { useState } from 'react';
import {
  Menu,
  ArrowUpRight,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  BookOpen,
  CalendarDays,
  FileText,
  UserRound,
  Layers,
  PencilLine,
  Upload,
  CircleDollarSign,
  Check,
} from 'lucide-react';
import { courses, read, save } from './data';
import { Segments } from './discovery';

const educator = [
  ['educador', 'Painel', Layers],
  ['videos', 'Subir vídeo', Upload],
  ['editor', 'Editor', PencilLine],
  ['calendario', 'Calendário', CalendarDays],
  ['convite', 'Convite', UserRound],
];
const admin = [
  ['admin', 'Visão geral', Layers],
  ['conciliacao', 'Pagamentos', CircleDollarSign],
  ['turmas', 'Turmas', BookOpen],
];
export function StaffNav({ id, name, open, compact }) {
  const ed = id.startsWith('Ed');
  const pages = ed ? educator : admin;
  return (
    <header className="staff-head">
      <button className="switch-role" onClick={() => open('roles')}>
        <img width="24" alt="" src="assets/ethnos-simbolo.png" />
        {ed ? 'Educador' : 'Administração'} <ArrowUpRight />
      </button>
      <nav>
        {pages.map(([target, title, Icon]) => (
          <a aria-current={target === name ? 'page' : undefined} href={'#' + target} key={title}>
            <Icon />
            {title}
          </a>
        ))}
      </nav>
      <button className="staff-message" onClick={() => open(ed ? 'questions' : 'ticket')}>
        <MessageCircle />
        {ed ? 'Responder à turma' : 'Atendimento'}
      </button>
      <button className="menu-trigger" aria-label="Menu" onClick={() => open('menu')}>
        <Menu />
      </button>
    </header>
  );
}
export function ClassPanel({ tab, open }) {
  const members = ['Luana C.', 'Nuno A.', 'Teresa S.', 'Alex M.'];
  const activities =
    tab === 'Ficheiros'
      ? ['Guia de observação', 'Modelo de notas de campo']
      : ['Diário de campo', 'Roteiro de entrevista'];
  return (
    <section className="class-panel">
      {tab === 'Membros'
        ? members.map((member, i) => (
            <div key={member}>
              <img
                width="42"
                height="42"
                alt=""
                src={'assets/estudante-' + ['luana', 'nuno', 'teresa', 'alex'][i] + '.jpg'}
              />
              {member}
              <small>Turma A</small>
            </div>
          ))
        : activities.map((item, i) => (
            <button key={item} onClick={() => open(tab === 'Ficheiros' ? 'materials' : 'work')}>
              <FileText />
              {item}
              <ChevronRight />
            </button>
          ))}
    </section>
  );
}
const states = {
  analise: 'Por confirmar',
  confirmado: 'Confirmado',
  recusado: 'Recusado',
  tardio: 'Sem vaga',
};
export function Accounts({ open, go, overview }) {
  const [filter, set] = useState('');
  const rows = courses
    .map((course, i) => ({ course, i, order: read('order.' + i, null) }))
    .filter((row) => row.order);
  const filtered = rows.filter((row) => !filter || row.order.state === filter);
  const pending = rows.filter((r) => r.order.state === 'analise').length;
  return (
    <section className="operations">
      <div className="micro">ADMINISTRAÇÃO · DEMONSTRAÇÃO</div>
      <h1>{overview ? 'Visão geral.' : 'Pagamentos.'}</h1>
      <div className="admin-stats">
        <button onClick={() => (overview ? go('conciliacao') : set('analise'))}>
          <CircleDollarSign />
          <strong>{pending}</strong>Por confirmar
        </button>
        <button onClick={() => go('turmas')}>
          <BookOpen />
          <strong>{courses.length + read('cohorts', []).length}</strong>Turmas
        </button>
        <button onClick={() => open('ticket')}>
          <MessageCircle />
          <strong>{read('ticket', []).length}</strong>Mensagens de apoio
        </button>
      </div>
      {!overview && (
        <Segments
          label="Estado do pedido"
          value={filter}
          select={set}
          items={[['', 'Todos'], ...Object.entries(states)]}
        />
      )}
      <div className="class-panel">
        {filtered.map(({ course, order, i }) => (
          <button key={i} onClick={() => go('pedido', i)}>
            <span>
              <small>
                {order.reference} · {states[order.state]}
              </small>
              {course.title}
            </span>
            <b>Kz {course.price}</b>
            <ChevronRight />
          </button>
        ))}
        {!filtered.length && (
          <div className="empty">
            <ShieldCheck />
            <h2>Sem pedidos {filter === 'analise' ? 'por confirmar' : 'nesta lista'}</h2>
            <p>As inscrições simuladas neste navegador aparecem aqui.</p>
          </div>
        )}
      </div>
      {overview && (
        <button className="ticket-link" onClick={() => go('turmas')}>
          Gerir turmas
          <ChevronRight />
        </button>
      )}
    </section>
  );
}
export function Invitation({ open, go }) {
  const [step, set] = useState(read('invitation', 0));
  function update(n) {
    save('invitation', n);
    set(n);
  }
  return (
    <section className="operations invitation invite-panel">
      <div className="micro">EDUCADOR · CONVITE DE DEMONSTRAÇÃO</div>
      <h1>
        {
          ['A sua turma espera por si.', 'Convite expirado', 'Acesso aceite', 'Novo convite solicitado'][
            step
          ]
        }
      </h1>
      <p>Luísa Kiala · {courses[1].title} · Turma C</p>
      <p>O seu histórico como aluna mantém-se disponível.</p>
      {step === 0 && (
        <>
          <button className="primary" onClick={() => update(2)}>
            Aceitar convite
          </button>
          <button className="secondary" onClick={() => update(1)}>
            Simular expiração
          </button>
        </>
      )}
      {step === 1 && (
        <button className="primary" onClick={() => update(3)}>
          Pedir novo convite
        </button>
      )}
      {step === 2 && (
        <button className="primary" onClick={() => go('educador')}>
          Abrir painel
        </button>
      )}
      {step > 1 && (
        <button className="text-link" onClick={() => update(0)}>
          Reiniciar demonstração
        </button>
      )}
    </section>
  );
}

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Check,
  CalendarDays,
  FileText,
  LockKeyhole,
  Play,
  ChevronLeft,
} from 'lucide-react';
import { courses, read, save } from './data';
import { Segments, profiles as people } from './discovery';
import { Messages } from './widgets';
import { PhotoPicker } from './portrait';

export const summaries = [
  'Planear e conduzir um estudo de campo curto, da observação no terreno à escrita do relatório.',
  'Reconhecer diferentes contextos culturais e mediar conflitos no trabalho em equipa.',
  'Preparar uma entrevista, filmar no terreno e montar um primeiro documentário.',
  'Recolher memórias orais e organizar um arquivo em colaboração com a comunidade.',
  'Identificar necessidades da comunidade e preparar uma proposta de intervenção.',
  'Organizar evidências e transformar notas de campo num relatório de investigação.',
];
// As datas das turmas de demonstração usam o horário de Luanda.
export function EnrolmentClock({ course, compact }) {
  const [day, month] = course.date.split(' ');
  const [hours, minutes] = course.time.split(':').map(Number);
  const deadline = Date.UTC(2027, month === 'Jan' ? 0 : 1, Number(day), hours - 1, minutes);
  const [time, setTime] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.floor((deadline - time) / 1000));
  const parts = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ].map((n) => String(n).padStart(2, '0'));
  if (!seconds) return <span className="course-clock">Prazo terminado</span>;
  if (!compact)
    return (
      <span role="timer" className="course-clock">
        {parts[0]}d {parts.slice(1).join(':')}
      </span>
    );
  return (
    <div role="timer" className="course-digits">
      {parts.map((part, i) => (
        <span key={i}>
          <b key={part}>{part}</b>
          <small>{['dias', 'h', 'min', 's'][i]}</small>
        </span>
      ))}
    </div>
  );
}

export function CourseTabs({ index, open, programme, reviews }) {
  const [active, set] = useState('Programa');
  const course = courses[index];
  return (
    <>
      <Segments
        label="Detalhes do curso"
        value={active}
        select={set}
        items={['Sobre', 'Programa', 'Formador', 'Avaliações'].map((k) => [k, k])}
      />
      <div key={active} className="course-pane">
        {active === 'Programa' ? (
          programme
        ) : active === 'Avaliações' ? (
          reviews
        ) : active === 'Formador' ? (
          <div className="tutor">
            <img src={'assets/' + people[index] + '.jpg'} alt="" />
            <div>
              <small>Responsável pela formação</small>
              <h2>{course.teacher}</h2>
              <p>{course.title}</p>
            </div>
          </div>
        ) : (
          <div className="course-intro">
            <h2>O que vai aprender</h2>
            <p>{summaries[index]}</p>
            <p>
              {course.weeks} semanas · {course.format} · {course.days} às {course.time}
            </p>
            <button className="text-link" onClick={() => open('terms')}>
              Consultar condições
            </button>
          </div>
        )}
      </div>
    </>
  );
}
export function LessonTabs({ index, materials }) {
  const [active, set] = useState('Materiais');
  return (
    <>
      <Segments
        label="Recursos da aula"
        value={active}
        select={set}
        items={['Resumo', 'Materiais', 'Notas', 'Perguntas'].map((k) => [k, k])}
      />
      <div key={active} className="course-pane">
        {active === 'Materiais' ? (
          materials
        ) : active === 'Resumo' ? (
          <div className="course-intro">{summaries[index]}</div>
        ) : (
          <Messages channel={active === 'Notas' ? 'notes.' + index : 'classroom'} />
        )}
      </div>
    </>
  );
}
export function TeacherList({ open }) {
  const [query, set] = useState('');
  const list = [0, 1, 2, 5].filter((n) =>
    [courses[n].title, courses[n].teacher]
      .join(' ')
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  return (
    <section className="operations teachers">
      <div className="micro">ACADEMIA · FORMADORES</div>
      <h1>
        Quem <em>ensina.</em>
      </h1>
      <label className="field">
        Pesquisar formadores
        <input
          type="search"
          placeholder="Nome ou curso"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {list.map((n) => (
        <button className="tutor" key={n} onClick={() => open('instructor:' + n)}>
          <img alt="" src={'assets/' + people[n] + '.jpg'} />
          <div>
            <h2>{courses[n].teacher}</h2>
            <p>{courses[n].title}</p>
          </div>
          <ArrowRight />
        </button>
      ))}
      {!list.length && <p role="status">Nenhum formador encontrado.</p>}
      <a href="#catalogo" className="text-link">
        Voltar ao catálogo
      </a>
    </section>
  );
}
export function ProfileForm({ close, refresh }) {
  const [preparing, setPreparing] = useState(false);
  const [error, warn] = useState('');
  const [profile, set] = useState(() =>
    read('demoProfile', {
      name: 'Ana Manuel',
      occupation: 'Trabalhadora',
      interests: ['Investigação'],
      avatar: 'estudante-luana',
    }),
  );
  return (
    <form
      className="flow-step"
      onSubmit={(e) => {
        e.preventDefault();
        if (preparing || !profile.name.trim()) return;
        try {
          save('demoProfile', profile);
        } catch {
          return warn('Sem espaço disponível para guardar a foto.');
        }
        refresh(profile);
        close();
      }}
    >
      <p>Prefira dados fictícios. As alterações ficam neste navegador.</p>
      <label className="field">
        Nome
        <input
          required
          maxLength={48}
          value={profile.name}
          onChange={(e) => set({ ...profile, name: e.target.value })}
        />
      </label>
      <label className="field">
        Actividade
        <input
          maxLength={45}
          value={profile.occupation}
          onChange={(e) => set({ ...profile, occupation: e.target.value })}
        />
      </label>
      <PhotoPicker
        profile={profile}
        onBusy={setPreparing}
        change={(patch) => set((old) => ({ ...old, ...patch }))}
      />
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={preparing || !profile.name.trim()}>
        Guardar alterações
      </button>
    </form>
  );
}
const schedule = [
  [7, '18:00', 'Aula', 'O olhar etnográfico', 'aula'],
  [8, '08:00', 'Aula', 'Observação participante', 'aula'],
  [8, '09:30', 'Debate', 'Inteligência cultural', 'mural'],
  [8, '11:30', 'Entrega', 'Diário de campo', 'work'],
  [10, '14:00', 'Debate', 'Entrevistas de campo', 'mural'],
  [12, '09:30', 'Aula', 'Entrevista e conversa', 'aula'],
  [15, '18:00', 'Entrega', 'Relatório de campo', 'work'],
  [18, '11:00', 'Aula', 'Memória e território', 'aula'],
];
export function Schedule({ open }) {
  const [mode, set] = useState('Semana');
  const [day, select] = useState(8);
  const [saved, mark] = useState(() => read('reminders', []));
  const days = Array.from({ length: mode === 'Semana' ? 7 : 31 }, (_, n) =>
    mode === 'Semana' ? 7 * Math.floor((day + 1) / 7) - 0 + n : 1 + n,
  ).filter((n) => n >= 1 && n <= 31);
  const events = schedule.filter(([d]) => mode === 'Lista' || d === day);
  function remind(id) {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    save('reminders', next);
    mark(next);
  }
  return (
    <section className="schedule">
      <div className="schedule-head">
        <div>
          <span className="micro">AGENDA · HORA DE LUANDA</span>
          <h1>
            Agenda <em>da turma.</em>
          </h1>
        </div>
        <Segments
          label="Período"
          value={mode}
          select={set}
          items={['Semana', 'Mês', 'Lista'].map((x) => [x, x])}
        />
      </div>
      <div className="cal-panel">
        {mode !== 'Lista' && (
          <div className="cal-dates">
            <div>
              <b>Dezembro 2026</b>
              {mode === 'Semana' && (
                <>
                  <button
                    aria-label="Semana anterior"
                    onClick={() => select(Math.max(day - 7, 1))}
                    disabled={day < 7}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    aria-label="Semana seguinte"
                    onClick={() => select(Math.min(day + 7, 31))}
                    disabled={day >= 28}
                  >
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>
            <div className="days">
              {days.map((d, i) => (
                <button
                  key={d}
                  style={!i ? { gridColumn: (d % 7) + 1 } : undefined}
                  aria-pressed={day === d}
                  onClick={() => select(d)}
                >
                  <small>{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'][d % 7]}</small>
                  {d}
                  <i data-event={schedule.some((e) => e[0] === d)} />
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="day-events" key={mode + day}>
          <div className="micro">
            {mode === 'Lista' ? 'DEZEMBRO' : day + ' DEZ'} · {events.length} EVENTO
            {events.length !== 1 ? 'S' : ''}
          </div>
          {events.map(([d, time, kind, title, target]) => {
            const id = d + time;
            return (
              <div className="event" key={id}>
                <span>
                  {mode === 'Lista' ? d + ' Dez ' : ''}
                  {time}
                </span>
                <button onClick={() => (target === 'work' ? open('work') : (location.hash = target))}>
                  <small>{kind}</small>
                  {title}
                  <ChevronRight />
                </button>
                <button
                  aria-label={'Lembrar ' + title}
                  aria-pressed={saved.includes(id)}
                  onClick={() => remind(id)}
                >
                  {saved.includes(id) ? <Check /> : <CalendarDays />}
                </button>
              </div>
            );
          })}
          {!events.length && (
            <div className="empty">
              <CalendarDays />
              <p>Sem eventos neste dia.</p>
            </div>
          )}
          <small>Lembretes guardados apenas nesta agenda de demonstração.</small>
        </div>
      </div>
    </section>
  );
}
export function Refund({ index, open }) {
  const key = 'refund.' + index;
  const [request, set] = useState(() => read(key, ''));
  const [text, change] = useState('');
  return (
    <section className="operations invitation">
      <div className="micro">COMPRAS · DEMONSTRAÇÃO</div>
      <h1>Pedido de reembolso</h1>
      <p>
        {courses[index].title} · Kz {courses[index].price}
      </p>
      {request ? (
        <>
          <div className="message">
            <small>EA-R-{1041 + index} · EM ANÁLISE</small>
            {request}
          </div>
          <p>O acesso mantém-se durante a análise. Este pedido é local e não movimenta dinheiro.</p>
          <button className="secondary" onClick={() => open('ticket')}>
            Falar com o apoio
          </button>
        </>
      ) : (
        <form
          className="flow-step"
          onSubmit={(e) => {
            e.preventDefault();
            save(key, text.trim());
            set(text.trim());
          }}
        >
          <label className="field">
            Motivo
            <textarea
              className="entry"
              rows={4}
              required
              maxLength={1200}
              value={text}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          <button disabled={!text.trim()} className="primary">
            Simular pedido
          </button>
        </form>
      )}
      <a className="text-link" href="#compras">
        Voltar a compras
      </a>
    </section>
  );
}

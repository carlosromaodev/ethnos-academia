import React, { useState } from 'react';
import { courses, read, save } from './data';

export function Cohorts({ close }) {
  const [groups, setGroups] = useState(() => read('cohorts', []));
  const [course, setCourse] = useState(0);
  const [places, setPlaces] = useState(24);
  function create(event) {
    event.preventDefault();
    const next = [...groups, { course, places, group: 'T' + (groups.length + 1) }];
    save('cohorts', next);
    setGroups(next);
  }
  return (
    <form className="workspace" onSubmit={create}>
      <h2>Turmas e cursos</h2>
      <label>
        Curso
        <select value={course} onChange={(e) => setCourse(Number(e.target.value))}>
          {courses.map((item, n) => (
            <option key={item.title} value={n}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Lotação
        <input
          type="number"
          min="1"
          max="250"
          required
          value={places}
          onChange={(e) => setPlaces(e.target.value)}
        />
      </label>
      <button className="primary">Criar turma de demonstração</button>
      {groups.map((item) => (
        <p className="message" key={item.group}>
          Turma {item.group} · {courses[item.course].title} · {item.places} lugares
        </p>
      ))}
      {courses.map((item) => (
        <p className="message" key={item.title}>
          Turma {item.group} · {item.title} · {item.date}
        </p>
      ))}
      {close && (
        <button type="button" className="secondary" onClick={close}>
          Concluir
        </button>
      )}
    </form>
  );
}

export function Calendar() {
  return (
    <section className="workspace">
      <h2>Calendário das turmas</h2>
      <small>HORA DE LUANDA · DEMONSTRAÇÃO</small>
      {courses.map((item) => (
        <p className="message" key={item.title}>
          <b>
            {item.date} · {item.time}
          </b>
          <br />
          {item.title} · Turma {item.group}
        </p>
      ))}
    </section>
  );
}

export function LearningList({ open }) {
  const enrolments = courses
    .map((course, n) => ({ course, n, order: read('order.' + n, null) }))
    .filter((row) => row.order);
  if (!enrolments.length) return null;
  return (
    <section className="workspace">
      <h2>Inscrições nesta demonstração</h2>
      {enrolments.map(({ course, n, order }) => (
        <button
          key={n}
          className="secondary"
          onClick={() => open(order.state === 'confirmado' ? 'aula' : 'pedido', n)}
        >
          {course.title} ·{' '}
          {
            { confirmado: 'Continuar', analise: 'Em análise', tardio: 'Sem vaga', recusado: 'Recusado' }[
              order.state
            ]
          }
        </button>
      ))}
    </section>
  );
}

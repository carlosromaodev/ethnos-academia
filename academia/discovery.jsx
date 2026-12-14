import React, { useLayoutEffect, useState, useRef } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  SlidersHorizontal,
  ArrowDownWideNarrow,
  Play,
  BookOpen,
  Users,
  Landmark,
  Clapperboard,
  BriefcaseBusiness,
  SearchX,
  Grid2X2,
} from 'lucide-react';
import { courses, read } from './data';

export const subjects = [
  'Investigação',
  'Organizações',
  'Audiovisual',
  'Património',
  'Consultoria',
  'Investigação',
];
export const levels = ['Iniciante', 'Intermédio', 'Iniciante', 'Iniciante', 'Avançado', 'Intermédio'];
const symbols = [Grid2X2, BookOpen, Users, Clapperboard, Landmark, BriefcaseBusiness];
const colors = ['#1a1611', '#233e62', '#b67816', '#8e2d1e', '#856f4e', '#2e6151'];
const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = 'cubic-bezier(.19,.8,.25,1)';
const fold = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
export function Segments({ items, value, select, label, icons = false }) {
  const strip = useRef(null);
  useLayoutEffect(() => {
    const box = strip.current;
    const overflow = () => {
      box.dataset.more = box.scrollWidth - box.scrollLeft > box.clientWidth + 2;
    };
    box.addEventListener('scroll', overflow, { passive: true });
    const update = () => {
      overflow();
      const active = box.querySelector('[aria-pressed=true]');
      if (!active) return;
      const { offsetLeft: x, offsetWidth: w } = active;
      box.style.setProperty('--x', x + 'px');
      box.style.setProperty('--size', w + 'px');
      if (x < box.scrollLeft || x + w > box.scrollLeft + box.clientWidth)
        box.scrollTo({ left: x + (w - box.clientWidth) / 2, behavior: motion() ? 'smooth' : 'instant' });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    [...box.children].forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      box.removeEventListener('scroll', overflow);
    };
  }, [value]);
  return (
    <div className={'segments ' + (icons ? 'subjects' : '')} ref={strip} role="group" aria-label={label}>
      {items.map(([key, title, count], i) => {
        const Icon = symbols[i];
        return (
          <button
            type="button"
            key={key}
            data-filter={title}
            aria-pressed={key === value}
            onClick={() => select(key)}
            style={{ '--badge': colors[i] }}
          >
            {icons && (
              <i>
                <Icon />
              </i>
            )}
            {title}
            {count != null && <small>{count}</small>}
          </button>
        );
      })}
    </div>
  );
}
export const profiles = [
  'paulo-neto',
  'luisa-kiala',
  'joao-manuel',
  'joao-manuel',
  'luisa-kiala',
  'marta-kiala',
];
const ratings = ['4,9', '4,9', '4,8', '4,7', '4,9', '4,8'];
export const seats = [9, 4, 10, 12, 15, 18];

export function WebPhoto({ photo, avatar = false, size = '(max-width: 600px) 95vw, 33vw', ...props }) {
  const src = 'academia/media/' + photo + '-';
  const small = avatar ? 96 : 480;
  const large = avatar ? 360 : 960;
  return (
    <img
      alt=""
      decoding="async"
      className={'media-' + photo}
      src={src + small + '.webp'}
      srcSet={src + small + '.webp ' + small + 'w, ' + src + large + '.webp ' + large + 'w'}
      sizes={avatar ? '30px' : size}
      {...props}
    />
  );
}

export function Catalogue({
  filter,
  setFilter,
  format,
  setFormat,
  sort,
  toggle,
  favorites,
  open,
  go,
  student,
}) {
  const results = useRef(null);
  const areaList = ['', ...new Set(subjects)];
  const levelList = ['', 'Iniciante', 'Intermédio', 'Avançado'];
  const all = courses.map((item, n) => ({ ...item, n, area: subjects[n], level: levels[n] }));
  const pool = all.filter(
    (c) =>
      (!format || c.format === format) &&
      fold([c.title, c.teacher, c.area, c.format, ...c.modules].join(' ')).includes(fold(filter.query)),
  );
  const items = pool
    .filter(
      (c) => (!filter.level || filter.level === c.level) && (!filter.area || filter.area === c.area),
    )
    .sort((a, b) =>
      sort === 'price'
        ? Number(a.price) - Number(b.price)
        : [0, 3, 2, 4, 5, 1][a.n] - [0, 3, 2, 4, 5, 1][b.n],
    );
  const previous = useRef(new Map());
  const resultKey = items.map((c) => c.n).join();
  useLayoutEffect(() => {
    const nodes = results.current.querySelectorAll('[data-course]');
    const next = new Map();
    nodes.forEach((el, i) => {
      const x = el.offsetLeft,
        y = el.offsetTop;
      const last = previous.current.get(el.dataset.course);
      next.set(el.dataset.course, { x, y });
      if (!motion()) return;
      el.getAnimations()
        .filter((a) => a.id === 'reflow')
        .forEach((a) => a.cancel());
      const dx = last ? last.x - x : 0,
        dy = last ? last.y - y : 12;
      if (last && !dx && !dy) return;
      el.animate(
        [
          { translate: dx + 'px ' + dy + 'px', opacity: last ? 1 : 0 },
          { translate: '0 0', opacity: 1 },
        ],
        {
          duration: last ? 430 : 360,
          delay: last ? 0 : i * 38,
          easing: ease,
          fill: 'backwards',
          id: 'reflow',
        },
      );
    });
    previous.current = next;
  }, [resultKey]);
  const clear = () => {
    setFilter({ query: '', area: '', level: '' });
    setFormat('');
  };
  return (
    <section className="course-directory" aria-label="Catálogo de cursos">
      <div className="filter-line">
        <Segments
          label="Nível"
          items={levelList.map((s) => [
            s,
            s || 'Todos',
            pool.filter((c) => (!s || c.level === s) && (!filter.area || filter.area === c.area)).length,
          ])}
          value={filter.level}
          select={(level) => setFilter({ ...filter, level })}
        />
        <div className="filter-options">
          <button onClick={() => open('filters')}>
            <SlidersHorizontal />
            {format || 'Modalidade'}
          </button>
          <button onClick={() => open('sort')}>
            <ArrowDownWideNarrow />
            {sort === 'price' ? 'Preço crescente' : 'Próximas turmas'}
          </button>
        </div>
      </div>
      <Segments
        icons
        label="Área"
        items={areaList.map((s) => [
          s,
          s || 'Todas',
          pool.filter((c) => (!s || c.area === s) && (!filter.level || filter.level === c.level)).length,
        ])}
        value={filter.area}
        select={(area) => setFilter({ ...filter, area })}
      />
      <div className="result-summary" role="status">
        <span>
          {items.length === 1 ? '1 curso' : items.length + ' cursos'}
          {format ? ' · ' + format : ''}
        </span>
        {!!(format || Object.values(filter).some(Boolean)) && (
          <button className="text-link" onClick={clear}>
            Limpar filtros
          </button>
        )}
        <button className="sort-mobile" onClick={() => open('sort')}>
          <ArrowDownWideNarrow />
          {sort === 'price' ? 'Preço' : 'Próximas turmas'}
        </button>
      </div>
      {!student && (
        <a className="guest-link" href="#entrar">
          Entre para guardar cursos e acompanhar inscrições <ArrowRight />
        </a>
      )}
      <div ref={results} className="course-results">
        {items.map((c) => (
          <article key={c.n} data-course={c.n}>
            <a href={'#curso' + (c.n ? '-' + c.n : '')} aria-label={c.title}>
              <div className="course-photo">
                <WebPhoto
                  photo={c.photo}
                  loading={c.n === 0 ? 'eager' : 'lazy'}
                  fetchPriority={c.n === 0 ? 'high' : 'auto'}
                />
                <small>{c.format}</small>
                <span>
                  <WebPhoto photo={profiles[c.n]} avatar loading="lazy" />
                  {c.teacher}
                </span>
              </div>
              <div className="course-details">
                <div className="micro">
                  {c.area} · {c.level}
                </div>
                <h2>{c.title}</h2>
                <p>
                  {c.weeks} semanas <span>·</span> {c.date} <span>·</span> ★ {ratings[c.n]}
                </p>
                <footer>
                  <strong>Kz {c.price}</strong>
                  <span>{seats[c.n]} lugares</span>
                </footer>
              </div>
            </a>
            <button
              data-action="favorite"
              aria-label={'Guardar ' + c.title}
              aria-pressed={favorites.includes(c.n)}
              onClick={() => toggle(c.n)}
            >
              <Heart fill={favorites.includes(c.n) ? 'currentColor' : 'none'} />
            </button>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="empty">
          <SearchX />
          <h2>Sem resultados</h2>
          <p>Experimente outro tema ou retire um filtro.</p>
          <button className="text-link" onClick={clear}>
            Ver todos os cursos
          </button>
        </div>
      )}
    </section>
  );
}

export function CourseRail({ learning = false }) {
  const rail = useRef(null);
  const [limits, change] = useState([true, false]);
  const last = read('lastLesson', 0);
  const list = learning ? [...new Set([last, 0, 5, 1])] : [3, 2, 4, 1, 5, 0];
  const title = learning ? 'Continuar a aprender' : 'Recomendados por si';
  useLayoutEffect(() => {
    const el = rail.current;
    const update = () =>
      change([el.scrollLeft < 2, el.scrollLeft + el.clientWidth >= el.scrollWidth - 2]);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, []);
  function scroll(direction) {
    const el = rail.current;
    el.scrollBy({
      left: direction * (el.children[1].offsetLeft - el.children[0].offsetLeft),
      behavior: motion() ? 'smooth' : 'instant',
    });
  }
  return (
    <section className="rail" aria-label={title}>
      <div>
        <h2>{title}</h2>
        <div className="rail-controls">
          <button aria-label="Anterior" disabled={limits[0]} onClick={() => scroll(-1)}>
            <ChevronLeft />
          </button>
          <button aria-label="Seguinte" disabled={limits[1]} onClick={() => scroll(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="track" ref={rail}>
        {list.map((n, i) => {
          const c = courses[n];
          const progress = read('complete.' + n, false) ? 100 : [75, 42, 26, 12][i];
          return (
            <a key={n} href={'#' + (learning ? 'aula' : 'curso') + (n ? '-' + n : '')}>
              <WebPhoto photo={c.photo} loading="lazy" size="(max-width:600px) 80vw, 360px" />
              <div>
                <span className="micro">
                  {learning ? (
                    <>
                      <Play />
                      {progress}%
                    </>
                  ) : (
                    c.format + ' · ' + c.weeks + ' semanas'
                  )}
                </span>
                <h3>{c.title}</h3>
                {learning && (
                  <span className="rail-progress">
                    <i style={{ width: progress + '%' }} />
                  </span>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function Highlights() {
  const [active, set] = useState(0);
  const slides = [
    ['auth-foto', 'Turmas de janeiro', 'estão abertas.', 'catalogo', 'Ver turmas'],
    ['home-cont', 'Continue a aprender', 'ao seu ritmo.', 'meus-cursos', 'Retomar aulas'],
    ['home-u1', 'Converse com', 'a sua turma.', 'mural', 'Abrir mural'],
  ];
  const [img, start, end, link, cta] = slides[active];
  return (
    <section className="highlights" aria-label="Destaques">
      {slides.map(([photo], i) => (
        <WebPhoto
          key={photo}
          photo={photo}
          size="(max-width:999px) 94vw, 58vw"
          fetchPriority={active === i ? 'high' : 'low'}
          data-active={active === i}
        />
      ))}
      <div className="slide-dots">
        {slides.map(([photo, label], i) => (
          <button key={photo} onClick={() => set(i)} aria-label={label} aria-pressed={active === i} />
        ))}
      </div>
      <div key={active} className="slide-text">
        <span className="micro">ACADEMIA · 0{active + 1} / 03</span>
        <h2>
          {start} <em>{end}</em>
        </h2>
        <a href={'#' + link}>
          {cta}
          <ArrowRight />
        </a>
      </div>
    </section>
  );
}

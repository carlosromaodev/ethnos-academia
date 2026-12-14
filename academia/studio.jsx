import React, { useState, useRef, useEffect } from 'react';
import {
  CalendarDays,
  Check,
  ChevronRight,
  Upload,
  Film,
  FileText,
  Image,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Eye,
  PlayCircle,
  Save,
  RefreshCcw,
  MonitorPlay,
  X,
  BookOpen,
} from 'lucide-react';
import { courses, read, save } from './data';
import { Dialog } from './widgets';
import { Segments } from './discovery';

const tools = [
  ['Texto', FileText],
  ['Imagem', Image],
  ['Vídeo', Film],
  ['Leitura', BookOpen],
];
const sample = [
  {
    type: 'Texto',
    value: 'Bem-vindos. Nesta primeira semana vamos aprender a observar e a organizar as notas de campo.',
  },
  { type: 'Vídeo', value: 'Como começar' },
];
function ContentBlock({ block, edit, remove }) {
  return (
    <div className="lesson-block">
      {edit && (
        <div>
          <span className="micro">{block.type}</span>
          <button type="button" onClick={remove} aria-label={'Eliminar ' + block.type}>
            <Trash2 />
          </button>
        </div>
      )}
      {block.type === 'Vídeo' && (
        <video
          poster="assets/home-cont.jpg"
          preload="none"
          src="academia/excerto.mp4"
          playsInline
          controls
        />
      )}
      {block.type === 'Imagem' && (
        <img src={'assets/' + (block.photo || 'etnografia') + '.jpg'} alt={block.value} />
      )}
      {edit && block.type === 'Imagem' && (
        <select
          aria-label="Imagem do catálogo"
          value={block.photo || 'etnografia'}
          onChange={(e) => edit({ ...block, photo: e.target.value })}
        >
          {courses.map((course) => (
            <option key={course.photo} value={course.photo}>
              {course.title}
            </option>
          ))}
        </select>
      )}
      {edit ? (
        <textarea
          aria-label={block.type}
          placeholder="Escreva aqui…"
          rows={block.type === 'Texto' ? 3 : 1}
          value={block.value}
          onChange={(e) => edit({ ...block, value: e.target.value })}
        />
      ) : (
        <p>{block.value}</p>
      )}
    </div>
  );
}

export function Studio({ go }) {
  const [draft, set] = useState(() => {
    const old = read('editing', { title: courses[0].title, lessons: courses[0].modules });
    return { ...old, parts: old.parts || { 0: sample } };
  });
  const [section, focus] = useState(0);
  const [preview, toggle] = useState(false);
  const [status, tell] = useState(draft.status || 'Rascunho');
  const blocks = draft.parts[section] || [];
  const update = (patch) => {
    set({ ...draft, ...patch });
    tell('Por guardar');
  };
  function saveDraft(state) {
    try {
      save('editing', { ...draft, status: state });
      tell(state);
    } catch {
      tell('Não foi possível guardar. Mantenha esta página aberta.');
    }
  }
  function write(parts) {
    update({ parts: { ...draft.parts, [section]: parts } });
  }
  function add(type) {
    write([...blocks, { type, value: type === 'Vídeo' ? 'Excerto da aula' : '' }]);
  }
  function addSection() {
    update({ lessons: [...draft.lessons, 'Nova secção'] });
    focus(draft.lessons.length);
  }
  const valid =
    draft.title.trim() &&
    draft.lessons.every((x) => x.trim()) &&
    Object.values(draft.parts)
      .flat()
      .every((block) => block.value.trim());
  return (
    <section className="studio">
      <div className="studio-bar">
        <div>
          <span className="micro">EDITOR · TURMA A</span>
          <strong>{draft.title || 'Novo curso'}</strong>
        </div>
        <button onClick={() => toggle(true)}>
          <Eye />
          Pré-visualizar
        </button>
      </div>
      <div className="studio-tabs">
        <Segments
          label="Secções"
          value={section}
          select={focus}
          items={draft.lessons.map((item, i) => [i, i + 1 + ' · ' + (item || 'Sem título')])}
        />
        <button aria-label="Adicionar secção" onClick={addSection}>
          <Plus />
        </button>
      </div>
      <div className="editor-body">
        <aside>
          <h3>Componentes</h3>
          <div className="add-blocks">
            {tools.map(([type, Icon]) => (
              <button key={type} onClick={() => add(type)}>
                <Icon />
                {type}
              </button>
            ))}
          </div>
        </aside>
        <article key={section}>
          <span className="micro">SECÇÃO {section + 1}</span>
          <input
            className="section-title"
            aria-label="Título da secção"
            value={draft.lessons[section]}
            onChange={(e) =>
              update({ lessons: draft.lessons.map((v, i) => (i === section ? e.target.value : v)) })
            }
          />
          {blocks.map((b, i) => (
            <ContentBlock
              key={i}
              block={b}
              edit={(block) => write(blocks.map((v, j) => (i === j ? block : v)))}
              remove={() => write(blocks.filter((_, j) => j !== i))}
            />
          ))}
          {!blocks.length && <div className="empty">Seleccione um componente para começar.</div>}
        </article>
        <aside>
          <h3>Definições do curso</h3>
          <label className="field">
            Título
            <input value={draft.title} onChange={(e) => update({ title: e.target.value })} />
          </label>
          <button className="secondary" onClick={() => go('videos')}>
            <Film /> Biblioteca de vídeo
          </button>
          <button className="secondary" onClick={() => saveDraft('Rascunho guardado neste dispositivo')}>
            <Save /> Guardar rascunho
          </button>
          <button
            className="primary"
            disabled={!valid}
            onClick={() => saveDraft('Em revisão · simulação')}
          >
            Enviar para revisão
          </button>
          <small role="status">{status}</small>
        </aside>
      </div>
      {preview && (
        <Dialog title={draft.lessons[section]} close={() => toggle(false)}>
          {blocks.map((block, i) => (
            <ContentBlock key={i} block={block} />
          ))}
        </Dialog>
      )}
    </section>
  );
}

export function VideoDesk() {
  const [meta, set] = useState(() =>
    read('demoVideo', {
      title: 'Conflitos entre gerações',
      course: 1,
      lesson: 0,
      captions: true,
      audio: false,
    }),
  );
  const [file, choose] = useState(null);
  const [source, view] = useState('');
  const [valid, validate] = useState(false);
  const [status, tell] = useState('');
  const [error, warn] = useState('');
  const input = useRef(null);
  function update(patch) {
    set({ ...meta, ...patch });
    tell('Alterações por guardar');
  }
  useEffect(() => {
    if (!file) {
      view('');
      return;
    }
    const url = URL.createObjectURL(file);
    view(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function pick(f) {
    if (!f) return;
    warn('');
    validate(false);
    choose(null);
    if (
      !['video/mp4', 'video/quicktime', 'video/webm'].includes(f.type) ||
      f.size > 2 * 1024 ** 3 ||
      !f.size
    ) {
      warn('Use um vídeo MP4, MOV ou WebM de até 2 GB.');
      return;
    }
    choose(f);
    update({ title: f.name.replace(/\.[^.]*$/, '') });
    tell('A verificar o ficheiro…');
  }
  function store(state) {
    save('demoVideo', { ...meta, filename: file?.name || meta.filename });
    tell(state);
  }
  return (
    <div className="video-desk">
      <div>
        <div
          className="upload-zone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files[0]);
          }}
        >
          <Upload />
          <h2>Arraste o vídeo para aqui</h2>
          <p>MP4, MOV ou WebM · até 2 GB</p>
          <input
            ref={input}
            hidden
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={(e) => {
              pick(e.target.files[0]);
              e.target.value = '';
            }}
          />
          <button className="primary" data-action="file" onClick={() => input.current.click()}>
            Escolher ficheiro
          </button>
          <small>Pré-visualização local. O ficheiro fica no dispositivo.</small>
        </div>
        {error && (
          <div role="alert" className="message">
            {error}
          </div>
        )}
        <section className="library">
          <h3>Biblioteca</h3>
          <div>
            <img src="assets/home-cont.jpg" alt="" />
            <span>
              Notas de campo no mercado<small>Excerto · 00:04</small>
            </span>
            <Check />
          </div>
          {(file || meta.filename) && (
            <div>
              <Film />
              <span>
                {file?.name || meta.filename}
                <small>
                  {file
                    ? valid
                      ? 'Validado localmente'
                      : 'Por validar'
                    : 'Volte a seleccionar o ficheiro para rever.'}
                </small>
              </span>
            </div>
          )}
        </section>
      </div>
      <section className="video-info">
        <h3>Detalhes do vídeo</h3>
        <video
          key={source}
          controls
          playsInline
          poster={file ? undefined : 'assets/home-cont.jpg'}
          preload="metadata"
          src={source || 'academia/excerto.mp4'}
          onLoadedMetadata={(e) => {
            if (source && e.currentTarget.videoWidth > 0) {
              validate(true);
              tell('Pré-visualização disponível.');
            }
          }}
          onError={() => {
            if (source) {
              validate(false);
              warn('O navegador não consegue ler este vídeo. Tente outro ficheiro.');
            }
          }}
        />
        <label className="field">
          Título
          <input value={meta.title} onChange={(e) => update({ title: e.target.value })} />
        </label>
        <label className="field">
          Curso
          <select
            value={meta.course}
            onChange={(e) => update({ course: Number(e.target.value), lesson: 0 })}
          >
            {courses.map((c, i) => (
              <option key={i} value={i}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Módulo
          <select value={meta.lesson} onChange={(e) => update({ lesson: Number(e.target.value) })}>
            {courses[meta.course].modules.map((title, i) => (
              <option key={i} value={i}>
                {title}
              </option>
            ))}
          </select>
        </label>
        {['captions', 'audio'].map((key, i) => (
          <label className="option" key={key}>
            {i ? 'Pedir versão só áudio' : 'Pedir legendas em português'}
            <input
              type="checkbox"
              checked={meta[key]}
              onChange={(e) => update({ [key]: e.target.checked })}
            />
          </label>
        ))}
        <button
          className="secondary"
          data-action="draft"
          onClick={() => store('Rascunho guardado sem o ficheiro.')}
        >
          Guardar rascunho
        </button>
        <button
          className="primary"
          data-action="submitVideo"
          disabled={!file || !valid || !meta.title.trim()}
          onClick={() => store('Revisão simulada · nenhum ficheiro enviado.')}
        >
          Enviar para revisão
        </button>
        <small role="status">{status}</small>
      </section>
    </div>
  );
}

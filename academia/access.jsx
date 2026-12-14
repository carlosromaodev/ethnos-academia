import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Pause,
  Play,
  Smartphone,
  LockKeyhole,
  UserRound,
  Camera,
} from 'lucide-react';
import { read, save } from './data';

const units = [
  ['Academia', 'Cursos em turma, com certificado.', 0, 0, 8, 22, '#8e2d1e'],
  ['Research', 'Investigação sobre sociedade e cultura.', 9, 0, 13, 8, '#233e62'],
  ['Consulting', 'Consultoria para empresas e instituições.', 9, 9, 6, 13, '#c98f26'],
  ['Audiovisual', 'Documentário e registo etnográfico.', 16, 9, 6, 6, '#1a1611'],
  ['Projectos culturais', 'Património, memória e comunidades.', 16, 16, 6, 6, '#eadcc3'],
];
function Identity() {
  const [paused, setPaused] = useState(false);
  return (
    <aside className="identity" data-paused={paused}>
      <div className="identity-label micro">
        <span>ETHNOS · ANGOLA</span>
        <span>5 UNIDADES, 1 INSTITUIÇÃO</span>
      </div>
      {units.map(([name, description, x, y, w, h, ink], i) => {
        const edge = (n) => 'calc(50% + var(--unit) * ' + (n - 11) + ')';
        const clip = 'inset(' + [y, 22 - x - w, 22 - y - h, x].map(edge).join(' ') + ')';
        return (
          <React.Fragment key={name}>
            <div
              aria-hidden
              className="identity-piece"
              style={{ '--bounds': clip, background: ink, animationDelay: 1 + 3.5 * i + 's' }}
            />
            <div
              className="identity-story"
              style={{
                animationDelay: 1 + 3.5 * i + 's',
                color: [2, 4].includes(i) ? '#1a1611' : '#fbfaf7',
              }}
            >
              <span className="micro">
                0{i + 1}/05 · {name.toUpperCase()}
              </span>
              <div>
                <h2>{description}</h2>
                <img src={'assets/ethnos-logo' + ([2, 4].includes(i) ? '' : '-branco') + '.png'} alt="" />
              </div>
            </div>
          </React.Fragment>
        );
      })}
      <a href="/" aria-label="ETHNOS Angola" className="identity-mark">
        <img width="104" src="assets/ethnos-logo.png" alt="ETHNOS" />
      </a>
      <button
        type="button"
        className="pause-art"
        aria-label={paused ? 'Retomar animação' : 'Pausar animação'}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </aside>
  );
}

export function Login({ login, busy, act, id }) {
  return (
    <div className="access-page academy-view" data-view={id}>
      <Identity />
      <section className="access-form">
        <header>
          <a href="#inicio">
            <img src="assets/ethnos-logo.png" alt="ETHNOS" width="112" />
          </a>
          <button type="button" onClick={() => act('help')}>
            <CircleHelp /> Ajuda
          </button>
        </header>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            login();
          }}
        >
          <span className="micro">ENTRAR</span>
          <h1>
            Bem-vinda <em>de volta.</em>
          </h1>
          <label className="field">
            Telemóvel de demonstração
            <span className="number">
              <Smartphone size={20} />
              <span>+244</span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel-national"
                inputMode="numeric"
                defaultValue="940000000"
                required
                maxLength="15"
                aria-label="Telemóvel"
              />
            </span>
          </label>
          <a className="recover" href="#recuperar">
            Recuperar acesso
          </a>
          <button className="primary" data-action="login" disabled={busy}>
            {busy ? 'A entrar…' : 'Entrar'} <ArrowRight />
          </button>
          <p>
            Ainda não tem conta? <a href="#registo">Criar conta</a>
          </p>
        </form>
        <footer>
          <a href="#catalogo">
            <ArrowLeft /> Voltar ao catálogo
          </a>
        </footer>
      </section>
    </div>
  );
}

const steps = ['Dados', 'Perfil', 'Interesses', 'Verificação', 'Foto'];
const choices = ['Investigação', 'Organizações', 'Audiovisual', 'Património', 'Consultoria'];
function Code({ onChange }) {
  return (
    <label className="field">
      Código de ensaio · 381947
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        className="code"
        maxLength={6}
        required
        pattern="[0-9]{6}"
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function AccessSteps({ id, name, go, act, student }) {
  const recovery = name === 'recuperar';
  const [step, setStep] = useState(name === 'verificar' ? 3 : 0);
  const [profile, setProfile] = useState(() =>
    read('demoProfile', {
      name: 'Ana Manuel',
      occupation: 'Trabalhadora',
      interests: ['Investigação'],
      avatar: 'estudante-luana',
    }),
  );
  const [error, warning] = useState('');
  const [code, setCode] = useState('');
  const [terms, consent] = useState(false);
  const set = (patch) => setProfile({ ...profile, ...patch });
  function submit(e) {
    e.preventDefault();
    warning('');
    if ((recovery ? step === 1 : step === 3) && code !== '381947')
      return warning('Código incorrecto. Use o código de ensaio indicado.');
    if (recovery && step === 2) {
      if (e.target.password.value !== e.target.repeat.value)
        return warning('As palavras-passe não coincidem.');
      e.target.reset();
    }
    if (!recovery && step === 4) {
      save('demoProfile', profile);
      return go('boasvindas');
    }
    if (recovery && step === 3) return go(student ? 'perfil' : 'entrar');
    setStep(step + 1);
  }
  const titles = recovery
    ? ['Recuperar acesso', 'Confirme o seu número', 'Nova palavra-passe', 'Acesso revisto']
    : ['Como se chama?', 'O que faz?', 'O que quer aprender?', 'Confirme o seu número', 'Mostre quem é.'];
  return (
    <div className="academy-view flow-page" data-view={id}>
      <header>
        <a href="#inicio">
          <img width="110" src="assets/ethnos-logo.png" alt="ETHNOS" />
        </a>
        <a href="#entrar">
          Entrar <ArrowRight />
        </a>
      </header>
      <div className="flow-body">
        <section>
          <nav aria-label="Etapas">
            {(recovery ? ['Contacto', 'Código', 'Palavra-passe', 'Fim'] : steps).map((title, i) => (
              <span key={title} aria-current={step === i ? 'step' : undefined} data-done={i <= step}>
                {'0' + (i + 1)} <b>{title}</b>
              </span>
            ))}
          </nav>
          <form key={step} className="flow-step" onSubmit={submit}>
            <div className="micro">{recovery ? 'RECUPERAÇÃO' : 'CRIAR CONTA'} · DEMONSTRAÇÃO</div>
            <h1>{titles[step]}</h1>
            {step === 0 && (
              <>
                <p>
                  Use apenas os dados fictícios deste ensaio.{' '}
                  <button type="button" className="text-link" onClick={() => act('terms')}>
                    Termos e privacidade
                  </button>
                </p>
                {!recovery && (
                  <label className="field">
                    Nome no certificado
                    <input
                      required
                      maxLength="48"
                      value={profile.name}
                      onChange={(e) => set({ name: e.target.value })}
                    />
                  </label>
                )}
                <label className="field">
                  Telemóvel de demonstração
                  <input readOnly value="+244 940 000 000" />
                </label>
              </>
            )}
            {recovery && step === 1 && <Code onChange={setCode} />}
            {recovery && step === 2 && (
              <>
                <p>Use uma palavra-passe fictícia. Nada será guardado ou alterado na conta.</p>
                {['password', 'repeat'].map((key, i) => (
                  <label key={key} className="field">
                    {i ? 'Repetir palavra-passe' : 'Palavra-passe · 10 caracteres ou mais'}
                    <input
                      name={key}
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={10}
                    />
                  </label>
                ))}
              </>
            )}
            {recovery && step === 3 && (
              <p>Ensaio concluído. O acesso pelo número de demonstração continua disponível.</p>
            )}
            {!recovery &&
              step === 1 &&
              [
                'Estudante',
                'Trabalhadora',
                'Trabalhador',
                'À procura de emprego',
                'Prefiro não indicar',
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  className="option"
                  aria-pressed={profile.occupation === s}
                  onClick={() => set({ occupation: s })}
                >
                  {s}
                  {profile.occupation === s && <Check />}
                </button>
              ))}
            {!recovery &&
              step === 2 &&
              choices.map((s) => (
                <button
                  type="button"
                  className="option"
                  key={s}
                  aria-pressed={profile.interests.includes(s)}
                  onClick={() =>
                    set({
                      interests: profile.interests.includes(s)
                        ? profile.interests.filter((x) => x !== s)
                        : [...profile.interests, s],
                    })
                  }
                >
                  {s}
                  {profile.interests.includes(s) && <Check />}
                </button>
              ))}
            {!recovery && step === 3 && (
              <>
                <p>Esta verificação é local. Nenhum SMS será enviado.</p>
                <Code onChange={setCode} />
                <button type="button" className="text-link" onClick={() => act('terms')}>
                  Ver termos e privacidade
                </button>
                <label>
                  <input
                    type="checkbox"
                    required
                    checked={terms}
                    onChange={(e) => consent(e.target.checked)}
                  />{' '}
                  Aceito os termos da demonstração
                </label>
              </>
            )}
            {!recovery && step === 4 && (
              <>
                <p>Escolha um retrato fictício para esta pré-visualização.</p>
                <div className="portraits">
                  {['luana', 'teresa', 'alex', 'nuno'].map((person) => (
                    <button
                      type="button"
                      key={person}
                      aria-pressed={profile.avatar === 'estudante-' + person}
                      onClick={() => set({ avatar: 'estudante-' + person })}
                    >
                      <img alt={person} src={'assets/estudante-' + person + '.jpg'} />
                    </button>
                  ))}
                </div>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="flow-actions">
              <button
                type="button"
                aria-label="Voltar"
                onClick={() => {
                  warning('');
                  step ? setStep(step - 1) : go('entrar');
                }}
              >
                <ArrowLeft />
              </button>
              <button className="primary" data-action="next">
                {recovery && step === 3 ? 'Concluir' : step === 4 ? 'Criar conta' : 'Continuar'}
                <ArrowRight />
              </button>
            </div>
          </form>
        </section>
        {!recovery && (
          <aside>
            <span className="micro">PRÉ-VISUALIZAÇÃO DO CARTÃO</span>
            <div className="id-card">
              <img src="assets/ethnos-logo-branco.png" width="100" alt="ETHNOS" />
              <div>
                <img width="64" src={'assets/' + profile.avatar + '.jpg'} alt="" />
                <div>
                  <b>{profile.name}</b>
                  <small>
                    {profile.occupation} · {profile.interests[0] || 'Academia'}
                  </small>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

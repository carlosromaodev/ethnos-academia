import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Pause,
  Play,
  MessageCircle,
  LockKeyhole,
  UserRound,
} from 'lucide-react';
import { read, save } from './data';
import { Dialog } from './widgets';

const units = [
  ['Academia', 'Cursos em turma, com certificado.', 0, 0, 8, 22, '#8e2d1e'],
  ['Research', 'Investigação sobre sociedade e cultura.', 9, 0, 13, 8, '#233e62'],
  ['Consulting', 'Consultoria para empresas e instituições.', 9, 9, 6, 13, '#c98f26'],
  ['Audiovisual', 'Documentário e registo etnográfico.', 16, 9, 6, 6, '#1a1611'],
  ['Projectos culturais', 'Património, memória e comunidades.', 16, 16, 6, 6, '#eadcc3'],
];
// Geometria e variante B da assinatura fornecida em EthnosLogo.dc.html.
function Brand({ academy = false, light = false, size = 30, symbol = false }) {
  const ink = light ? '#fbfaf7' : '#1a1611';
  return (
    <span
      className={'brand-access' + (academy ? ' brand-academy' : '')}
      role="img"
      aria-label={academy ? 'ETHNOS Academia' : 'ETHNOS Angola'}
      style={{ color: ink, gap: Math.round(0.32 * size) }}
    >
      <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true">
        {units.map(([name, , x, y, w, h, color], i) => {
          const outline = academy && i > 0 ? 0.45 : !academy && i === 4 ? 0.9 : 0;
          return (
            <rect
              key={name}
              x={x + outline / 2}
              y={y + outline / 2}
              width={w - outline}
              height={h - outline}
              fill={academy ? (i ? 'none' : light ? ink : 'var(--red)') : color}
              stroke={academy ? (light ? '#fbfaf780' : '#a89b86') : ink}
              strokeWidth={outline}
            />
          );
        })}
      </svg>
      {!symbol && (
        <span style={{ height: size }}>
          <b style={{ fontSize: Math.round(size * 0.74), paddingTop: Math.round(size * 0.04) }}>ethnos</b>
          <small style={{ color: academy && !light ? 'var(--red)' : ink }}>
            {academy ? 'ACADEMIA' : 'ANGOLA'}
          </small>
        </span>
      )}
    </span>
  );
}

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
        <Brand size={30} />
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

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"
        fill="#34A853"
      />
      <path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z" fill="#FBBC05" />
      <path
        d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function Login({ login, busy, act, id }) {
  const [shown, reveal] = useState(false);
  const [error, warn] = useState('');
  const [google, openGoogle] = useState(false);
  const contact = useRef(null);
  const pass = useRef(null);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    warn('');
    try {
      await login({
        phone: contact.current.value.trim(),
        password: pass.current.value,
        remember: form.elements.remember.checked,
      });
    } catch (err) {
      warn(
        err.message.startsWith('Verifique')
          ? err.message
          : 'Entrada indisponível. Tente novamente dentro de momentos.',
      );
      pass.current?.select();
    }
  }
  return (
    <div className="access-page academy-view" data-view={id}>
      <Identity />
      <section className="access-form">
        <header>
          <a className="access-back" href="#catalogo" aria-label="Voltar ao catálogo">
            <ArrowLeft />
          </a>
          <a href="#inicio">
            <Brand size={28} />
          </a>
          <button type="button" aria-label="Ajuda para entrar" onClick={() => act('help')}>
            <CircleHelp />
            <span>Precisa de ajuda?</span>
          </button>
        </header>
        <form onSubmit={submit} onInput={() => warn('')} aria-busy={busy}>
          <div className="unit-lockup">
            <Brand academy size={44} />
          </div>
          <div className="login-title">
            <span className="micro">ENTRAR</span>
            <h1>
              Bem-vinda <em>de volta.</em>
            </h1>
          </div>
          <div className="credential">
            <label htmlFor="login-contact">E-mail ou telefone</label>
            <div className="credential-box">
              <UserRound />
              <input
                id="login-contact"
                name="phone"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                ref={contact}
                defaultValue="940000000"
                maxLength={120}
                required
              />
            </div>
          </div>
          <div className="credential">
            <label htmlFor="login-password">Palavra-passe</label>
            <div className="credential-box">
              <LockKeyhole />
              <input
                id="login-password"
                name="password"
                type={shown ? 'text' : 'password'}
                autoComplete="current-password"
                ref={pass}
                placeholder="Palavra-passe"
                aria-describedby={error ? 'login-error' : 'demo-note'}
                aria-invalid={!!error}
                required
                maxLength={128}
              />
              <button type="button" aria-controls="login-password" onClick={() => reveal(!shown)}>
                {shown ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>
          <div className="access-options">
            <label>
              <input name="remember" type="checkbox" />
              Manter sessão iniciada
            </label>
            <a href="#recuperar">Esqueci a palavra-passe</a>
          </div>
          {error && (
            <div id="login-error" role="alert">
              {error}
            </div>
          )}
          <button className="primary" data-action="login" disabled={busy}>
            {busy ? 'A entrar…' : 'Entrar'} <ArrowRight />
          </button>
          <div className="login-divider">OU</div>
          <button type="button" className="google-login" onClick={() => openGoogle(true)}>
            <GoogleMark />
            Continuar com Google
          </button>
          <p>
            Ainda não tem conta? <a href="#registo">Criar conta</a>
          </p>
        </form>
        <footer>
          <a href="#catalogo">
            <ArrowLeft /> Voltar ao catálogo
          </a>
          <span id="demo-note">
            Demonstração · senha <b>00000</b>
          </span>
        </footer>
      </section>
      {google && (
        <Dialog title="Continuar com Google" close={() => openGoogle(false)}>
          <p>Este ensaio usa uma conta fictícia. A ligação ao Google está desactivada.</p>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              contact.current.value = 'aluna@example.com';
              pass.current.value = '';
              warn('');
              openGoogle(false);
              requestAnimationFrame(() => pass.current?.focus());
            }}
          >
            Usar aluna@example.com
          </button>
          <small>Entre com a palavra-passe de demonstração 00000.</small>
        </Dialog>
      )}
    </div>
  );
}
const steps = ['Dados', 'Perfil', 'Interesses', 'Verificação', 'Foto'];
const choices = ['Investigação', 'Organizações', 'Audiovisual', 'Património', 'Consultoria'];
const demoCode = '381947';
const brand = ['#8e2d1e', '#233e62', '#c98f26', '#1a1611', '#eadcc3', '#8e2d1e'];
const retryAfter = 42;
const lifetime = 300;

function Code({ profile, code, setCode, error, warning }) {
  const [digits, setDigits] = useState(() => Array(6).fill(''));
  const [channel, setChannel] = useState('SMS');
  const [sent, setSent] = useState(Date.now);
  const [elapsed, tick] = useState(0);
  const inputs = useRef([]);
  const left = Math.max(0, retryAfter - elapsed);
  const verified = code === demoCode;
  const expired = elapsed >= lifetime && !verified;
  useEffect(() => {
    if (verified || expired) return;
    const update = () => tick(Math.floor((Date.now() - sent) / 1000));
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [sent, verified, expired]);
  function commit(next) {
    setDigits(next);
    const value = next.join('');
    setCode(value);
    warning(
      value.length === 6 && value !== demoCode ? 'Código incorrecto. Verifique os seis dígitos.' : '',
    );
  }
  function fill(i, text) {
    const values = text.replace(/\D/g, '').slice(0, 6);
    if (!values && text) return;
    const start = values.length === 6 ? 0 : i;
    const next = [...digits];
    if (!values) next[start] = '';
    else for (let j = 0; j < values.length && start + j < 6; j++) next[start + j] = values[j];
    commit(next);
    if (values && next.join('') === demoCode) inputs.current[i].blur();
    else if (values) inputs.current[Math.min(5, start + values.length)].select();
  }
  function move(e, i) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      fill(i - 1, '');
      inputs.current[i - 1].select();
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      inputs.current[i + (e.key === 'ArrowLeft' ? -1 : 1)]?.select();
    }
  }
  function resend(via) {
    setChannel(via);
    tick(0);
    setSent(Date.now());
    commit(Array(6).fill(''));
    requestAnimationFrame(() => inputs.current[0]?.focus());
  }
  return (
    <div className="verify">
      <p className="verify-destination">
        Código por {channel} para +244 940 <span className="masked">•••</span>
        <span className="unmasked">000</span> 000.
      </p>
      {profile && (
        <div className="mini-pass">
          <img src={'academia/media/' + profile.avatar + '-96.webp'} alt="" />
          <div>
            <strong>{profile.name}</strong>
            <div>
              <span>{profile.occupation}</span>
              {profile.interests.length > 0 && (
                <span>
                  {profile.interests[0]}
                  {profile.interests.length > 1 ? ' +' + (profile.interests.length - 1) : ''}
                </span>
              )}
              {verified && (
                <span className="valid">
                  <Check /> verificado
                </span>
              )}
            </div>
          </div>
          <small>EA-2026</small>
        </div>
      )}
      <div
        role="group"
        aria-label="Código de confirmação com seis dígitos"
        className="code-grid"
        data-invalid={!!error || expired}
      >
        {digits.map((digit, i) => (
          <span
            key={i}
            style={{ '--accent': brand[i], '--delay': i * 45 + 65 + 'ms' }}
            data-filled={!!digit}
          >
            <input
              type="text"
              ref={(el) => {
                inputs.current[i] = el;
              }}
              inputMode="numeric"
              pattern="[0-9]"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={'Dígito ' + (i + 1) + ' de 6'}
              aria-describedby="code-info"
              aria-invalid={!!error || expired}
              value={digit}
              placeholder="·"
              onFocus={(e) => e.target.select()}
              onClick={(e) => e.target.select()}
              onKeyDown={(e) => move(e, i)}
              disabled={expired}
              onPaste={(e) => {
                e.preventDefault();
                fill(i, e.clipboardData.getData('text'));
              }}
              onChange={(e) => fill(i, e.target.value)}
            />
          </span>
        ))}
      </div>
      <div className="code-actions">
        {verified ? (
          <span className="valid" role="status">
            <Check /> Número verificado
          </span>
        ) : (
          <>
            {left ? (
              <span className="code-timer">
                <svg aria-hidden="true" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15" stroke="#e5ddd0" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    stroke="var(--red)"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeDashoffset={100 - (100 * left) / retryAfter}
                  />
                </svg>
                Reenviar em <b>{'0:' + String(left).padStart(2, '0')}</b>
              </span>
            ) : (
              <button type="button" className="text-link" onClick={() => resend(channel)}>
                Reenviar código
              </button>
            )}
            <button
              className="code-channel"
              type="button"
              onClick={() => resend(channel === 'SMS' ? 'WhatsApp' : 'SMS')}
            >
              <MessageCircle /> Usar {channel === 'SMS' ? 'WhatsApp' : 'SMS'}
            </button>
          </>
        )}
      </div>
      {expired && <div role="alert">O código expirou. Peça um novo código.</div>}
      {error && <div role="alert">{error}</div>}
      <small id="code-info" aria-live="polite">
        {'Demonstração · ' + demoCode + ' · ' + channel + ' simulado'}
      </small>
      {profile && (
        <div className="verify-summary">
          <span>Resumo da conta</span>
          <div>
            Nome<b>{profile.name}</b>
          </div>
          <div>
            Situação<b>{profile.occupation}</b>
          </div>
          <div>
            Interesses<b>{profile.interests.join(' · ') || 'Por escolher'}</b>
          </div>
        </div>
      )}
    </div>
  );
}
export function AccessSteps({ id, name, go, act, student, compact }) {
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
  const verifying = recovery ? step === 1 : step === 3;
  const verified = code === demoCode;
  const combined = !recovery && verifying && !compact;
  const advance = (n) => {
    setCode('');
    warning('');
    setStep(n);
    window.scrollTo(0, 0);
  };
  function submit(e) {
    e.preventDefault();
    warning('');
    if (verifying && code !== demoCode) {
      warning(
        code.length < 6 ? 'Preencha os seis dígitos.' : 'Código incorrecto. Verifique os seis dígitos.',
      );
      (
        e.currentTarget.querySelector('.code-grid [data-filled=false] input') ||
        e.currentTarget.querySelector('.code-grid input')
      )?.select();
      return;
    }
    if (recovery && step === 2) {
      if (e.target.password.value !== e.target.repeat.value)
        return warning('As palavras-passe não coincidem.');
      e.target.reset();
    }
    if (!recovery && (step === 4 || combined)) {
      save('demoProfile', profile);
      return go('boasvindas');
    }
    if (recovery && step === 3) return go(student ? 'perfil' : 'entrar');
    advance(step + 1);
  }
  const titles = recovery
    ? ['Recuperar acesso', 'Confirme o seu número', 'Nova palavra-passe', 'Acesso revisto']
    : ['Como se chama?', 'O que faz?', 'O que quer aprender?', 'Confirme o seu número', 'Mostre quem é.'];
  return (
    <div className="academy-view flow-page" data-view={id} data-verifying={verifying}>
      <header>
        <button
          type="button"
          className="flow-back"
          aria-label="Voltar"
          onClick={() => (step ? advance(step - 1) : go('entrar'))}
        >
          <ArrowLeft />
        </button>
        <a href="#inicio">
          <Brand
            size={verifying && compact ? 22 : 28}
            academy={verifying && compact}
            symbol={verifying && compact}
          />
        </a>
        <span className="flow-count">
          0{step + 1}/0{recovery ? 4 : 5}
        </span>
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
            <div className="step-heading">
              <div className="micro">
                {verifying ? (
                  <>
                    <span className="desktop-step">
                      {recovery ? 'RECUPERAR ACESSO · PASSO 02 DE 04' : 'CRIAR CONTA · PASSO 04 DE 05'}
                    </span>
                    <span className="phone-step">Verificação</span>
                  </>
                ) : recovery ? (
                  'RECUPERAÇÃO · DEMONSTRAÇÃO'
                ) : (
                  'CRIAR CONTA · DEMONSTRAÇÃO'
                )}
              </div>
              <h1>
                {verifying ? (
                  <>
                    Confirme o <em>seu número.</em>
                  </>
                ) : (
                  titles[step]
                )}
              </h1>
            </div>
            {verifying && (
              <Code {...{ code, setCode, error, warning }} profile={recovery ? null : profile} />
            )}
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
              <p>Ensaio concluído. A palavra-passe de demonstração continua a ser 00000.</p>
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
              <div className="code-accept">
                <input
                  id="accept-demo"
                  type="checkbox"
                  required
                  checked={terms}
                  onChange={(e) => consent(e.target.checked)}
                />
                <div>
                  <label htmlFor="accept-demo">Aceito os </label>
                  <button type="button" className="text-link" onClick={() => act('terms')}>
                    Termos de uso e privacidade
                  </button>{' '}
                  da demonstração.
                </div>
              </div>
            )}
            {!recovery && (step === 4 || (combined && verified)) && (
              <div className="portrait-step">
                {combined && <div className="micro">PASSO 05 · FOTO DE PERFIL</div>}
                <p>Escolha um retrato fictício para o seu cartão.</p>
                <div className="portraits">
                  {['luana', 'teresa', 'alex', 'nuno'].map((person) => (
                    <button
                      type="button"
                      key={person}
                      aria-pressed={profile.avatar === 'estudante-' + person}
                      onClick={() => set({ avatar: 'estudante-' + person })}
                    >
                      <img alt={person} src={'academia/media/estudante-' + person + '-360.webp'} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!verifying && error && <p role="alert">{error}</p>}
            <div className="flow-actions">
              <button
                type="button"
                aria-label="Voltar"
                onClick={() => {
                  step ? advance(step - 1) : go('entrar');
                }}
              >
                <ArrowLeft />
              </button>
              <button className="primary" data-action="next">
                {recovery && step === 3
                  ? 'Concluir'
                  : step === 4 || (combined && verified)
                    ? 'Guardar e concluir'
                    : verifying
                      ? 'Confirmar código'
                      : 'Continuar'}
                <ArrowRight />
              </button>
            </div>
          </form>
        </section>
        {!recovery && (
          <aside>
            <span className="micro">O SEU CARTÃO</span>
            <div className="id-card">
              <section className="card-brand">
                <Brand academy light size={24} />
                <span>CARTÃO DE ESTUDANTE</span>
              </section>
              <div>
                <img width="64" src={'academia/media/' + profile.avatar + '-360.webp'} alt="" />
                <div>
                  <b>{profile.name}</b>
                  <small className="card-contact">aluna@example.com · +244 940 000 000</small>
                  <div className="card-tags">
                    <span>{profile.occupation}</span>
                    <span>{profile.interests[0] || 'Academia'}</span>
                    {(verified || step === 4) && <span className="verified-chip">✓ verificado</span>}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CircleAlert,
  Clipboard,
  Clock3,
  FileText,
  ShieldCheck,
  Smartphone,
  Upload,
  Banknote,
  Store,
  ArrowRight,
  Download,
} from 'lucide-react';
import { courses, read, save } from './data';
import { Segments } from './discovery';

export const orderStates = {
  analise: 'Em análise',
  confirmado: 'Confirmado',
  tardio: 'Sem vaga',
  recusado: 'Recusado',
};
export const orderRef = (index) => 'EA-DEMO-' + (1041 + index);
export const orderFor = (index) => read('order.' + index, null);
export function alternativeGroup(course) {
  return course.group === 'B' ? 'C' : 'B';
}

const expressIcon = 'academia/pay/express-icon.svg';
const expressMark = 'academia/pay/express-flor.svg';
const channels = [
  ['ATM', Banknote, 'No caixa automático, escolha Pagamentos, depois Serviços por referência.'],
  ['App do banco', Smartphone, 'Na aplicação do banco, procure Pagamentos de serviços por referência.'],
  ['Express', null, 'No Multicaixa Express, escolha Pagamentos, depois Serviços.'],
  ['Agente', Store, 'Num agente autorizado, peça o pagamento de serviços por referência.'],
];
function useSubmission(confirm, delay) {
  const [pending, send] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function submit() {
    if (timer.current) return;
    confirm('analise', true);
    send(true);
    timer.current = setTimeout(
      () => confirm('analise'),
      matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : delay,
    );
  }
  return [pending, submit];
}
function ExpressPayment({ course, group, confirm }) {
  const [number, change] = useState('940 000 000');
  const [pending, start] = useSubmission(confirm, 3200);
  const [error, warn] = useState('');
  function submit(event) {
    event.preventDefault();
    if (pending) return;
    if (!/^9\d{8}$/.test(number.replace(/\s/g, ''))) {
      warn('Indique os nove dígitos do número de ensaio.');
      event.currentTarget.querySelector('input').focus();
      return;
    }
    start();
  }
  function format(raw) {
    const digits = raw.replace(/\D/g, '').replace(/^244/, '').slice(0, 9);
    change(digits.replace(/(\d{3})(?=\d)/g, '$1 '));
    warn('');
  }
  return (
    <form className="payment-sheet mcx" onSubmit={submit} aria-busy={pending} data-method="express">
      <div className="mcx-strip">
        <img src={expressIcon} alt="" width="44" height="44" />
        <div>
          <h2>
            Multicaixa <i>express</i>
          </h2>
          <small>
            {course.title} · Turma {group}
          </small>
        </div>
        <strong>Kz {course.price}</strong>
      </div>
      <label className="mcx-label">
        Número que vai aprovar o pagamento
        <span>
          <b>+244</b>
          <input
            aria-label="Número associado ao Express"
            type="tel"
            autoComplete="off"
            inputMode="tel"
            value={number}
            placeholder="9XX XXX XXX"
            readOnly={pending}
            onChange={(e) => format(e.target.value)}
            aria-invalid={!!error}
          />
        </span>
      </label>
      {error && <div role="alert">{error}</div>}
      {pending && (
        <div className="mcx-notification" role="status">
          <img alt="" src={expressIcon} width="30" height="30" />
          <div>
            <small>
              EXPRESS · SIMULAÇÃO <span>agora</span>
            </small>
            <b>ETHNOS Academia · Kz {course.price}</b>
            <span>A aguardar aprovação na aplicação…</span>
          </div>
        </div>
      )}
      <button className="primary mcx-submit" disabled={pending}>
        <img alt="" width="24" height="24" src={expressMark} />
        <span>{pending ? 'A aguardar aprovação…' : 'Simular pagamento · Kz ' + course.price}</span>
        {!pending && <ArrowRight />}
      </button>
      <small className="simulation-note">
        Demonstração sem cobrança. O número fica neste ecrã e a aplicação Express não recebe pedidos.
      </small>
    </form>
  );
}

function ReferencePayment({ course, group, index, confirm }) {
  const [copied, mark] = useState('');
  const [channel, select] = useState(null);
  const [error, warn] = useState('');
  const [busy, setBusy] = useState(false);
  const [pending, start] = useSubmission(confirm, 1100);
  const validityKey = 'referenceUntil.' + index + '.' + group;
  const [until] = useState(() => {
    const saved = read(validityKey, 0);
    return new Date(saved > Date.now() ? saved : Date.now() + 72 * 3600000);
  });
  useEffect(() => {
    save(validityKey, until.getTime());
  }, [validityKey, until]);
  const valid = until.toLocaleString('pt-AO', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Luanda',
  });
  const reference = orderRef(index);
  const rows = [
    ['Entidade', '00 000'],
    ['Referência', reference],
    ['Montante', 'Kz ' + course.price],
  ];
  async function copy(label, value) {
    warn('');
    try {
      await navigator.clipboard.writeText(value);
      mark(label);
    } catch {
      warn('Seleccione o valor e use a opção Copiar do navegador.');
    }
  }
  async function download() {
    setBusy(true);
    warn('');
    try {
      const { downloadReference } = await import('./reference-pdf');
      await downloadReference({ rows, valid, course, group, reference });
    } catch {
      warn('Não foi possível guardar o PDF. Verifique a ligação e tente novamente.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="payment-sheet by-reference" data-method="reference">
      <div className="ref-title">
        <span className="micro">REFERÊNCIA MULTICAIXA</span>
        <h2>
          Pague no ATM <em>ou na app.</em>
        </h2>
        <small>
          {course.title} · Turma {group}
        </small>
      </div>
      <div className="ref-details">
        {rows.map(([key, value], i) => (
          <div key={key}>
            <div>
              <small>{key}</small>
              <strong>{value}</strong>
            </div>
            {i < 2 && (
              <button
                type="button"
                aria-label={'Copiar ' + key.toLowerCase()}
                onClick={() => copy(key, value)}
              >
                {copied === key ? (
                  <>
                    <Check /> Copiado
                  </>
                ) : (
                  'Copiar'
                )}
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="ref-time">
        <svg width="26" height="26" viewBox="0 0 36 36" fill="none" strokeWidth="4" aria-hidden="true">
          <circle cx="18" cy="18" r="15" stroke="#efe9df" />
          <circle
            cx="18"
            cy="18"
            r="15"
            stroke="#8e2d1e"
            pathLength="100"
            strokeDasharray="92 100"
            transform="rotate(-90 18 18)"
          />
        </svg>
        <div>
          <strong>Válida por 72 horas</strong>
          <small>Até {valid} · Luanda</small>
        </div>
      </div>
      <div className="ref-methods" role="group" aria-label="Onde pagar">
        {channels.map(([label, Icon], i) => (
          <button
            type="button"
            key={label}
            aria-pressed={channel === i}
            onClick={() => select(channel === i ? null : i)}
          >
            {Icon ? <Icon /> : <img src={expressMark} alt="" width="20" height="20" />}
            {label}
          </button>
        ))}
      </div>
      {channel !== null && (
        <div className="ref-help" role="status">
          {channels[channel][2]}
        </div>
      )}
      <small className="simulation-note">Demonstração · dados fictícios sem valor para pagamento.</small>
      {error && <div role="alert">{error}</div>}
      <div className="ref-actions">
        <button type="button" onClick={download} disabled={busy}>
          <Download />
          {busy ? 'A guardar…' : 'Guardar PDF'}
        </button>
        <button type="button" className="primary" disabled={pending} onClick={start}>
          {pending ? (
            <>
              <Check />A confirmar
            </>
          ) : (
            <>
              Já paguei <ArrowRight />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
export function Payment(props) {
  if (props.method === 'Multicaixa Express') return <ExpressPayment {...props} />;
  if (props.method === 'Referência') return <ReferencePayment {...props} />;
  return <Transfer {...props} />;
}
function Transfer({ course, index, group, confirm }) {
  const [copied, mark] = useState(false);
  const [proof, choose] = useState('');
  const [error, warn] = useState('');
  const reference = orderRef(index);
  async function copy() {
    try {
      await navigator.clipboard.writeText(reference);
      mark(true);
    } catch {
      warn('Seleccione a referência para copiar.');
    }
  }
  function upload(e) {
    const file = e.target.files[0];
    choose('');
    warn('');
    if (!file) return;
    if (
      !['image/png', 'image/jpeg', 'application/pdf'].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      warn('Seleccione um PDF, PNG ou JPEG de até 5 MB.');
      e.target.value = '';
      return;
    }
    choose(file.name);
  }
  return (
    <div className="payment-sheet">
      <small className="micro">DEMONSTRAÇÃO · SEM COBRANÇA</small>
      <div className="invoice">
        <strong>{course.title}</strong>
        <span>
          Turma {group} · {group === course.group ? course.format : 'Online'}
        </span>
        <div>
          Total <b>Kz {course.price}</b>
        </div>
      </div>
      <div className="line-icon">
        <FileText />
        Referência de ensaio
      </div>
      <button type="button" className="copy-row" onClick={copy}>
        {reference}
        {copied ? <Check /> : <Clipboard />}
      </button>
      <label className="upload-proof">
        <Upload />
        {proof || 'Seleccionar comprovativo fictício'}
        <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={upload} />
        <small>PDF ou imagem até 5 MB · Não é enviado.</small>
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={!proof} onClick={() => confirm('analise')}>
        Simular pedido · Kz {course.price}
      </button>
    </div>
  );
}

export function Result({ order, course, index, go, open }) {
  const paid = order.state === 'confirmado',
    late = order.state === 'tardio';
  const Icon = paid ? ShieldCheck : CircleAlert;
  return (
    <section className="outcome" data-state={order.state}>
      <Icon />
      <div className="micro">{order.reference} · DEMONSTRAÇÃO</div>
      <h1>{paid ? 'Inscrição confirmada' : late ? 'Pagamento sem vaga' : 'Pedido recusado'}</h1>
      <div className="invoice">
        <strong>{course.title}</strong>
        <span>
          Turma {order.group} · {order.method}
        </span>
        <b>Kz {course.price}</b>
      </div>
      <p>
        {paid
          ? 'O pagamento simulado foi confirmado. A sua aula está disponível.'
          : late
            ? 'O pagamento chegou depois de esgotarem as vagas. Contacte o apoio para transferência ou devolução. Não pague outra vez.'
            : 'Não houve cobrança. Pode escolher outro método.'}
      </p>
      <button
        className="primary"
        onClick={() => (late ? open('ticket') : go(paid ? 'aula' : 'pagamento', index))}
      >
        {paid ? 'Começar a primeira aula' : late ? 'Falar com o apoio' : 'Escolher outro método'}
      </button>
      <button className="secondary" onClick={() => go('compras', index)}>
        Ver compras
      </button>
    </section>
  );
}

export function Documents({ index, go, open }) {
  const [selected, set] = useState(index);
  const rows = courses.map((course, n) => ({ course, n, order: orderFor(n) })).filter((r) => r.order);
  if (!rows.length) return null;
  const item = rows.find((r) => r.n === selected) || rows[0];
  const { course, order, n } = item;
  return (
    <section className="purchases">
      <div className="micro">AS MINHAS INSCRIÇÕES · DEMONSTRAÇÃO</div>
      <Segments
        label="Encomendas"
        items={rows.map((r) => [r.n, r.order.reference])}
        value={n}
        select={set}
      />
      <div className="invoice">
        <strong>{course.title}</strong>
        <span>
          Turma {order.group} · {order.method}
        </span>
        <div>
          <span>{orderStates[order.state]}</span>
          <b>Kz {course.price}</b>
        </div>
      </div>
      {order.state === 'confirmado' ? (
        <>
          <button className="secondary" onClick={() => go('pedido', n)}>
            <FileText />
            Confirmação de pagamento
          </button>
          <button className="secondary" onClick={() => go('reembolso', n)}>
            {read('refund.' + n, '') ? 'Acompanhar devolução' : 'Desistência ou reembolso'}
          </button>
          <button className="primary" onClick={() => go('aula', n)}>
            Ir para a formação
          </button>
        </>
      ) : (
        <button className="secondary" onClick={() => go('pedido', n)}>
          <Clock3 />
          Consultar estado
        </button>
      )}
      <button className="text-link" onClick={() => open('ticket')}>
        Falar com o apoio
      </button>
    </section>
  );
}

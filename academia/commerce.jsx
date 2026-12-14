import React, { useState } from 'react';
import {
  Check,
  CircleAlert,
  Clipboard,
  Clock3,
  FileText,
  ShieldCheck,
  Smartphone,
  Upload,
  X,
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

export function Payment({ method, course, index, group, confirm }) {
  const [copied, mark] = useState(false);
  const [proof, choose] = useState('');
  const [error, warn] = useState('');
  const reference = orderRef(index);
  const express = method === 'Multicaixa Express',
    transfer = method === 'Transferência';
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
      {express ? (
        <>
          <div className="line-icon">
            <Smartphone /> Número associado ao Express
          </div>
          <div className="number">+244 940 000 000</div>
          <p>
            Confirme o valor para simular o envio do pedido. Não vai receber uma solicitação de pagamento.
          </p>
        </>
      ) : (
        <>
          <div className="line-icon">
            <FileText />
            Referência de ensaio
          </div>
          <button type="button" className="copy-row" onClick={copy}>
            {reference}
            {copied ? <Check /> : <Clipboard />}
          </button>
          {!transfer && (
            <p>Esta referência só identifica um pedido local e não é aceite no Multicaixa.</p>
          )}
          {transfer && (
            <label className="upload-proof">
              <Upload />
              {proof || 'Seleccionar comprovativo fictício'}
              <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={upload} />
              <small>PDF ou imagem até 5 MB · Não é enviado.</small>
            </label>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={transfer && !proof} onClick={() => confirm('analise')}>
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

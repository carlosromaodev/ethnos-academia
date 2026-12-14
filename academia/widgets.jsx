import React, { useEffect, useRef, useState } from 'react';
import { X, CheckCircle2, Send, NotebookPen } from 'lucide-react';
import { Segments } from './discovery';
import { read, save } from './data';

export function Dialog({ title, close, children, payment = false }) {
  const ref = useRef(null);
  const closing = useRef(false);
  const drag = useRef(null);
  function beginDrag(e) {
    if (!payment || e.target.closest('button') || !matchMedia('(max-width:620px)').matches) return;
    drag.current = { origin: e.clientY, distance: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function moveDrag(e) {
    if (!drag.current) return;
    const distance = Math.max(0, e.clientY - drag.current.origin);
    drag.current.distance = distance;
    ref.current.style.transform = 'translateY(' + distance + 'px)';
  }
  function endDrag(e) {
    if (!drag.current) return;
    const distance = drag.current.distance;
    drag.current = null;
    if (distance > 110 && e.type === 'pointerup') return dismiss();
    ref.current.style.transform = '';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      ref.current.animate([{ transform: 'translateY(' + distance + 'px)' }, { transform: 'none' }], {
        duration: 260,
        easing: 'ease-out',
      });
  }
  function dismiss() {
    if (closing.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return close();
    closing.current = true;
    const sheet = matchMedia('(max-width:620px)').matches;
    const leave = ref.current.animate(
      [
        { transform: ref.current.style.transform || 'none', opacity: 1 },
        { transform: sheet ? 'translateY(100%)' : 'translateY(10px) scale(.98)', opacity: 0 },
      ],
      { duration: 175, easing: 'ease-in', fill: 'forwards' },
    );
    leave.onfinish = () => {
      if (ref.current) close();
    };
  }
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      className={payment ? 'bank-dialog' : undefined}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target !== ref.current) return;
        const bounds = ref.current.getBoundingClientRect();
        if (
          e.clientX < bounds.left ||
          e.clientX > bounds.right ||
          e.clientY < bounds.top ||
          e.clientY > bounds.bottom
        )
          dismiss();
      }}
    >
      <header
        onPointerDown={beginDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {!payment && <h2>{title}</h2>}
        <button onClick={dismiss} aria-label="Fechar">
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}

export function NewTicket({ submitted }) {
  const [subject, select] = useState('Uma aula');
  const [value, change] = useState('');
  const [error, warn] = useState('');
  function send(e) {
    e.preventDefault();
    if (!value.trim()) return;
    try {
      save('ticket', [
        ...read('ticket', []),
        {
          author: read('demoProfile', { name: 'Ana Manuel' }).name,
          text: subject + ' · ' + value.trim(),
          time: Date.now(),
        },
      ]);
      change('');
      submitted();
    } catch {
      warn('Não foi possível guardar. A mensagem permanece aqui.');
    }
  }
  return (
    <form onSubmit={send} className="composer new-ticket">
      <div className="micro">NOVO PEDIDO DE APOIO</div>
      <Segments
        label="Assunto"
        value={subject}
        select={select}
        items={['Uma aula', 'Uma compra', 'Uma reserva', 'Outro'].map((s) => [s, s])}
      />
      <textarea
        data-widget="supportText"
        className="entry"
        rows={4}
        required
        maxLength={1600}
        aria-label="Descreva o problema"
        placeholder="Descreva o problema"
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      <button className="primary" data-action="ticket" disabled={!value.trim()}>
        Enviar pedido <Send />
      </button>
      <small>Use apenas informação fictícia. Nunca inclua códigos ou palavras-passe.</small>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

export function Messages({ channel, author = 'Ana Manuel', onSend }) {
  const [messages, setMessages] = useState(() => read(channel, []));
  const draft = 'draft.' + channel + '.' + author;
  const [text, setText] = useState(() => read(draft, ''));
  const [error, setError] = useState('');
  const privateNote = channel.startsWith('notes');
  const support = channel === 'ticket';
  function send(event) {
    event.preventDefault();
    if (!text.trim()) return;
    const updated = [...read(channel, []), { author, text: text.trim(), time: Date.now() }];
    try {
      save(channel, updated);
      setMessages(updated);
      setError('');
      save(draft, '');
      setText('');
      onSend?.();
    } catch {
      setError('Não foi possível guardar neste navegador. Tente novamente.');
    }
  }
  return (
    <form className="composer" onSubmit={send}>
      <textarea
        className="entry"
        rows={2}
        required
        maxLength={1600}
        value={text}
        placeholder={
          privateNote ? 'Nota privada' : support ? 'Descreva o problema' : 'Escreva para a turma…'
        }
        aria-label={privateNote ? 'Nota privada' : support ? 'Pedido de apoio' : 'Mensagem'}
        onChange={(e) => {
          setText(e.target.value);
          try {
            save(draft, e.target.value);
          } catch {
            setError('Não foi possível guardar o rascunho.');
          }
        }}
      />
      <button className="primary" disabled={!text.trim()}>
        {privateNote
          ? 'Guardar nota'
          : support
            ? author === 'Atendimento'
              ? 'Responder'
              : 'Enviar pedido'
            : 'Publicar'}{' '}
        {privateNote ? <NotebookPen /> : <Send />}
      </button>
      <small>Dados de demonstração · guardados neste navegador</small>
      <div aria-live="polite">
        {error}
        {messages
          .slice()
          .reverse()
          .map((item) => (
            <div key={item.time} className="message">
              <small>
                {item.author} ·{' '}
                {new Date(item.time).toLocaleTimeString('pt-AO', { hour: '2-digit', minute: '2-digit' })}
              </small>
              {item.text}
            </div>
          ))}
      </div>
    </form>
  );
}

export function Player({ courseId }) {
  const key = 'position.' + courseId;
  return (
    <video
      className="player"
      controls
      playsInline
      preload="metadata"
      poster="assets/home-cont.jpg"
      aria-label="Excerto de demonstração da ETHNOS"
      onLoadedMetadata={(e) => {
        const video = e.currentTarget;
        video.currentTime = Math.min(read(key, 0), video.duration);
      }}
      onTimeUpdate={(e) => save(key, e.currentTarget.currentTime)}
      onEnded={() => save(key, 0)}
      src="academia/excerto.mp4"
    />
  );
}

export function Certificate({ close, issued, issue, name }) {
  const [sound, setSound] = useState(() => read('sound', true));
  return (
    <Dialog title={issued ? 'Certificado emitido' : 'Confirmar emissão'} close={close}>
      <p>Certificado de demonstração · {name}</p>
      {issued ? (
        <>
          <div className="seal">
            <CheckCircle2 /> EA-CERT-2026-0418
          </div>
          <button
            className="primary"
            onClick={() => {
              close();
              setTimeout(() => window.print(), 150);
            }}
          >
            Imprimir ou guardar PDF
          </button>
        </>
      ) : (
        <>
          <label>
            <input
              type="checkbox"
              checked={sound}
              onChange={(e) => {
                save('sound', e.target.checked);
                setSound(e.target.checked);
              }}
            />{' '}
            Som de confirmação
          </label>
          <button
            className="primary"
            onClick={() => {
              if (!name) return;
              if (!read('issued', false)) {
                save('issued', true);
                if (sound) new Audio('academia/certificado.wav').play().catch(() => {});
              }
              issue();
            }}
          >
            Emitir certificado
          </button>
        </>
      )}
    </Dialog>
  );
}

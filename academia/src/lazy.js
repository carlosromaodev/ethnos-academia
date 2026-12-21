// Carregamento de cada ecrã à parte, para gastar poucos dados móveis.

import { createElement as h, useEffect, useState } from 'react';
import { ensure, loaded } from './runtime.js';

// Enquanto o ecrã chega: o símbolo acende peça a peça (F4 · Processar),
// em vez da roda genérica. O texto diz o estado ao leitor de ecrã.
export function Carregar() {
  return h('div', { className: 'ea-carregar', role: 'status' },
    h('span', { className: 'ea-mosaico', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('i')),
    h('span', { className: 'ea-carregar-texto' }, 'A abrir'));
}

// Devolve o componente quando ele e as suas peças estiverem carregados.
export function useDesign(name) {
  const [, tick] = useState(0);
  const [error, setError] = useState(null);
  const ready = name ? loaded(name) : null;
  useEffect(() => {
    if (!name || ready) return;
    let vivo = true;
    ensure(name).then(() => vivo && tick(t => t + 1), e => vivo && setError(e));
    return () => { vivo = false; };
  }, [name, ready]);
  if (error) throw error;
  return ready;
}


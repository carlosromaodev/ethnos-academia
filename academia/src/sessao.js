// Sessão da Academia. O servidor guarda a sessão em cookies HttpOnly
// (JWT de acesso de 15 minutos + cookie de renovação); o navegador nunca
// vê o token. Aqui guarda-se só quem entrou, para decidir o que mostrar.
// A decisão que conta é sempre a do servidor.

import { useEffect, useState } from 'react';

const API = '/api/v1';
let estado = { pronto: false, utilizador: null, inscricoes: [], falha: false };
const ouvintes = new Set();

function definir(x) {
  estado = { ...estado, ...x, pronto: true };
  ouvintes.forEach(f => f(estado));
}

export const sessao = () => estado;

export function useSessao() {
  const [s, set] = useState(estado);
  useEffect(() => { ouvintes.add(set); set(estado); return () => { ouvintes.delete(set); }; }, []);
  return s;
}

let renovando = null;
export async function pedir(metodo, caminho, corpo, { renovar = true } = {}) {
  let r;
  try {
    r = await fetch(API + caminho, {
      method: metodo,
      credentials: 'same-origin',
      headers: corpo !== undefined ? { 'Content-Type': 'application/json' } : {},
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    return { ok: false, estado: 0, dados: {} };
  }
  if (r.status === 401 && renovar && await renovarSessao()) return pedir(metodo, caminho, corpo, { renovar: false });
  let dados = {};
  if ((r.headers.get('content-type') || '').includes('json')) { try { dados = await r.json(); } catch {} }
  // Sem servidor por trás (404 em HTML) conta como falha do servidor.
  const estadoHttp = r.status === 404 && !dados.erro ? 503 : r.status;
  return { ok: r.ok && !!dados, estado: estadoHttp, dados };
}

export function renovarSessao() {
  return (renovando ||= pedir('POST', '/sessao/renovar', {}, { renovar: false }).then(r => {
    renovando = null;
    if (r.ok) { definir({ ...r.dados, falha: false }); return true; }
    if (r.estado === 401) definir({ utilizador: null, inscricoes: [] });
    return false;
  }));
}

export async function carregar() {
  const r = await pedir('GET', '/eu');
  if (r.ok) return definir({ ...r.dados, falha: false });
  if (r.estado === 401 || r.estado === 403) return definir({ utilizador: null, inscricoes: [], falha: false });
  definir({ utilizador: null, inscricoes: [], falha: true });
}

export const entrou = dados => definir({ ...dados, falha: false });

export async function sair() {
  await pedir('DELETE', '/sessao', {}, { renovar: false });
  definir({ utilizador: null, inscricoes: [] });
}

// Para onde voltar depois de entrar.
export const guardarVolta = h => { try { sessionStorage.setItem('ethnos.volta', h); } catch {} };
export const tirarVolta = () => { try { const h = sessionStorage.getItem('ethnos.volta'); sessionStorage.removeItem('ethnos.volta'); return h; } catch { return null; } };

// Mensagens comuns para respostas do servidor.
export const semRede = r => r.estado === 0;
export const doServidor = r => r.estado >= 500;

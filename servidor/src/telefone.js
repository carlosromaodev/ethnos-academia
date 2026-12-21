// Normalização de números angolanos, igual à usada no uorconnect para o Ombala.
// Devolve { telefone: '+2449XXXXXXXX', destino: '9XXXXXXXX' } ou null.
export function normalizarTelefone(valor) {
  if (!valor) return null;
  const d = String(valor).replace(/\D/g, '');
  if (!d) return null;
  let local = null;
  if (d.startsWith('00244') && d.length >= 14) local = d.slice(5, 14);
  else if (d.startsWith('244') && d.length >= 12) local = d.slice(3, 12);
  else if (d.length === 10 && d.startsWith('0')) local = d.slice(1);
  else if (d.length === 9) local = d;
  else if (d.length === 8) local = '9' + d;
  if (!local || local.length !== 9 || !local.startsWith('9')) return null;
  return { telefone: '+244' + local, destino: local };
}

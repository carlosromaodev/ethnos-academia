import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb);
const N = 16384, R = 8, P = 1, TAM = 32;

// Palavras-passe: scrypt com sal aleatório. Formato: scrypt$N$r$p$sal$hash
export async function cifrarSenha(senha) {
  const sal = randomBytes(16);
  const h = await scrypt(senha, sal, TAM, { N, r: R, p: P });
  return ['scrypt', N, R, P, sal.toString('base64url'), h.toString('base64url')].join('$');
}

export async function confereSenha(senha, guardada) {
  const [tipo, n, r, p, sal, h] = String(guardada || '').split('$');
  if (tipo !== 'scrypt') return false;
  const esperado = Buffer.from(h, 'base64url');
  const obtido = await scrypt(senha, Buffer.from(sal, 'base64url'), esperado.length, { N: +n, r: +r, p: +p });
  return timingSafeEqual(esperado, obtido);
}

// Hash usado quando a conta não existe, para a resposta demorar o mesmo.
export const SENHA_FALSA = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const b64 = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');

// JWT HS256 mínimo. `tipo` separa sessões de provas de código.
export function assinarJWT(dados, chave, segundos) {
  const agora = Math.floor(Date.now() / 1000);
  const corpo = b64({ ...dados, iat: agora, exp: agora + segundos });
  const cab = b64({ alg: 'HS256', typ: 'JWT' });
  const ass = createHmac('sha256', chave).update(cab + '.' + corpo).digest('base64url');
  return cab + '.' + corpo + '.' + ass;
}

export function lerJWT(token, chave, tipo) {
  const partes = String(token || '').split('.');
  if (partes.length !== 3) return null;
  const [cab, corpo, ass] = partes;
  const certa = createHmac('sha256', chave).update(cab + '.' + corpo).digest();
  const dada = Buffer.from(ass, 'base64url');
  if (dada.length !== certa.length || !timingSafeEqual(dada, certa)) return null;
  try {
    if (JSON.parse(Buffer.from(cab, 'base64url')).alg !== 'HS256') return null;
    const d = JSON.parse(Buffer.from(corpo, 'base64url'));
    if (!d.exp || d.exp < Math.floor(Date.now() / 1000)) return null;
    if (tipo && d.tipo !== tipo) return null;
    return d;
  } catch { return null; }
}

export const aleatorio = (n = 32) => randomBytes(n).toString('base64url');
export const resumo = x => createHash('sha256').update(String(x)).digest('base64url');

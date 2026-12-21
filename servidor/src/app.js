import { Codigos } from './codigos.js';
import { Ombala } from './ombala.js';
import { normalizarTelefone } from './telefone.js';

const LIMITE_CORPO = 4096;

// Limite simples por IP: 30 pedidos por minuto.
function limitador(maximo = 30, janela = 60e3, agora = () => Date.now()) {
  const contas = new Map();
  return ip => {
    const t = agora();
    const c = contas.get(ip);
    if (!c || t - c.inicio > janela) { contas.set(ip, { inicio: t, n: 1 }); return true; }
    c.n += 1;
    if (contas.size > 10000) for (const [k, v] of contas) if (t - v.inicio > janela) contas.delete(k);
    return c.n <= maximo;
  };
}

export function criarApp(config, { fetcher, registo = console } = {}) {
  const ombala = new Ombala(config.ombala, fetcher);
  const sms = async (destino, mensagem, codigo) => {
    if (config.simularSms) { registo.info(`[sms simulado] ${destino}: ${codigo}`); return { ok: true }; }
    const r = await ombala.enviar({ para: destino, mensagem });
    if (!r.ok) registo.error(`[ombala] ${r.status} ${JSON.stringify(r.dados)}`);
    return r;
  };
  const codigos = new Codigos({ chave: config.chaveCodigos, sms });
  const permitir = limitador();

  const responder = (res, estado, corpo, origem) => {
    res.writeHead(estado, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(origem ? { 'Access-Control-Allow-Origin': origem, Vary: 'Origin' } : {}),
    });
    res.end(JSON.stringify(corpo));
  };

  const lerCorpo = req => new Promise((ok, falha) => {
    let tamanho = 0; const partes = [];
    req.on('data', p => { tamanho += p.length; if (tamanho > LIMITE_CORPO) { falha(new Error('grande')); req.destroy(); } else partes.push(p); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(partes).toString('utf8') || '{}')); } catch { falha(new Error('json')); } });
    req.on('error', falha);
  });

  return async function app(req, res) {
    const url = new URL(req.url, 'http://local');
    const caminho = url.pathname.replace(/^\/api(?=\/)/, '');
    const origemPedido = req.headers.origin;
    const origem = origemPedido && config.origens.includes(origemPedido) ? origemPedido : null;
    if (origemPedido && !origem) return responder(res, 403, { erro: 'Origem não autorizada.' });

    if (req.method === 'OPTIONS') {
      res.writeHead(204, origem ? {
        'Access-Control-Allow-Origin': origem, Vary: 'Origin',
        'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600',
      } : {});
      return res.end();
    }

    if (req.method === 'GET' && caminho === '/saude') {
      return responder(res, 200, { ok: true, sms: config.simularSms ? 'simulado' : ombala.configurado ? 'ombala' : 'desligado', remetente: config.ombala.remetente }, origem);
    }

    if (req.method !== 'POST' || !['/v1/codigos', '/v1/codigos/verificar'].includes(caminho)) {
      return responder(res, 404, { erro: 'Não encontrado.' }, origem);
    }

    const ip = (config.confiarProxy && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '?';
    if (!permitir(ip)) return responder(res, 429, { erro: 'Demasiados pedidos.' }, origem);

    let corpo;
    try { corpo = await lerCorpo(req); } catch { return responder(res, 400, { erro: 'Pedido inválido.' }, origem); }
    const numero = normalizarTelefone(corpo.telefone);
    if (!numero) return responder(res, 400, { erro: 'Número de telemóvel angolano inválido.' }, origem);
    const finalidade = corpo.finalidade || 'registo';

    if (caminho === '/v1/codigos') {
      if (!config.simularSms && !ombala.configurado) return responder(res, 503, { erro: 'O envio de SMS não está configurado.' }, origem);
      const r = await codigos.enviar(numero.telefone, numero.destino, finalidade);
      return responder(res, r.ok ? 200 : r.estado, r.ok ? { ok: true, telefone: numero.telefone, validade: r.validade, reenvio: r.reenvio } : { erro: r.erro, esperar: r.esperar }, origem);
    }
    const r = codigos.verificar(numero.telefone, corpo.codigo, finalidade);
    return responder(res, r.ok ? 200 : r.estado, r.ok ? { ok: true, telefone: numero.telefone } : { erro: r.erro, restantes: r.restantes }, origem);
  };
}

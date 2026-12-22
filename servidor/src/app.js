import { CURSOS, cursoPublico } from './catalogo.js';
import { Codigos } from './codigos.js';
import { Ombala } from './ombala.js';
import { aleatorio, assinarJWT, cifrarSenha, confereSenha, lerJWT, resumo, SENHA_FALSA } from './seguranca.js';
import { normalizarTelefone } from './telefone.js';

const LIMITE_CORPO = 8192;
const ACESSO_S = 15 * 60;            // JWT de acesso: 15 minutos
const SESSAO_CURTA_S = 12 * 3600;    // sem «manter sessão»
const SESSAO_LONGA_S = 30 * 86400;   // com «manter sessão»
const PROVA_S = 15 * 60;
const SESSAO_ADMIN_S = 30 * 60;      // administração: 30 min sem uso             // prova de código confirmado
const FALHAS = 5, BLOQUEIO_MS = 15 * 60e3;

class Erro extends Error { constructor(estado, erro, extra) { super(erro); this.estado = estado; this.extra = extra; } }

function limitador(maximo, janela = 60e3) {
  const contas = new Map();
  return chave => {
    const t = Date.now(), c = contas.get(chave);
    if (!c || t - c.inicio > janela) { contas.set(chave, { inicio: t, n: 1 }); return true; }
    if (contas.size > 20000) for (const [k, v] of contas) if (t - v.inicio > janela) contas.delete(k);
    return ++c.n <= maximo;
  };
}

const lerCookies = req => Object.fromEntries(String(req.headers.cookie || '').split(';').map(x => x.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
const email = x => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(x || '').trim()) ? String(x).trim().toLowerCase() : null;

export function criarApp(config, { db, fetcher, registo = console }) {
  if (!config.chaveJWT) throw new Error('ETHNOS_CHAVE_JWT em falta.');
  const ombala = new Ombala(config.ombala, fetcher);
  const sms = async (destino, mensagem, codigo) => {
    if (config.simularSms) { registo.info(`[sms simulado] ${destino}: ${codigo}`); return { ok: true }; }
    const r = await ombala.enviar({ para: destino, mensagem });
    if (!r.ok) registo.error(`[ombala] ${r.status} ${JSON.stringify(r.dados)}`);
    return r;
  };
  const codigos = new Codigos({ chave: config.chaveCodigos, sms, db });
  const porIp = limitador(300), entradas = new Map();
  const q = {
    porTelefone: db.prepare('SELECT * FROM utilizadores WHERE telefone = ?'),
    porEmail: db.prepare('SELECT * FROM utilizadores WHERE email = ?'),
    porId: db.prepare('SELECT * FROM utilizadores WHERE id = ?'),
    criarUtilizador: db.prepare('INSERT INTO utilizadores (nome, telefone, email, senha, papel, criado) VALUES (?, ?, ?, ?, ?, ?)'),
    mudarSenha: db.prepare('UPDATE utilizadores SET senha = ? WHERE id = ?'),
    criarSessao: db.prepare('INSERT INTO sessoes (id, utilizador, renovar, expira, manter, criada) VALUES (?, ?, ?, ?, ?, ?)'),
    sessao: db.prepare('SELECT * FROM sessoes WHERE id = ?'),
    rodar: db.prepare('UPDATE sessoes SET renovar = ?, expira = ? WHERE id = ?'),
    revogar: db.prepare('UPDATE sessoes SET revogada = 1 WHERE id = ?'),
    revogarTodas: db.prepare('UPDATE sessoes SET revogada = 1 WHERE utilizador = ?'),
    inscricoes: db.prepare('SELECT id, curso, turma, metodo, estado, motivo, criada FROM inscricoes WHERE utilizador = ? ORDER BY criada DESC'),
    inscricao: db.prepare('SELECT * FROM inscricoes WHERE utilizador = ? AND curso = ?'),
    inscrever: db.prepare('INSERT INTO inscricoes (utilizador, curso, turma, metodo, estado, criada) VALUES (?, ?, ?, ?, ?, ?)'),
    listaAdmin: db.prepare(`SELECT i.id, i.curso, i.turma, i.metodo, i.estado, i.motivo, i.criada, u.nome, u.telefone FROM inscricoes i JOIN utilizadores u ON u.id = i.utilizador WHERE (? IS NULL OR i.estado = ?) ORDER BY i.criada ASC LIMIT 200`),
    inscricaoId: db.prepare('SELECT * FROM inscricoes WHERE id = ?'),
    decidir: db.prepare('UPDATE inscricoes SET estado = ?, motivo = ?, decidido_por = ?, decidido_em = ? WHERE id = ? AND estado = ?'),
    registar: db.prepare('INSERT INTO registo (quem, accao, alvo, quando) VALUES (?, ?, ?, ?)'),
  };
  const registar = (quem, accao, alvo) => q.registar.run(quem ?? null, accao, alvo == null ? null : String(alvo), Date.now());

  const cookie = (nome, valor, segundos, caminho = '/api') =>
    `${nome}=${valor}; Path=${caminho}; HttpOnly; Secure; SameSite=Lax${segundos == null ? '' : '; Max-Age=' + segundos}`;

  // modo 0: sessão curta; 1: «manter sessão»; 2: administração com código (fecha após 30 min sem uso).
  const duracao = modo => modo === 2 ? SESSAO_ADMIN_S : modo === 1 ? SESSAO_LONGA_S : SESSAO_CURTA_S;
  function abrirSessao(u, modo) {
    modo = Number(modo) || 0;
    const id = aleatorio(18), segredo = aleatorio(32);
    q.criarSessao.run(id, u.id, resumo(segredo), Date.now() + duracao(modo) * 1000, modo, Date.now());
    return cookiesSessao(u, id, segredo, modo);
  }
  function cookiesSessao(u, sid, segredo, modo) {
    const acesso = assinarJWT({ tipo: 'acesso', sub: u.id, papel: u.papel, sid, mfa: modo === 2 }, config.chaveJWT, ACESSO_S);
    return [cookie('ethnos_acesso', acesso, modo === 1 ? ACESSO_S : null), cookie('ethnos_renovar', sid + '.' + segredo, modo === 1 ? duracao(1) : null, '/api/v1/sessao')];
  }
  const limpar = () => [cookie('ethnos_acesso', '', 0), cookie('ethnos_renovar', '', 0, '/api/v1/sessao')];

  // Quem fez o pedido. O JWT é verificado e a sessão tem de continuar aberta.
  function quem(req) {
    const d = lerJWT(lerCookies(req).ethnos_acesso, config.chaveJWT, 'acesso');
    if (!d) return null;
    const s = q.sessao.get(d.sid);
    if (!s || s.revogada || s.expira < Date.now()) return null;
    const u = q.porId.get(d.sub);
    return u ? { ...u, sid: d.sid, mfa: !!d.mfa } : null;
  }
  const exigir = (req, ...papeis) => {
    const u = quem(req);
    if (!u) throw new Erro(401, 'Entre para continuar.');
    if (papeis.length && !papeis.includes(u.papel)) throw new Erro(403, 'Esta área não está disponível para a sua conta.');
    if (papeis.includes('admin') && u.papel === 'admin' && !u.mfa) throw new Erro(401, 'Entre na administração com o código.', { admin: true });
    return u;
  };
  const perfil = u => ({ id: u.id, nome: u.nome, telefone: u.telefone, email: u.email, papel: u.papel, admin: !!u.mfa });
  const confirmada = (u, curso) => u.papel !== 'aluno' || q.inscricao.get(u.id, curso)?.estado === 'confirmada';

  function lerProva(token, finalidade) {
    const d = lerJWT(token, config.chaveJWT, 'prova');
    if (!d || d.finalidade !== finalidade) throw new Error();
    return d;
  }

  // Bloqueio por contacto, exista ou não a conta, para a resposta não revelar nada.
  const tentativa = chave => {
    const e = entradas.get(chave);
    if (e && e.ate > Date.now()) throw new Erro(423, 'Demasiadas tentativas. Tente mais tarde.', { esperar: Math.ceil((e.ate - Date.now()) / 1000) });
    return e || { falhas: 0, ate: 0 };
  };

  const rotas = {
    'GET /saude': () => ({ ok: true, sms: config.simularSms ? 'simulado' : ombala.configurado ? 'ombala' : 'desligado', remetente: config.ombala.remetente }),

    'POST /v1/codigos': async ({ corpo }) => {
      const n = normalizarTelefone(corpo.telefone);
      if (!n) throw new Erro(400, 'Número de telemóvel angolano inválido.');
      const finalidade = corpo.finalidade || 'registo';
      if (!['registo', 'recuperar'].includes(finalidade)) throw new Erro(400, 'Finalidade desconhecida.');
      if (!config.simularSms && !ombala.configurado) throw new Erro(503, 'O envio de SMS não está configurado.');
      const existe = !!q.porTelefone.get(n.telefone);
      if (finalidade === 'registo' && existe) throw new Erro(409, 'Já existe uma conta com este número.', { existe: true });
      if (finalidade === 'recuperar' && !existe) return { ok: true, validade: 300, reenvio: 60 }; // mesma resposta
      const r = await codigos.enviar(n.telefone, n.destino, finalidade);
      if (!r.ok) throw new Erro(r.estado, r.erro, { esperar: r.esperar });
      return { ok: true, validade: r.validade, reenvio: r.reenvio };
    },

    'POST /v1/codigos/verificar': ({ corpo }) => {
      const n = normalizarTelefone(corpo.telefone);
      if (!n) throw new Erro(400, 'Número de telemóvel angolano inválido.');
      const finalidade = corpo.finalidade || 'registo';
      const r = codigos.verificar(n.telefone, corpo.codigo, finalidade);
      if (!r.ok) throw new Erro(r.estado, r.erro, { restantes: r.restantes });
      return { ok: true, prova: assinarJWT({ tipo: 'prova', telefone: n.telefone, finalidade }, config.chaveJWT, PROVA_S) };
    },

    'POST /v1/contas': async ({ corpo }) => {
      let prova; try { prova = lerProva(corpo.prova, 'registo'); } catch { throw new Erro(401, 'Confirme outra vez o número com um código novo.'); }
      const nome = String(corpo.nome || '').trim().replace(/\s+/g, ' ');
      if (nome.split(' ').length < 2 || nome.length > 120) throw new Erro(400, 'Escreva o nome e o apelido.');
      const senha = String(corpo.senha || '');
      if (senha.length < 10 || senha.length > 200) throw new Erro(400, 'A palavra-passe precisa de 10 caracteres ou mais.');
      const mail = corpo.email ? email(corpo.email) : null;
      if (corpo.email && !mail) throw new Erro(400, 'E-mail inválido.');
      if (q.porTelefone.get(prova.telefone) || (mail && q.porEmail.get(mail))) throw new Erro(409, 'Já existe uma conta com estes dados.', { existe: true });
      const r = q.criarUtilizador.run(nome, prova.telefone, mail, await cifrarSenha(senha), 'aluno', Date.now());
      const u = q.porId.get(r.lastInsertRowid);
      registar(u.id, 'conta.criada', u.id);
      return { estado: 201, corpo: { utilizador: perfil(u), inscricoes: [] }, cookies: abrirSessao(u, corpo.manter ? 1 : 0) };
    },

    'POST /v1/sessao': async ({ corpo }) => {
      const id = String(corpo.identificador || '').trim();
      const tel = normalizarTelefone(id), mail = email(id);
      const chave = tel?.telefone || mail || id.toLowerCase();
      const e = tentativa(chave);
      const u = tel ? q.porTelefone.get(tel.telefone) : mail ? q.porEmail.get(mail) : null;
      const certa = await confereSenha(String(corpo.senha || ''), u ? u.senha : SENHA_FALSA);
      if (!u || !certa) {
        e.falhas += 1;
        if (e.falhas >= FALHAS) { e.ate = Date.now() + BLOQUEIO_MS; e.falhas = 0; entradas.set(chave, e); throw new Erro(423, 'Demasiadas tentativas. Tente mais tarde.', { esperar: BLOQUEIO_MS / 1000 }); }
        entradas.set(chave, e);
        throw new Erro(401, 'Os dados não coincidem.', { restam: FALHAS - e.falhas });
      }
      entradas.delete(chave);
      registar(u.id, 'sessao.aberta', u.id);
      return { corpo: { utilizador: perfil(u), inscricoes: q.inscricoes.all(u.id) }, cookies: abrirSessao(u, corpo.manter ? 1 : 0) };
    },

    // Administração: palavra-passe e depois código por SMS (H4).
    'POST /v1/admin/sessao': async ({ corpo }) => {
      const mail = email(corpo.identificador), tel = normalizarTelefone(corpo.identificador);
      const chave = 'admin|' + (mail || tel?.telefone || String(corpo.identificador || '').toLowerCase());
      const e = tentativa(chave);
      const u = mail ? q.porEmail.get(mail) : tel ? q.porTelefone.get(tel.telefone) : null;
      const certa = await confereSenha(String(corpo.senha || ''), u ? u.senha : SENHA_FALSA);
      if (!u || !certa) {
        e.falhas += 1;
        if (e.falhas >= FALHAS) { e.ate = Date.now() + BLOQUEIO_MS; e.falhas = 0; entradas.set(chave, e); throw new Erro(423, 'Entrada fechada por 15 minutos.', { esperar: BLOQUEIO_MS / 1000 }); }
        entradas.set(chave, e);
        throw new Erro(401, 'Os dados não coincidem.', { restam: FALHAS - e.falhas });
      }
      entradas.delete(chave);
      if (u.papel !== 'admin') throw new Erro(403, 'Esta conta não tem acesso à administração.', { semAcesso: true });
      if (!config.adminSms) {
        registar(u.id, 'admin.entrou', u.id);
        return { corpo: { utilizador: { ...perfil(u), admin: true }, inscricoes: [] }, cookies: abrirSessao(u, 2) };
      }
      const n = normalizarTelefone(u.telefone);
      if (!n) throw new Erro(503, 'A conta não tem telemóvel para o código.');
      if (!config.simularSms && !ombala.configurado) throw new Erro(503, 'O envio de SMS não está configurado.');
      const r = await codigos.enviar(n.telefone, n.destino, 'entrada');
      if (!r.ok && r.estado !== 429) throw new Erro(r.estado, r.erro);
      return { codigo: true, desafio: assinarJWT({ tipo: 'desafio', sub: u.id }, config.chaveJWT, 10 * 60) };
    },

    'POST /v1/admin/sessao/codigo': ({ corpo }) => {
      const d = lerJWT(corpo.desafio, config.chaveJWT, 'desafio');
      const u = d && q.porId.get(d.sub);
      if (!u || u.papel !== 'admin') throw new Erro(401, 'Entre outra vez.');
      const r = codigos.verificar(normalizarTelefone(u.telefone).telefone, corpo.codigo, 'entrada');
      if (!r.ok) throw new Erro(r.estado, r.erro, { restantes: r.restantes });
      registar(u.id, 'admin.entrou', u.id);
      return { corpo: { utilizador: { ...perfil(u), admin: true }, inscricoes: [] }, cookies: abrirSessao(u, 2) };
    },

    'POST /v1/sessao/renovar': ({ req }) => {
      const [sid, segredo] = String(lerCookies(req).ethnos_renovar || '').split('.');
      const s = sid && q.sessao.get(sid);
      if (!s || s.revogada || s.expira < Date.now() || resumo(segredo || '') !== s.renovar) return { estado: 401, corpo: { erro: 'A sua sessão terminou.' }, cookies: limpar() };
      const u = q.porId.get(s.utilizador);
      const novo = aleatorio(32), modo = s.manter;
      q.rodar.run(resumo(novo), modo ? Date.now() + duracao(modo) * 1000 : s.expira, sid);
      return { corpo: { utilizador: { ...perfil(u), admin: modo === 2 }, inscricoes: q.inscricoes.all(u.id) }, cookies: cookiesSessao(u, sid, novo, modo) };
    },

    'DELETE /v1/sessao': ({ req }) => {
      const u = quem(req);
      const [sid] = String(lerCookies(req).ethnos_renovar || '').split('.');
      if (u) q.revogar.run(u.sid); else if (sid) q.revogar.run(sid);
      return { corpo: { ok: true }, cookies: limpar() };
    },

    'POST /v1/recuperar': async ({ corpo }) => {
      let prova; try { prova = lerProva(corpo.prova, 'recuperar'); } catch { throw new Erro(401, 'Peça um código novo.'); }
      const senha = String(corpo.senha || '');
      if (senha.length < 10 || senha.length > 200) throw new Erro(400, 'A palavra-passe precisa de 10 caracteres ou mais.');
      const u = q.porTelefone.get(prova.telefone);
      if (!u) throw new Erro(401, 'Peça um código novo.');
      q.mudarSenha.run(await cifrarSenha(senha), u.id);
      q.revogarTodas.run(u.id);
      registar(u.id, 'senha.recuperada', u.id);
      return { ok: true };
    },

    'GET /v1/eu': ({ req }) => { const u = exigir(req); return { utilizador: perfil(u), inscricoes: q.inscricoes.all(u.id) }; },

    'GET /v1/cursos': () => ({ cursos: Object.entries(CURSOS).map(([id, c]) => cursoPublico(id, c)) }),

    'GET /v1/cursos/:curso/aulas/:aula': ({ req, p }) => {
      const u = exigir(req);
      const c = CURSOS[p.curso], a = c?.aulas.find(x => x.id === p.aula);
      if (!a) throw new Erro(404, 'Aula não encontrada.');
      if (!confirmada(u, p.curso)) throw new Erro(403, 'Esta aula abre depois de a inscrição ser confirmada.', { inscricao: q.inscricao.get(u.id, p.curso)?.estado || null });
      return { curso: p.curso, aula: a, aulas: c.aulas.map(x => ({ id: x.id, titulo: x.titulo })) };
    },

    'POST /v1/inscricoes': ({ req, corpo }) => {
      const u = exigir(req);
      if (!CURSOS[corpo.curso]) throw new Erro(400, 'Curso desconhecido.');
      const ja = q.inscricao.get(u.id, corpo.curso);
      if (ja && ja.estado !== 'recusada') return { estado: 200, corpo: { inscricao: ja } };
      if (ja) db.prepare('DELETE FROM inscricoes WHERE id = ?').run(ja.id);
      const estado = config.inscricaoAutomatica ? 'confirmada' : 'pendente';
      const r = q.inscrever.run(u.id, corpo.curso, String(corpo.turma || '').slice(0, 40) || null, String(corpo.metodo || '').slice(0, 20) || null, estado, Date.now());
      registar(u.id, 'inscricao.pedida', r.lastInsertRowid);
      return { estado: 201, corpo: { inscricao: q.inscricaoId.get(r.lastInsertRowid) } };
    },

    'GET /v1/admin/inscricoes': ({ req, url }) => {
      exigir(req, 'admin');
      const e = url.searchParams.get('estado');
      return { inscricoes: q.listaAdmin.all(e, e) };
    },

    'POST /v1/admin/inscricoes/:id': ({ req, p, corpo }) => {
      const u = exigir(req, 'admin');
      const i = q.inscricaoId.get(Number(p.id));
      if (!i) throw new Erro(404, 'Inscrição não encontrada.');
      const estado = corpo.decisao === 'confirmar' ? 'confirmada' : corpo.decisao === 'recusar' ? 'recusada' : null;
      if (!estado) throw new Erro(400, 'Decisão inválida.');
      if (estado === 'recusada' && !String(corpo.motivo || '').trim()) throw new Erro(400, 'Escreva o motivo.');
      if (!q.decidir.run(estado, corpo.motivo || null, u.id, Date.now(), i.id, 'pendente').changes) throw new Erro(409, 'Esta inscrição já foi decidida.');
      registar(u.id, 'inscricao.' + estado, i.id);
      return { inscricao: q.inscricaoId.get(i.id) };
    },
  };

  const tabela = Object.entries(rotas).map(([k, f]) => {
    const [metodo, caminho] = k.split(' ');
    const nomes = [];
    const re = new RegExp('^' + caminho.replace(/:(\w+)/g, (_, n) => { nomes.push(n); return '([^/]+)'; }) + '$');
    return { metodo, re, nomes, f };
  });

  const responder = (res, estado, corpo, cabecalhos = {}) => {
    res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...cabecalhos });
    res.end(JSON.stringify(corpo));
  };
  const lerCorpo = req => new Promise((ok, falha) => {
    let tamanho = 0; const partes = [];
    req.on('data', p => { tamanho += p.length; if (tamanho > LIMITE_CORPO) { falha(new Erro(413, 'Pedido grande demais.')); req.destroy(); } else partes.push(p); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(partes).toString('utf8') || '{}')); } catch { falha(new Erro(400, 'Pedido inválido.')); } });
    req.on('error', falha);
  });

  return async function app(req, res) {
    const url = new URL(req.url, 'http://local');
    const caminho = url.pathname.replace(/^\/api(?=\/)/, '');
    const origem = req.headers.origin;
    const cors = origem && config.origens.includes(origem) ? { 'Access-Control-Allow-Origin': origem, 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' } : {};
    if (origem && !cors['Access-Control-Allow-Origin']) return responder(res, 403, { erro: 'Origem não autorizada.' });
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, DELETE', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' });
      return res.end();
    }
    // Atrás da Vercel e do proxy da VPS, o IP do aluno vem nos cabeçalhos de reencaminhamento.
    const ip = (config.confiarProxy && String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '?';
    if (!porIp(ip)) return responder(res, 429, { erro: 'Demasiados pedidos.' }, cors);

    let rota, p = {};
    for (const r of tabela) {
      if (r.metodo !== req.method) continue;
      const m = r.re.exec(caminho);
      if (m) { rota = r; r.nomes.forEach((n, i) => { p[n] = decodeURIComponent(m[i + 1]); }); break; }
    }
    if (!rota) return responder(res, 404, { erro: 'Não encontrado.' }, cors);
    try {
      // Pedidos que mudam algo têm de ser JSON: um formulário de outro site não os consegue fazer.
      if (req.method !== 'GET' && !/^application\/json/.test(req.headers['content-type'] || '')) throw new Erro(415, 'Use JSON.');
      const corpo = req.method === 'GET' ? {} : await lerCorpo(req);
      const r = await rota.f({ req, corpo, p, url });
      const resposta = r && (r.corpo !== undefined || r.cookies) ? r : { corpo: r };
      return responder(res, resposta.estado || 200, resposta.corpo, { ...cors, ...(resposta.cookies ? { 'Set-Cookie': resposta.cookies } : {}) });
    } catch (e) {
      if (e instanceof Erro) return responder(res, e.estado, { erro: e.message, ...(e.extra || {}) }, cors);
      registo.error(e);
      return responder(res, 500, { erro: 'O problema é nosso. Tente de novo dentro de instantes.' }, cors);
    }
  };
}

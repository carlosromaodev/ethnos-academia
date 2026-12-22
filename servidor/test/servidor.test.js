import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { criarApp } from '../src/app.js';
import { Codigos } from '../src/codigos.js';
import { lerConfig } from '../src/config.js';
import { abrirBase } from '../src/db.js';
import { lerJWT } from '../src/seguranca.js';
import { normalizarTelefone } from '../src/telefone.js';

test('normaliza números angolanos', () => {
  assert.deepEqual(normalizarTelefone('+244 923 456 789'), { telefone: '+244923456789', destino: '923456789' });
  assert.deepEqual(normalizarTelefone('00244923456789')?.destino, '923456789');
  assert.equal(normalizarTelefone('0923456789')?.destino, '923456789');
  assert.equal(normalizarTelefone('823456789'), null);
  assert.equal(normalizarTelefone('12345'), null);
});

test('remetente por omissão é CODESMS', () => {
  assert.equal(lerConfig({}).ombala.remetente, 'CODESMS');
});

test('códigos: envio, reenvio, tentativas e validade', async () => {
  let t = 0; const enviados = [];
  const c = new Codigos({ chave: 'k', agora: () => t, gerar: () => '123456', sms: async (d, m) => { enviados.push([d, m]); return { ok: true }; } });
  assert.equal((await c.enviar('+244923456789', '923456789')).ok, true);
  assert.match(enviados[0][1], /123456/);
  assert.equal((await c.enviar('+244923456789', '923456789')).estado, 429);
  assert.equal(c.verificar('+244923456789', '000000').estado, 401);
  assert.equal(c.verificar('+244923456789', '123456').ok, true);
  assert.equal(c.verificar('+244923456789', '123456').estado, 410);
  t += 61e3; await c.enviar('+244923456789', '923456789');
  t += 5 * 60e3 + 1; assert.equal(c.verificar('+244923456789', '123456').estado, 410);
  t += 61e3; await c.enviar('+244923456789', '923456789');
  for (let i = 0; i < 4; i++) c.verificar('+244923456789', '000000');
  assert.equal(c.verificar('+244923456789', '000000').estado, 429);
  assert.equal(c.verificar('+244923456789', '123456').estado, 410);
});


async function servidor(env = {}, fetcher) {
  const config = lerConfig({ ETHNOS_CHAVE_CODIGOS: 'k', ETHNOS_CHAVE_JWT: 'j'.repeat(32), ETHNOS_ORIGENS: 'https://a.ao', ...env });
  const srv = createServer(criarApp(config, { db: abrirBase(':memory:'), fetcher, registo: { info() {}, error() {} } }));
  await new Promise(r => srv.listen(0, r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  const jar = {};
  const pedir = async (metodo, caminho, corpo, extra = {}) => {
    const r = await fetch(base + caminho, { method: metodo, headers: { ...(corpo ? { 'Content-Type': 'application/json' } : {}), Cookie: Object.entries(jar).map(([k, v]) => k + '=' + v).join('; '), ...extra }, body: corpo ? JSON.stringify(corpo) : undefined });
    for (const c of r.headers.getSetCookie()) { const [kv] = c.split(';'); const [k, v] = kv.split('='); if (v) jar[k] = v; else delete jar[k]; }
    return { estado: r.status, dados: await r.json(), cab: r.headers };
  };
  return { srv, pedir, jar, fechar: () => srv.close() };
}

test('SMS sai pelo Ombala com o remetente CODESMS', async () => {
  const pedidos = [];
  const fetcher = async (url, init) => { pedidos.push([url, init]); return new Response('{"id":"1"}', { status: 201 }); };
  const s = await servidor({ OMBALA_API_TOKEN: 'tok' }, fetcher);
  try {
    const r = await s.pedir('POST', '/api/v1/codigos', { telefone: '923456789' }, { Origin: 'https://a.ao' });
    assert.equal(r.estado, 200);
    assert.equal(r.cab.get('access-control-allow-origin'), 'https://a.ao');
    const [url, init] = pedidos[0];
    assert.equal(url, 'https://api.useombala.ao/v1/messages');
    assert.equal(init.headers.Authorization, 'Token tok');
    const corpo = JSON.parse(init.body);
    assert.equal(corpo.from, 'CODESMS');
    assert.equal(corpo.to, '923456789');
    assert.equal((await s.pedir('POST', '/v1/codigos', {}, { Origin: 'https://mau.ao' })).estado, 403);
  } finally { s.fechar(); }
});

test('conta, sessão com JWT, bloqueios e inscrição', async () => {
  let codigo;
  const fetcher = async (url, init) => { codigo = JSON.parse(init.body).message.match(/\d{6}/)[0]; return new Response('{}', { status: 201 }); };
  const s = await servidor({ OMBALA_API_TOKEN: 'tok' }, fetcher);
  const { pedir, jar } = s;
  try {
    // Sem sessão: áreas fechadas
    assert.equal((await pedir('GET', '/v1/eu')).estado, 401);
    assert.equal((await pedir('GET', '/v1/cursos/etnografia/aulas/3.2')).estado, 401);
    assert.equal((await pedir('GET', '/v1/admin/inscricoes')).estado, 401);
    // Pedido sem JSON é recusado (CSRF)
    assert.equal((await pedir('POST', '/v1/sessao', null)).estado, 415);
    // Registo com código
    await pedir('POST', '/v1/codigos', { telefone: '923456789' });
    const v = await pedir('POST', '/v1/codigos/verificar', { telefone: '923456789', codigo });
    assert.equal(v.estado, 200);
    assert.equal((await pedir('POST', '/v1/contas', { nome: 'Ana Manuel', senha: 'curta', prova: v.dados.prova })).estado, 400);
    assert.equal((await pedir('POST', '/v1/contas', { nome: 'Ana Manuel', senha: 'mercado-kinaxixi', prova: 'falsa' })).estado, 401);
    const c = await pedir('POST', '/v1/contas', { nome: 'Ana Manuel', senha: 'mercado-kinaxixi', prova: v.dados.prova });
    assert.equal(c.estado, 201);
    assert.ok(jar.ethnos_acesso && jar.ethnos_renovar);
    assert.equal(lerJWT(jar.ethnos_acesso, 'j'.repeat(32), 'acesso').papel, 'aluno');
    assert.equal((await pedir('GET', '/v1/eu')).dados.utilizador.nome, 'Ana Manuel');
    // Número repetido
    assert.equal((await pedir('POST', '/v1/codigos', { telefone: '923456789' })).estado, 409);
    // Aluno não entra na administração nem em aulas sem inscrição confirmada
    assert.equal((await pedir('GET', '/v1/admin/inscricoes')).estado, 403);
    assert.equal((await pedir('GET', '/v1/cursos/etnografia/aulas/3.2')).estado, 403);
    assert.equal((await pedir('POST', '/v1/inscricoes', { curso: 'etnografia', turma: 'fev' })).dados.inscricao.estado, 'pendente');
    assert.equal((await pedir('GET', '/v1/cursos/etnografia/aulas/3.2')).dados.inscricao, 'pendente');
    // JWT adulterado não serve
    const certo = jar.ethnos_acesso;
    const [cab, corpo, ass] = certo.split('.');
    const falso = JSON.parse(Buffer.from(corpo, 'base64url')); falso.papel = 'admin';
    jar.ethnos_acesso = [cab, Buffer.from(JSON.stringify(falso)).toString('base64url'), ass].join('.');
    assert.equal((await pedir('GET', '/v1/eu')).estado, 401);
    // Renovar com o cookie de renovação devolve um JWT novo
    assert.equal((await pedir('POST', '/v1/sessao/renovar', {})).estado, 200);
    assert.equal((await pedir('GET', '/v1/eu')).estado, 200);
    // Sair fecha a sessão no servidor
    const velho = jar.ethnos_acesso;
    await pedir('DELETE', '/v1/sessao', {});
    jar.ethnos_acesso = velho;
    assert.equal((await pedir('GET', '/v1/eu')).estado, 401);
    // Entrar: 5 erros bloqueiam; a mensagem é a mesma exista ou não a conta
    const e1 = await pedir('POST', '/v1/sessao', { identificador: '+244 923 456 789', senha: 'errada' });
    const e2 = await pedir('POST', '/v1/sessao', { identificador: '911111111', senha: 'errada' });
    assert.equal(e1.estado, 401); assert.equal(e1.dados.erro, e2.dados.erro);
    for (let i = 0; i < 3; i++) await pedir('POST', '/v1/sessao', { identificador: '923456789', senha: 'errada' });
    assert.equal((await pedir('POST', '/v1/sessao', { identificador: '923456789', senha: 'errada' })).estado, 423);
    assert.equal((await pedir('POST', '/v1/sessao', { identificador: '923456789', senha: 'mercado-kinaxixi' })).estado, 423);
  } finally { s.fechar(); }
});

test('recuperar a palavra-passe fecha as outras sessões', async () => {
  let codigo;
  const fetcher = async (url, init) => { codigo = JSON.parse(init.body).message.match(/\d{6}/)[0]; return new Response('{}', { status: 201 }); };
  const s = await servidor({ OMBALA_API_TOKEN: 'tok', ETHNOS_INSCRICAO_AUTOMATICA: '1' }, fetcher);
  const { pedir, jar } = s;
  try {
    await pedir('POST', '/v1/codigos', { telefone: '923000111' });
    const v = await pedir('POST', '/v1/codigos/verificar', { telefone: '923000111', codigo });
    await pedir('POST', '/v1/contas', { nome: 'Rui Costa', senha: 'senha-muito-longa', prova: v.dados.prova, manter: true });
    await pedir('POST', '/v1/inscricoes', { curso: 'etnografia' });
    const aula = await pedir('GET', '/v1/cursos/etnografia/aulas/3.2');
    assert.equal(aula.estado, 200);
    assert.match(aula.dados.aula.video, /^\/assets\/videos\/.+\.mp4$/);
    const antigo = jar.ethnos_acesso;
    codigo = null;
    assert.equal((await pedir('POST', '/v1/codigos', { telefone: '944000000', finalidade: 'recuperar' })).estado, 200);
    assert.equal(codigo, null); // conta inexistente: mesma resposta, nenhum SMS
    await new Promise(r => setTimeout(r, 5));
    await pedir('POST', '/v1/codigos', { telefone: '923000111', finalidade: 'recuperar' });
    const p = await pedir('POST', '/v1/codigos/verificar', { telefone: '923000111', codigo, finalidade: 'recuperar' });
    assert.equal((await pedir('POST', '/v1/recuperar', { prova: v.dados.prova, senha: 'outra-senha-longa' })).estado, 401);
    assert.equal((await pedir('POST', '/v1/recuperar', { prova: p.dados.prova, senha: 'outra-senha-longa' })).estado, 200);
    jar.ethnos_acesso = antigo;
    assert.equal((await pedir('GET', '/v1/eu')).estado, 401);
    assert.equal((await pedir('POST', '/v1/sessao', { identificador: '923000111', senha: 'outra-senha-longa' })).estado, 200);
  } finally { s.fechar(); }
});

test('administração: palavra-passe, código por SMS e decisão da inscrição', async () => {
  let codigo;
  const fetcher = async (url, init) => { codigo = JSON.parse(init.body).message.match(/\d{6}/)[0]; return new Response('{}', { status: 201 }); };
  const config = lerConfig({ ETHNOS_CHAVE_CODIGOS: 'k', ETHNOS_CHAVE_JWT: 'j'.repeat(32), OMBALA_API_TOKEN: 'tok', ETHNOS_ADMIN_SMS: '1' });
  const db = abrirBase(':memory:');
  const { cifrarSenha } = await import('../src/seguranca.js');
  db.prepare("INSERT INTO utilizadores (nome, telefone, email, senha, papel, criado) VALUES ('Sílvia Neto', '+244911000000', 'silvia@ethnos.ao', ?, 'admin', 0)").run(await cifrarSenha('trabalho-2027-seguro'));
  const srv = createServer(criarApp(config, { db, fetcher, registo: { info() {}, error() {} } }));
  await new Promise(r => srv.listen(0, r));
  const base = 'http://127.0.0.1:' + srv.address().port, jar = {};
  const pedir = async (m, c, corpo) => {
    const r = await fetch(base + c, { method: m, headers: { 'Content-Type': 'application/json', Cookie: Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ') }, body: corpo ? JSON.stringify(corpo) : undefined });
    for (const x of r.headers.getSetCookie()) { const [kv] = x.split(';'); const [k, v] = kv.split('='); if (v) jar[k] = v; else delete jar[k]; }
    return { estado: r.status, dados: await r.json() };
  };
  try {
    // Entrada normal do admin não abre a administração (falta o código)
    assert.equal((await pedir('POST', '/v1/sessao', { identificador: 'silvia@ethnos.ao', senha: 'trabalho-2027-seguro' })).estado, 200);
    assert.equal((await pedir('GET', '/v1/admin/inscricoes')).estado, 401);
    const a = await pedir('POST', '/v1/admin/sessao', { identificador: 'silvia@ethnos.ao', senha: 'trabalho-2027-seguro' });
    assert.equal(a.dados.codigo, true);
    assert.equal((await pedir('POST', '/v1/admin/sessao/codigo', { desafio: a.dados.desafio, codigo: '000000' })).estado, 401);
    assert.equal((await pedir('POST', '/v1/admin/sessao/codigo', { desafio: a.dados.desafio, codigo })).estado, 200);
    assert.equal((await pedir('GET', '/v1/admin/inscricoes')).estado, 200);
  } finally { srv.close(); }
});

test('administração sem código por SMS (ETHNOS_ADMIN_SMS=0)', async () => {
  let sms = 0;
  const fetcher = async () => { sms++; return new Response('{}', { status: 201 }); };
  const config = lerConfig({ ETHNOS_CHAVE_CODIGOS: 'k', ETHNOS_CHAVE_JWT: 'j'.repeat(32), OMBALA_API_TOKEN: 'tok', ETHNOS_ADMIN_SMS: '0' });
  const db = abrirBase(':memory:');
  const { cifrarSenha } = await import('../src/seguranca.js');
  db.prepare("INSERT INTO utilizadores (nome, telefone, email, senha, papel, criado) VALUES ('Sílvia Neto', '+244911000000', 'silvia@ethnos.ao', ?, 'admin', 0)").run(await cifrarSenha('trabalho-2027-seguro'));
  db.prepare("INSERT INTO utilizadores (nome, telefone, email, senha, papel, criado) VALUES ('Aluna', '+244911000001', 'aluna@ethnos.ao', ?, 'aluno', 0)").run(await cifrarSenha('trabalho-2027-seguro'));
  const srv = createServer(criarApp(config, { db, fetcher, registo: { info() {}, error() {} } }));
  await new Promise(r => srv.listen(0, r));
  const base = 'http://127.0.0.1:' + srv.address().port, jar = {};
  const pedir = async (m, c, corpo) => {
    const r = await fetch(base + c, { method: m, headers: { 'Content-Type': 'application/json', Cookie: Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ') }, body: corpo ? JSON.stringify(corpo) : undefined });
    for (const x of r.headers.getSetCookie()) { const [kv] = x.split(';'); const [k, v] = kv.split('='); if (v) jar[k] = v; else delete jar[k]; }
    return { estado: r.status, dados: await r.json() };
  };
  try {
    assert.equal((await pedir('POST', '/v1/admin/sessao', { identificador: 'silvia@ethnos.ao', senha: 'errada-errada' })).estado, 401);
    assert.equal((await pedir('POST', '/v1/admin/sessao', { identificador: 'aluna@ethnos.ao', senha: 'trabalho-2027-seguro' })).estado, 403);
    const a = await pedir('POST', '/v1/admin/sessao', { identificador: 'silvia@ethnos.ao', senha: 'trabalho-2027-seguro' });
    assert.equal(a.estado, 200); assert.equal(a.dados.utilizador.admin, true);
    assert.equal((await pedir('GET', '/v1/admin/inscricoes')).estado, 200);
    assert.equal(sms, 0);
  } finally { srv.close(); }
});

test('tecto global de SMS', async () => {
  const { TECTO_HORA } = await import('../src/codigos.js');
  let n = 0;
  const c = new Codigos({ chave: 'k', sms: async () => { n++; return { ok: true }; } });
  for (let i = 0; i < TECTO_HORA; i++) await c.enviar('+24492' + String(1000000 + i), '92' + String(1000000 + i));
  const r = await c.enviar('+244939999999', '939999999');
  assert.equal(r.estado, 503); assert.equal(n, TECTO_HORA);
});

test('tecto de SMS: pedidos em simultâneo e reinício', async () => {
  const { TECTO_HORA } = await import('../src/codigos.js');
  const db = abrirBase(':memory:');
  let n = 0;
  const lento = async () => { n++; await new Promise(r => setTimeout(r, 20)); return { ok: true }; };
  const c = new Codigos({ chave: 'k', sms: lento, db });
  await Promise.all(Array.from({ length: TECTO_HORA + 10 }, (_, i) => c.enviar('+24493' + String(1000000 + i), '93' + String(1000000 + i))));
  assert.equal(n, TECTO_HORA);
  const outro = new Codigos({ chave: 'k', sms: lento, db });
  assert.equal((await outro.enviar('+244949999999', '949999999')).estado, 503);
});

import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { criarApp } from '../src/app.js';
import { Codigos } from '../src/codigos.js';
import { lerConfig } from '../src/config.js';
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

test('HTTP: envia pelo Ombala com o remetente CODESMS', async () => {
  const pedidos = [];
  const fetcher = async (url, init) => { pedidos.push([url, init]); return new Response('{"id":"1"}', { status: 201 }); };
  const config = lerConfig({ OMBALA_API_TOKEN: 'tok', ETHNOS_CHAVE_CODIGOS: 'k', ETHNOS_ORIGENS: 'https://a.ao' });
  const srv = createServer(criarApp(config, { fetcher, registo: { info() {}, error() {} } }));
  await new Promise(r => srv.listen(0, r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  try {
    const r = await fetch(base + '/api/v1/codigos', { method: 'POST', headers: { Origin: 'https://a.ao', 'Content-Type': 'application/json' }, body: JSON.stringify({ telefone: '923456789' }) });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('access-control-allow-origin'), 'https://a.ao');
    const [url, init] = pedidos[0];
    assert.equal(url, 'https://api.useombala.ao/v1/messages');
    assert.equal(init.headers.Authorization, 'Token tok');
    const corpo = JSON.parse(init.body);
    assert.equal(corpo.from, 'CODESMS');
    assert.equal(corpo.to, '923456789');
    const codigo = corpo.message.match(/\d{6}/)[0];
    const v = await fetch(base + '/v1/codigos/verificar', { method: 'POST', body: JSON.stringify({ telefone: '+244923456789', codigo }) });
    assert.equal(v.status, 200);
    assert.equal((await fetch(base + '/v1/codigos', { method: 'POST', headers: { Origin: 'https://mau.ao' }, body: '{}' })).status, 403);
    assert.equal((await fetch(base + '/saude')).status, 200);
  } finally { srv.close(); }
});

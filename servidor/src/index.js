import { createServer } from 'node:http';
import { criarApp } from './app.js';
import { lerConfig } from './config.js';
import { abrirBase } from './db.js';

const config = lerConfig();
const db = abrirBase(config.base);
const servidor = createServer(criarApp(config, { db }));
servidor.listen(config.porta, () => {
  console.info(`ethnos-servidor na porta ${config.porta} · SMS ${config.simularSms ? 'simulado' : config.ombala.token ? 'Ombala' : 'desligado'} · remetente ${config.ombala.remetente}`);
});
for (const sinal of ['SIGTERM', 'SIGINT']) process.on(sinal, () => servidor.close(() => { db.close(); process.exit(0); }));

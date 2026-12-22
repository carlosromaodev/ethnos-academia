import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Base de dados SQLite num único ficheiro (volume próprio no Docker).
export function abrirBase(caminho) {
  if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
  const db = new DatabaseSync(caminho);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS utilizadores (
      id INTEGER PRIMARY KEY,
      nome TEXT NOT NULL,
      telefone TEXT UNIQUE,
      email TEXT UNIQUE,
      senha TEXT NOT NULL,
      papel TEXT NOT NULL DEFAULT 'aluno' CHECK (papel IN ('aluno','educador','admin')),
      falhas INTEGER NOT NULL DEFAULT 0,
      bloqueado_ate INTEGER NOT NULL DEFAULT 0,
      criado INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      id TEXT PRIMARY KEY,
      utilizador INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
      renovar TEXT NOT NULL,
      expira INTEGER NOT NULL,
      manter INTEGER NOT NULL DEFAULT 0,
      revogada INTEGER NOT NULL DEFAULT 0,
      criada INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessoes_utilizador ON sessoes(utilizador);
    CREATE TABLE IF NOT EXISTS inscricoes (
      id INTEGER PRIMARY KEY,
      utilizador INTEGER NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
      curso TEXT NOT NULL,
      turma TEXT,
      metodo TEXT,
      estado TEXT NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente','confirmada','recusada')),
      motivo TEXT,
      decidido_por INTEGER REFERENCES utilizadores(id),
      decidido_em INTEGER,
      criada INTEGER NOT NULL,
      UNIQUE (utilizador, curso)
    );
    CREATE TABLE IF NOT EXISTS registo (
      id INTEGER PRIMARY KEY,
      quem INTEGER,
      accao TEXT NOT NULL,
      alvo TEXT,
      quando INTEGER NOT NULL
    );
  `);
  return db;
}

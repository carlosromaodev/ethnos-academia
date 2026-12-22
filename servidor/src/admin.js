// Ferramenta da equipa, corre dentro do contentor:
//   docker compose exec api node src/admin.js criar-admin "Nome Apelido" 923456789
//     (a palavra-passe vem da variável NOVA_SENHA)
//   docker compose exec api node src/admin.js criar "Nome" 923456789 aluno [email]
//     (conta de qualquer papel: aluno, educador ou admin; palavra-passe em NOVA_SENHA)
//   docker compose exec api node src/admin.js papel 923456789 educador
//   docker compose exec api node src/admin.js confirmar 923456789 etnografia
import { lerConfig } from './config.js';
import { abrirBase } from './db.js';
import { cifrarSenha } from './seguranca.js';
import { normalizarTelefone } from './telefone.js';

const [cmd, a, b] = process.argv.slice(2);
const db = abrirBase(lerConfig().base);
const tel = x => { const n = normalizarTelefone(x); if (!n) { console.error('Número inválido.'); process.exit(1); } return n.telefone; };

if (cmd === 'criar-admin') {
  const senha = process.env.NOVA_SENHA || '';
  if (senha.length < 12) { console.error('Defina NOVA_SENHA com 12 caracteres ou mais.'); process.exit(1); }
  db.prepare("INSERT INTO utilizadores (nome, telefone, senha, papel, criado) VALUES (?, ?, ?, 'admin', ?)").run(a, tel(b), await cifrarSenha(senha), Date.now());
  console.log('Administrador criado.');
} else if (cmd === 'criar') {
  const [, , , , , papel = 'aluno', mail = null] = process.argv;
  const senha = process.env.NOVA_SENHA || '';
  if (senha.length < 12) { console.error('Defina NOVA_SENHA com 12 caracteres ou mais.'); process.exit(1); }
  if (!['aluno', 'educador', 'admin'].includes(papel)) { console.error('Papel: aluno, educador ou admin.'); process.exit(1); }
  db.prepare('INSERT INTO utilizadores (nome, telefone, email, senha, papel, criado) VALUES (?, ?, ?, ?, ?, ?)').run(a, tel(b), mail ? mail.trim().toLowerCase() : null, await cifrarSenha(senha), papel, Date.now());
  console.log('Conta criada (' + papel + ').');
} else if (cmd === 'papel') {
  if (!['aluno', 'educador', 'admin'].includes(b)) { console.error('Papel: aluno, educador ou admin.'); process.exit(1); }
  console.log(db.prepare('UPDATE utilizadores SET papel = ? WHERE telefone = ?').run(b, tel(a)).changes ? 'Papel mudado.' : 'Conta não encontrada.');
} else if (cmd === 'confirmar') {
  const u = db.prepare('SELECT id FROM utilizadores WHERE telefone = ?').get(tel(a));
  if (!u) { console.error('Conta não encontrada.'); process.exit(1); }
  db.prepare("INSERT INTO inscricoes (utilizador, curso, estado, criada) VALUES (?, ?, 'confirmada', ?) ON CONFLICT(utilizador, curso) DO UPDATE SET estado = 'confirmada'").run(u.id, b, Date.now());
  console.log('Inscrição confirmada.');
} else {
  console.log('Comandos: criar "Nome" telefone papel [email] · criar-admin "Nome" telefone · papel telefone papel · confirmar telefone curso');
}

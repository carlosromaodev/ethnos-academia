# Servidor da ETHNOS

Backend em Node.js 22, sem dependências externas: `node:http`, `node:crypto` e `node:sqlite` (um ficheiro de base de dados num volume próprio).

- **Contas e sessão.** Palavras-passe com scrypt. A sessão é um **JWT HS256 de 15 minutos** num cookie `HttpOnly; Secure; SameSite=Lax`, com um segundo cookie de renovação (rodado a cada uso e guardado só como hash). Sair, ou mudar a palavra-passe, fecha a sessão no servidor: cada pedido confirma que a sessão continua aberta.
- **SMS.** Códigos de 6 algarismos pelo **Ombala**, com a integração do uorconnect (`POST https://api.useombala.ao/v1/messages`, `Authorization: Token …`). Remetente **CODESMS**.
- **Acesso.** Papéis `aluno`, `educador` e `admin`. Aulas só com inscrição **confirmada**. A administração pede palavra-passe **e** código por SMS, e fecha após 30 minutos sem uso.
- **Protecções.** 5 tentativas erradas fecham a entrada 15 minutos, com a mesma resposta exista ou não a conta; 300 pedidos por minuto por IP do aluno (lido do cabeçalho da Vercel), e um tecto global de SMS por hora e por dia (`ETHNOS_SMS_POR_HORA`, `ETHNOS_SMS_POR_DIA`) para um abuso não gastar os créditos; só JSON nos pedidos que mudam dados (contra CSRF); só as origens de `ETHNOS_ORIGENS`; registo de quem fez o quê.

## API (`/api/v1/…`, também sem `/api`)

| Pedido | Quem | O quê |
|---|---|---|
| `GET /saude` | todos | Estado e remetente |
| `POST /v1/codigos` `{telefone, finalidade}` | todos | Envia código (`registo` ou `recuperar`) |
| `POST /v1/codigos/verificar` `{telefone, codigo, finalidade}` | todos | Devolve uma prova válida 15 min |
| `POST /v1/contas` `{nome, senha, prova, email?}` | todos | Cria conta de aluno e abre sessão |
| `POST /v1/sessao` `{identificador, senha, manter?}` | todos | Entrar (e-mail ou telemóvel) |
| `POST /v1/sessao/renovar` · `DELETE /v1/sessao` | sessão | Renovar · sair |
| `POST /v1/recuperar` `{prova, senha}` | todos | Nova palavra-passe; fecha as outras sessões |
| `GET /v1/eu` | sessão | Utilizador e inscrições |
| `GET /v1/cursos` | todos | Cursos, com vídeo de apresentação |
| `GET /v1/cursos/:curso/aulas/:aula` | inscrito | Aula com o endereço do vídeo |
| `POST /v1/inscricoes` `{curso, turma, metodo}` | sessão | Pedido de inscrição (fica «pendente») |
| `POST /v1/admin/sessao` → `POST /v1/admin/sessao/codigo` | equipa | Palavra-passe, depois código |
| `GET /v1/admin/inscricoes` · `POST /v1/admin/inscricoes/:id` `{decisao, motivo}` | admin | Confirmar ou recusar |

Os vídeos das aulas são, por agora, vídeos públicos de ensaio (Blender Foundation e Google) em `src/catalogo.js`.

## Local

```bash
cd servidor
npm test
ETHNOS_CHAVE_CODIGOS=teste ETHNOS_CHAVE_JWT=$(openssl rand -hex 32) ETHNOS_SMS_SIMULAR=1 ETHNOS_BASE=./dados/ethnos.db npm start
```

## VPS, sem mexer no que lá está

O projecto Docker chama-se `ethnos` e tem contentor, volume e rede próprios. A API escuta só em `127.0.0.1:3340` (mudar em `deploy/docker-compose.yml` se a porta estiver ocupada).

```bash
git clone -b claude/project-thread-o6wct5 https://github.com/carlosromaodev/ethnos-academia /opt/ethnos
cd /opt/ethnos/servidor && cp .env.example .env && chmod 600 .env   # preencher chaves e token
cd deploy && docker compose -p ethnos up -d --build
docker compose -p ethnos exec api node src/admin.js     # ver comandos (criar-admin, papel, confirmar)
curl -s http://127.0.0.1:3340/saude
```

HTTPS: acrescentar o bloco de `deploy/Caddyfile` ao proxy que já existe e recarregar (sem reiniciar os outros sites). Depois, na Vercel, o `vercel.json` encaminha `/api/v1/*` para esse domínio, e os cookies ficam no domínio da Academia.

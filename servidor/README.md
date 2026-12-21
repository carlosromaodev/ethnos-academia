# Servidor da ETHNOS

Backend em Node.js 22, sem dependências. Primeira função: códigos de confirmação por SMS através do **Ombala**, com a mesma integração do uorconnect (`POST https://api.useombala.ao/v1/messages`, cabeçalho `Authorization: Token …`). O remetente é **CODESMS**.

## API

| Pedido | Corpo | Resposta |
|---|---|---|
| `GET /saude` | | `{ ok, sms, remetente }` |
| `POST /v1/codigos` | `{ telefone, finalidade? }` (`registo`, `entrada`, `recuperar`) | `{ ok, telefone, validade: 300, reenvio: 60 }` |
| `POST /v1/codigos/verificar` | `{ telefone, codigo, finalidade? }` | `{ ok, telefone }` ou erro 401/410/429 |

Os caminhos também respondem com o prefixo `/api`. Regras: números angolanos (9 algarismos começados por 9, com ou sem +244); código de 6 algarismos guardado só como HMAC; validade 5 minutos; 5 tentativas; reenvio após 60 s; 5 SMS por número por hora; 30 pedidos por minuto por IP; só aceita as origens de `ETHNOS_ORIGENS`.

Os códigos pendentes ficam em memória: um reinício invalida os que estiverem a meio. Quando houver contas, passam para a base de dados.

## Local

```bash
cd servidor
npm test
ETHNOS_CHAVE_CODIGOS=teste ETHNOS_SMS_SIMULAR=1 npm start
```

## VPS

Requisitos: Docker com Compose e um subdomínio (por exemplo `api.ethnos.ao`) a apontar para o IP da VPS. Portas 80 e 443 livres; se a VPS já tem um Caddy (como a do uorconnect), acrescentar o bloco de `deploy/Caddyfile` ao existente e subir só o serviço `api`.

```bash
git clone https://github.com/carlosromaodev/ethnos-academia /opt/ethnos && cd /opt/ethnos/servidor
cp .env.example .env    # preencher OMBALA_API_TOKEN e ETHNOS_CHAVE_CODIGOS (openssl rand -hex 32)
cd deploy && ETHNOS_API_DOMINIO=api.ethnos.ao docker compose up -d --build
curl https://api.ethnos.ao/saude
```

Depois acrescentar o domínio da API ao `connect-src` do `vercel.json`, para a Academia o poder chamar.

// Cliente do Ombala (https://api.useombala.ao), copiado da integração do uorconnect.
// Autenticação: cabeçalho "Authorization: Token <OMBALA_API_TOKEN>".
export class Ombala {
  constructor({ baseUrl, token, remetente }, fetcher = globalThis.fetch) {
    this.baseUrl = baseUrl;
    this.token = token;
    this.remetente = remetente;
    this.fetch = fetcher;
  }

  get configurado() {
    return Boolean(this.token);
  }

  enviar({ para, mensagem, de = this.remetente, agendar }) {
    return this.pedido('/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: mensagem, from: de, to: para, ...(agendar ? { schedule: agendar } : {}) }),
    });
  }

  creditos() {
    return this.pedido('/v1/credits');
  }

  remetentesAprovados() {
    return this.pedido('/v1/senders/approved');
  }

  async pedido(caminho, init = {}) {
    if (!this.configurado) return { ok: false, status: 0, dados: { message: 'OMBALA_API_TOKEN não configurado.' } };
    try {
      const resposta = await this.fetch(this.baseUrl + caminho, {
        ...init,
        headers: { Authorization: 'Token ' + this.token, ...(init.headers || {}) },
        signal: AbortSignal.timeout(15000),
      });
      const texto = await resposta.text();
      let dados = null;
      if (texto) try { dados = JSON.parse(texto); } catch { dados = texto; }
      return { ok: resposta.ok, status: resposta.status, dados };
    } catch (erro) {
      return { ok: false, status: 0, dados: { message: erro?.message || 'Falha de rede ao comunicar com o Ombala' } };
    }
  }
}

import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

// Códigos de confirmação de seis algarismos, enviados por SMS.
// Guardam-se só como HMAC, expiram em 5 minutos e aceitam 5 tentativas.
export const VALIDADE_MS = 5 * 60 * 1000;
export const REENVIO_MS = 60 * 1000;
export const TENTATIVAS = 5;
export const ENVIOS_POR_HORA = 5;
// Tecto global de SMS, para um abuso com muitos números não gastar os créditos.
export const TECTO_HORA = Number(process.env.ETHNOS_SMS_POR_HORA || 30);
export const TECTO_DIA = Number(process.env.ETHNOS_SMS_POR_DIA || 150);
const FINALIDADES = { registo: 'confirmar a sua conta', entrada: 'entrar', recuperar: 'recuperar a palavra-passe' };

export class Codigos {
  constructor({ chave, sms, agora = () => Date.now(), gerar = () => String(randomInt(0, 1e6)).padStart(6, '0') }) {
    if (!chave) throw new Error('ETHNOS_CHAVE_CODIGOS em falta.');
    this.chave = chave;
    this.sms = sms;
    this.agora = agora;
    this.gerar = gerar;
    this.pendentes = new Map(); // telefone|finalidade → { hash, expira, tentativas }
    this.envios = new Map();    // telefone → [instantes]
    this.todos = [];             // instantes de todos os SMS das últimas 24 h
  }

  hash(telefone, finalidade, codigo) {
    return createHmac('sha256', this.chave).update(telefone + '|' + finalidade + '|' + codigo).digest();
  }

  limpar() {
    const t = this.agora();
    for (const [k, v] of this.pendentes) if (v.expira <= t) this.pendentes.delete(k);
    for (const [k, v] of this.envios) {
      const recentes = v.filter(x => t - x < 3600e3);
      if (recentes.length) this.envios.set(k, recentes); else this.envios.delete(k);
    }
  }

  async enviar(telefone, destino, finalidade = 'registo') {
    if (!FINALIDADES[finalidade]) return { ok: false, estado: 400, erro: 'Finalidade desconhecida.' };
    this.limpar();
    const t = this.agora();
    const historico = this.envios.get(telefone + '|' + finalidade) || [];
    const ultimo = historico[historico.length - 1];
    if (ultimo !== undefined && t - ultimo < REENVIO_MS) {
      return { ok: false, estado: 429, erro: 'Aguarde antes de pedir outro código.', esperar: Math.ceil((REENVIO_MS - (t - ultimo)) / 1000) };
    }
    this.todos = this.todos.filter(x => t - x < 86400e3);
    if (this.todos.length >= TECTO_DIA || this.todos.filter(x => t - x < 3600e3).length >= TECTO_HORA) {
      return { ok: false, estado: 503, erro: 'O envio de códigos está em pausa. Tente dentro de uma hora.' };
    }
    if (historico.length >= ENVIOS_POR_HORA) return { ok: false, estado: 429, erro: 'Demasiados pedidos. Tente mais tarde.', esperar: 3600 };
    const codigo = this.gerar();
    const mensagem = `ETHNOS: o seu código para ${FINALIDADES[finalidade]} é ${codigo}. Válido por 5 minutos. Não o partilhe.`;
    const envio = await this.sms(destino, mensagem, codigo);
    if (!envio.ok) return { ok: false, estado: 502, erro: 'Não foi possível enviar o SMS. Tente de novo.' };
    this.pendentes.set(telefone + '|' + finalidade, { hash: this.hash(telefone, finalidade, codigo), expira: t + VALIDADE_MS, tentativas: 0 });
    this.envios.set(telefone + '|' + finalidade, [...historico, t]);
    this.todos.push(t);
    return { ok: true, validade: VALIDADE_MS / 1000, reenvio: REENVIO_MS / 1000 };
  }

  verificar(telefone, codigo, finalidade = 'registo') {
    this.limpar();
    const chave = telefone + '|' + finalidade;
    const pendente = this.pendentes.get(chave);
    if (!pendente) return { ok: false, estado: 410, erro: 'O código expirou. Peça um novo.' };
    if (!/^\d{6}$/.test(String(codigo || ''))) return { ok: false, estado: 400, erro: 'O código tem seis algarismos.' };
    pendente.tentativas += 1;
    if (timingSafeEqual(pendente.hash, this.hash(telefone, finalidade, String(codigo)))) {
      this.pendentes.delete(chave);
      return { ok: true };
    }
    if (pendente.tentativas >= TENTATIVAS) {
      this.pendentes.delete(chave);
      return { ok: false, estado: 429, erro: 'Demasiadas tentativas. Peça um novo código.' };
    }
    return { ok: false, estado: 401, erro: 'Código incorrecto.', restantes: TENTATIVAS - pendente.tentativas };
  }
}

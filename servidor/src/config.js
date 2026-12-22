// Configuração lida do ambiente. Nenhum segredo fica no repositório.
export function lerConfig(env = process.env) {
  const origens = (env.ETHNOS_ORIGENS || 'https://ethnos-academia.vercel.app')
    .split(',').map(o => o.trim()).filter(Boolean);
  const remetente = (env.OMBALA_SMS_DEFAULT_SENDER || 'CODESMS').trim();
  if (remetente.length < 3 || remetente.length > 16) throw new Error('OMBALA_SMS_DEFAULT_SENDER deve ter entre 3 e 16 caracteres.');
  return {
    porta: Number(env.PORT || 3333),
    origens,
    base: env.ETHNOS_BASE || './dados/ethnos.db',
    ombala: {
      baseUrl: (env.OMBALA_API_BASE_URL || 'https://api.useombala.ao').replace(/\/$/, ''),
      token: env.OMBALA_API_TOKEN?.trim() || '',
      remetente,
    },
    chaveCodigos: env.ETHNOS_CHAVE_CODIGOS || '',
    chaveJWT: env.ETHNOS_CHAVE_JWT || '',
    simularSms: env.ETHNOS_SMS_SIMULAR === '1',
    inscricaoAutomatica: env.ETHNOS_INSCRICAO_AUTOMATICA === '1',
    // Código por SMS na entrada da administração (ligado salvo ETHNOS_ADMIN_SMS=0).
    // Na VPS está a 0 a pedido do dono (22/12/2026).
    adminSms: env.ETHNOS_ADMIN_SMS !== '0',
    confiarProxy: env.ETHNOS_CONFIAR_PROXY !== '0',
  };
}

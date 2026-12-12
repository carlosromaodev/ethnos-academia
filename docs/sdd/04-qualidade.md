# 4 · Qualidade, segurança e continuidade

Metas propostas para homologação. Registar ambiente, amostra, resultados e excepções. Referências de verificação [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) nível 2 como alvo e [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Fixar versão da lista de controlos por entrega, com responsável, prova e justificação dos itens inaplicáveis.

## Controlos e provas

| Risco | Controlo exigido | Verificação mínima |
|---|---|---|
| Apropriação de conta | Hash adaptativo Argon2id calibrado, códigos de uso único com prazo e limite de tentativas, travagem progressiva, MFA obrigatório para equipa e educadores privilegiados. Recuperação com aviso e revogação de sessões. | Código usado ou expirado falha. Alterar contacto exige nova verificação. Verificar recuperação de MFA com revisão de identidade. |
| Sessão indevida | TLS, HSTS após validação dos domínios, cookies Secure, HttpOnly e SameSite adequados, rotação na entrada e elevação, expiração absoluta e por inactividade, protecção CSRF e origens explícitas. | Encerrar sessão corta acesso. Não persistir segredo no armazenamento local. Isolar rascunhos por conta e limpar dados locais ao sair com aviso de pendências. |
| Exposição entre alunos | Negação por defeito no servidor por acção, proprietário, turma, concessão e validade. Filtrar campos de saída. | Testar dois alunos, duas turmas e dois docentes. Negar acesso directo a notas, conversas, comprovativos e segmentos alheios. |
| Entrada e anexos inseguros | Consultas parametrizadas, validação por esquema, codificação de saída, política de conteúdo restrita. Limitar tamanho, formato real e quota, remover metadados de fotos, quarentena e verificação de ficheiros antes da distribuição. | Rejeitar ficheiro inválido. Não executar anexos na origem da aplicação. Renderizar comentários como texto seguro. |
| Fraude e repetição | Operador autorizado, comparação dos dados no servidor, autenticidade dos eventos conforme contrato, deduplicação e conciliação. Nunca guardar PIN, CVV ou dados completos do cartão. | Evento inválido ou duplicado não concede novo acesso. Relatório de diferenças reconciliado. |
| Fuga de dados | Encriptação em trânsito e repouso, segredos fora do código, rotação e separação de ambientes. Minimizar telemetria e controlar exportações temporárias. | Procurar segredos na compilação e nos registos. Excluir tokens, links privados, conteúdo de mensagens e dados financeiros dos registos. |
| Abuso interno | Menor privilégio, revisão periódica de concessões, auditoria de actor, âmbito, acção, data, motivo e resultado. Preservar prova com acesso segregado. | Revogar utilizador privilegiado e provar perda imediata do acesso administrativo. Conferir dupla aprovação de excepções. |
| Dependências e disponibilidade | Versões fixadas, análise de dependências, inventário de componentes, actualizações testadas, limites por operação e conta, processos sem privilégios e monitorização. | Bloquear entrega com vulnerabilidade crítica aberta ou risco elevado sem resolução. Ensaiar saturação e retorno de versão. |

## Experiência mensurável

- Início do vídeo em até 5 segundos no percentil 95 a 2 Mbps estáveis. Testar pelo menos 30 arranques por perfil, rede degradada, regresso de ligação e troca de qualidade em Android e iOS reais. Medir em redes angolanas e telemóvel de gama baixa. Meta de pausas abaixo de 2% do tempo reproduzido em rede estável.
- Guardar progresso pelo menos de 10 em 10 segundos e também em pausa ou mudança de aula. Tolerância de 10 segundos com servidor acessível ou fila local intacta. Informar quando uma perda do dispositivo sem sincronização impede recuperar dados.
- API de leitura com p95 até 500 ms e erros internos abaixo de 1% em ensaio inicial de 50 utilizadores simultâneos durante 30 minutos. Hipótese de engenharia, não previsão. Repetir ao dobro do pico medido. Medir dependências externas separadamente.
- Validar a 320 pixels CSS, com ampliação, teclado, leitor de ecrã e movimento reduzido. Foco visível, erros ligados a campos, contraste, alvos tácteis, legendas e alternativa para informação visual. Permitir cancelar avanço automático e prolongar limites ajustáveis. Testar compra e estudo completos.
- Disponibilidade proposta de 99,9% mensal medida do exterior. Alertar sobre indisponibilidade, recusas anómalas, fila envelhecida, pagamentos sem direito, aulas indisponíveis, falhas de reunião e atraso de backups. Medir também conclusão da compra e tempo até à primeira aula sem recolher conteúdo privado.

## Operação

Cópia diária da VPS mais cópia base PostgreSQL e arquivo contínuo de WAL cifrado fora da VPS, credenciais separadas e política de retenção aprovada. Guardar originais e metadados de media com cópia independente. Ensaio mensal isolado de restauro. Metas propostas para banco de produção de até 15 minutos de perda e 2 horas para recuperar. Medir, comparar totais, reconciliar com o operador e reprocessar tarefas de forma idempotente antes de reabrir vendas.

Em incidente, nomear coordenador, registar hora e alcance, conter impacto, preservar prova, suspender integração comprometida, rodar segredos e activar avaliação jurídica imediata. Manter canal de informação ao aluno. Recuperar a partir de versão verificada, validar integridade e documentar causa e prevenção. Prazos legais seguem o registo por mercado do capítulo 7.

Publicar artefacto reproduzível de integração contínua. Migrar por expansão compatível, verificação e remoção posterior. Antes da mudança guardar ponto de recuperação. Se falharem entrada, pagamento, matrícula ou reprodução, interromper novas vendas e voltar à aplicação anterior compatível. Nunca repor cegamente um banco antigo sobre compras recentes.

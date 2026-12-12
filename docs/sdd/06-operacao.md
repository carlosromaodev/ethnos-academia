# 6 · Administração, educadores e validação do protótipo móvel

Acordado após revisão da primeira base. Há três áreas independentes sobre os mesmos registos. O administrador inicial acumula explicitamente editor e equipa pedagógica. O educador pode existir sem acesso. O desenho móvel é uma referência funcional. Não constitui uma ordem de implementação visual.

## Ciclo de vida do educador

**E01 · Associar sem criar credenciais.** Ao enviar vídeo, o administrador escolhe um perfil existente, cria um perfil no próprio fluxo ou selecciona autoria institucional. Guardar rascunho e identificador do envio durante a criação. Pedir apenas nome de apresentação, especialidade opcional, biografia e foto opcionais e prova privada de autorização para uso público. Sugerir possíveis duplicados sem fundir homónimos. Contacto só é necessário para convite. Não criar senha, enviar convite automático ou atribuir administração. Permitir educadores diferentes por aula e vários por curso. Mostrar autoria herdada do curso apenas quando explicitamente definida. Uma mudança de autoria não transfere permissões.

**E02 · Convite e acesso.** Administrador indica contacto privado, objectos atribuídos e permissões. Convite de uso único com validade proposta de 48 horas, armazenado como hash, revogável e substituído a cada reenvio. Exigir verificação do destinatário, autenticação e aceitação. Se já for aluno, ligar a mesma conta após verificação, sem perder o histórico. Bloquear ligação concorrente ou conta já associada a outro perfil e abrir revisão humana. Nunca associar apenas por nome. A transacção liga a conta e activa apenas as concessões aprovadas. Permitir alternar área sem misturar privilégios.

**E03 · Espaço pedagógico.** Painel próprio com cursos atribuídos, estado editorial, agenda, dúvidas, trabalhos por corrigir, progresso necessário e avisos. Com permissão específica criar propostas, enviar vídeos e materiais, rever processamento, definir programa, exercícios e critérios, submeter à revisão e responder a devoluções. Por turma, publicar avisos, responder, moderar, dar feedback privado, corrigir com rubrica e registar presença quando aplicável. Configurar disponibilidade de mentoria se activo. Sem acesso a pagamentos, notas pessoais, contactos privados, exportação geral ou turmas de colegas. Sem permissão de publicar pelo simples facto de ser autor.

**E04 · Saída.** Suspender concessões de imediato, invalidar sessões privilegiadas, retirar acesso a ficheiros e reatribuir pendências. Preservar registos históricos, autoria autorizada e correcções. Revalidar autorização pública quando solicitada remoção. Se houver sessões futuras, garantir substituição aceite ou remarcação com opção de reembolso. Não suspender a área de aluno por defeito.

### Dados e interface de serviço

- Educador tem ID próprio, nome público, autorização com escopo e validade, conta opcional única e estado editorial. Crédito liga educador a curso, aula ou versão de vídeo com função e ordem. Guardar em separado quem enviou, quem aprovou, quem é creditado e quem pode editar.
- Convite pendente → aceite, expirado ou revogado. Concessão liga conta, papel, capacidade e âmbito a curso, turma ou sessão, com início, fim e autor. Crédito não implica concessão. Manter registo de alterações e resolução de duplicados.
- POST /educators cria perfil. GET /educators pesquisa. POST /media/{id}/credits associa perfil e autorização. POST /invitations e POST /invitations/{id}/accept seguem E02. DELETE /grants/{id} revoga. GET /educator/dashboard devolve apenas o âmbito autorizado. Reutilizar as mesmas operações de conteúdo da equipa e validar autorização no servidor.

## Operação administrativa

| ID e área | Operações e resultado esperado |
|---|---|
| G01 · Atendimento | Procurar estudante por referência, abrir ficha com resumo autorizado, iniciar conversa privada, responder, anexar documento validado, atribuir agente, classificar urgência, escalar e reabrir. Separar nota interna da mensagem enviada. Mostrar ao aluno referência, estado e histórico. |
| G02 · Comunicação | Enviar avisos individuais, para turma ou segmento autorizado. Pré-visualizar, contar destinatários, confirmar, agendar, cancelar antes do envio e acompanhar falhas. Nunca revelar destinatários uns aos outros. Registar remetente, finalidade e canal. Distinguir avisos de serviço e campanhas opcionais. |
| G03 · Gestão académica | Gerir contas, convites, turmas, transferências, lista de espera, vagas, calendários, ficheiros, revisão de cursos, tarefas, contestações de notas, moderação, correcção e reemissão de certificados. Transferir sem apagar histórico e impedir perdas silenciosas de progresso. |
| G04 · Gestão comercial e técnica | Gerir preços e validade, pedidos, conciliação, comprovativos, estornos, divergências, relatórios, configurações e permissões. Painel de tarefas falhadas, uso de armazenamento, alertas e auditoria. Exigir motivo e dupla validação para reembolso excepcional, elevação de privilégios e exportação sensível. |

Atendimento novo → atribuído → em atendimento → aguarda aluno ou equipa → resolvido → encerrado, com reabertura auditada. Definir prazo por prioridade e alertar antes do atraso. Novas mensagens não mudam destinatário sem autorização. Um caso financeiro partilha só a referência necessária com finanças. Os agentes não vêem senhas nem podem iniciar sessão como aluno.

Complementar o modelo com conversa, participante, mensagem, anexo, nota interna em relação separada, fila, campanha, destinatário e tentativa de entrega. GET /admin/students exige filtro e paginação. POST /tickets/{id}/internal-notes é exclusivo da equipa. POST /campaigns/{id}/preview e /send exigem versão e audiência confirmadas. POST /enrolments/{id}/transfer, /certificates/{id}/reissue e /grants exigem motivo e auditoria. Não reutilizar a resposta interna na API do aluno.

## O que o HTML do aluno acrescenta

Análise estática de ETHNOS Academia Aluno - Mobile.dc.html. Faltam support.js e academia-proto.js no directório. Os estados abaixo não foram confirmados por navegação. P01–P05 são propostas a validar em D08, sem activar promessas comerciais por defeito.

| ID | Evidência e lacuna | Consequência no backend |
|---|---|---|
| P01 | Registo com Google, e-mail, telefone, nascimento, província, situação, empresa, origem, interesses, foto e cartão. Há entrada por senha sem criação claramente visível. Passos indicam 5 e depois 6. | Reduzir entrada a contacto verificado, método de acesso e termos. Adiar dados de certificado. Perfil e recomendações opcionais. Justificar nascimento antes da recolha. Separar número de acesso do pagador. Ligar Google com reautenticação e impedir duplicação. Prever troca de número e recuperação. |
| P02 | Cupão, duas prestações, Express, referência, IBAN e menção a KWiK. Faltam estados de pagamento e detalhe de recibos. | Congelar desconto, condições, vencimentos e arredondamento no pedido. Soma de parcelas igual ao total. Registar pagamento por parcela, definir quando conceder ou suspender acesso e prazo de tolerância. Validar comprovativo em privado, nunca activar só pelo envio. Ocultar canais não contratados. |
| P03 | Metas, sequência, tarefas, média, agenda, presença e certificado. Faltam entrega, devolução, tentativa e contestação detalhadas. | Tarefa → entrega versionada → correcção → revisão. Guardar prazos e fuso, ficheiros, rubrica e feedback. Separar presença de progresso de vídeo. Não exigir presença ao vivo em curso gravado. Rever nome antes de emitir e prever correcção auditada. |
| P04 | Áudio em dados móveis e botão offline. Não se vê transcrição, notas privadas com tempo ou selecção manual. | Gerar variante só áudio e manter posição ao trocar. Distinguir anexos descarregáveis de vídeo offline. Ocultar a opção de vídeo offline até existir política de expiração e direitos. Incluir retoma e falha de rede. |
| P05 | Classificações, mural, membros, lembretes e horários individuais. | Avaliação única por compra elegível, revisão e moderação. Não inventar médias nem contagens. Restringir agenda privada ao participante, filtrar membros e expor apenas nome de apresentação autorizado. Incluir centro de avisos, cursos adquiridos, apoio e acompanhamento de reservas. |

Prioridade antes da venda real — recuperar acesso, distinguir compra pendente de confirmada, abrir os meus cursos e retomar aula. Em seguida completar tarefas, suporte e certificados conforme oferta. Ocultar datas ao vivo, nomes de docentes fictícios e prestações até aprovação. O programa de exemplo anuncia encontros de 90 minutos, incompatíveis com o limite colectivo gratuito assumido. Usar validação de duração na publicação.

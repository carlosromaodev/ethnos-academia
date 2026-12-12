# 3 · Modelo relacional e contratos de integração

## Modelo lógico

Usar identificadores opacos estáveis, datas UTC com fuso, chaves estrangeiras e versão para edição concorrente. Registar criador e alterações relevantes. Indexar relações consultadas, estados pendentes e ordenação temporal. Nunca eliminar em cascata pagamentos ou histórico académico por engano.

| Domínio | Entidades e restrições |
|---|---|
| Identidade | Conta com contacto normalizado verificado único, sessão revogável, desafio de verificação de uso único, concessão de papel com âmbito e consentimento versionado. Perfil de educador independente, com ligação opcional e única a uma conta verificada. |
| Catálogo | Curso tem versões numeradas únicas. Versão tem responsável institucional ou atribuições autorizadas, módulos ordenados, aulas e regras congeladas. Aula liga versão de vídeo, ficheiros e trechos temporais. Turma pertence a uma versão. |
| Matrícula | Conta e turma formam chave única. Matrícula guarda origem, validade e estado. Retoma por matrícula e aula, com intervalos vistos e revisão. Nota privada tem proprietário e instante. |
| Comunidade | Discussão pertence à turma e opcionalmente à aula dessa versão. Respostas pertencem à mesma discussão. Reacção única por pessoa e mensagem. Denúncia tem decisão e responsável. |
| Avaliação | Avaliação versionada, questões, tentativa numerada, respostas, resultado e certificado único por matrícula. Não enviar soluções antes da submissão. |
| Comércio | Pedido de um único produto, turma ou sessão, nunca ambos. Guardar preço inteiro na menor unidade monetária, moeda AOA, termos e prazo. Tentativas de pagamento, evento único por operador e ID, lançamento financeiro e reembolso com referência própria. |
| Mentorias | Horário do mentor, sessão com intervalo, lotação e referência externa única, reserva por aluno e sessão. Reservas provisórias ocupam lugar até expiração. Impedir intersecção de intervalos activos do mesmo mentor. |
| Operação | Evento de saída transaccional, tarefa com chave de deduplicação, notificação por canal, pedido de apoio, pedido de privacidade e auditoria protegida contra alterações. |

## Estados e regras de concorrência

- Conteúdo em rascunho → revisão → publicado → arquivado. Devolução regressa ao rascunho. Arquivo encerra novas vendas e preserva direitos vigentes. Media recebido → processamento → validação → pronto ou falha.
- Pedido criado → pendente → pago, expirado ou cancelado. Uma tentativa falhada não encerra uma confirmação em curso. Divergência ou pagamento tardio → conciliação. Pago → reembolso pendente → reembolsado após confirmação. Falha de reembolso mantém prova de pagamento e alerta. Eventos antigos não fazem regredir estado.
- Matrícula pendente → activa → concluída ou suspensa. Prazo e revogação controlam leitura independentemente da conclusão. Reserva provisória → confirmada → realizada, ausência ou cancelada. A remarcação garante primeiro novo lugar na mesma transacção. Sessão de vídeo tem estado separado, pendente, pronta ou em intervenção.
- Bloquear o registo da turma ou sessão, contar vagas activas e provisórias válidas e reservar atomicamente. Confirmar montante, moeda, beneficiário, pedido e autenticidade junto do operador. Numa transacção guardar evento, actualizar pedido, conceder direito único e enfileirar aviso. Repetição devolve o resultado anterior. Uma segunda cobrança real vai para conciliação. Uma falha de mensagem nunca anula a compra.
- Aceitar actualizações de progresso com ID de operação, revisão e sequência por dispositivo. Unir intervalos válidos sem dupla contagem. Rejeitar posição fora da duração. Uma operação antiga não substitui a retoma mais recente. Permitir voltar atrás deliberadamente. Em conflito de revisão devolver estado actual e preservar edição local.

## API de referência

Base HTTPS /api/v1, JSON em UTF-8, sessão web por cookie protegido. Rotas relativas abaixo. GET de colecções aceita cursor opaco e limite de 1 a 50. O servidor deriva a conta da sessão e verifica âmbito em cada objecto. Escritas financeiras, inscrições e tarefas repetíveis usam Idempotency-Key por actor e operação. Reutilização com corpo diferente devolve 409. Edições versionadas exigem If-Match e devolvem 412 se desactualizadas.

| IDs | Operações mínimas | Resultado |
|---|---|---|
| A01, A12 | POST /accounts, /verifications, /sessions, /recoveries, /password-resets. DELETE /sessions/{id}. GET e PATCH /me. GET /me/sessions. POST e GET /privacy-requests | Conta, desafio, sessão, preferências e estado do pedido |
| A02, A03 | GET /courses, /courses/{id}, /courses/{id}/cohorts. POST /courses, /courses/{id}/versions, /versions/{id}/review, /versions/{id}/publish, /versions/{id}/return, /versions/{id}/archive | Catálogo público filtrado ou edição autorizada |
| A03, A11 | PATCH /versions/{id}. POST /versions/{id}/cohorts, /invitations, /invitations/{id}/accept, /media/uploads, /media/{id}/validate. PATCH /cohorts/{id} | Estrutura ordenada, atribuição, sessão de envio ou tarefa |
| A04 | POST /orders, /orders/{id}/payments, /orders/{id}/refunds, /webhooks/payments/{provider}. GET /me/orders, /orders/{id}, /orders/{id}/receipt | Total calculado, situação, próximo passo e direito concedido |
| A05, A06 | GET /me/enrolments, /lessons/{id}, /lessons/{id}/progress. POST /lessons/{id}/playback, /materials/{id}/access, /lessons/{id}/progress | Aula, acesso temporário e revisão confirmada |
| A06, A07 | GET e POST /lessons/{id}/notes, /cohorts/{id}/threads, /threads/{id}/replies. PATCH e DELETE /notes/{id}, /posts/{id}. POST /posts/{id}/reports, /posts/{id}/reactions, /threads/{id}/resolve | Notas e marcadores privados, conversa e denúncia |
| A08 | POST /assessments/{id}/attempts, /attempts/{id}/submit. PATCH /attempts/{id}. GET /me/certificates, /verify/{code} | Tentativa, resultado e validade mínima |
| A09 | GET /mentors, /mentors/{id}/slots, /me/bookings. POST /slots, /bookings/{id}/reschedule, /bookings/{id}/cancel, /bookings/{id}/join | Disponibilidade e entrada autorizada. A compra usa /orders |
| A10, A11 | GET /notifications, /tickets, /operations/summary. PATCH /notifications/{id}. POST /tickets, /tickets/{id}/replies, /cohorts/{id}/announcements, /reports/{id}/decisions, /exports, /reconciliations | Fila limitada ao papel, avisos e relatórios |

Exemplo de compra. O cliente nunca fixa o montante.

~~~json
{"productType":"cohort","productId":"turma_exemplo","termsVersion":"v1"}
~~~

~~~json
{"orderId":"pedido_exemplo","status":"pending","amountMinor":3500000,"currency":"AOA","accessGranted":false}
~~~

Erros uniformes com código estável, mensagem accionável, campos inválidos quando aplicável e referência de suporte. Usar 201 para criação, 202 para processamento, 401 para autenticação, 403 para acção proibida, 404 para recurso inexistente ou privado fora do âmbito, 409 para conflito, 422 para dados inválidos, 429 para limite e 503 para indisponibilidade temporária. Incluir Retry-After quando conhecido. Nunca devolver detalhes internos.

Antes da implementação de cada módulo, completar no SDD o contrato OpenAPI com schemas, campos obrigatórios, respostas, permissões, exemplos e limites. Gerar testes de contrato e validar compatibilidade em integração contínua. Esta tabela fixa a superfície inicial e não substitui a validação executável.

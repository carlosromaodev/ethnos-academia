# 5 · Entrega em cascata e verificação

Cada etapa fecha com evidência revista. Uma mudança posterior reabre o requisito e os testes afectados. A entrega inicial contém a experiência gravada, a administração e o percurso do educador. Mentor e reuniões ficam testados e disponíveis em ambiente restrito, sem exposição pública inicial.

| Etapa | Trabalho | Condição de passagem |
|---|---|---|
| 1. Âmbito | Confirmar decisões comerciais, legais e responsáveis. Mapear dados e fluxos. | Aprovação de requisitos e lista de hipóteses por validar |
| 2. Desenho | Modelo físico, migrações, OpenAPI, contratos de fornecedores, permissões, ameaças, custos e retorno | Revisão conjunta de produto, engenharia e segurança |
| 3. Base | Ambientes, migrações, sessões, autorização, auditoria, cópias e telemetria | Testes de isolamento, restauro e contas de ensaio |
| 4. Conteúdo | Administração, educadores, ingestão local, revisão, publicação, turmas e catálogo | Curso institucional e curso com educador reproduzíveis |
| 5. Comércio | Pedidos, operador, matrícula, factura, apoio, desistência e conciliação | Ensaios de falha, concorrência e reembolso |
| 6. Aprendizagem | Leitor, progresso, materiais, notas, turma, tarefas, avaliações e certificados | Percurso móvel completo em ligação limitada |
| 7. Agenda | Reserva individual e colectiva, adaptador Meet, fornecedor simulado, mensagens e cancelamento | Ensaio real autorizado de cada modalidade e substituição simulada |
| 8. Aceitação | Testes integrados, segurança, acessibilidade, carga, conformidade e migração | Evidência assinada pelos responsáveis e reversão ensaiada |
| 9. Lançamento | Piloto restrito, catálogo gravado, monitorização e apoio | Sem bloqueios críticos, alertas activos, custos medidos e responsável de serviço |

## Decisões pendentes

| ID | Responsável | Decisão que falta |
|---|---|---|
| D01 | Direcção e jurídico | Entidade, contactos, licenças, idades, territórios e formalidades da APD |
| D02 | Produto | Dados mínimos, autenticação, recuperação e canais externos |
| D03 | Finanças | Operador, facturação, moeda, taxas, devoluções e reconciliação |
| D04 | Académico | Validade, conclusão, avaliação, certificação e autorização de autoria |
| D05 | Operações | Organização das sessões, fornecedor, plano, margem, cancelamento e ausência |
| D06 | Engenharia | Região, orçamento, carga, recuperação e processamento de vídeo |
| D07 | Segurança e jurídico | Retenção, fornecedores, incidentes, prazos, textos legais e prova |
| D08 | Produto e finanças | Seleccionar P01–P05 para lançamento ou fase posterior, incluindo regras de prestações e cupões |

## Cenários verificáveis

Todos pendentes. Automatizar invariantes no domínio, concorrência com PostgreSQL real de teste e contratos de integração. Confirmar em navegador e dispositivos reais os percursos críticos. Executar testes positivos e negativos de cada permissão.

| Teste | Requisitos | Dado, acção e resultado |
|---|---|---|
| T01 | A01 A12 P01 | Interromper registo, regressar, verificar contacto e tentar reutilizar código. Só há uma conta. Recusar foto e marketing não bloqueia compra. |
| T02 | A02 A03 E01 | Criar vídeo com novo educador sem login. A submissão preserva o envio e identifica administrador e autoria separadamente. Sem autorização, ocultar nome. Testar também curso institucional. |
| T03 | E02 E03 E04 | Aceitar convite como aluno existente. Ver apenas a turma concedida. Rejeitar convite expirado e verificar que a suspensão mantém os direitos de aluno. |
| T04 | A04 G04 P02 | Dois alunos tentam a última vaga. Só um reserva. Repetir confirmação e inverter ordem de eventos. Uma matrícula e uma confirmação. Pagamento tardio vai à conciliação. |
| T05 | A05 A06 P04 | Mudar qualidade, abrir PDF e transcrição, cair a rede e retomar. Preservar nota e posição e impedir leitura por outra conta. Testar segmento privado sem acesso. |
| T06 | A07 G01 G02 P05 | Pergunta com instante chega à equipa sem docente. Resposta abre a posição certa. Aluno externo não lê. Nota interna nunca chega ao aluno. |
| T07 | A08 G03 P03 | Reenviar tentativa concluída. Manter nota única, bloquear certificado antes dos requisitos, emitir uma vez e verificar revogação sem divulgar dados extras. |
| T08 | A09 | Ensaiar individual e colectiva. Bloquear excesso de duração ou vagas. Simular indisponibilidade após pagamento e troca de fornecedor conforme capítulo 2. Preservar compra. |
| T09 | A10 A11 G01 G02 G04 | Agendar aviso, cancelar e repetir envio autorizado. Não duplicar. Confirmar que o atendimento não consegue aprovar estorno ou exportar contactos. |
| T10 | A12 A04 | Corrigir turma antes de pagar, guardar termos e aviso, pedir desistência, acompanhar decisão, conciliar reembolso e testar retenção legal. |
| T11 | A03 A05 A11 | Corromper um segmento de ensaio. Bloquear nova versão, manter anterior e alertar operador. Confirmar que a aplicação pública não contém acesso de demonstração. |
| T12 | A01 A05 A12 | Executar limites e acessibilidade do capítulo 4, restaurar cópia isolada e comparar direitos com pagamentos. Registar tempos e desvios. |
| T13 | A09 G03 E04 | Cancelar ou remarcar com sessão cheia e suspender mentor. Manter lugar anterior se transferência falhar. Encaminhar reservas sem responsável. |
| T14 | A12 G04 | Simular mercado sem aprovação, fornecedor novo e alteração de termos. Venda bloqueada até validação, versão anterior preservada. |

Para cada execução guardar versão do SDD, revisão de código, ambiente, dados sintéticos, responsável, resultado esperado e observado, evidências expurgadas de dados pessoais, riscos, correcção e repetição. Distinguir testes simulados de validação real. Nenhum destes cenários foi executado nesta fase documental.

### Ensaio de login com Google (A01, A12, D02)

14/12/2026 · Proposta de teste técnico, não decisão de produção. O Supabase Auth
valida a identidade Google com PKCE, num projecto de teste e apenas em
Vercel Preview. A sessão do ensaio é separada da conta de demonstração.
Não cria matrículas, não vincula contas existentes e não concede papéis.
O Google deve pedir só identificação básica; não enviar dados de alunos reais.
Mantêm-se pendentes D02, revisão de privacidade e ligação ao cadastro definitivo.

Aceitação do ensaio: uma conta de teste autorizada entra, vê apenas o próprio
e-mail e termina a sessão; cancelar ou voltar sem iniciar o fluxo não autentica;
sem configuração ou em produção, a rota não fica disponível. Remover as
variáveis do Preview desliga o ensaio.

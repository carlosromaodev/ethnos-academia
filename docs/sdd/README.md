# ETHNOS Angola · Academia
## Especificação de produto e engenharia · 1.0 · 12 de Dezembro de 2026

Fonte única de verdade para desenvolver a Academia com ou sem IA. A versão descreve o produto pretendido. A aplicação existente é um protótipo e ainda não passou pelos critérios de entrega. Este documento não certifica conformidade.

**Resultado esperado** — Um aluno consegue escolher uma formação, pagar uma única vez, entrar na turma certa, estudar com poucos dados móveis, fazer perguntas e retomar o percurso sem depender da intervenção da equipa.

| Leitura | Decisão que orienta |
|---|---|
| [1. Experiência e requisitos](01-produto.md) | Quem faz o quê, em que condições e o que acontece se falhar |
| [2. Arquitectura e vídeo](02-arquitectura.md) | Limites dos serviços, publicação, rede, alojamento e custo |
| [3. Dados e API](03-contratos.md) | Relações, estados, invariantes e operações |
| [4. Segurança e operação](04-qualidade.md) | Privacidade, ameaças, desempenho, acessibilidade e continuidade |
| [5. Plano e aceitação](05-entrega.md) | Sequência, testes, evidências e bloqueios de lançamento |
| [6. Operação e educadores](06-operacao.md) | Perfis independentes, atendimento, gestão e requisitos derivados do protótipo |
| [7. Conformidade](07-conformidade.md) | Angola, prova documental e abertura de mercados |

### Como tomar decisões

- **Acordado** — prioridade ao aluno. Lançamento com aulas gravadas, pagamentos na plataforma, turmas, materiais, comentários e interacção pedagógica. Identificar o responsável sem exigir conta pessoal de formador. Preparar perfis de formador e mentorias individuais e colectivas com fornecedores substituíveis, inicialmente Google Meet, operacionais e inicialmente ocultas. Preparar diferentes resoluções localmente e privilegiar uma infraestrutura económica.
- **Base técnica proposta** — todos os detalhes adicionais destes capítulos são a referência de implementação por defeito, sujeitos a revisão. Incluem ferramentas, limites mensuráveis, moderação, certificação, recuperação e regras de operação. Nenhum valor estimado constitui compromisso comercial.
- **Em aberto** — as decisões D01–D08 no plano têm precedência sobre valores ilustrativos. Permitem desenvolver e testar com adaptadores e dados sintéticos. Impedem activar em produção o fluxo dependente até resolução.
- **Fora da versão** — reconstrução das unidades de consultoria e audiovisual, loja aberta a terceiros, pagamentos de comissões a docentes, aplicação nativa de raiz, gravação automática de chamadas e descarga de aulas completas para estudo offline. Preservar as páginas externas à Academia.

### Disciplina de desenvolvimento

1. Localizar o requisito A01–A12, E01–E04, G01–G04 e P01–P05 e o cenário correspondente. Confirmar que a tarefa não altera outra unidade. Ler as decisões abertas. Nomes, preços e regras da demonstração não são requisitos.
2. Resolver ambiguidades no SDD antes do código. Registar data, motivo, decisão, responsável, alternativas, impacto em dados, privacidade, custos e testes. Obter validação do responsável de produto para mudanças de âmbito, direitos, preços ou tratamento de dados. Manter o ID de um requisito retirado com indicação do sucessor.
3. Actualizar primeiro os capítulos afectados e o cenário verificável. Preparar teste que revele a lacuna. Implementar a menor alteração coerente e incluir migração e retorno quando necessário.
4. A revisão deve ligar requisito, alteração, teste e resultado. Exigir revisão humana para autorizações, pagamentos, dados pessoais, migrações destrutivas e publicação. Sem prova, marcar pendente. Uma divergência entre código e SDD é um defeito ou uma alteração a decidir.
5. Versionar o conjunto no Git. Alteração incompatível aumenta a versão principal, adição funcional aumenta a secundária e correcção editorial aumenta a revisão. Evitar cópias normativas concorrentes.

**Histórico** — 1.0, primeira especificação. Referência local inicial no commit 428d08a. Nenhum teste de produção ou aprovação de fornecedor registado.

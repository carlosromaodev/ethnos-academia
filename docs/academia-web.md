# ETHNOS Academia · frontend web

Revisão de 14 de Dezembro de 2026. A referência funcional continua a ser o [SDD](sdd/README.md). Este inventário descreve o comportamento do frontend de demonstração. Os preços, contas, estados administrativos, conteúdos e documentos servem para ensaio.

## Como verificar

1. Com as dependências instaladas, iniciar `npm run preview` e abrir a [Academia local](http://127.0.0.1:49828/academia.html#inicio).
2. Usar um perfil de navegador sem dados da demonstração. O número de ensaio `940000000` vem preenchido. A palavra-passe `00000` é obrigatória. O e-mail fictício `aluna@example.com` é uma alternativa para a mesma conta de demonstração.
3. Para executar a regressão com Python, Playwright e Chrome, usar `python tests/academia_web.py --layout` na raiz. Para o gesto de actualizar, cabeçalho fixo, fotografia e cartão, usar também `python tests/academia_mobile.py`. A opção `--origin` aponta os dois testes para uma publicação. O teste usa um contexto isolado, um vídeo de amostra, a sessão de ensaio e armazenamento local.
4. Abrir manualmente a introdução com movimento normal e reduzido, activar o filtro de área por teclado, percorrer os dois carrosséis, fechar uma janela com Escape e verificar o foco. No login em computador, pausar e retomar o mosaico.

## Organização da interface

As pranchas estão separadas por função e dispositivo em `academia`. Al, Ed e Ad correspondem a aluno, educador e administração. M e D identificam as variações compacta e larga. O ficheiro `Top.html` contém a entrada pública. Os componentes React partilhados consultam a mesma selecção de curso, turma e pedido nas duas larguras. O formulário de entrada usa a janela inteira, com os campos limitados a uma largura de leitura.

| Região | Referências | Implementação e estado observado | Validação ainda necessária |
|---|---|---|---|
| Entrada e consentimento | M0c, Dhc, M10, M10L, D0a, MR | Entrada com e-mail ou telefone e palavra-passe, visibilidade, opção de manter sessão no computador e recuperação de ensaio. Google apresenta uma conta fictícia e não inicia OAuth. A01, A12 | Nenhuma recolha estatística opcional activada. Recuperação e política de produção dependem de D02 e D07 |
| Registo | M10b–g, D0b–e | Dados, perfil, interesses opcionais, código de seis casas `381947`, colagem e correcção, temporizador de reenvio e validade local de cinco minutos, foto opcional via ficheiro, câmara ou retrato fictício. A pré-visualização no registo mostra apenas a foto. O cartão aparece na conclusão. A01, P01 | SMS, expiração e validação de identidade reais |
| Descoberta | M1–3, D1–3, D3b | Carrosséis, destaques, pesquisa, níveis, áreas, ordenação, vazio, favoritos e programas de seis cursos. A02, A03, A06 | Elegibilidade e lotação provenientes de serviços reais. A compra rápida usa a revisão comum |
| Inscrição | M7, M14, D9–11, DP | Escolha da turma e método, Express com número próprio e espera animada, referência com cópia e PDF de demonstração, validade local, pedido persistente em análise, confirmado, recusado ou sem vaga. A04 | Conciliação real, concorrência, validade de documentos, prestações e cupões dependem de D03 e D08 |
| Estudo | M5, M9, M15, D8, D12, DC | Excerto, retoma local, notas separadas, comentários, tarefas, materiais, membros e navegação entre cursos. A05–A07 | Aulas completas, baixa conectividade, avaliação, permissões de turma, moderação e sincronização entre contas |
| Agenda e formadores | M4, M6, D4–5, D20 | Agenda colectiva em semana, mês e lista. Perfis ilustrativos. A09 | Não há agendamento comercial, chamadas ou disponibilidade em tempo real |
| Conta, apoio e devolução | M11, M16–18, D21, DR, DS | Perfil local, compras, pedido de devolução, assuntos e conversa de apoio. A01, A04, A10 | Pedidos entre dispositivos, revogação de outras sessões e transferência efectiva de valores |
| Certificado | M12, D22 | Nome, confirmação, opção de som, emissão local, consulta e impressão. A08 | Prova académica real e verificação pública dependem de D04 |
| Educador | M11–12, D6, D7, D15–17 | Convite e expiração, painel, respostas, biblioteca com validação local, edição, rascunho e pré-visualização. E01–E04 | Autorização real, envio retomável, processamento e publicação de conteúdos |
| Administração | M13, D13–14 | Visão geral, pedidos locais por estado, turmas e lotação de ensaio. G01–G04 | As métricas de exemplo não representam operação real. Faltam reconciliação de servidor, separação de privilégios e auditoria |
| Componentes e estados | ME, A12, T12 | Estilos em `site.css` e `system.css`. Controlos partilhados em `widgets.jsx` e `discovery.jsx`. Foco, selecção, diálogo, aviso, erro, vazio e redução de movimento | A regressão visual não substitui avaliação com leitores de ecrã, dispositivos físicos e utilizadores |

## Critérios de verificação

- A verificação de largura percorre 30 vistas em 320, 390, 768, 1024, 1280 e 1728 píxeis. Distingue conteúdo que deve caber no ecrã de regiões com rolagem interna intencional.
- O percurso integrado verifica o login, a recuperação, a verificação e a conservação do código ao redimensionar. Cobre ainda filtragem vazia, favorito, entrada a partir do curso, turma alternativa, pedido recarregado, duas decisões de pagamento, aula, comentário, nota privada, certificado, editor, vídeo local, agenda, apoio, reembolso e criação de turma.
- A validação funcional incide nas interacções exercitadas. As restantes condições da auditoria de produto exigem revisão individual antes de activar serviços reais. A publicação do frontend não autoriza cobranças nem certificação válida.

## Revisão de acesso e inscrição de 14 de Dezembro de 2026

- A01, A12 e P01 · O registo anima a expansão do botão quando os campos são válidos. A fotografia é opcional e pode ser substituída ou removida no perfil. A imagem guardada é uma cópia JPEG reduzida, sem os metadados do original. Fica neste navegador, inclusive depois de terminar sessão. Para os ensaios usar imagens fictícias. Não há serviço de submissão ou partilha de fotografias entre dispositivos.
- A04 e T04 · Os dados de referência e o documento PDF são fictícios. A simulação guarda o pedido antes do fim da animação e conserva o estado de análise ao recarregar. O clique em «Já paguei» não confirma a matrícula. Não há contacto com o operador.
- A12 e T12 · O cabeçalho da entrada permanece visível ao rolar. Nos navegadores tácteis compatíveis o símbolo ETHNOS acompanha o gesto de actualizar no topo da página. Um gesto curto ou horizontal cancela. A edição do registo, a senha já escrita e os diálogos abertos ficam protegidos. O indicador do navegador depende do suporte do dispositivo. Ensaios por emulação de toque em Chrome não substituem a validação em Android e iOS físicos.
- Permanecem em aberto as decisões D02, D03 e D08. Esta revisão cobre o comportamento web de demonstração e conserva a separação entre dados fictícios e operações reais.

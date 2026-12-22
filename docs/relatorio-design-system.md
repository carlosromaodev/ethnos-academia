# Relatório · Design system aplicado à Academia

21 de Dezembro de 2026 · fonte: «ETHNOS Academia · Design system» (Claude Design, versão de 21/12, 17:02)

## Resumo

A Academia passou a ser gerada directamente a partir do novo Design system. Os 40 ecrãs
desenhados (aluno, educador e administração), nos dois desenhos (telemóvel e desktop),
as 22 peças, os textos e as animações dos protótipos vivos estão no site, com rotas
próprias, responsividade de 320 a 1920 px e documentação viva em `#/sistema`.

**O que isto ainda não é:** um produto pronto a vender. Tudo o que se vê são os dados de
demonstração do desenho (Ana Manuel, Kz 30.000, código 381947…). Não há servidor por
trás: entrar, pagar, enviar comprovativos, ver vídeos, corrigir tarefas ou confirmar
pagamentos só simulam o resultado. O SDD (docs/sdd) continua a ser a referência para
essa parte e nada aqui o substitui.

## O que foi feito

| Área | Estado |
|---|---|
| Ecrãs | 40 ecrãs × 2 desenhos, 37 rotas da folha H4 (mais 6 páginas de curso e 6 de inscrição) |
| Peças | 22 componentes (Botão, Campo, Código, Área de texto, Caixa, Interruptor, Chip, Opção, Método, Etiqueta, Aviso, Copiar, Mosaico, Cartão, Logótipo, 3 menus, 4 barras) |
| Estados | Os estados de demonstração de cada ecrã abrem com `?estado=` (por exemplo `#/painel?estado=sem-rede`) |
| Animações | As do desenho, sem mudanças: mosaico a acender e a montar, capa ao entrar, passo seguinte, abano no erro, aviso a descer, gráficos a crescer. Entrada de 360 ms entre rotas |
| Movimento reduzido | Respeitado: nada se mexe e nada se perde |
| Responsividade | Fronteira de 1024 px (H3). Barra inferior presa com área segura; menu lateral fixo. Troca de desenho ao rodar ou redimensionar, sem recarregar |
| Tokens | `ethnos-tokens.css` com os nomes da H1. 6.400 cores dos ecrãs passam a `var(--cor-…)` |
| Letras | Geist, IBM Plex Mono e Newsreader servidas pelo site em woff2 (−85 % de peso) |
| Peso | Entrada de 57 KB comprimidos; cada ecrã chega à parte |
| Página inicial | Ligações antigas (`#catalogo`, `#entrar`, `#curso-5`…) continuam a abrir o ecrã certo |
| Documentação | `academia/README.md` e `#/sistema` com as 15 folhas de fundações, peças e entrega |
| Verificação | `npm run academia:verificar`: 37 rotas × 6 larguras, cerca de 270 botões carregados, sem erros, sem ecrãs vazios, sem deslize lateral |

A API de demonstração antiga (`api/portal.js`, `lib/academy.json`) ficou no repositório mas a nova interface não a usa.

A Academia anterior (`index.html`, `interface.js`, `interface.css`, `community.js`,
`programmes.js`, `access.js`, `tipografia.css`) foi retirada. Continua no histórico do Git.

## O que falta

### 1. Bloqueia o lançamento

1. **Servidor e dados reais.** Nenhum ecrã lê ou grava dados verdadeiros. Falta a API do
   SDD (identidade, catálogo, turmas, aprendizagem, comunidade, comércio, agenda,
   operação) e ligar cada ecrã a ela, substituindo os `predefinidos` de demonstração.
2. **Permissões.** Qualquer visitante abre `#/admin` ou `#/educador`. A H4 exige que o
   servidor verifique o papel em cada pedido. Até lá, recomenda-se não publicar estas
   rotas em produção.
3. **Entrar, recuperar e criar conta.** As regras da H4 e H6 (5 tentativas, código de 6
   dígitos com novo envio aos 42 s, resposta igual exista ou não a conta, sessões) só
   existem na simulação. «Continuar com Google» não tem OAuth.
4. **Pagamentos.** Operador do Express e da referência por escolher, IBAN real por
   receber (H7). Preço, cupão e vaga têm de ser calculados no servidor, com chave única
   por tentativa.
5. **Comprovativos e ficheiros.** Envio, armazenamento privado, leitura do tipo pelo
   conteúdo e comparação com comprovativos anteriores.
6. **Vídeo.** Serviço para aulas gravadas (HLS, ligação assinada) e para a sala ao vivo.
7. **Textos legais e fiscais.** Termos, privacidade, prazos de reembolso (jurista) e
   modelo de factura-recibo certificada (contabilista). As ligações «Ler os termos» e
   «Ler o reembolso» ainda não levam a lado nenhum.
8. **Conteúdo.** Programas, biografias, datas e preços reais dos seis cursos.

### 2. Falta no próprio desenho

1. **Verificar certificado** (`/v/:codigo`), listado na H4, não tem ecrã desenhado.
2. **Aviso de cookies** (`Dhc-Cookies`, `M0c-Cookies`) está desenhado mas sem regra de
   quando aparece. Só faz sentido se houver cookies não essenciais.
3. **Fora do lançamento**, compilados mas sem rota: formadores (D4), mentoria (D5, M4),
   boas-vindas (M10) e a versão anterior dos estados do aluno (ME).
4. Ecrãs de **erro geral** e **página inexistente** não estão no desenho. Foram feitos
   com os tokens, no mesmo estilo; convém desenhá-los.

### 3. Qualidade a confirmar

1. **Acessibilidade.** A verificação automática não cobre os critérios da H7: uso só com
   teclado, leitor de ecrã a anunciar erros, letra a 200 %. Precisa de uma revisão manual
   com NVDA ou VoiceOver.
2. **Fotografias.** JPEG de 60 a 270 KB, sem versões por largura nem WebP/AVIF. Para
   quem estuda com dados móveis, convém gerar tamanhos de 400, 800 e 1200 px.
3. **Sem rede.** Os avisos de «sem ligação» existem, mas não há service worker nem fila
   local para guardar texto e publicações e enviar depois (H4, H6).
4. **Valores no código gerado.** Ficam em valor cerca de 50 tons sem nome no desenho
   (por exemplo `#C9C1B4`). Ou ganham nome na H1 ou passam a um token existente.
5. **Rotas.** O endereço usa `#`. Se se preferir `/cursos/escrita` sem `#`, é preciso
   reescrita no servidor (Vercel e Caddy).
6. **SDD.** Falta registar no SDD que a interface vem do Design system e como se
   actualiza, com validação do responsável de produto.

### 4. Ordem sugerida (H7)

Conta → Vender (catálogo, curso, inscrição, transferência com comprovativo) → Confirmar
(entrada da administração, comprovativos, turmas) → Aprender → Automatizar (Express,
referência, reembolsos, cupões) → Ensinar → Completar. A transferência vem antes do
Express porque permite vender sem esperar pelo contrato com o operador.

## Requisitos, testes e riscos

- **Requisitos cobertos:** interface dos fluxos A01–A12, E01–E04 e G01–G04 do SDD, só do
  lado do ecrã. Nenhum fica cumprido sem o servidor (ver ponto 1).
- **Testes executados:** `npm run build` completo; `npm run academia:verificar` sem
  problemas; fluxo entrar → capa animada → painel em 390 e 1440 px.
- **Riscos:** publicar as rotas de administração e de educador antes de haver
  permissões no servidor; confundir os dados de demonstração com dados reais.

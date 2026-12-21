# ETHNOS Academia · interface

A interface da Academia é gerada a partir do **Design system** feito no Claude Design
(«ETHNOS Academia · Design system»). Os ecrãs, as peças, os textos, os estados de
demonstração e as animações são os do desenho, sem cópia à mão. Para mudar um ecrã,
muda-se o desenho, exporta-se e compila-se.

Fonte normativa do produto: [docs/sdd](../docs/sdd/README.md). Este ficheiro explica
apenas como a interface é construída.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run academia:build` | Compila o desenho e gera `dist/academia.html` e `dist/academia/` |
| `npm run academia:verificar` | Abre as 37 rotas em 6 larguras (320 a 1920 px) e falha se houver erro, ecrã vazio ou deslize lateral. Precisa de `playwright` |
| `npm run build` | Página inicial (Expo) e Academia, como na Vercel |

Abrir localmente: `npm run academia:build`, depois servir `dist/` com qualquer servidor
estático (por exemplo `npx serve dist`) e abrir `/academia.html`.

## Estrutura

```
academia/
  design/            Ficheiros .dc.html exportados do Claude Design (fonte da interface)
    canvas.json      Organização do quadro no Claude Design (só referência)
  tools/
    compile.mjs      Converte cada .dc.html num componente React (src/generated, ignorado no Git)
    build.mjs        Compila, empacota com esbuild e copia letras e fotografias
    verificar.mjs    Verificação automática em navegador
  src/
    runtime.js       DCLogic, leitura de valores, estilos e ligações entre ecrãs
    routes.js        Rotas da folha «H4 · Ecrãs e rotas»
    app.js           Escolha do ecrã, desenho de telemóvel ou desktop, transições, foco
    lazy.js          Carregamento de cada ecrã à parte e indicador de carregamento
    sistema.js       Documentação viva em #/sistema
  styles/
    ethnos-tokens.css  Tokens da folha «H1 · Tokens» (cor, letra, espaço, medidas, movimento)
    letras.css         Geist, IBM Plex Mono e Newsreader servidas pelo site (woff2)
    academia.css       Base, foco, barra presa, menu fixo, movimento reduzido
  fonts/             Letras em woff2, só com os caracteres latinos usados, e licenças OFL
  academia.html      Página de entrada
```

## Como um ecrã do desenho chega ao site

Cada `.dc.html` tem três partes. O compilador trata cada uma assim:

1. **`<helmet>`**: as regras de estilo próprias (keyframes, movimento reduzido) vão para
   um só ficheiro CSS, sem repetições. As ligações às Google Fonts são ignoradas: as
   letras são servidas pelo site, porque a política de conteúdo só aceita `font-src 'self'`.
2. **Modelo**: HTML com `{{ caminho }}`, `<sc-if value>` e `<dc-import name>`. Vira uma
   função que cria elementos React. Atributos passam ao nome React (`class` → `className`,
   `stroke-width` → `strokeWidth`), `style` passa a objecto e as cores com nome passam a
   `var(--cor-…)`. As ligações `Painel-desktop.dc.html` passam a rotas `#/painel`.
   As fotografias `/_blob/…` passam aos ficheiros iguais em `/assets` (mesmo sha256).
3. **`class Component extends DCLogic`**: a lógica do ecrã fica igual. `DCLogic` é um
   componente React: `state`, `setState`, `componentDidMount`, `componentWillUnmount` e
   `ref` funcionam como no Claude Design. Os valores por defeito de `data-props` só se
   aplicam ao ecrã de topo, como no Claude Design.

Os ficheiros gerados não se editam. Uma correcção de interface faz-se no desenho; uma
correcção do conversor faz-se em `tools/compile.mjs` ou `src/runtime.js`.

### Actualizar a partir do Claude Design

1. No Claude Design, abrir «ETHNOS Academia · Design system».
2. Descarregar os ficheiros `project/*.dc.html` que mudaram (ou todos) para
   `academia/design/`. Não é preciso trazer os ficheiros `-desktop`, `-telemovel` nem os
   quadros de estados (`Estados-*`, `A01…U13`): só embrulham um ecrã com outros valores.
3. Se apareceu uma fotografia nova (`/_blob/…`), guardá-la em `/assets` e juntar o par em
   `blobs` no topo de `tools/compile.mjs`.
4. Se apareceu um ecrã novo, juntar a rota em `src/routes.js` (e na folha H4 do desenho).
5. `npm run academia:build && npm run academia:verificar`.

## Rotas

Endereços com `#`, para funcionar em qualquer alojamento estático sem reescrita:
`/academia.html#/cursos/escrita`. A lista completa está em `src/routes.js`, igual à folha
H4. Rotas antigas usadas pela página inicial (`#catalogo`, `#entrar`, `#curso-5`…)
continuam a abrir o ecrã certo.

A Academia abre sempre em **Entrar** (`/academia.html` sem `#`, ou `#inicio` vindo do botão
«Academia» da página inicial), como no ecrã `Main` do design. A Academia antiga (`/legacy`)
foi retirada; `vercel.json` redirecciona `/legacy/*`, `/portal.html` e `/academia` para `/academia.html`.

Qualquer ecrã aceita `?estado=` para abrir um estado de demonstração do desenho, por
exemplo `#/painel?estado=sem-rede` ou `#/cursos/escrita?estado=sem-vagas`. Os nomes
estão em `predefinidos` dentro de cada `.dc.html`.

**Importante:** esconder um botão não protege nada. «Quem» pode abrir cada rota tem de
ser verificado no servidor em cada pedido (H4). Hoje não há servidor por trás destes
ecrãs: ver o [relatório](../docs/relatorio-design-system.md).

## Responsividade

Uma fronteira, 1024 px (folha H3):

- **Abaixo de 1024 px**: desenho de telemóvel (`compacto`), uma coluna, barra inferior de
  82 px presa em baixo com área segura; o conteúdo acaba 82 px antes.
- **1024 px ou mais**: desenho de desktop, menu lateral de 240 px que acompanha a página.

Ao mudar de largura (rodar o tablet, redimensionar a janela) o ecrã troca de desenho sem
recarregar. Verificado de 320 a 1920 px sem deslize lateral.

## Movimento

Todo o movimento vem do desenho (folha «F4 · Movimento») e corre com a Web Animations
API e CSS: mosaico que acende ao processar, mosaico que monta, botão que cobre o ecrã ao
iniciar sessão ou confirmar pagamento, passo seguinte, campo que abana no erro, aviso
que desce. Entre rotas há uma entrada de 360 ms (passo seguinte).

Com `prefers-reduced-motion: reduce` nada se mexe e nada se perde: os componentes
verificam a preferência antes de animar e o CSS anula as animações restantes.

## Tokens

`styles/ethnos-tokens.css` tem os nomes da folha H1. No código escrito à mão usa-se
sempre o nome (`var(--cor-terracota)`), nunca o valor. Nos ecrãs gerados, o compilador
troca as cores com nome dos estilos por `var(--cor-…)` (cerca de 6.400 trocas), por isso
mudar um token muda todos os ecrãs. Ficam em valor as cores que o desenho usa e que não
têm nome (tons intermédios, transparências) e as que a lógica calcula.

## Documentação viva

`#/sistema` abre as folhas do desenho dentro da Academia: Fundações (cor, tipografia e
espaço, ícones, movimento, políticas), Peças (botão, campo e código, escolha e estado) e
Entrega (tokens, componentes, medidas, ecrãs e rotas, estados e prazos, validação,
ordem de construção).

## Peso

- Entrada: cerca de 57 KB comprimidos (React). Cada ecrã chega à parte, com as peças de
  que precisa.
- Letras: 7 ficheiros woff2 de 15 a 25 KB (antes, 90 a 135 KB cada em ttf).
- Fotografias: as do desenho, em JPEG de 60 a 270 KB. Ver o relatório.

## Sessão, acesso e ligações ao servidor

- `src/sessao.js` pergunta ao servidor quem entrou (`GET /api/v1/eu`). O token é um JWT em cookie `HttpOnly`: o navegador nunca o lê. Um 401 tenta renovar a sessão uma vez.
- `src/app.js` decide por área (folha H4): **publico** abre sempre; **aluno** pede sessão; **inscrito** (aula, sala, tarefa, questionário, turma) pede inscrição confirmada; **educador**, **admin** (com código) e **equipa** (design system) pedem o papel. Quem não pode é levado a Entrar e volta ao ecrã pedido depois de entrar. O servidor repete todas estas verificações.
- Início: o catálogo no modo «sem conta» (com Entrar e Criar conta no topo) para quem visita; o painel para quem entrou.
- `src/ligacoes.js` troca as acções simuladas do desenho pelas verdadeiras, sem mudar o aspecto: entrar, criar conta (código por SMS), recuperar, entrada da equipa com código, sair, e o vídeo da aula.
- A aula usa um `<video>` verdadeiro. A troca da fotografia pelo vídeo é um «remendo» em `tools/compile.mjs`, que falha a compilação se o desenho mudar.

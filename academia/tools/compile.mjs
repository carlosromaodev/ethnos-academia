// Converte os ficheiros .dc.html do «Design system» (Claude Design) em componentes React.
//
// Cada ficheiro tem três partes:
//   1. <helmet> com estilos globais (keyframes, regras de movimento reduzido);
//   2. o modelo HTML, com {{ caminho }}, <sc-if value> e <dc-import name>;
//   3. a classe `Component extends DCLogic` com o estado e a lógica do ecrã.
//
// O resultado é um módulo ES por componente em academia/src/generated/ e um
// ficheiro design.css com os estilos do <helmet>, sem repetições.
// Nada é escrito à mão nos ficheiros gerados: para mudar um ecrã, muda-se o
// .dc.html em academia/design/ e corre-se `npm run academia:build`.

import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const designDir = path.join(root, 'design');
const outDir = path.join(root, 'src', 'generated');

// Fotografias usadas no desenho (identificador do Claude Design → ficheiro do site).
// As mesmas imagens já existem em /assets, com o mesmo conteúdo (sha256 verificado).
export const blobs = {
  '8f850d8964dbc654e6a6ab6e776cde11': 'consultoria.jpg',
  'd29a816fa9949d2c1471852daa3c87a4': 'documentario.jpg',
  '73e65b7359a957a63cf016cfd2f906c5': 'escrita.jpg',
  '487014fd3d7a089e47769a4757ee9c08': 'etnografia-destaque.jpg',
  '2519471fa2067f0b8164c8c46eb7cb2e': 'etnografia.jpg',
  'f7ebd1b229b1dc74418eae5f102d648c': 'home-cont.jpg',
  '2f00f1b3c9a9100419f23bf76927b281': 'home-u1.jpg',
  '5cdad9db1e813d7e66f16b05a002b771': 'home-u2.jpg',
  'a2f1a3710e4011227eff7c66472261f0': 'joao-manuel.jpg',
  '3ef1445a67015b76a352db86b95ca8e9': 'luisa-kiala.jpg',
  'd9c590a5e0c1efe2ef6e53aaa3f28ac2': 'marta-kiala.jpg',
  'c9b9347e7d128268a751e79bb76d7f3e': 'organizacoes.jpg',
  '675c1e2f0684b103dadad692a9f1bb36': 'patrimonio.jpg',
  '46254bb6749d8904334e5e0da2611512': 'paulo-neto.jpg',
  '0c726bfd4a71c380844ab7561a7dbd13': 'workshop.jpg',
  '66724870c644f292bb764fbdb0f7bcb2': 'home-u3.jpg',
};

const attrNames = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  minlength: 'minLength', autocomplete: 'autoComplete', inputmode: 'inputMode', colspan: 'colSpan',
  rowspan: 'rowSpan', srcset: 'srcSet', crossorigin: 'crossOrigin', enterkeyhint: 'enterKeyHint',
  spellcheck: 'spellCheck', autofocus: 'autoFocus', autocapitalize: 'autoCapitalize', novalidate: 'noValidate',
  'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace', datetime: 'dateTime', contenteditable: 'contentEditable',
  playsinline: 'playsInline', autoplay: 'autoPlay', allowfullscreen: 'allowFullScreen', frameborder: 'frameBorder', accesskey: 'accessKey',
};
const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

// Remendos ao desenho para ligar a peças reais. Mantêm o aspecto do ficheiro
// original e falham na compilação se o desenho mudar, para não passarem em silêncio.
import { VIDEOS } from '../src/videos.js';
const cartoes = {"2519471fa2067f0b8164c8c46eb7cb2e": "etnografia", "73e65b7359a957a63cf016cfd2f906c5": "escrita", "c9b9347e7d128268a751e79bb76d7f3e": "inteligencia-cultural", "675c1e2f0684b103dadad692a9f1bb36": "patrimonio", "d29a816fa9949d2c1471852daa3c87a4": "documentario", "8f850d8964dbc654e6a6ab6e776cde11": "consultoria"};
const remendos = {
  // Login no telemóvel: ocupa o ecrã visível (dvh), não 844 px fixos.
  AcessoTelemovel: [[/(<div ref="\{\{ raiz \}\}" style="position:relative;)min-height:844px;/, '$1min-height:100vh;min-height:100dvh;']],
  // Entrar no computador: cabe na janela (dvh) em vez de 940 px fixos.
  AdminEntrar: [[/min-height:\{\{ altura \}\}px/g, 'min-height:100vh;min-height:100dvh']],
  // Texto pedido: «Cursos e turma» em vez de «Cursos em turma».
  AcessoDesktop: [
    [/Cursos em turma,/g, 'Cursos e turma,'],
    [/min-height:940px/g, 'min-height:100vh;min-height:100dvh'],
  ],
  'M10-Boas-vindas': [[/Cursos em turma,/g, 'Cursos e turma,']],
  // Catálogo: a fotografia de cada curso é a capa; quando se pára de deslizar, o
  // cartão mais à vista toca 3 s do vídeo do curso e volta à capa.
  Catalogo: [
    // Cursos sem turma (escrita, consultoria): abrem logo depois do pagamento.
    [/Começa a (20 Jan|9 Mar)/g, 'Acesso imediato'],
    [/<img src="\/_blob\/([a-f0-9]{32})" alt="" style="([^"]*)">/g, (m, b, st) => cartoes[b]
      ? `<video data-previa="3" data-modo="parada" data-inicio="${VIDEOS[cartoes[b]].inicio}" src="${VIDEOS[cartoes[b]].src}#t=${VIDEOS[cartoes[b]].inicio}" poster="/_blob/${b}" preload="metadata" playsinline="" aria-hidden="true" style="${st}"></video>`
      : m],
  ],
  // Curso: o vídeo toca sozinho no topo durante 7 s e pára; o resto abre com a inscrição.
  Curso: [
    [/<img src="\{\{ k\.im \}\}" alt="" style="([^"]*)">/g,
      '<video data-previa="7" data-modo="parar" data-inicio="{{ k.vi }}" src="{{ k.vid }}" poster="{{ k.im }}" preload="auto" playsinline="" autoplay="" aria-label="Prévia do curso" style="$1"></video><span class="ea-previa-fim" role="status">Prévia · o curso completo abre com a inscrição</span>'],
    // Cursos sem turma: paga-se e abre logo, sem escolher turma nem horário.
    [/(<div role="group" aria-label="Turma".*?<\/dc-import><\/sc-if><\/div><span style="([^"]*)">Inscrições até \{\{ k\.ate \}\}\.<\/span>)/g,
      '<sc-if value="{{ comTurma }}" hint-placeholder-val="{{ false }}">$1</sc-if><sc-if value="{{ semTurma }}" hint-placeholder-val="{{ false }}"><span style="$2">Sem turma nem horário: depois do pagamento tem acesso a todas as aulas, ao seu ritmo.</span></sc-if>'],
    [/Está inscrita na Turma A\./g, '{{ msgInsc }}'],
    [/(<dc-import name="Botao" rotulo="Abrir a turma"[^>]*><\/dc-import>)/g, '<sc-if value="{{ comTurma }}" hint-placeholder-val="{{ false }}">$1</sc-if>'],
    // «Ver grátis»: a aula grátis passa a tocar o vídeo verdadeiro, com som.
    [/<img src="\{\{ k\.gi \}\}" alt="" style="([^"]*)">/g,
      '<video ref="{{ videoG }}" src="{{ k.gvid }}" poster="{{ k.gi }}" playsinline="" preload="metadata" aria-label="Aula grátis" style="$1"></video>'],
    [/Aula grátis, \{\{ tG \}\} de 08:20/g, 'Aula grátis, {{ tG }} de {{ durG }}'],
  ],
  // A aula passa a ter um <video> verdadeiro no lugar da fotografia, e a barra
  // de posição segue a duração do vídeo.
  Aula: [
    [/<img src="\/_blob\/f7ebd1b229b1dc74418eae5f102d648c" alt="[^"]*" style="([^"]*)">/g,
      '<video ref="{{ videoEl }}" src="{{ videoSrc }}" poster="/_blob/f7ebd1b229b1dc74418eae5f102d648c" playsinline="" preload="metadata" aria-label="Vídeo da aula" style="$1"></video>'],
    [/<input type="range" min="0" max="1082"/g, '<input type="range" min="0" max="{{ dur }}"'],
  ],
};
const reactAttr = name => {
  if (attrNames[name]) return attrNames[name];
  if (name.startsWith('aria-') || name.startsWith('data-')) return name;
  return name.includes('-') ? camel(name) : name;
};

// Cores com nome (folha «H1 · Tokens»). Nos estilos do modelo, cada valor
// passa a var(--cor-…), para que mudar o ficheiro de tokens mude todos os ecrãs.
const tokens = {
  '#8E2D1E': 'terracota', '#7A2617': 'terracota-premida', '#233E62': 'indigo', '#C98F26': 'ocre',
  '#1A1611': 'tinta', '#3A332A': 'tinta-2', '#EADCC3': 'areia', '#F4F1EC': 'papel', '#FBFAF7': 'branco-quente',
  '#FFFFFF': 'branco', '#E5DDD0': 'linha', '#CDBFAA': 'linha-forte', '#B5AB9C': 'contorno', '#5A5145': 'texto-2',
  '#6B6255': 'texto-3', '#17613A': 'sucesso', '#1F7A45': 'sucesso-cheio', '#E8F2EC': 'sucesso-fundo',
  '#6E4B0C': 'aviso', '#F6EBD6': 'aviso-fundo', '#E4E9F0': 'info-fundo', '#F3E6E1': 'erro-fundo', '#EFE9DF': 'neutro-fundo',
};
export const tokenStats = { trocas: 0 };
const tokenize = text => text.replace(/#[0-9A-Fa-f]{6}\b/g, hex => {
  const t = tokens[hex.toUpperCase()];
  if (!t) return hex;
  tokenStats.trocas++;
  return 'var(--cor-' + t + ')';
});

const exprRe = /\{\{\s*([^}]*?)\s*\}\}/g;
function valueCode(raw, style = false) {
  const parts = [];
  let last = 0, m;
  exprRe.lastIndex = 0;
  while ((m = exprRe.exec(raw))) {
    if (m.index > last) parts.push({ text: raw.slice(last, m.index) });
    parts.push({ expr: m[1] });
    last = m.index + m[0].length;
  }
  if (last < raw.length) parts.push({ text: raw.slice(last) });
  const ex = e => e === 'true' || e === 'false' || e === 'null' ? e : 'g(v,' + JSON.stringify(e) + ')';
  if (style) for (const p of parts) if (p.text != null) p.text = tokenize(p.text);
  if (parts.length === 1 && parts[0].expr) return ex(parts[0].expr);
  if (!parts.some(p => p.expr)) return JSON.stringify(style ? parts.map(p => p.text).join('') : raw);
  return parts.map(p => p.text != null ? JSON.stringify(p.text) : 's(' + ex(p.expr) + ')').join('+');
}

function propsCode(attribs, { component = false, tag = '' } = {}) {
  const out = [];
  const names = Object.keys(attribs);
  const controlled = names.some(n => /^on(Change|Input)$/i.test(n));
  for (const name of names) {
    if (name.startsWith('hint-') || name === 'name' && component) continue;
    let raw = attribs[name];
    let key = component ? camel(name) : reactAttr(name);
    if (!component && (tag === 'input' || tag === 'textarea') && !controlled) {
      if (key === 'value') key = 'defaultValue';
      if (key === 'checked') key = 'defaultChecked';
    }
    let code = valueCode(raw, !component && key === 'style');
    if (!component && key === 'style') code = 'css(' + code + ')';
    if (!component && key === 'href' && tag === 'a') code = 'link(' + code + ')';
    out.push(JSON.stringify(key) + ':' + code);
  }
  return '{' + out.join(',') + '}';
}

const skip = new Set(['helmet', 'script', 'title', 'meta', 'link']);
function nodeCode(node, imports) {
  if (node.type === 'text') {
    const t = node.data;
    if (!t.trim() && !/\S/.test(t) && t.includes('\n')) return null;
    return valueCode(t.replace(/&nbsp;/g, '\u00a0'));
  }
  if (node.type === 'comment' || node.type === 'directive') return null;
  if (node.type === 'style') return null;
  if (node.type !== 'tag' && node.type !== 'script') return null;
  if (skip.has(node.name)) return null;
  const kids = node.children.map(c => nodeCode(c, imports)).filter(Boolean);
  if (node.name === 'sc-if') {
    return '(' + valueCode(node.attribs.value || '') + '?F(' + kids.join(',') + '):null)';
  }
  if (node.name === 'dc-import') {
    imports.add(node.attribs.name);
    return 'h(C(' + JSON.stringify(node.attribs.name) + '),' + propsCode(node.attribs, { component: true }) + ')';
  }
  return 'h(' + JSON.stringify(node.name) + ',' + propsCode(node.attribs, { tag: node.name }) + (kids.length ? ',' + kids.join(',') : '') + ')';
}

function findTag(node, name) {
  if (node.name === name) return node;
  for (const c of node.children || []) { const f = findTag(c, name); if (f) return f; }
  return null;
}
const textOf = n => (n.children || []).map(c => c.data ?? textOf(c)).join('');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const css = new Set();
const index = [];
const meta = {};

for (const file of fs.readdirSync(designDir).filter(f => f.endsWith('.dc.html')).sort()) {
  const name = file.replace(/\.dc\.html$/, '');
  const id = name.replace(/[^A-Za-z0-9_]/g, '_');
  let html = fs.readFileSync(path.join(designDir, file), 'utf8');
  for (const [re, por] of remendos[name] || []) {
    if (!re.test(html)) throw new Error(`Remendo de ${name} já não encaixa no desenho: ${re}`);
    re.lastIndex = 0;
    html = html.replace(re, por);
  }
  html = html
    .replace(/\/_blob\/([a-f0-9]{32})/g, (_, id) => '/assets/' + (blobs[id] || id));
  const doc = parseDocument(html, { lowerCaseAttributeNames: false, lowerCaseTags: false, recognizeSelfClosing: true, decodeEntities: true });
  const xdc = findTag(doc, 'x-dc');
  const helmet = xdc && findTag(xdc, 'helmet');
  if (helmet) {
    for (const st of helmet.children.filter(c => c.name === 'style')) {
      for (const line of textOf(st).split('\n').map(l => l.trim()).filter(Boolean)) css.add(line);
    }
  }
  const scriptNode = (function find(n) {
    if (n.name === 'script' && n.attribs && 'data-dc-script' in n.attribs) return n;
    for (const c of n.children || []) { const f = find(c); if (f) return f; }
    return null;
  })(doc);
  const props = JSON.parse(scriptNode?.attribs?.['data-props'] || '{}');
  const logic = textOf(scriptNode || { children: [] });
  const defaults = {};
  for (const [k, d] of Object.entries(props)) if (!k.startsWith('$') && d && 'default' in d) defaults[k] = d.default;
  // Peças de navegação: marcadas para o CSS as prender (barra em baixo, menu ao lado).
  const papel = { BarraInferior: 'barra', BarraEducador: 'barra', BarraAdmin: 'barra', MenuLateral: 'menu', MenuEducador: 'menu', MenuAdmin: 'menu', BarraTopo: 'topo' }[name];
  const first = xdc.children.find(c => c.type === 'tag' && c.name !== 'helmet');
  if (papel && first) first.attribs['data-ea'] = papel;
  const imports = new Set();
  const roots = xdc.children.map(c => nodeCode(c, imports)).filter(Boolean);
  const title = textOf(findTag(doc, 'title') || { children: [] });
  meta[name] = { title, preview: props.$preview || null, imports: [...imports].sort() };
  const body = `// Gerado a partir de academia/design/${file}. Não editar à mão.
import { DCLogic, h, F, g, s, css, link, C } from '../runtime.js';
${logic.trim().replace(/^class Component extends DCLogic/, 'class Component extends DCLogic')}
// Os valores por defeito só se aplicam ao ecrã de topo, como no Claude Design.
Component.defaults = ${JSON.stringify(defaults)};
Component.displayName = ${JSON.stringify(name)};
Component.template = function (v) { return F(${roots.join(',')}); };
export default Component;
`;
  fs.writeFileSync(path.join(outDir, id + '.js'), body);
  index.push([name, id]);
}

// Cada ecrã carrega-se à parte, com as peças de que precisa (dependências transitivas).
const closure = name => {
  const seen = new Set();
  const walk = n => { if (seen.has(n) || !meta[n]) return; seen.add(n); meta[n].imports.forEach(walk); };
  walk(name);
  return [...seen].sort();
};
const ids = Object.fromEntries(index);
fs.writeFileSync(path.join(outDir, 'index.js'),
  '// Gerado. Carregadores de cada componente do desenho e das suas peças.\n' +
  'export const load = {\n' + index.map(([n, id]) => `  ${JSON.stringify(n)}: () => import('./${id}.js'),`).join('\n') + '\n};\n' +
  'export const deps = ' + JSON.stringify(Object.fromEntries(index.map(([n]) => [n, closure(n)])), null, 1) + ';\n');
void ids;
fs.writeFileSync(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 1));
const keep = [...css].filter(l => !/^body\{margin:0(;background:#F4F1EC)?\}$/.test(l) && l !== '*{box-sizing:border-box}' && !l.startsWith('a{color:#1A1611}'));
fs.writeFileSync(path.join(outDir, 'design.css'), '/* Gerado a partir dos <helmet> do desenho. Não editar à mão. */\n' + keep.join('\n') + '\n');
console.log(`academia: ${index.length} componentes, ${keep.length} regras de estilo, ${tokenStats.trocas} cores trocadas por tokens`);

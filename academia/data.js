import { adapt } from './layout';
export const routes = {
  inicio: ['Top', 'Top'],
  catalogo: ['AlM2', 'AlD2'],
  entrar: ['AlM10L', 'AlD0a'],
  registo: ['AlM10b', 'AlD0b'],
  verificar: ['AlM10e', 'AlD0d'],
  boasvindas: ['AlM10f', 'AlD0e'],
  recuperar: ['AlMR', 'AlMR'],
  painel: ['AlM1', 'AlD1'],
  curso: ['AlM3', 'AlD3'],
  pagamento: ['AlM7', 'AlD9'],
  pedido: ['AlM14', 'AlDP'],
  compras: ['AlM16', 'AlDR'],
  reembolso: ['AlM17', 'AlDR'],
  'meus-cursos': ['AlM15', 'AlDC'],
  aula: ['AlM5', 'AlD8'],
  mural: ['AlM9', 'AlD12'],
  perfil: ['AlM11', 'AlD21'],
  ajuda: ['AlM18', 'AlDS'],
  agenda: ['AlM6', 'AlD20'],
  certificados: ['AlM12', 'AlD22'],
  formadores: ['AlM4', 'AlD4'],
  mentoria: ['AlM4', 'AlD5'],
  educador: ['EdM11', 'EdD16'],
  videos: ['EdM12', 'EdD17'],
  editor: ['EdM12', 'EdD7'],
  calendario: ['EdM11', 'EdD6'],
  convite: ['EdD15', 'EdD15'],
  admin: ['AdM13', 'AdD13'],
  conciliacao: ['AdM13', 'AdM13'],
  turmas: ['AdM13', 'AdD14'],
};

export const courses = [
  [
    'Métodos de Investigação Etnográfica',
    'etnografia',
    '45.000',
    '8',
    'Híbrido',
    'Paulo Neto',
    'A',
    '13 Jan',
    'Ter e Qui',
    '18:00',
    'O olhar etnográfico',
    'Entrar no terreno',
    'Observação participante',
    'Entrevista e conversa',
    'Diário e notas de campo',
    'Da nota ao relatório',
  ],
  [
    'Inteligência Cultural nas Organizações',
    'organizacoes',
    '35.000',
    '6',
    'Online',
    'Luísa Kiala',
    'C',
    '3 Fev',
    'Qua',
    '18:30',
    'Cultura e contexto',
    'Escuta intercultural',
    'Comunicação em equipa',
    'Mediação de conflitos',
    'Liderança inclusiva',
    'Plano de intervenção',
  ],
  [
    'Introdução ao Documentário Etnográfico',
    'documentario',
    '38.000',
    '5',
    'Híbrido',
    'João Manuel',
    'D',
    '2 Fev',
    'Sáb',
    '10:00',
    'Pesquisa e argumento',
    'Ética da imagem',
    'Planos de câmara',
    'Captação de som',
    'Montagem documental',
    'Exibição e debate',
  ],
  [
    'Património, Memória e Comunidades',
    'patrimonio',
    '40.000',
    '6',
    'Presencial',
    'João Manuel',
    'E',
    '15 Fev',
    'Seg',
    '16:00',
    'Memória e território',
    'História oral',
    'Arquivo de família',
    'Conservação',
    'Inventário colectivo',
    'Exposição comunitária',
  ],
  [
    'Fundamentos de Consultoria Sociocultural',
    'consultoria',
    '55.000',
    '8',
    'Online',
    'Luísa Kiala',
    'F',
    '18 Fev',
    'Qui',
    '19:00',
    'Diagnóstico inicial',
    'Mapear intervenientes',
    'Escuta comunitária',
    'Análise de campo',
    'Proposta de intervenção',
    'Avaliação de impacto',
  ],
  [
    'Escrita de Relatórios de Investigação',
    'escrita',
    '30.000',
    '4',
    'Online',
    'Marta Kiala',
    'B',
    '20 Jan',
    'Sáb',
    '09:00',
    'Pergunta e estrutura',
    'Organização das fontes',
    'Análise de evidências',
    'Escrita científica',
    'Revisão do texto',
    'Apresentação do relatório',
  ],
].map(([title, photo, price, weeks, format, teacher, group, date, days, time, ...modules]) => ({
  title,
  photo,
  price,
  weeks,
  format,
  teacher,
  group,
  date,
  days,
  time,
  modules,
}));

export const links = {
  Painel: 'painel',
  Início: 'painel',
  Cursos: 'catalogo',
  'Os meus cursos': 'meus-cursos',
  Agenda: 'agenda',
  Turma: 'mural',
  Turmas: 'mural',
  Perfil: 'perfil',
  Definições: 'perfil',
  Pagamentos: 'compras',
  Certificados: 'certificados',
  Ajuda: 'ajuda',
  Formadores: 'formadores',
  Vídeos: 'videos',
  Criar: 'editor',
  Calendário: 'calendario',
  'Visão geral': 'admin',
  Geral: 'admin',
  'Pagam.': 'conciliacao',
  'Educad.': 'educador',
  Educadores: 'educador',
};

export const destinations = {
  register: 'registo',
  profile: 'perfil',
  loginPage: 'entrar',
  home: 'painel',
  catalog: 'catalogo',
  lesson: 'aula',
  help: 'ajuda',
  community: 'mural',
  certificate: 'certificados',
  teacher: 'formadores',
  refund: 'reembolso',
  upload: 'videos',
  editor: 'editor',
  all: 'meus-cursos',
  M1: 'painel',
  M2: 'catalogo',
  M3: 'curso',
  M4: 'mentoria',
  M5: 'aula',
  M6: 'agenda',
  M7: 'pagamento',
  M9: 'mural',
  M10: 'entrar',
  M10L: 'entrar',
  M10b: 'registo',
  M10e: 'verificar',
  M10f: 'boasvindas',
  M11: 'perfil',
  M12: 'certificados',
  M14: 'pedido',
  M15: 'meus-cursos',
  M16: 'compras',
  M17: 'reembolso',
  M18: 'ajuda',
  MR: 'recuperar',
};

export async function portal(body) {
  const response = await fetch(
    '/api/portal',
    body
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      : { cache: 'no-store' },
  );
  if (!response.ok) {
    if (!body && response.status === 401) return null;
    throw new Error((await response.json()).error || 'Falha ao iniciar sessão.');
  }
  return response.json();
}

export function read(key, initial) {
  try {
    return JSON.parse(localStorage.getItem('ethnos.web.' + key)) ?? initial;
  } catch {
    return initial;
  }
}
export function save(key, value) {
  localStorage.setItem('ethnos.web.' + key, JSON.stringify(value));
}

const templates = new Map();
const prepared = new Map();
async function loadGroup(group) {
  const response = await fetch('academia/' + group + '.html');
  if (!response.ok) throw Error('Falha ao carregar a página.');
  const root = document.createElement('template');
  root.innerHTML = await response.text();
  return root.content;
}

// Os passos de acesso são componentes React e dispensam o ficheiro de pranchas.
const accessScreens = new Set(['AlM10L', 'AlD0a', 'AlM10b', 'AlD0b', 'AlM10e', 'AlD0d', 'AlMR']);
export async function screen(id) {
  if (accessScreens.has(id)) return '';
  if (prepared.has(id)) return prepared.get(id);
  const group = id.slice(0, 3);
  if (!templates.has(group))
    templates.set(
      group,
      loadGroup(group).catch((error) => {
        templates.delete(group);
        throw error;
      }),
    );
  const doc = await templates.get(group);
  const original = doc.getElementById(id);
  const markup =
    id === 'Top' ? original.innerHTML : adapt(original.content.firstElementChild.cloneNode(true), id);
  prepared.set(id, markup);
  return markup;
}

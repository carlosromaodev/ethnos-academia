// Cursos e aulas. Vídeos de ensaio servidos pelo próprio site (assets/videos),
// até haver serviço de vídeo próprio. Origem e licenças: assets/videos/LEIA-ME.md.
const V = n => '/assets/videos/' + n + '.mp4';

export const CURSOS = {
  etnografia: { titulo: 'Métodos de Investigação Etnográfica', apresentacao: V('etnografia'), aulas: [
    { id: '3.1', titulo: 'O que observar num mercado', video: V('aula-a') },
    { id: '3.2', titulo: 'Notas de campo no mercado', video: V('aula-b') },
    { id: '3.3', titulo: 'Entrevista e conversa', video: V('aula-c') },
  ] },
  escrita: { semTurma: true, titulo: 'Escrita de Investigação', apresentacao: V('escrita'), aulas: [
    { id: '1.1', titulo: 'Do caderno ao texto', video: V('escrita') },
  ] },
  'inteligencia-cultural': { titulo: 'Inteligência Cultural', apresentacao: V('inteligencia-cultural'), aulas: [
    { id: '1.1', titulo: 'Ler o contexto', video: V('inteligencia-cultural') },
  ] },
  patrimonio: { titulo: 'Património, Memória e Comunidades', apresentacao: V('patrimonio'), aulas: [
    { id: '1.1', titulo: 'O que é património', video: V('patrimonio') },
  ] },
  documentario: { titulo: 'Introdução ao Documentário Etnográfico', apresentacao: V('documentario'), aulas: [
    { id: '1.1', titulo: 'Filmar sem interromper', video: V('documentario') },
  ] },
  consultoria: { semTurma: true, titulo: 'Fundamentos de Consultoria Sociocultural', apresentacao: V('consultoria'), aulas: [
    { id: '1.1', titulo: 'O pedido do cliente', video: V('consultoria') },
  ] },
};

export const cursoPublico = (id, c) => ({ id, titulo: c.titulo, semTurma: !!c.semTurma, apresentacao: c.apresentacao, aulas: c.aulas.map(a => ({ id: a.id, titulo: a.titulo })) });

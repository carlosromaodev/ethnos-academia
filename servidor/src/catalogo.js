// Cursos e aulas. Os vídeos são públicos, só para ensaio, até haver serviço de vídeo próprio.
const V = n => 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/' + n + '.mp4';

export const CURSOS = {
  etnografia: { titulo: 'Métodos de Investigação Etnográfica', apresentacao: V('ForBiggerBlazes'), aulas: [
    { id: '3.1', titulo: 'O que observar num mercado', video: V('ElephantsDream') },
    { id: '3.2', titulo: 'Notas de campo no mercado', video: V('BigBuckBunny') },
    { id: '3.3', titulo: 'Entrevista e conversa', video: V('Sintel') },
  ] },
  escrita: { titulo: 'Escrita de Investigação', apresentacao: V('ForBiggerEscapes'), aulas: [
    { id: '1.1', titulo: 'Do caderno ao texto', video: V('TearsOfSteel') },
  ] },
  'inteligencia-cultural': { titulo: 'Inteligência Cultural', apresentacao: V('ForBiggerFun'), aulas: [
    { id: '1.1', titulo: 'Ler o contexto', video: V('ElephantsDream') },
  ] },
  patrimonio: { titulo: 'Património, Memória e Comunidades', apresentacao: V('ForBiggerJoyrides'), aulas: [
    { id: '1.1', titulo: 'O que é património', video: V('Sintel') },
  ] },
  documentario: { titulo: 'Introdução ao Documentário Etnográfico', apresentacao: V('ForBiggerMeltdowns'), aulas: [
    { id: '1.1', titulo: 'Filmar sem interromper', video: V('TearsOfSteel') },
  ] },
  consultoria: { titulo: 'Fundamentos de Consultoria Sociocultural', apresentacao: V('ForBiggerBlazes'), aulas: [
    { id: '1.1', titulo: 'O pedido do cliente', video: V('BigBuckBunny') },
  ] },
};

export const cursoPublico = (id, c) => ({ id, titulo: c.titulo, apresentacao: c.apresentacao, aulas: c.aulas.map(a => ({ id: a.id, titulo: a.titulo })) });

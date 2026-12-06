import { Platform } from 'react-native';

export const colors = {
  paper: '#FBFAF7', ink: '#1A1611', muted: '#62584C',
  line: '#E4DED3', neutral: '#F4F1EC', red: '#8E2D1E',
  blue: '#233E62', gold: '#C98F26', sand: '#EADCC3', green: '#25D366',
};
export const fonts = { regular: 'Geist', medium: 'GeistMedium', semibold: 'GeistSemibold', italic: 'Newsreader', mono: 'PlexMono' };

export const email = 'geral@ethnos.ao';
const origin = process.env.EXPO_PUBLIC_SITE_URL || 'https://ethnos-academia.vercel.app';
const phone = process.env.EXPO_PUBLIC_WHATSAPP_NUMBER;
export const academy = (route = 'catalogo') =>
  (Platform.OS === 'web' ? '' : origin) + '/academia.html#' + route;
export const mail = (subject, body) =>
  'mailto:' + email + '?subject=' + encodeURIComponent(subject) +
  (body ? '&body=' + encodeURIComponent(body) : '');
export const hasWhatsApp = /^244\d{9}$/.test(phone || '');
export const contact = (subject = 'Pedido de serviço ETHNOS') =>
  hasWhatsApp ? 'https://wa.me/' + phone + '?text=' + encodeURIComponent(subject) : mail(subject);

export const channels = [
  { name: 'Instagram', icon: 'instagram', href: process.env.EXPO_PUBLIC_ETHNOS_INSTAGRAM },
  { name: 'Facebook', icon: 'facebook', href: process.env.EXPO_PUBLIC_ETHNOS_FACEBOOK },
  { name: 'LinkedIn', icon: 'linkedin', href: process.env.EXPO_PUBLIC_ETHNOS_LINKEDIN },
  { name: 'YouTube', href: process.env.EXPO_PUBLIC_ETHNOS_YOUTUBE },
];

export const units = [
  { id: 'academia', name: 'Academia', description: 'Cursos online, presenciais e híbridos.',
    color: colors.red, tint: '#F3E6E1', foreground: colors.paper, image: require('../assets/home-u1.jpg') },
  { id: 'research', name: 'Research', description: 'Linhas de investigação, estudos e publicações.',
    color: colors.blue, tint: '#E4E9F0', foreground: colors.paper, image: require('../assets/home-u2.jpg') },
  { id: 'consulting', name: 'Consulting', description: 'Consultoria sociocultural e inteligência cultural.',
    color: colors.gold, tint: '#F3EAD8', foreground: colors.ink, image: require('../assets/home-u3.jpg') },
  { id: 'audiovisual', name: 'Audiovisual', description: 'Documentário e registo etnográfico em vídeo.',
    color: colors.ink, tint: '#E6E2DC', foreground: colors.paper, image: require('../assets/home-u4.jpg') },
  { id: 'projetos', name: 'Projetos Culturais', description: 'Património, memória e comunidades.',
    color: colors.sand, tint: '#F1E9DA', foreground: colors.ink, image: require('../assets/home-u5.jpg') },
];

export const courses = [
  { date: '13 JAN', starts: '2027-01-13T00:00:00+01:00', cohort: 'TURMA A · 2027', title: 'Métodos de Investigação Etnográfica', format: 'HÍBRIDO · 8 SEMANAS',
    image: require('../assets/etnografia.jpg'), teacher: 'Paulo Neto', avatar: require('../assets/paulo-neto.jpg'),
    schedule: 'Ter e Qui · 18:00', price: '45.000', installment: '22.500', route: 'curso' },
  { date: '20 JAN', starts: '2027-01-20T00:00:00+01:00', cohort: 'TURMA B · 2027', title: 'Escrita de Relatórios de Investigação', format: 'ONLINE · 4 SEMANAS',
    image: require('../assets/escrita.jpg'), teacher: 'Marta Kiala', avatar: require('../assets/marta-kiala.jpg'),
    schedule: 'Sáb · 09:00', price: '30.000', installment: '15.000', route: 'curso-5' },
  { date: '03 FEV', starts: '2027-02-03T00:00:00+01:00', cohort: 'TURMA C · 2027', title: 'Inteligência Cultural nas Organizações', format: 'ONLINE · 6 SEMANAS',
    image: require('../assets/organizacoes.jpg'), teacher: 'Luísa Kiala', avatar: require('../assets/luisa-kiala.jpg'),
    schedule: 'Qua · 18:30', price: '35.000', installment: '17.500', route: 'curso-1' },
];

export const studies = [
  { label: 'ESTUDO · 2026', title: 'Mercados informais e redes de confiança em Luanda', meta: 'PDF · 42 pp.',
    image: require('../assets/home-aud-1.jpg'), description: 'Um estudo da unidade Research sobre mercados informais e redes de confiança em Luanda.' },
  { label: 'ARTIGO · 2025', title: 'Juventude, música e identidade urbana', meta: 'PDF · 18 pp.',
    image: require('../assets/home-aud-3.jpg'), description: 'Um artigo da unidade Research sobre juventude, música e identidade urbana em Angola.' },
  { label: 'RELATÓRIO · 2025', title: 'Práticas culturais e trabalho nas organizações angolanas', meta: 'PDF · 64 pp.',
    image: require('../assets/organizacoes.jpg'), description: 'Um relatório da unidade Research sobre cultura no local de trabalho em Angola.' },
];

export const cases = [
  { label: 'ARTIGO · CASO 01', title: 'Comunidades e projeto de água', meta: 'Huíla · 2025',
    image: units[4].image, description: 'Diagnóstico sociocultural para compreender as comunidades antes de um projeto de água.' },
  { label: 'ARTIGO · CASO 02', title: 'Banca e liderança intercultural', meta: 'Luanda · 2025',
    image: require('../assets/workshop.jpg'), description: 'Formação e acompanhamento de líderes em inteligência cultural.' },
  { label: 'ARTIGO · CASO 03', title: 'Programa de emprego jovem', meta: 'Benguela · 2024',
    image: require('../assets/consultoria.jpg'), description: 'Avaliação de impacto social para identificar o que muda na vida das pessoas.' },
];

export const feature = { title: 'ETHNOS Filmes', meta: 'Apresentação · excerto', image: units[3].image, video: require('../assets/home/home-u4.mp4') };
export const films = [
  { title: 'Vozes do mercado', meta: 'Documentário · excerto', image: require('../assets/home-aud-1.jpg'), video: require('../assets/home/home-aud-1.mp4') },
  { title: 'Ofícios de Benguela', meta: 'Série · excerto', image: require('../assets/home-aud-2.jpg'), video: require('../assets/home/home-aud-2.mp4') },
  { title: 'Memória do Kuduro', meta: 'Curta · excerto', image: require('../assets/home-aud-3.jpg'), video: require('../assets/home/home-aud-3.mp4') },
];

export const project = {
  label: 'EM CURSO · MBANZA KONGO', title: 'Arquivo vivo das tradições orais',
  description: 'Registo e devolução às comunidades de histórias, cantos e saberes.',
  image: require('../assets/home-proj.jpg'),
};

export const events = [
  { date: '13 JAN', unit: 0, title: 'Aula aberta: o olhar etnográfico', meta: '18:00 · 90 min · Online',
    detail: 'Aula aberta online para explorar o olhar etnográfico. Consulte a Academia para acompanhar as inscrições.',
    image: courses[0].image, href: academy() },
  { date: '24 JAN', unit: 1, title: 'Apresentação do estudo sobre mercados', meta: '17:00 · Auditório ETHNOS, Luanda',
    detail: 'Apresentação em Luanda do estudo sobre mercados informais. Contacte a ETHNOS para confirmar a disponibilidade.',
    image: films[0].image },
  { date: '07 FEV', unit: 3, title: 'Exibição: Vozes do mercado', meta: '19:00 · Cine Atlântico, Luanda',
    detail: 'Exibição do documentário seguida de debate. Contacte a ETHNOS para confirmar a disponibilidade e o preço.',
    image: units[3].image },
];

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { academy, cases, colors, contact, courses, email, events, feature, films, fonts, hasWhatsApp, mail, project, studies, units } from './content';
import { BlockMark } from './Scenes';
import { Action, Brand, Copy, Icon, Label, Photo, PhotoPanel, Section, Title } from './ui';

function Rail({ mobile, inset, items, render }) {
  if (mobile) {
    return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.row, { paddingHorizontal: inset }]}>
      {items.map(item => <View key={item.title} style={{ width: 264 }}>{render(item)}</View>)}
    </ScrollView>;
  }
  return (
    <View style={styles.row}>
      {items.map(item => <View key={item.title} style={{ flex: 1, minWidth: 0 }}>{render(item)}</View>)}
    </View>
  );
}

function UnitIntro({ index, mobile, title, italic, children, photoContent, reverse, style }) {
  const unit = units[index];
  return (
    <View style={[styles.intro, mobile && { flexDirection: 'column', gap: 18 },
      reverse && !mobile && { flexDirection: 'row-reverse' }, style]}>
      {mobile && <PhotoPanel source={unit.image} style={{ aspectRatio: 1.65 }}>{photoContent}</PhotoPanel>}
      <View style={[styles.introCopy, !mobile && { flex: 1 }]}>
        <View style={[styles.row, { alignItems: 'center', justifyContent: 'space-between', gap: 8 }]}>
          <Brand size={32} unit={unit} />
          <Label>0{index + 1} / 05</Label>
        </View>
        <Title size={mobile ? 36 : 55} italic={italic} accent={index === 1 ? colors.blue : colors.red}>{title}</Title>
        {children}
      </View>
      {!mobile && <PhotoPanel source={unit.image} style={{ flex: 1.15, minHeight: 330 }}>{photoContent}</PhotoPanel>}
    </View>
  );
}

function BodySection({ id, layout, bind, children, background }) {
  return (
    <View nativeID={id} onLayout={bind(id)} style={{ backgroundColor: background }}>
      <Section inset={layout.inset} style={{ paddingTop: layout.mobile ? 43 : 91, paddingBottom: layout.mobile ? 10 : 52,
        gap: layout.mobile ? 19 : 38 }}>
        <Animated.View style={[{ gap: layout.mobile ? 19 : 38 }, layout.reveal(id)]}>{children}</Animated.View>
      </Section>
    </View>
  );
}

function Tags({ children }) {
  return <View style={[styles.row, { gap: 6, flexWrap: 'wrap' }]}>
    {children.map(tag => <Label key={tag} color={colors.ink} style={styles.tag}>{tag}</Label>)}
  </View>;
}

function CourseCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={[styles.spread, { backgroundColor: colors.red, padding: 11, alignItems: 'center' }]}>
        <Label color={colors.paper} style={styles.date}>{item.date}</Label><Label color={colors.paper}>{item.cohort}</Label>
      </View>
      <Photo source={item.image} style={{ height: 125 }} />
      <View style={[styles.cardBody, { flex: 1 }]}>
        <Label color={colors.red}>{item.format}</Label>
        <Title size={24} level={3}>{item.title}</Title>
        <View style={[styles.row, { alignItems: 'center', gap: 9, marginTop: 'auto' }]}>
          <Photo source={item.avatar} style={{ width: 34, height: 34, borderRadius: 17 }} />
          <View style={{ flex: 1 }}>
            <Copy color={colors.ink} style={styles.compactText}>{item.teacher}</Copy>
            <Copy style={styles.compactText}>{item.schedule}</Copy>
          </View>
        </View>
        <View style={styles.divided}>
          <Text style={styles.price}>Kz {item.price}</Text>
          <Copy style={styles.compactText}>ou 2 × {item.installment}</Copy>
        </View>
        <Tags>{['Express', 'Referência', 'Transferência']}</Tags>
        <Action href={academy(item.route)} tone="red" arrow compact style={styles.full}>Inscrever</Action>
      </View>
    </View>
  );
}

function ArticleCard({ item, open, color }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={'Ver ' + item.title}
      onPress={() => open({ ...item, action: 'Solicitar publicação' })}
      style={({ hovered, pressed }) => [styles.card, { opacity: pressed ? .72 : hovered ? .85 : 1 }]}>
      <Photo source={item.image} style={{ height: 142 }} />
      <View style={[styles.cardBody, { flex: 1 }]}>
        <Label color={color}>{item.label}</Label>
        <Title size={24} level={3}>{item.title}</Title>
        <Label style={{ marginTop: 'auto' }}>{item.meta}</Label>
        <Copy color={color} style={styles.compactText}>Ver publicação →</Copy>
      </View>
    </Pressable>
  );
}

function FilmCard({ item, open, featured = false }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={'Reproduzir ' + item.title}
      style={({ hovered, pressed }) => [{ opacity: pressed ? .7 : hovered ? .89 : 1 }]} onPress={() => open(item)}>
      <PhotoPanel source={item.image} style={{ aspectRatio: featured ? 2.1 : 1.72 }} position="center">
        <View style={styles.play}><Icon name="play" color={colors.paper} size={20} /></View>
        <Label color={colors.paper} style={styles.filmLabel}>{featured ? 'ETHNOS FILMES' : 'VER EXCERTO'}</Label>
      </PhotoPanel>
      {!featured && <View style={{ gap: 4, paddingTop: 11 }}>
        <Title size={24} level={3}>{item.title}</Title>
        <Copy style={styles.compactText}>{item.meta}</Copy>
      </View>}
    </Pressable>
  );
}

export function Editorial({ layout, bind, open, go }) {
  const { mobile, inset } = layout;
  const rail = { mobile, inset };
  const edge = mobile ? { marginHorizontal: -inset } : undefined;
  return (
    <>
      <BodySection id="academia" layout={layout} bind={bind}>
        <UnitIntro index={0} mobile={mobile} title="Aprender em " italic="turma."
          photoContent={<View style={styles.photoBanner}>
            <Label color={colors.paper} style={styles.date}>13 JAN</Label>
            <View style={{ flex: 1 }}><Label color={colors.paper}>TURMAS DE JANEIRO</Label>
              <Copy color={colors.paper} style={styles.compactText}>3 cursos · Academia</Copy></View>
            {!mobile && <Action href={academy()} tone="light" arrow compact>Inscrever</Action>}
          </View>}>
          <Copy>Cursos online, presenciais e híbridos, com formador, colegas e certificado no fim.</Copy>
          <Tags>{['6 cursos', '3 modalidades', '24 lugares por turma']}</Tags>
          <View style={[styles.row, { flexWrap: 'wrap' }]}>
            <Action href={academy()} tone="red" arrow>Ver cursos e turmas</Action>
            {!mobile && <Action href={academy('entrar')}>Entrar</Action>}
          </View>
        </UnitIntro>
        <View style={styles.spread}>
          <View style={{ gap: 4, flex: 1 }}><Label>PRÓXIMAS TURMAS</Label>
            <Title size={mobile ? 29 : 41} italic="turma.">Escolha a sua </Title></View>
          <Action href={academy()} tone="text" compact arrow>Ver todas</Action>
        </View>
        <View style={edge}><Rail {...rail} items={courses} render={item => <CourseCard item={item} />} /></View>
      </BodySection>

      <BodySection id="research" layout={layout} bind={bind}>
        <UnitIntro index={1} mobile={mobile} title="Research" reverse>
          <Copy>Linhas de investigação, estudos e publicações sobre sociedade e cultura em Angola.</Copy>
          <Tags>{['Cidade e mercados', 'Juventude', 'Trabalho e organizações', 'Memória']}</Tags>
          <Action href="#publicacoes" onPress={go('publicacoes')} arrow>Ver publicações</Action>
        </UnitIntro>
        <View nativeID="publicacoes" onLayout={bind('publicacoes', 'research')} style={edge}>
          <Rail {...rail} items={studies} render={item => <ArticleCard item={item} open={open} color={colors.blue} />} />
        </View>
      </BodySection>

      <BodySection id="consulting" layout={layout} bind={bind}>
        <UnitIntro index={2} mobile={mobile} title="Consulting">
          <Copy>Consultoria sociocultural e inteligência cultural para empresas e instituições.</Copy>
          <View style={styles.divided}>
            {['Diagnóstico', 'Formação de equipas', 'Avaliação de impacto'].map((name, n) => (
              <View key={name} style={styles.service}><Copy style={styles.compactText} color={colors.ink}>{name}</Copy><Label>0{n + 1}</Label></View>
            ))}
          </View>
          <Action href={contact('Pedido de proposta de consultoria')} tone="dark" arrow>Pedir proposta</Action>
        </UnitIntro>
        <View style={[styles.callout, mobile && { alignItems: 'flex-start', flexDirection: 'column' }]}>
          <View style={{ gap: 4, flexShrink: 1 }}><Label>SOLICITAR CONSULTORIA</Label>
            <Title italic="desafio." size={mobile ? 28 : 38}>Conte-nos o </Title>
            <Copy>Pedidos não exigem inscrição num curso.</Copy>
          </View>
          <Action href={contact('Pedido de proposta de consultoria')} tone="dark" icon={hasWhatsApp ? 'message' : 'mail'}>
            {hasWhatsApp ? 'Pedir proposta no WhatsApp' : 'Pedir proposta por e-mail'}
          </Action>
        </View>
        <View style={{ gap: 5 }}>
          <Title size={mobile ? 29 : 40} italic="publicados.">Casos </Title>
          <Copy>Consultorias já realizadas, contadas em artigo.</Copy>
        </View>
        <View style={edge}>
          <Rail {...rail} items={cases} render={item => <ArticleCard item={item} open={open} color={colors.red} />} />
        </View>
      </BodySection>

      <BodySection id="audiovisual" layout={layout} bind={bind}>
        <View style={[styles.intro, mobile && { flexDirection: 'column-reverse', gap: 18 }]}>
          <View style={[styles.introCopy, !mobile && { flex: 1 }]}>
            <View style={[styles.spread, { alignItems: 'center' }]}><Brand unit={units[3]} size={32} /><Label>04 / 05</Label></View>
            <Title size={mobile ? 36 : 55}>Audiovisual</Title>
            <Copy>Documentário e registo etnográfico em vídeo.</Copy>
            <Action href="#producoes" onPress={go('producoes')} arrow>Ver produções</Action>
          </View>
          <View style={!mobile && { flex: 1.2 }}><FilmCard item={feature} open={open} featured /></View>
        </View>
        <View nativeID="producoes" onLayout={bind('producoes', 'audiovisual')} style={edge}><Rail {...rail} items={films} render={item => <FilmCard item={item} open={open} />} /></View>
      </BodySection>

      <BodySection id="projetos" layout={layout} bind={bind}>
        <UnitIntro index={4} mobile={mobile} title="Projetos " italic="Culturais">
          <Copy>Património, memória e comunidades.</Copy>
          <Tags>{['Mbanza Kongo · em curso', 'Benguela · arquivo', 'Luanda · memória urbana']}</Tags>
          <Action onPress={() => open({ ...project, action: 'Contactar sobre o projeto' })} arrow>Conhecer projetos</Action>
        </UnitIntro>
        <PhotoPanel source={project.image} style={{ minHeight: mobile ? 380 : 440 }}
          shades={['rgba(26,22,17,.04)', 'rgba(26,22,17,.86)']}>
          <View style={{ padding: mobile ? 21 : 38, gap: 10, maxWidth: 550 }}>
            <Label color="#F4DBC0">{project.label}</Label>
            <Title color={colors.paper} size={mobile ? 34 : 55}>{project.title}</Title>
            <Copy color={colors.paper}>{project.description}</Copy>
            <Action onPress={() => open({ ...project, action: 'Contactar sobre o projeto' })} tone="whiteLine" arrow>Ver projeto</Action>
          </View>
        </PhotoPanel>
      </BodySection>
    </>
  );
}

export function Agenda({ layout, bind, open }) {
  const [filter, setFilter] = useState(null);
  return (
    <View nativeID="agenda" onLayout={bind('agenda')} style={{ backgroundColor: colors.neutral, marginTop: layout.mobile ? 36 : 10 }}>
      <Section inset={layout.inset} style={{ paddingVertical: layout.mobile ? 43 : 88, gap: 20 }}>
        <Label>AGENDA</Label>
        <Title size={layout.mobile ? 36 : 62} italic="encontros.">Próximos </Title>
        {!layout.mobile && (
          <View style={[styles.row, { flexWrap: 'wrap' }]}>
            {[null, 0, 1, 3].map(unit => (
              <Action key={unit ?? 'all'} tone={unit === filter ? 'dark' : 'line'} compact
                accessibilityState={{ selected: unit === filter }} onPress={() => setFilter(unit)}>
                {unit === null ? 'Todos' : units[unit].name}
              </Action>
            ))}
          </View>
        )}
        <View style={{ gap: 11 }}>
          {events.filter(event => layout.mobile || filter === null || event.unit === filter).map(event => (
            <View key={event.title} style={[styles.event, layout.mobile && { flexWrap: 'wrap' }]}>
              <Photo source={event.image} style={{ width: layout.mobile ? 60 : 132, height: layout.mobile ? 77 : 93 }} />
              <View style={{ flex: 1, gap: 4, minWidth: 150 }}>
                <Label color={colors.red}>{event.date} · {units[event.unit].name.toUpperCase()}</Label>
                <Title size={layout.mobile ? 22 : 30} level={3}>{event.title}</Title>
                <Copy style={styles.compactText}>{event.meta}</Copy>
              </View>
              <Action tone="line" compact arrow onPress={() => open({ ...event, description: event.detail,
                label: event.date + ' · ' + event.meta, action: event.href ? 'Ir para a Academia' : 'Consultar disponibilidade' })}>
                {event.unit === 0 ? 'Inscrever' : 'Reservar lugar'}
              </Action>
            </View>
          ))}
        </View>
      </Section>
    </View>
  );
}

function Newsletter() {
  const [address, setAddress] = useState('');
  const [feedback, setFeedback] = useState('');
  async function subscribe() {
    const value = address.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setFeedback('Introduza um e-mail válido.');
      return;
    }
    try {
      await Linking.openURL(mail('Novidades ETHNOS', 'Gostaria de receber as novidades da ETHNOS neste endereço: ' + value));
      setFeedback('Envie a mensagem na sua aplicação de e-mail para concluir o pedido.');
    } catch {
      setFeedback('Envie o pedido para ' + email + '.');
    }
  }
  return (
    <View style={styles.footerColumn}>
      <Label color={colors.sand}>NOVIDADES</Label>
      <Copy color={colors.paper} style={styles.compactText}>Novas turmas, estudos e exibições.</Copy>
      <TextInput accessibilityLabel="O seu e-mail" placeholder="O seu e-mail" placeholderTextColor="#BDB0A0"
        value={address} onChangeText={value => { setAddress(value); setFeedback(''); }}
        onSubmitEditing={subscribe} keyboardType="email-address" autoComplete="email" autoCapitalize="none"
        style={styles.input} />
      <Action onPress={subscribe} arrow compact tone="whiteLine">Pedir subscrição</Action>
      {!!feedback && <Copy color={colors.sand} style={styles.compactText} accessibilityLiveRegion="polite">{feedback}</Copy>}
    </View>
  );
}

function Ribbon({ mobile, reduced, visible, width }) {
  const progress = useRef(new Animated.Value(0)).current;
  const tile = mobile ? 114 : 214;
  const rowWidth = tile * units.length;
  const repetitions = Math.max(2, Math.ceil(width / rowWidth) + 1);
  useEffect(() => {
    if (reduced || !visible) return;
    const cycle = Animated.loop(Animated.timing(progress, { toValue: 1, duration: 27000,
      easing: Easing.linear, useNativeDriver: Platform.OS !== 'web', isInteraction: false }));
    cycle.start();
    return () => cycle.stop();
  }, [visible, progress, reduced]);
  return (
    <View aria-hidden accessibilityElementsHidden style={{ overflow: 'hidden', marginTop: 36 }}>
      <Animated.View style={{ flexDirection: 'row', width: rowWidth * repetitions, transform: [
        { translateX: reduced ? 0 : progress.interpolate({ inputRange: [0, 1], outputRange: [0, -rowWidth] }) },
      ] }}>
        {Array.from({ length: repetitions }, (_, round) => units.map(unit => (
          <View key={round + unit.id} style={[styles.ribbonBlock, { backgroundColor: unit.color, width: tile }]}>
            <Text style={{ fontFamily: fonts.medium, fontSize: mobile ? 11 : 13, color: unit.foreground }}>{unit.name}</Text>
          </View>
        )))}
      </Animated.View>
    </View>
  );
}

export function Footer({ layout, bind, go, reduced, visible }) {
  const { mobile, inset, width } = layout;
  const stationary = useRef(new Animated.Value(0)).current;
  return (
    <View nativeID="contacto" onLayout={bind('contacto')} style={{ backgroundColor: colors.ink, overflow: 'hidden' }}>
      <Section inset={inset} style={{ paddingTop: mobile ? 52 : 95, gap: mobile ? 32 : 55 }}>
        <View style={[styles.spread, mobile && { flexDirection: 'column', gap: 24 }]}><View style={{ gap: 13, flex: 1 }}>
          <Label color={colors.sand}>CONTACTO</Label>
          <Title color={colors.paper} accent="#E3AD82" size={mobile ? 48 : 80} italic="connosco.">Trabalhe </Title>
          <Copy color="#E1D6C7">Pedidos às unidades não exigem inscrição num curso.</Copy>
          <View style={[styles.row, { flexWrap: 'wrap' }]}>
            <Action href={contact()} tone="green" icon={hasWhatsApp ? 'message' : 'mail'} arrow>{hasWhatsApp ? 'Falar no WhatsApp' : 'Pedir um serviço'}</Action>
            <Action href={academy()} tone="whiteLine">Explorar cursos</Action>
          </View>
        </View>
        <View style={{ alignSelf: 'center', marginHorizontal: mobile ? 0 : 32 }}>
          <BlockMark size={mobile ? 150 : 180} mobile={mobile} progress={stationary} reduced={reduced || !visible} />
        </View></View>
        <View style={[styles.footerGrid, mobile && { flexWrap: 'wrap', gap: 24 }]}>
          <View style={styles.footerColumn}>
            <Label color={colors.sand}>UNIDADES</Label>
            {units.map(unit => <Action key={unit.id} href={unit.id === 'academia' ? academy() : '#' + unit.id}
              onPress={unit.id === 'academia' ? undefined : go(unit.id)} tone="whiteText" compact>{unit.name}</Action>)}
          </View>
          <View style={styles.footerColumn}>
            <Label color={colors.sand}>CONTACTOS</Label>
            <Action href={'mailto:' + email} tone="whiteText" compact>{email}</Action>
            <Copy color={colors.paper} style={styles.compactText}>Luanda, Angola</Copy>
            <Copy color="#E1D6C7" style={styles.compactText}>Seg a sex · 9:00–18:00</Copy>
          </View>
          <Newsletter />
        </View>
      </Section>
      <Ribbon mobile={mobile} reduced={reduced} visible={visible} width={width} />
      <Section inset={inset} style={[styles.spread, { alignItems: 'center', flexWrap: 'wrap', paddingVertical: 12 }]}>
        <Label color={colors.sand}>© 2026 ETHNOS Angola</Label>
        <Action href="#inicio" onPress={go('inicio')} compact arrow="↑" tone="whiteText">Voltar ao topo</Action>
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  spread: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  intro: { flexDirection: 'row', alignItems: 'stretch', gap: 43 },
  introCopy: { justifyContent: 'center', gap: 15, minWidth: 0 },
  tag: { borderWidth: 1, borderColor: colors.line, paddingHorizontal: 7, paddingVertical: 3, letterSpacing: 0, fontSize: 10 },
  compactText: { fontSize: 14, lineHeight: 20 },
  card: { flex: 1, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  cardBody: { padding: 13, gap: 9 },
  full: { alignSelf: 'stretch' },
  date: { fontFamily: fonts.medium, fontSize: 21, lineHeight: 23, letterSpacing: -.6 },
  photoBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, backgroundColor: 'rgba(142,45,30,.96)' },
  divided: { borderTopColor: colors.line, borderTopWidth: 1, paddingTop: 8 },
  price: { fontFamily: fonts.medium, fontSize: 22, color: colors.ink },
  service: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  callout: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    gap: 15, padding: 21, backgroundColor: '#F3EAD8', borderLeftColor: colors.gold, borderLeftWidth: 5 },
  play: { position: 'absolute', top: '50%', left: '50%', transform: [{ translateX: -22 }, { translateY: -22 }],
    width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.paper,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#1A161199' },
  filmLabel: { padding: 12 },
  event: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper,
    flexDirection: 'row', gap: 13, alignItems: 'center', padding: 9 },
  footerGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 32, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#4A4036' },
  footerColumn: { flex: 1, minWidth: 122, gap: 6 },
  input: { fontFamily: fonts.regular, fontSize: 16, color: colors.paper,
    borderColor: '#9B8D7C', borderWidth: 1, minHeight: 46, padding: 10, width: '100%' },
  ribbonBlock: { minHeight: 36, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3 },
});

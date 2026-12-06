import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { academy, cases, channels, colors, contact, courses, email, events, feature, films, fonts, hasWhatsApp, mail, project, studies, units } from './content';
import { BlockMark } from './Scenes';
import MotionFilm from './MotionFilm';
import { Action, Brand, Copy, Label, Photo, PhotoPanel, Section, Symbol, Title } from './ui';

const web = Platform.OS === 'web';

function Reveal({ index, tilt, children, style }) {
  return <View dataSet={{ motion: 'reveal', index, snap: 1, tilt: tilt ? 1 : undefined }} style={style}>
    <View dataSet={{ revealFace: 1 }} style={{ flex: 1 }}>
      <View dataSet={{ tiltFace: 1 }} style={{ flex: 1 }}>{children}</View>
    </View>
  </View>;
}

function Rail({ mobile, inset, items, render, tilt = false, cardWidth = 282 }) {
  const cards = items.map((item, index) => (
    <Reveal key={item.title} index={index} tilt={tilt} style={mobile ? { width: cardWidth } : { flex: 1, minWidth: 0 }}>
      {render(item)}
    </Reveal>
  ));
  return mobile
    ? <ScrollView horizontal dataSet={{ motionRail: 1 }} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.row, { paddingHorizontal: inset }]}>{cards}</ScrollView>
    : <View style={styles.row}>{cards}</View>;
}

function Unfold({ children, layout, id }) {
  return <View dataSet={{ motion: 'unfold' }}>
    <Animated.View dataSet={{ unfoldFace: 1 }} style={web ? undefined : layout.unfold(id)}>{children}</Animated.View>
  </View>;
}

function UnitIntro({ index, layout, title, italic, children, photoContent }) {
  const { mobile } = layout;
  const unit = units[index];
  const cover = index === 1 && !mobile;
  const imageFirst = index === 2;
  const fadeDown = mobile || cover || index === 4;
  const panelHeight = mobile ? 0 : index === 0 ? 480 : 440;
  const photo = <PhotoPanel source={unit.image} parallax={-40}
    shades={fadeDown ? ['transparent', index === 4 && !mobile ? '#EADCC380' : unit.color] : [unit.color, 'transparent']}
    start={fadeDown ? { x: .5, y: .15 } : { x: imageFirst ? 1 : 0, y: .5 }}
    end={fadeDown ? { x: .5, y: 1 } : { x: imageFirst ? 0 : .9, y: .5 }}
    locations={fadeDown ? undefined : [0, imageFirst ? .64 : .56]}
    style={cover ? StyleSheet.absoluteFill : mobile ? { aspectRatio: 1.78 } : { flex: 1 }}>
    {photoContent}
  </PhotoPanel>;
  const headline = <>
    <View style={[styles.panelHeader, { borderBottomColor: unit.foreground + '55' }]}>
      <Brand size={mobile ? 30 : 40} unit={unit} onColor />
      <Label color={unit.foreground}>0{index + 1} / 05</Label>
    </View>
    <Title color={unit.foreground} size={mobile ? 42 : 76} italic={italic} accent={index === 0 ? colors.paper : colors.ink}
      style={{ lineHeight: mobile ? 44 : 75 }}>
      {title}
    </Title>
  </>;

  return (
    <Unfold layout={layout} id={unit.id}>
      <View style={[styles.intro, { backgroundColor: unit.color, minHeight: panelHeight },
        index === 4 && { borderColor: colors.ink, borderWidth: mobile ? 2 : 3 }, mobile && { flexDirection: 'column' }]}>
        {(mobile || cover || imageFirst) && photo}
        {cover ? (
          <View style={[styles.introCopy, { flex: 1, flexDirection: 'row', alignItems: 'flex-end', padding: 40, gap: 24 }]}>
            <View style={{ flex: 1, gap: 16 }}>{headline}</View>
            <View style={{ flex: 1, gap: 15 }}>{children}</View>
          </View>
        ) : <View style={[styles.introCopy, { padding: mobile ? 19 : 42 }, !mobile && { flex: 1 }]}>
          {headline}
          {children}
        </View>}
        {!mobile && !cover && !imageFirst && photo}
      </View>
    </Unfold>
  );
}

function Facts({ items, color = colors.ink, mobile = false }) {
  return <View style={[styles.facts, { borderTopColor: color + '60' }]}>
    {items.map(([value, label], index) => (
      <View key={value} style={[styles.fact, { borderLeftColor: color + '60', borderLeftWidth: index ? 1 : 0, paddingLeft: index ? 11 : 0 }]}>
        <Text style={{ fontSize: value.length > 5 ? mobile ? 19 : 28 : 34, lineHeight: value.length > 5 ? mobile ? 22 : 31 : 35, color, fontFamily: fonts.medium }}>{value}</Text>
        <Label color={color} style={{ letterSpacing: .2, lineHeight: 13 }}>{label}</Label>
      </View>
    ))}
  </View>;
}

function BodySection({ id, layout, bind, children, background }) {
  return (
    <View nativeID={id} onLayout={bind(id)} style={{ backgroundColor: background }}>
      <Section inset={layout.inset} style={{ paddingTop: layout.mobile ? 43 : 91, paddingBottom: layout.mobile ? 10 : 52,
        gap: layout.mobile ? 19 : 38 }}>
        <Animated.View style={[{ gap: layout.mobile ? 19 : 38 }, !web && layout.reveal(id)]}>{children}</Animated.View>
      </Section>
    </View>
  );
}

function Tags({ children, color = colors.ink }) {
  return <View style={[styles.row, { gap: 6, flexWrap: 'wrap' }]}>
    {children.map(tag => <Label key={tag} color={color} style={[styles.tag, color === colors.paper && { borderColor: '#FBFAF76B' }]}>{tag}</Label>)}
  </View>;
}

function CourseCountdown({ starts }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  let remaining = Math.max(0, Math.floor((Date.parse(starts) - now) / 1000));
  if (remaining === 0) return <Label>INÍCIO DA TURMA</Label>;
  const days = Math.floor(remaining / 86400);
  remaining %= 86400;
  const clock = [Math.floor(remaining / 3600), Math.floor(remaining % 3600 / 60), remaining % 60]
    .map(part => String(part).padStart(2, '0')).join(':');
  return <View style={styles.spread}>
    <Label>COMEÇA EM</Label>
    <Label color={colors.red}>{days ? days + 'd ' : ''}{clock}</Label>
  </View>;
}

function CourseCard({ item, mobile }) {
  const [day, month] = item.date.split(' ');
  return (
    <View style={[styles.card, { flexDirection: 'row' }]}>
      <View style={[styles.courseDate, { width: mobile ? 48 : 64 }]}>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={[styles.date, { color: colors.paper, fontSize: mobile ? 25 : 32, lineHeight: mobile ? 27 : 34 }]}>{day}</Text>
          <Label color={colors.paper}>{month}</Label>
        </View>
        <Text style={styles.courseCaption} dataSet={{ courseCohort: 1 }}>
          {mobile ? item.cohort.split(' · ')[0] : item.cohort}
        </Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={{ height: mobile ? 125 : 150 }}>
          <Photo source={item.image} />
          <Label color={colors.ink} style={styles.courseBadge}>{item.format}</Label>
        </View>
        <View style={[styles.cardBody, { flex: 1 }]}>
          <Title size={mobile ? 18 : 21} level={3}>{item.title}</Title>
          <View style={[styles.row, { alignItems: 'center', gap: 9, marginTop: 'auto' }]}>
            <Photo source={item.avatar} style={{ width: mobile ? 26 : 30, height: mobile ? 26 : 30 }} />
            <View style={{ flex: 1 }}>
              <Copy color={colors.ink} style={styles.compactText}>{item.teacher}</Copy>
              <Label style={{ fontSize: 10, letterSpacing: .15 }}>{item.schedule}</Label>
            </View>
          </View>
          <View style={[styles.spread, styles.divided, { alignItems: 'baseline', flexWrap: 'wrap', gap: 4 }]}>
            <Text style={styles.price}>Kz {item.price}</Text>
            <Label style={{ letterSpacing: 0 }}>ou 2 × {item.installment}</Label>
          </View>
          <View style={[styles.row, { gap: 4, flexWrap: 'wrap' }]}>
            {['Express', 'Referência', 'Transferência'].map((tag, index) => <Label key={tag} color={colors.ink}
              style={[styles.tag, { backgroundColor: index ? colors.neutral : colors.gold }]}>{tag}</Label>)}
          </View>
          <CourseCountdown starts={item.starts} />
          <Action href={academy(item.route)} tone="red" arrow compact style={styles.full}>Inscrever</Action>
        </View>
      </View>
    </View>
  );
}

function ArticleCard({ item, open, color }) {
  const research = color === colors.blue;
  const body = <View style={[styles.cardBody, { flex: 1, justifyContent: 'space-between' }]}>
    <View style={[styles.spread, { alignItems: 'center' }]}>
      <Label color={colors.ink} style={{ backgroundColor: colors.paper, paddingHorizontal: 5 }}>{item.label}</Label>
      {!research && <Label color={colors.paper}>{item.meta}</Label>}
    </View>
    <View style={{ gap: 8 }}>
      <Title size={25} level={3} color={colors.paper}>{item.title}</Title>
      <View style={[styles.spread, { alignItems: 'center' }]}>
        <Label color={colors.paper}>{research ? item.meta : ''}</Label>
        <Copy color={colors.paper} style={styles.compactText}>{research ? 'Ler estudo →' : 'Ler artigo →'}</Copy>
      </View>
    </View>
  </View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={'Ver ' + item.title}
      onPress={() => open({ ...item, action: 'Solicitar publicação' })}
      style={({ hovered, pressed }) => [styles.card, { opacity: pressed ? .72 : hovered ? .92 : 1 }]}>
      <PhotoPanel source={item.image} shades={research ? ['#233E6288', colors.blue] : ['#1A16113A', '#1A1611EC']}
        style={{ minHeight: research ? 290 : 312 }}>{body}</PhotoPanel>
    </Pressable>
  );
}

export function Editorial({ layout, bind, open, go, detail }) {
  const [audible, setAudible] = useState(null);
  const filmPreview = (item, featured = false, fill, aspect) => (
    <MotionFilm item={item} visible={layout.filmVisible} reduced={layout.reduced} featured={featured} detail={detail}
      audible={audible === item.title} onSound={enabled => setAudible(current => enabled ? item.title : current === item.title ? null : current)}
      fill={fill} aspect={aspect} />
  );
  const { mobile, inset } = layout;
  const rail = { mobile, inset };
  const filmCard = (item, aspect) => <>
    {filmPreview(item, false, false, aspect)}
    <View style={[styles.spread, { gap: 5, paddingTop: 9, alignItems: 'baseline', flexWrap: 'wrap' }]}>
      <Title size={mobile ? 20 : 24} level={3}>{item.title}</Title>
      <Copy style={styles.compactText}>{item.meta}</Copy>
    </View>
  </>;
  const edge = mobile ? { marginHorizontal: -inset } : undefined;
  return (
    <>
      <BodySection id="academia" layout={layout} bind={bind}>
        <UnitIntro index={0} layout={layout} title={"Aprender\n"} italic="em turma."
          photoContent={<View style={styles.photoBanner}>
            <Label color={colors.paper} style={styles.date}>13 JAN</Label>
            <View style={{ flex: 1 }}><View style={styles.spread}><Label color={colors.paper}>INSCRIÇÕES ABERTAS</Label><View dataSet={{ rec: 'playing' }} style={styles.noticeDot} /></View>
              <Copy color={colors.paper} style={styles.compactText}>3 cursos · Academia</Copy></View>
            {!mobile && <Action href={academy()} tone="light" arrow compact>Inscrever</Action>}
          </View>}>
          <Copy color={colors.paper}>Cursos online, presenciais e híbridos, com formador, colegas e certificado no fim.</Copy>
          <Facts color={colors.paper} items={[['6', mobile ? 'cursos' : 'cursos abertos'], ['3', 'modalidades'], ['24', mobile ? 'lugares' : 'lugares por turma']]} />
          <View style={mobile ? undefined : [styles.row, { flexWrap: 'wrap' }]}>
            <Action href={academy()} tone="light" icon="graduation" arrow style={mobile && styles.full}>Ver cursos e turmas</Action>
            {!mobile && <Action href={academy('entrar')} tone="whiteLine">Entrar</Action>}
          </View>
        </UnitIntro>
        <Reveal><View style={styles.spread}>
          <View style={{ gap: 4, flex: 1 }}><Label>PRÓXIMAS TURMAS</Label>
            <Title size={mobile ? 29 : 41} italic="turma.">Escolha a sua </Title></View>
          <Action href={academy()} tone="text" compact arrow>Ver todas</Action>
        </View></Reveal>
        <View style={edge}><Rail {...rail} items={courses} tilt render={item => <CourseCard item={item} mobile={mobile} />} /></View>
      </BodySection>

      <BodySection id="research" layout={layout} bind={bind}>
        <UnitIntro index={1} layout={layout} title="Research">
          <Copy color={colors.paper}>Linhas de investigação, estudos e publicações sobre sociedade e cultura em Angola.</Copy>
          <Tags color={colors.paper}>{['Cidade e mercados', 'Juventude', 'Trabalho e organizações', 'Memória']}</Tags>
          <Action href="#publicacoes" onPress={go('publicacoes')} tone="light" arrow style={mobile && styles.full}>Ver Research</Action>
        </UnitIntro>
        <View nativeID="publicacoes" onLayout={bind('publicacoes', 'research')} style={edge}>
          <Rail {...rail} items={studies} tilt render={item => <ArticleCard item={item} open={open} color={colors.blue} />} />
        </View>
      </BodySection>

      <BodySection id="consulting" layout={layout} bind={bind}>
        <UnitIntro index={2} layout={layout} title="Consulting">
          <Copy color={colors.ink}>Consultoria sociocultural e inteligência cultural para empresas e instituições.</Copy>
          {!mobile && <View style={styles.divided}>
            {['Diagnóstico', 'Formação de equipas', 'Avaliação de impacto'].map((name, n) => (
              <View key={name} style={styles.service}><Copy style={styles.compactText} color={colors.ink}>{name}</Copy><Label>0{n + 1}</Label></View>
            ))}
          </View>}
          <Action href={contact('Pedido de proposta de consultoria')} tone="green" icon={hasWhatsApp ? 'message' : 'mail'} arrow style={mobile && styles.full}>Pedir proposta</Action>
        </UnitIntro>
        <Reveal><View style={[styles.callout, mobile && { alignItems: 'flex-start', flexDirection: 'column' }]}>
          <View style={{ gap: 7, flexShrink: 1 }}><Label color={colors.gold}>SOLICITAR CONSULTORIA</Label>
            <Title color={colors.paper} accent={colors.gold} italic="Respondemos em 48 h." size={mobile ? 29 : 39}>Conte-nos o desafio. </Title>
            <Copy color={colors.paper} style={styles.compactText}>Pedidos não exigem inscrição num curso.</Copy>
          </View>
          <Action href={contact('Pedido de proposta de consultoria')} tone="green" icon={hasWhatsApp ? 'message' : 'mail'} style={mobile && styles.full}>
            {hasWhatsApp ? 'Pedir proposta no WhatsApp' : 'Pedir proposta por e-mail'}
          </Action>
        </View></Reveal>
        <Reveal><View style={{ gap: 5 }}>
          <Title size={mobile ? 29 : 40} italic="publicados.">Casos </Title>
          <Copy>Consultorias já realizadas, contadas em artigo.</Copy>
        </View></Reveal>
        <View style={edge}>
          <Rail {...rail} items={cases} cardWidth={250} render={item => <ArticleCard item={item} open={open} color={colors.red} />} />
        </View>
      </BodySection>

      <BodySection id="audiovisual" layout={layout} bind={bind}>
        <Unfold layout={layout} id="audiovisual">
          <View style={{ backgroundColor: colors.ink, minHeight: mobile ? 0 : 460, overflow: 'hidden' }}>
            {filmPreview(feature, true, !mobile)}
            <View pointerEvents="box-none" style={{ gap: 12, padding: mobile ? 17 : 32,
              ...(mobile ? {} : { position: 'absolute', bottom: 63, left: 0, maxWidth: '65%' }) }}>
              <View pointerEvents="none" style={styles.row}><Brand unit={units[3]} size={32} onColor /><Label color={colors.paper}>04 / 05</Label></View>
              <Title color={colors.paper} size={mobile ? 36 : 59}>Audiovisual</Title>
              <Copy color={colors.paper}>Documentário e registo etnográfico em vídeo.</Copy>
              <Action href="#producoes" onPress={go('producoes')} tone="light" arrow style={mobile && styles.full}>Ver produções</Action>
            </View>
          </View>
        </Unfold>
        <View nativeID="producoes" onLayout={bind('producoes', 'audiovisual')} style={edge}>
          {mobile ? <Rail {...rail} items={films} render={item => filmCard(item)} /> :
            <View style={styles.row}>
              <Reveal style={{ flex: 1, minWidth: 0 }}>{filmCard(films[0], 1.46)}</Reveal>
              <View style={{ flex: 1, minWidth: 0, gap: 24 }}>
                {films.slice(1).map((item, index) => <Reveal key={item.title} index={index + 1}>{filmCard(item, 3.45)}</Reveal>)}
              </View>
            </View>}
        </View>
      </BodySection>

      <BodySection id="projetos" layout={layout} bind={bind}>
        <UnitIntro index={4} layout={layout} title={"Projetos\n"} italic="Culturais">
          <Copy>Património, memória e comunidades.</Copy>
          <Facts mobile={mobile} items={[[mobile ? 'M. Kongo' : 'Mbanza Kongo', 'em curso'], ['Benguela', 'arquivo'], ['Luanda', 'memória urbana']]} />
          <Action onPress={() => open({ ...project, action: 'Contactar sobre o projeto' })} tone="dark" arrow style={mobile && styles.full}>Conhecer projetos</Action>
        </UnitIntro>
        <Reveal><View style={[styles.featureProject, { flexDirection: mobile ? 'column' : 'row' }]}>
          <PhotoPanel source={project.image} parallax={-50} shades={['transparent', '#1A161122']}
            style={mobile ? { aspectRatio: 1.56 } : { flex: 1.05, minHeight: 310 }} />
          <View style={{ padding: mobile ? 19 : 34, gap: 10, flex: 1, justifyContent: 'center' }}>
            <Label color={colors.red}>{project.label}</Label>
            <Title size={mobile ? 34 : 52}>{project.title}</Title>
            <Copy>{project.description}</Copy>
            <Action onPress={() => open({ ...project, action: 'Contactar sobre o projeto' })} arrow>Ver projeto</Action>
          </View>
        </View></Reveal>
      </BodySection>
    </>
  );
}

function AgendaCard({ event, open, mobile }) {
  const unit = units[event.unit];
  const [day, month] = event.date.split(' ');
  return (
    <View style={styles.event}>
      <PhotoPanel source={event.image} style={{ minHeight: mobile ? 155 : 170 }}
        shades={['transparent', unit.color]}>
        <View style={[styles.eventDate, { backgroundColor: unit.color }]}>
          <Text style={[styles.date, { color: unit.foreground, fontSize: mobile ? 26 : 34, lineHeight: mobile ? 30 : 37 }]}>{day}</Text>
          <Label color={unit.foreground}>{month}</Label>
        </View>
        <View style={{ padding: 12 }}><Brand size={mobile ? 28 : 22} unit={unit} onColor /></View>
      </PhotoPanel>
      <View style={[styles.cardBody, { flex: 1 }]}>
        <Title size={mobile ? 22 : 24} level={3}>{event.title}</Title>
        <Copy style={[styles.compactText, { marginTop: 'auto' }]}>{event.meta}</Copy>
        <Action tone={mobile && event.unit === 0 ? 'red' : mobile && event.unit === 3 ? 'dark' : mobile ? 'line' : 'text'}
          style={mobile ? styles.full : { alignSelf: 'flex-end' }} compact arrow
          onPress={() => open({ ...event, description: event.detail, label: event.date + ' · ' + event.meta,
            action: event.href ? 'Ir para a Academia' : 'Consultar disponibilidade' })}>
          {event.unit === 0 ? 'Inscrever' : 'Reservar lugar'}
        </Action>
      </View>
    </View>
  );
}

export function Agenda({ layout, bind, open }) {
  const { mobile, inset } = layout;
  return (
    <View nativeID="agenda" onLayout={bind('agenda')} style={{ backgroundColor: colors.neutral, marginTop: mobile ? 36 : 10 }}>
      <Section inset={inset} style={{ paddingVertical: mobile ? 43 : 88, gap: 20 }}>
        <Reveal><View style={[styles.spread, mobile && { flexDirection: 'column' }]}>
          <View style={{ gap: 6 }}><Label>AGENDA</Label>
            <Title size={mobile ? 36 : 62} italic="encontros.">Próximos </Title></View>
          {!mobile && <View style={[styles.row, { alignItems: 'flex-end', paddingBottom: 4 }]}>
            {units.slice(0, 4).map(unit => <View key={unit.id} style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
              <View style={{ width: 8, height: 8, backgroundColor: unit.color }} />
              <Label style={{ letterSpacing: 0 }}>{unit.name}</Label>
            </View>)}
          </View>}
        </View></Reveal>
        <View style={mobile ? { marginHorizontal: -inset } : undefined}>
          <Rail mobile={mobile} inset={inset} items={events} cardWidth={290} tilt render={event => <AgendaCard event={event} open={open} mobile={mobile} />} />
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
  const [rowWidth, setRowWidth] = useState(0);
  const size = mobile ? 40 : Math.max(40, Math.min(width * .06, 88));
  const gap = mobile ? 18 : 28;
  useEffect(() => {
    if (reduced || !visible || !rowWidth) return;
    const cycle = Animated.loop(Animated.timing(progress, { toValue: 1, duration: mobile ? 30000 : 38000,
      easing: Easing.linear, useNativeDriver: !web, isInteraction: false }));
    cycle.start();
    return () => cycle.stop();
  }, [visible, progress, reduced, rowWidth, mobile]);
  return (
    <View aria-hidden accessibilityElementsHidden style={[styles.ribbon, { paddingVertical: mobile ? 14 : 22 }]}>
      <Animated.View dataSet={{ ribbon: 1 }} style={{ flexDirection: 'row', alignSelf: 'flex-start',
        width: rowWidth ? rowWidth * 2 : 4000,
        transform: [{ translateX: reduced ? 0 : progress.interpolate({ inputRange: [0, 1], outputRange: [0, -rowWidth] }) }],
      }}>
        {[0, 1].map(round => (
          <View key={round} onLayout={round ? undefined : event => { setRowWidth(event.nativeEvent.layout.width); }}
            style={{ flexDirection: 'row', gap, paddingRight: gap, flexShrink: 0 }}>
            {units.map((unit, index) => <View key={unit.id} style={{ flexDirection: 'row', alignItems: 'center', gap }}>
              <Text style={{ fontFamily: index % 2 ? fonts.italic : fonts.medium, fontSize: size, lineHeight: size * 1.18,
                letterSpacing: -size * .05, color: index % 2 ? colors.gold : colors.paper }}>{unit.name}</Text>
              <View style={{ width: mobile ? 10 : 14, height: mobile ? 10 : 14, backgroundColor: unit.color,
                borderWidth: index === 3 ? 1 : 0, borderColor: colors.paper }} />
            </View>)}
          </View>
        ))}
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
        <View style={[styles.spread, mobile && { flexDirection: 'column', gap: 24 }]}>
          <View style={{ gap: 12, flex: 1 }}>
            <Label color={colors.gold}>CONTACTO</Label>
            <Title color={colors.paper} accent={colors.gold} size={mobile ? 43 : 86} italic="connosco.">{mobile ? 'Trabalhe ' : 'Trabalhe\n'}</Title>
            <Copy color="#E1D6C7">Pedidos às unidades não exigem inscrição num curso.</Copy>
            {!mobile && <View style={[styles.row, { flexWrap: 'wrap' }]}>
              <Action href={contact()} tone="green" icon={hasWhatsApp ? 'message' : 'mail'} arrow>{hasWhatsApp ? 'Falar no WhatsApp' : 'Pedir um serviço'}</Action>
              <Action href={academy()} tone="whiteLine">Explorar cursos</Action>
            </View>}
          </View>
          <View dataSet={{ motionCamera: 'footer' }} style={{ alignSelf: 'center', marginHorizontal: mobile ? 0 : 32 }}>
            <BlockMark size={mobile ? 150 : 180} mobile={mobile} progress={stationary} reduced={reduced} footer />
          </View>
          {mobile && <View style={{ gap: 8 }}>
            <Action href={contact()} tone="green" icon={hasWhatsApp ? 'message' : 'mail'} style={styles.full}>
              {hasWhatsApp ? 'Falar no WhatsApp' : 'Pedir um serviço'}
            </Action>
            <Action href={academy()} tone="whiteLine" style={styles.full}>Explorar cursos</Action>
          </View>}
        </View>
        <View style={[styles.footerGrid, mobile && { flexWrap: 'wrap', gap: 24 }]}>
          <View style={styles.footerColumn}>
            <Label color={colors.sand}>UNIDADES</Label>
            {units.map(unit => <View key={unit.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Symbol size={14} unit={unit} />
              <Action href={unit.id === 'academia' ? academy() : '#' + unit.id}
                onPress={unit.id === 'academia' ? undefined : go(unit.id)} tone="whiteText" compact>{unit.name}</Action>
            </View>)}
          </View>
          <View style={styles.footerColumn}>
            <Label color={colors.sand}>CONTACTOS</Label>
            <Action href={'mailto:' + email} tone="whiteText" compact>{email}</Action>
            <Copy color={colors.paper} style={styles.compactText}>Luanda, Angola</Copy>
            <Copy color="#E1D6C7" style={styles.compactText}>Seg a sex · 9:00–18:00</Copy>
          </View>
          {!mobile && <View style={styles.footerColumn}>
            <Label color={colors.sand}>SEGUIR</Label>
            {channels.map(channel => channel.href
              ? <Action key={channel.name} href={channel.href} tone="whiteText" compact arrow="↗">{channel.name}</Action>
              : <Copy key={channel.name} color="#E1D6C7" style={styles.compactText}>{channel.name}</Copy>)}
          </View>}
          {!mobile && <Newsletter />}
        </View>
        {mobile && <Newsletter />}
      </Section>
      <Ribbon mobile={mobile} reduced={reduced} visible={visible} width={width} />
      <Section inset={inset} style={[styles.spread, { alignItems: 'center', flexWrap: 'wrap', paddingVertical: 12 }]}>
        <Brand size={mobile ? 24 : 30} onColor /><Label color={colors.sand}>© 2026 ETHNOS Angola</Label>
        <Action href="#inicio" onPress={go('inicio')} compact arrow="↑" tone="whiteText">Voltar ao topo</Action>
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  spread: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  intro: { flexDirection: 'row', alignItems: 'stretch', position: 'relative', overflow: 'hidden' },
  featureProject: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingBottom: 12, borderBottomWidth: 1 },
  facts: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 8 },
  fact: { flex: 1, minWidth: 0, paddingRight: 7, gap: 5 },
  introCopy: { justifyContent: 'center', gap: 15, minWidth: 0 },
  tag: { borderWidth: 1, borderColor: colors.line, paddingHorizontal: 7, paddingVertical: 3, letterSpacing: 0, fontSize: 10 },
  compactText: { fontSize: 14, lineHeight: 20 },
  card: { flex: 1, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  courseDate: { backgroundColor: colors.red, paddingVertical: 11, justifyContent: 'space-between', alignItems: 'center' },
  courseCaption: { color: '#F0D9D3', fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.5, padding: 4 },
  courseBadge: { position: 'absolute', top: 10, left: 10, backgroundColor: colors.paper, paddingHorizontal: 6, paddingVertical: 3, letterSpacing: .2 },
  cardBody: { padding: 13, gap: 9 },
  full: { alignSelf: 'stretch' },
  date: { fontFamily: fonts.medium, fontSize: 21, lineHeight: 23, letterSpacing: -.6 },
  photoBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, backgroundColor: 'rgba(142,45,30,.96)' },
  noticeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#F4DBC0' },
  divided: { borderTopColor: colors.line, borderTopWidth: 1, paddingTop: 8 },
  price: { fontFamily: fonts.medium, fontSize: 22, color: colors.ink },
  service: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  callout: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    gap: 15, padding: 21, backgroundColor: colors.ink },
  event: { flex: 1, backgroundColor: colors.paper, boxShadow: '0 16px 26px -18px #1A16113B' },
  eventDate: { position: 'absolute', top: 0, left: 0, minWidth: 53, padding: 9, alignItems: 'center' },
  footerGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 32, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#4A4036' },
  footerColumn: { flex: 1, minWidth: 122, gap: 6 },
  input: { fontFamily: fonts.regular, fontSize: 16, color: colors.paper,
    borderColor: '#9B8D7C', borderWidth: 1, minHeight: 46, padding: 10, width: '100%' },
  ribbon: { overflow: 'hidden', marginTop: 46, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#3A332A' },
});

import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { academy, colors, contact, fonts, hasWhatsApp, units } from './content';
import { Action, Brand, Copy, Enter, Label, Photo, Section, Symbol, Title, interpolate, smooth } from './ui';

export function Scene({ id, start, height, distance, scroll, onLayout, children, style }) {
  const offset = interpolate(scroll, [start, start + Math.max(distance, 1)], [0, distance]);
  return (
    <View nativeID={id} onLayout={onLayout} style={[{ height: height + distance }, style]}>
      <Animated.View style={{ height, transform: [{ translateY: offset }] }}>
        {children}
      </Animated.View>
    </View>
  );
}

export function Shortcuts({ mobile, go, inset }) {
  const tiles = units.map(unit => (
    <Pressable key={unit.id} accessibilityRole="link" accessibilityLabel={unit.name} href={'#' + unit.id}
      onPress={go(unit.id)} style={({ pressed, hovered }) => [styles.shortcut, {
        backgroundColor: unit.color, width: mobile ? 112 : undefined, flex: mobile ? 0 : 1,
        opacity: pressed ? .72 : hovered ? .86 : 1,
      }]}>
      <Photo source={unit.image} priority={mobile ? 'normal' : 'high'} style={[StyleSheet.absoluteFill, { opacity: .34, mixBlendMode: 'luminosity' }]} />
      <View style={styles.spread}>
        <Symbol size={22} unit={unit} color={unit.foreground} />
        <Text aria-hidden style={[styles.small, { color: unit.foreground }]}>↘</Text>
      </View>
      <Text style={[styles.small, { color: unit.foreground }]}>{unit.name}</Text>
    </Pressable>
  ));
  return (
    <View style={{ gap: 11 }}>
      <Label style={mobile ? { paddingHorizontal: inset } : undefined}>IR DIRETO PARA</Label>
      {mobile ? <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: inset, gap: 9 }} keyboardShouldPersistTaps="handled">{tiles}</ScrollView>
        : <View style={[styles.row, { gap: 6 }]}>{tiles}</View>}
    </View>
  );
}

export function BlockMark({ size, progress, reduced, mobile }) {
  const gap = size < 185 ? 5 : mobile ? 6 : 8;
  const u = (size - gap * 2) / 96;
  const v = (size - gap * 2) / 100;
  const firstX = 37 * u + gap;
  const secondX = firstX + 31 * u + gap;
  const firstY = 38 * v + gap;
  const secondY = firstY + 31 * v + gap;
  const boxes = [
    [0, 0, 37 * u, size], [firstX, 0, size - firstX, 38 * v],
    [firstX, firstY, 31 * u, size - firstY], [secondX, firstY, 28 * u, 31 * v],
    [secondX, secondY, 28 * u, 31 * v],
  ];
  return (
    <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
      style={{ width: size, height: size, transform: reduced ? [] : [
        { perspective: mobile ? 850 : 1400 },
        { rotateX: interpolate(progress, [0, .58, 1], ['0deg', '51deg', '46deg']) },
        { rotateZ: interpolate(progress, [0, .58, 1], ['0deg', '-32deg', '-30deg']) },
        { scale: interpolate(progress, [0, .62, 1], [1, .92, .98]) },
      ] }}>
      {boxes.map(([left, top, width, height], i) => (
        <Animated.View key={units[i].id} style={{ position: 'absolute', left, top, width, height,
          transform: reduced ? [] : [
            { translateX: interpolate(progress, [0, .3, 1], [0, 0, [-20, 12, 9, 43, 33][i]]) },
            { translateY: interpolate(progress, [0, .3, 1], [0, 0, [-10, -35, 5, -52, 13][i]]) },
          ] }}>
          <Enter reduced={reduced} delay={90 + 100 * i} distance={32} scale={.9}
            style={[styles.block, { backgroundColor: units[i].color }, i === 4 && styles.outline]}>
            <Animated.Text style={{ color: units[i].foreground, fontFamily: fonts.medium,
              fontSize: mobile ? 9 : 13, opacity: reduced ? 0 : interpolate(progress, [.29, .63], [0, 1]) }}>
              {units[i].name}
            </Animated.Text>
          </Enter>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

export function Hero({ mobile, inset, width, height, progress, reduced, go }) {
  const markSize = mobile ? Math.min(width * .59, height * .41, 320) : Math.min(width * .35, height * .56, 480);
  const titleSize = mobile ? Math.max(31, Math.min(width * .098, 55)) : Math.min(width * .059, height * .095, 76);
  const drift = reduced ? null : { transform: [{ translateY: interpolate(progress, [0, 1], [0, -38]) }],
    opacity: interpolate(progress, [0, .72, 1], [1, 1, .12]) };
  const cue = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || mobile) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(cue, { toValue: 7, duration: 800, easing: smooth, useNativeDriver: false }),
      Animated.timing(cue, { toValue: 0, duration: 800, easing: smooth, useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [cue, mobile, reduced]);
  const cta = (
    <Enter reduced={reduced} delay={490} style={{ flexDirection: mobile ? 'column' : 'row', flexWrap: mobile ? 'nowrap' : 'wrap', gap: 8 }}>
      <Action href={academy()} tone="red" icon="graduation" arrow style={mobile ? styles.full : styles.heroAction}>Explorar cursos</Action>
      <Action href={contact()} tone="green" icon={hasWhatsApp ? 'message' : 'mail'} style={mobile ? styles.full : styles.heroAction}>Pedir um serviço</Action>
    </Enter>
  );
  return (
    <Section inset={inset} style={[styles.hero, mobile ? styles.mobileHero : styles.desktopHero]}>
      <Animated.View style={[styles.heroCopy, !mobile && { flex: 1 }, drift]}>
        <Enter reduced={reduced} delay={140}><Label>INSTITUIÇÃO ANGOLANA</Label></Enter>
        <Enter reduced={reduced} delay={260}>
          <Title nativeID="home-title" size={titleSize} level={1} style={{ lineHeight: titleSize * (mobile ? 1 : .98) }} italic="a partir de Angola.">Formação, investigação e cultura, </Title>
        </Enter>
        {!mobile && cta}
        {!mobile && <Enter reduced={reduced} delay={635} style={{ marginTop: 3 }}><Shortcuts go={go} /></Enter>}
      </Animated.View>
      <View style={[styles.markHolder, mobile ? { flexGrow: 1 } : { flex: 1 }]}>
        <BlockMark size={markSize} progress={progress} mobile={mobile} reduced={reduced} />
      </View>
      {mobile && cta}
      {!mobile && (
        <>
          {!reduced && <Animated.View pointerEvents="none" style={{ position: 'absolute', bottom: '12%', left: 0, right: 0, alignItems: 'center',
            opacity: interpolate(progress, [.61, .8, .93, 1], [0, 1, 1, 0]) }}>
            <Copy color={colors.ink} style={{ fontSize: 28, lineHeight: 36 }}>Cinco blocos. <Text style={{ fontFamily: fonts.italic, color: colors.red }}>Cinco unidades.</Text></Copy>
          </Animated.View>}
          <Animated.View style={{ position: 'absolute', left: inset, bottom: 19, opacity: reduced ? 1 : interpolate(progress, [0, .19], [1, 0]) }}>
            <Pressable accessibilityRole="link" accessibilityLabel="Deslizar para unidades" href="#unidades" onPress={go('unidades')}
              style={{ flexDirection: 'row', alignItems: 'center', minHeight: 30, gap: 10 }}>
              <Label>DESLIZAR</Label>
              <Animated.View style={{ width: 1, height: 17, backgroundColor: colors.ink, transform: [{ translateY: cue }] }} />
            </Pressable>
          </Animated.View>
        </>
      )}
    </Section>
  );
}

function DeckCard({ unit, index, value, size, reduced, active }) {
  const stops = [index - 4, index, index + .86];
  const animation = reduced ? { opacity: active ? 1 : 0 } : {
    opacity: interpolate(value, stops, [.18, 1, 0]),
    transform: [
      { perspective: 1100 },
      { translateX: interpolate(value, stops, [index % 2 ? 24 : -24, 0, size * .28]) },
      { translateY: interpolate(value, stops, [-83, 0, -size * .6]) },
      { scale: interpolate(value, stops, [.75, 1, 1.1]) },
      { rotate: interpolate(value, stops, [index % 2 ? '7deg' : '-7deg', '0deg', '15deg']) },
      { rotateX: interpolate(value, stops, ['10deg', '0deg', '-62deg']) },
    ],
  };
  return (
    <Animated.View pointerEvents="none" aria-hidden accessibilityElementsHidden
      style={[styles.deckCard, { backgroundColor: unit.color }, index === 4 && styles.outline, animation]}>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <Photo source={unit.image} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['transparent', unit.color]} locations={[.39, 1]} style={StyleSheet.absoluteFill} />
        <Label style={styles.deckBadge} color={colors.paper}>0{index + 1} / 05</Label>
      </View>
      <View style={{ padding: 14 }}><Brand size={size > 285 ? 36 : 28} unit={unit} onColor /></View>
    </Animated.View>
  );
}

export function UnitsScene({ mobile, inset, width, height, value, reduced, active, select, go }) {
  const unit = units[active];
  const size = Math.min(width * (mobile ? .64 : .32), height * (mobile ? .43 : .58), 420);
  const meter = (
    <View style={[styles.row, { alignItems: 'center', gap: 12 }]}>
      <Symbol size={32} unit={unit} />
      <Label color={colors.ink}>0{active + 1}</Label>
      <View style={{ flex: 1, height: 1, backgroundColor: '#D2C7B9' }}>
        <View style={{ height: 1, width: ((active + 1) * 20) + '%', backgroundColor: colors.ink }} />
      </View>
      <Label>05</Label>
    </View>
  );
  const show = <View style={[styles.markHolder, mobile ? { flexGrow: 1 } : { flex: 1 }]}>
    <View style={{ width: size, height: size * 1.22 }}>
      {[...units].reverse().map((u, i) => (
        <DeckCard key={u.id} unit={u} index={4 - i} value={value} size={size} reduced={reduced} active={u.id === unit.id} />
      ))}
    </View>
  </View>;
  const copy = (
    <Enter key={unit.id} reduced={reduced} distance={14} style={{ gap: 7 }}>
      <Title size={mobile ? 35 : 60} italic={active === 4 ? 'Culturais' : undefined}>
        {active === 4 ? 'Projetos ' : unit.name}
      </Title>
      <Copy style={{ maxWidth: 400 }}>{unit.description}</Copy>
      <Action tone="text" arrow compact href={active === 0 ? academy() : '#' + unit.id} onPress={active === 0 ? undefined : go(unit.id)}>
        {active === 0 ? 'Entrar na Academia' : 'Ver ' + unit.name}
      </Action>
    </Enter>
  );
  return (
    <Animated.View style={{ flex: 1, backgroundColor: reduced ? unit.tint : interpolate(value, [0, 1, 2, 3, 4], units.map(item => item.tint)) }}>
      <Section inset={inset} style={[styles.unitsStage, mobile ? { gap: 12 } : { flexDirection: 'row', gap: 66 }]}>
        {mobile ? <>{meter}{show}{copy}</> : <View style={{ flex: 1, gap: 27, maxWidth: 440 }}>{meter}{copy}</View>}
        {!mobile && show}
        <View accessibilityRole="toolbar" accessibilityLabel="Selecionar unidade"
          style={[styles.row, { gap: 5 }, !mobile && { position: 'absolute', left: inset, bottom: 22 }]}>
          {units.map((item, i) => (
            <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={'Mostrar ' + item.name}
              accessibilityState={{ selected: i === active }} onPress={() => select(i)}
              style={[styles.deckControl, { borderColor: i === active ? colors.ink : 'transparent' }]}>
              <View style={{ backgroundColor: item.color, width: 9, height: 9, borderWidth: i === 4 ? 1 : 0, borderColor: colors.ink }} />
            </Pressable>
          ))}
        </View>
      </Section>
    </Animated.View>
  );
}

const words = 'Formação, investigação aplicada, consultoria sociocultural, produção audiovisual e desenvolvimento de projetos culturais.'.split(' ');
export function Manifesto({ mobile, inset, width, progress, reduced }) {
  const fontSize = mobile ? Math.min(43, width * .09) : Math.min(65, width * .047);
  return (
    <Section inset={inset} style={styles.manifesto}>
      <Text accessibilityRole="header" aria-level={2} style={{ fontSize, lineHeight: fontSize * 1.13,
        letterSpacing: -fontSize * .035, fontFamily: fonts.medium, color: colors.ink }}>
        {words.map((word, index) => (
          <Animated.Text key={word} style={{
            color: index >= words.length - 2 ? colors.red : colors.ink,
            fontFamily: index >= words.length - 2 ? fonts.italic : fonts.medium,
            opacity: reduced ? 1 : interpolate(progress, [index / words.length * .78, (index + 1) / words.length * .78], [.22, 1]),
          }}>{word}{index < words.length - 1 ? ' ' : ''}</Animated.Text>
        ))}
      </Text>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  spread: { flexDirection: 'row', justifyContent: 'space-between' },
  shortcut: { minWidth: 0, height: 82, overflow: 'hidden', padding: 7, justifyContent: 'space-between' },
  small: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 13 },
  hero: { flex: 1 },
  desktopHero: { flexDirection: 'row', alignItems: 'center', gap: 46 },
  mobileHero: { paddingTop: 26, paddingBottom: 21, gap: 12 },
  heroCopy: { gap: 22, maxWidth: 560, minWidth: 0 },
  markHolder: { justifyContent: 'center', alignItems: 'center', minWidth: 0 },
  block: { flex: 1, padding: 9, justifyContent: 'flex-end', boxShadow: '0 20px 36px -20px rgba(26,22,17,.42)' },
  outline: { borderColor: colors.ink, borderWidth: 2 },
  full: { alignSelf: 'stretch' },
  heroAction: { paddingHorizontal: 22, minHeight: 50 },
  unitsStage: { flex: 1, paddingVertical: 22, justifyContent: 'center' },
  deckCard: { ...StyleSheet.absoluteFillObject, transformOrigin: '50% 100%',
    boxShadow: '0 31px 47px -24px rgba(26,22,17,.55)' },
  deckBadge: { position: 'absolute', right: 10, top: 10, backgroundColor: 'rgba(26,22,17,.62)',
    letterSpacing: 0, paddingHorizontal: 6, paddingVertical: 2 },
  deckControl: { height: 42, width: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  manifesto: { flex: 1, justifyContent: 'center', maxWidth: 1110 },
});

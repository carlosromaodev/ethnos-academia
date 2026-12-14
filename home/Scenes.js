import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { academy, channels, colors, contact, fonts, hasWhatsApp, units } from './content';
import { Action, Brand, Copy, Enter, Icon, Label, Photo, Section, Symbol, Title, interpolate, smooth } from './ui';

const web = Platform.OS === 'web';

export function Scene({ id, start, height, distance, scroll, onLayout, children, style }) {
  const offset = interpolate(scroll, [start, start + Math.max(distance, 1)], [0, distance]);
  return (
    <View nativeID={id} onLayout={onLayout} style={[{ height: height + distance }, style]}>
      <Animated.View dataSet={{ motion: 'pin' }} style={{ height, transform: web ? undefined : [{ translateY: offset }] }}>
        {children}
      </Animated.View>
    </View>
  );
}

export function Shortcuts({ mobile, go, inset }) {
  const tiles = units.map(unit => (
    <Pressable key={unit.id} dataSet={{ snap: 1 }} accessibilityRole="link" accessibilityLabel={unit.name} href={'#' + unit.id}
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
      {mobile ? <ScrollView horizontal dataSet={{ motionRail: 1 }} showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: inset, gap: 9 }} keyboardShouldPersistTaps="handled">{tiles}</ScrollView>
        : <View style={[styles.row, { gap: 6 }]}>{tiles}</View>}
    </View>
  );
}

export function BlockMark({ size, progress, reduced, mobile, footer = false }) {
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
    <Animated.View dataSet={{ motion: footer ? 'footer-mark' : 'hero-mark' }}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
      style={{ width: size, height: size, transform: reduced || web ? undefined : [
        { perspective: mobile ? 850 : 1400 },
        { rotateX: interpolate(progress, [0, .58, 1], ['0deg', '51deg', '46deg']) },
        { rotateZ: interpolate(progress, [0, .58, 1], ['0deg', '-32deg', '-30deg']) },
        { scale: interpolate(progress, [0, .62, 1], [1, .92, .98]) },
      ] }}>
      {boxes.map(([left, top, width, height], i) => (
        <Animated.View key={units[i].id} dataSet={{ motion: footer ? 'footer-tile' : 'hero-tile', index: i }} style={{ position: 'absolute', left, top, width, height,
          transform: reduced || web ? undefined : [
            { translateX: interpolate(progress, [0, .3, 1], [0, 0, [-20, 12, 9, 43, 33][i]]) },
            { translateY: interpolate(progress, [0, .3, 1], [0, 0, [-10, -35, 5, -52, 13][i]]) },
          ] }}>
          <Enter reduced={reduced || footer} delay={(mobile ? 100 + 100 * i : 100 + 120 * i)} duration={mobile ? 900 : 1000} distance={mobile ? 30 : 40} scale={mobile ? .88 : .9}
            style={[styles.block, { backgroundColor: units[i].color }, i === 4 && styles.outline]}>
            {!footer && (!mobile || i < 3) && <Animated.Text dataSet={{ heroLabel: 1 }} style={{ color: units[i].foreground, fontFamily: fonts.medium,
              fontSize: mobile ? 9 : 13, opacity: reduced || footer ? 0 : web ? undefined : interpolate(progress, [.4, .6], [0, 1]) }}>
              {units[i].name}
            </Animated.Text>}
          </Enter>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

export function Hero({ mobile, inset, width, height, progress, reduced, go }) {
  const markSize = mobile ? Math.min(width * .59, height * .41, Math.max(152, height - 385), 320) : Math.min(width * .35, height * .56, 480);
  const titleSize = mobile ? Math.max(31, Math.min(width * .098, height * .062, 55)) : Math.min(width * .059, height * .095, 76);
  const drift = reduced || web ? null : { transform: [{ translateY: interpolate(progress, [0, 1], [0, mobile ? -60 : -80]) }],
    opacity: interpolate(progress, mobile ? [0, .3, .55] : [0, .5, .75], [1, 1, 0]) };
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
    <View dataSet={mobile ? { motion: 'hero-actions' } : undefined}>
      <Enter reduced={reduced} delay={mobile ? 500 : 550} duration={mobile ? 800 : 900} distance={mobile ? 0 : 24}
        style={{ flexDirection: mobile ? 'column' : 'row', flexWrap: mobile ? 'nowrap' : 'wrap', gap: 8 }}>
        <Action href={academy()} tone="red" icon="graduation" arrow style={mobile ? styles.full : styles.heroAction}>Explorar cursos</Action>
        <View dataSet={mobile ? { motion: 'service-anchor' } : undefined}>
          <Action href={contact()} tone="green" icon={hasWhatsApp ? 'message' : 'mail'}
            style={mobile ? styles.full : styles.heroAction}>Pedir um serviço</Action>
        </View>
      </Enter>
    </View>
  );
  return (
    <Section inset={inset} style={[styles.hero, mobile ? [styles.mobileHero, height < 610 && {paddingTop: 13, gap: 8, paddingBottom: 13}] : styles.desktopHero]}>
      <Animated.View dataSet={{ motion: 'hero-copy' }} style={[styles.heroCopy, !mobile && { flex: 1 }, drift]}>
        <Enter reduced={reduced} delay={mobile ? 150 : 200} duration={mobile ? 700 : 800}><Label>INSTITUIÇÃO ANGOLANA</Label></Enter>
        <Enter reduced={reduced} delay={mobile ? 300 : 350} duration={mobile ? 800 : 900}>
          <Title nativeID="home-title" size={titleSize} level={1} style={{ lineHeight: titleSize * (mobile ? 1 : .98) }} italic="a partir de Angola.">Formação, investigação e cultura, </Title>
        </Enter>
        {!mobile && cta}
        {!mobile && <Enter reduced={reduced} delay={700} duration={900} style={{ marginTop: 3 }}><Shortcuts go={go} /></Enter>}
      </Animated.View>
      <View dataSet={{ motionCamera: 'hero' }} style={[styles.markHolder, mobile ? { flexGrow: 1 } : { flex: 1 }]}>
        <BlockMark size={markSize} progress={progress} mobile={mobile} reduced={reduced} />
      </View>
      {mobile && cta}
      {!mobile && (
        <>
          {!reduced && <Animated.View dataSet={{ motion: 'hero-caption' }} pointerEvents="none" style={{ position: 'absolute', bottom: '12%', left: 0, right: 0, alignItems: 'center',
            opacity: web ? undefined : interpolate(progress, [.62, .8, .94, 1], [0, 1, 1, 0]) }}>
            <Copy color={colors.ink} style={{ fontSize: 28, lineHeight: 36 }}>Cinco blocos. <Text style={{ fontFamily: fonts.italic, color: colors.red }}>Cinco unidades.</Text></Copy>
          </Animated.View>}
          <Animated.View dataSet={{ motion: 'hero-cue' }} style={{ position: 'absolute', left: inset, bottom: 19, opacity: reduced || web ? 1 : interpolate(progress, [0, .08], [1, 0]) }}>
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
  const animation = reduced ? { opacity: active ? 1 : 0 } : web ? null : {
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
    <Animated.View dataSet={{ motion: 'deck-card', index }} pointerEvents="none" aria-hidden accessibilityElementsHidden
      style={[styles.deckCard, { backgroundColor: unit.color }, index === 4 && styles.outline, animation]}>
      <View style={{ flex: 1, overflow: 'hidden' }}>
        <View dataSet={{ deckPhoto: 1 }} style={StyleSheet.absoluteFill}><Photo source={unit.image} /></View>
        <LinearGradient colors={['transparent', unit.color]} locations={[.39, 1]} style={StyleSheet.absoluteFill} />
        <Label style={styles.deckBadge} color={colors.paper}>0{index + 1} / 05</Label>
      </View>
      <View style={{ padding: 14 }}><Brand size={size > 285 ? 36 : 28} unit={unit} onColor /></View>
    </Animated.View>
  );
}

export function UnitsScene({ mobile, inset, width, height, value, reduced, active, go }) {
  const unit = units[active];
  const size = Math.min(width * (mobile ? .64 : .32), height * (mobile ? .42 : .58), mobile ? 250 : 400);
  const socials = <View style={[styles.row, { gap: 10 }]}>{channels.slice(0, 3).map((channel, index) => {
    const tile = { width: 52, height: 52, backgroundColor: unit.color, alignItems: 'center', justifyContent: 'center',
      borderWidth: active === 4 ? 2 : 0, borderColor: colors.ink };
    const props = { dataSet: { deckSocial: 1, index }, style: tile };
    const icon = <Icon name={channel.icon} color={unit.foreground} size={19} />;
    return channel.href
      ? <Action key={unit.id + channel.name} {...props} href={channel.href} label={channel.name} custom>{icon}</Action>
      : <View key={unit.id + channel.name} {...props} aria-hidden accessibilityElementsHidden>{icon}</View>;
  })}</View>;
  const symbolSize = mobile ? 34 : 56;
  const meter = (
    <View style={[styles.row, { alignItems: 'center', gap: 12 }]}>
      <View style={{ width: symbolSize, height: symbolSize }}>
        {units.map((item, index) => <View key={item.id} dataSet={{ motion: 'deck-symbol', index }}
          style={[StyleSheet.absoluteFill, { opacity: active === index ? 1 : 0 }]}>
          <Symbol size={symbolSize} unit={item} />
        </View>)}
      </View>
      <View dataSet={{ deckIndex: 1 }}><Text style={styles.deckIndex}>0{active + 1}</Text></View>
      <View style={{ flex: 1, height: 1, backgroundColor: '#D2C7B9' }}>
        <View dataSet={{ deckFill: 1 }} style={{ height: 1, width: web && !reduced ? '100%' : ((active + 1) * 20) + '%' }} />
      </View>
      <Label>05</Label>
    </View>
  );
  const show = <View dataSet={{ motionCamera: 'deck' }} style={[styles.markHolder, mobile ? { flexGrow: 1, gap: 16 } : { flex: 1 }]}>
    <View dataSet={{ motion: 'deck' }} style={{ width: size, height: size * 1.22 }}>
      {[...units].reverse().map((u, i) => (
        <DeckCard key={u.id} unit={u} index={4 - i} value={value} size={size} reduced={reduced} active={u.id === unit.id} />
      ))}
    </View>
    {mobile && socials}
  </View>;
  const copy = (
    <View>
      {units.map((item, index) => {
        const selected = active === index;
        return <View key={item.id} dataSet={{ motion: 'deck-copy', index, current: selected ? 'yes' : 'no' }}
          accessibilityElementsHidden={!selected} importantForAccessibility={selected ? 'auto' : 'no-hide-descendants'}
          aria-hidden={!selected} pointerEvents={selected ? 'auto' : 'none'}
          style={[{ opacity: selected ? 1 : 0, zIndex: selected ? 1 : 0 }, !selected && StyleSheet.absoluteFill]}>
          <Enter reduced={reduced || web || !selected} distance={30} key={web || reduced ? item.id : selected.toString()} style={{ gap: 7 }}>
            <Title size={mobile ? 35 : 60} italic={index === 4 ? 'Culturais' : undefined}>
              {index === 4 ? 'Projetos ' : item.name}
            </Title>
            <Copy style={{ maxWidth: 400 }}>{item.description}</Copy>
            <Action tone="text" arrow compact disabled={!selected} tabIndex={selected ? undefined : -1} focusable={selected}
              href={index === 0 ? academy() : '#' + item.id} onPress={index === 0 ? undefined : go(item.id)}>
              {index === 0 ? 'Entrar na Academia' : 'Ver ' + item.name}
            </Action>
          </Enter>
        </View>;
      })}
    </View>
  );
  return (
    <Animated.View dataSet={{ deckStage: 1 }} style={{ flex: 1, backgroundColor: reduced ? unit.tint : web ? undefined : interpolate(value, [0, 1, 2, 3, 4], units.map(item => item.tint)) }}>
      <Section inset={inset} style={[styles.unitsStage, mobile ? { gap: 12 } : { flexDirection: 'row', gap: 66 }]}>
        {mobile ? <>{meter}{show}{copy}</> : <View style={{ flex: 1, gap: 28, maxWidth: 480, justifyContent: 'center' }}>{meter}{copy}{socials}</View>}
        {!mobile && show}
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
          <Animated.Text key={word} dataSet={{ motion: 'manifesto-word' }} style={{
            color: index >= words.length - 2 ? colors.red : colors.ink,
            fontFamily: index >= words.length - 2 ? fonts.italic : fonts.medium,
            opacity: reduced || web ? undefined : interpolate(progress, [index / words.length * .8, (index + 1) / words.length * .8], [.14, 1]),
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
  deckIndex: { fontFamily: fonts.mono, fontSize: 11, color: web ? undefined : colors.ink },
  deckBadge: { position: 'absolute', right: 10, top: 10, backgroundColor: 'rgba(26,22,17,.62)',
    letterSpacing: 0, paddingHorizontal: 6, paddingVertical: 2 },
  manifesto: { flex: 1, justifyContent: 'center', maxWidth: 1110 },
});

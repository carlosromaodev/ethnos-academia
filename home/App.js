import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet,
  Text, View, useWindowDimensions,
} from 'react-native';
import { useFonts } from 'expo-font';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { Newsreader_400Regular_Italic } from '@expo-google-fonts/newsreader/400Regular_Italic';
import { IBMPlexMono_400Regular } from '@expo-google-fonts/ibm-plex-mono/400Regular';
import { academy, colors, contact, fonts, hasWhatsApp, mail, units } from './content';
import { Action, Brand, Copy, Icon, Label, Photo, Section, Title, clamp, interpolate } from './ui';
import { Hero, Manifesto, Scene, Shortcuts, UnitsScene } from './Scenes';
import { Agenda, Editorial, Footer } from './Sections';

const web = Platform.OS === 'web';
const nav = [['Unidades', 'unidades'], ['Agenda', 'agenda'], ['Contacto', 'contacto']];
const oldAcademyRoute = /^(?:catalogo|entrar|registo|recuperar|verificacao|perfil|conta-criada|painel|mural|meus-cursos|certificados|colegas|pessoa-.+|conversa-.+|atividade|progresso|aula(?:\/.*)?|cursos(?:\/.*)?|comunidade(?:\/.*)?|curso(?:\/.*)?|(?:curso|programa|turma|pagamento|referencia|confirmacao|inscricao)(?:-[1-5])?)$/;

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => web && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (web) {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      const sync = () => setReduced(query.matches);
      query.addEventListener('change', sync);
      return () => query.removeEventListener('change', sync);
    }
    let current = true;
    AccessibilityInfo.isReduceMotionEnabled().then(result => { if (current) setReduced(result); });
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { current = false; listener.remove(); };
  }, []);
  return reduced;
}

function Header({ mobile, inset, height, safe, progress, go }) {
  const [menu, setMenu] = useState(false);
  const trigger = useRef(null);
  useEffect(() => {
    if (!web || !menu) return;
    const close = event => {
      if (event.key === 'Escape') {
        setMenu(false);
        trigger.current?.focus();
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);
  useEffect(() => { if (!mobile) setMenu(false); }, [mobile]);
  return (
    <View style={[styles.header, { paddingTop: safe }]} accessibilityRole="banner">
      <Section inset={inset} style={[styles.headerInner, { height }]}>
        <Pressable accessibilityRole="link" accessibilityLabel="ETHNOS Angola · Início" href={web ? '#inicio' : undefined}
          onPress={event => { setMenu(false); go('inicio')(event); }} style={styles.logo}>
          <Brand size={mobile ? 26 : 30} />
        </Pressable>
        <View style={[styles.headerNav, { gap: mobile ? 5 : 22 }]} accessibilityRole="navigation">
          {!mobile && nav.map(([label, id]) => <Action key={id} href={'#' + id} onPress={go(id)} tone="text" compact>{label}</Action>)}
          <Action href={academy(mobile ? 'catalogo' : 'entrar')} tone="red" compact icon="graduation" badge={!mobile ? 'Entrar' : undefined}>Academia</Action>
          {mobile && <Pressable ref={trigger} accessibilityRole="button" accessibilityLabel={menu ? 'Fechar menu' : 'Abrir menu'}
            accessibilityState={{ expanded: menu }} onPress={() => setMenu(value => !value)} style={styles.menuButton}>
            {menu ? <Icon name="close" /> : [colors.red, colors.blue, colors.gold].map((color, i) =>
              <View key={color} style={{ width: 21 - i * 4, height: 2, backgroundColor: color }} />)}
          </Pressable>}
        </View>
      </Section>
      <View style={styles.progressTrack} pointerEvents="none">
        <Animated.View style={[styles.progress, { transform: [{ scaleX: progress }] }]}>
          {units.map((unit, i) => <View key={unit.id} style={{ flex: [37, 31, 28, 12, 12][i], backgroundColor: unit.color }} />)}
        </Animated.View>
      </View>
      {menu && <View style={[styles.menu, { top: height + safe, paddingHorizontal: inset }]}>
        {nav.map(([label, id]) => (
          <Action key={id} href={'#' + id} tone="text" arrow onPress={event => {
            setMenu(false);
            go(id)(event);
          }} style={styles.menuItem}>{label}</Action>
        ))}
      </View>}
    </View>
  );
}

function FilmPlayer({ item }) {
  const [failed, setFailed] = useState(false);
  const [firstFrame, setFirstFrame] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const player = useVideoPlayer(item.video, instance => {
    instance.muted = true;
    instance.loop = true;
  });
  useEffect(() => {
    const subscription = player.addListener('statusChange', ({ status }) => {
      if (status === 'error') setFailed(true);
    });
    return () => subscription.remove();
  }, [player]);
  useEffect(() => {
    // On web, Expo connects the player when the video view mounts.
    if (!failed) player.play();
  }, [player, attempt, failed]);
  return failed ? (
    <View style={{ gap: 9 }}>
      <Photo source={item.image} style={{ aspectRatio: 16 / 9, height: undefined }} />
      <Copy>Não foi possível reproduzir o vídeo.</Copy>
      <Action onPress={() => {
        setFirstFrame(false);
        setAttempt(value => value + 1);
        setFailed(false);
      }}>Tentar novamente</Action>
    </View>
  ) : (
    <View style={styles.video}>
      <VideoView key={attempt} player={player} style={StyleSheet.absoluteFill} contentFit="contain" nativeControls
        fullscreenOptions={{ enable: true }} accessibilityLabel={item.title} playsInline
        onFirstFrameRender={() => setFirstFrame(true)} />
      {!firstFrame && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
          <Photo source={item.image} priority="high" />
        </View>
      )}
    </View>
  );
}

function Detail({ item, dismiss, reduced }) {
  return (
    <Modal visible transparent animationType={reduced ? 'none' : 'fade'} onRequestClose={dismiss}>
      <View style={styles.scrim}>
        <Pressable onPress={dismiss} style={StyleSheet.absoluteFill} accessible={false} aria-hidden />
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.dialogHeader}>
            <Label color={colors.red}>{item.label || 'ETHNOS FILMES'}</Label>
            <Action label="Fechar detalhes" tone="text" compact onPress={dismiss} icon="close">Fechar</Action>
          </View>
          <ScrollView contentContainerStyle={{ gap: 13, paddingBottom: 5 }}>
            <Title size={34}>{item.title}</Title>
            {item.video ? <FilmPlayer item={item} /> : item.image &&
              <Photo source={item.image} style={{ aspectRatio: 2.3, height: undefined }} />}
            {!!item.description && <Copy>{item.description}</Copy>}
            {!!item.meta && <Label>{item.meta}</Label>}
            {!!item.action && <Action href={item.href || mail(item.title)} tone="red" arrow>{item.action}</Action>}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Home() {
  const { width, height } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const mobile = width < 790;
  const reduced = useReducedMotion();
  const headerHeight = mobile ? 56 : 64;
  const inset = mobile ? Math.max(17, safe.left, safe.right) : Math.max(28, Math.min(48, width * .04));
  const viewport = height - headerHeight - safe.top;
  const heroHeight = Math.max(mobile ? 530 : 542, viewport);
  const unitsHeight = Math.max(mobile ? 540 : 510, viewport);
  const manifestoHeight = reduced ? (mobile ? 305 : 380) : Math.max(370, Math.min(viewport, 830));
  const heroDistance = reduced ? 0 : heroHeight * (mobile ? 1.9 : 2.05);
  const deckDistance = reduced ? 0 : unitsHeight * (mobile ? 3 : 3.55);
  const manifestoDistance = reduced ? 0 : manifestoHeight * 1.01;
  const deckStart = heroHeight + heroDistance;
  const manifestoStart = deckStart + unitsHeight + deckDistance;
  const scroll = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);
  const positions = useRef({});
  const outstanding = useRef(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [pageHeight, setPageHeight] = useState(1);
  const [detail, setDetail] = useState(null);
  const [footerVisible, setFooterVisible] = useState(false);
  const [floating, setFloating] = useState(false);

  function scrollTo(id, animated) {
    const direct = { inicio: 0, unidades: deckStart };
    const section = positions.current[id];
    const y = direct[id] ?? (section && (section.parent ? positions.current[section.parent]?.y + section.y : section.y));
    if (!Number.isFinite(y) || !scrollRef.current) {
      outstanding.current = id;
      return;
    }
    outstanding.current = null;
    scrollRef.current.scrollTo({ y, animated });
  }

  function bind(id, parent) {
    return ({ nativeEvent: { layout } }) => {
      positions.current[id] = { y: layout.y + (parent ? mobile ? 43 : 91 : 0), parent };
      if (outstanding.current) scrollTo(outstanding.current, false);
    };
  }

  function go(id) {
    return event => {
      if (web) {
        if (event?.metaKey || event?.ctrlKey || event?.shiftKey || event?.altKey) return;
        event?.preventDefault();
        if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
      }
      scrollTo(id, !reduced);
    };
  }

  useEffect(() => {
    if (!web) return;
    const sync = () => {
      const id = location.hash.slice(1);
      if (oldAcademyRoute.test(id)) {
        location.replace(academy(id));
      } else if (!id || ['inicio', 'unidades', 'agenda', 'contacto', 'publicacoes', 'producoes', ...units.map(unit => unit.id)].includes(id)) {
        requestAnimationFrame(() => scrollTo(id || 'inicio', false));
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [deckStart]);

  function updateActive(index) {
    if (index === activeRef.current) return;
    activeRef.current = index;
    setActive(index);
  }

  function onScroll({ nativeEvent }) {
    const y = Math.max(0, nativeEvent.contentOffset.y);
    scroll.setValue(y);
    const footerTop = positions.current.contacto?.y;
    const nextFooterVisible = Number.isFinite(footerTop) && y + viewport >= footerTop;
    if (nextFooterVisible !== footerVisible) setFooterVisible(nextFooterVisible);
    const nextFloating = y > (mobile ? 200 : 65);
    if (nextFloating !== floating) setFloating(nextFloating);
    if (!reduced) updateActive(Math.round(clamp((y - deckStart) / deckDistance) * 4));
  }

  function select(index) {
    if (reduced) updateActive(index);
    else scrollRef.current?.scrollTo({ y: deckStart + (index / 4) * deckDistance, animated: true });
  }

  const heroProgress = interpolate(scroll, [0, Math.max(1, heroDistance)], [0, 1]);
  const unitProgress = interpolate(scroll, [deckStart, deckStart + Math.max(1, deckDistance)], [0, 4]);
  const manifestoProgress = interpolate(scroll, [manifestoStart, manifestoStart + Math.max(1, manifestoDistance)], [0, 1]);
  const pageProgress = interpolate(scroll, [0, Math.max(1, pageHeight - viewport)], [0, 1]);
  function reveal(id) {
    const top = positions.current[id]?.y;
    if (reduced || !Number.isFinite(top)) return undefined;
    const start = top - viewport * .95;
    const end = top - viewport * .48;
    return {
      opacity: interpolate(scroll, [start, end], [.25, 1]),
      transform: [
        { perspective: 1200 },
        { translateY: interpolate(scroll, [start, end], [44, 0]) },
        { rotateX: interpolate(scroll, [start, end], ['14deg', '0deg']) },
      ],
    };
  }

  const layout = { mobile, inset, reveal, width };

  return (
    <View style={styles.root}>
      {!web && <StatusBar barStyle="dark-content" />}
      <Header {...layout} height={headerHeight} safe={safe.top} progress={pageProgress} go={go} />
      <ScrollView ref={scrollRef} onScroll={onScroll} scrollEventThrottle={16} removeClippedSubviews={false}
        style={styles.scroll} onContentSizeChange={(_, nextHeight) => { setPageHeight(nextHeight); }}
        contentContainerStyle={{ paddingBottom: safe.bottom }} keyboardShouldPersistTaps="handled">
        <Scene id="inicio" scroll={scroll} start={0} height={heroHeight} distance={heroDistance}>
          <Hero {...layout} width={width} height={heroHeight} progress={heroProgress} reduced={reduced} go={go} />
        </Scene>
        <Scene id="unidades" scroll={scroll} start={deckStart} height={unitsHeight} distance={deckDistance}>
          <UnitsScene {...layout} width={width} height={unitsHeight} value={unitProgress} reduced={reduced}
            active={active} select={select} go={go} />
        </Scene>
        <Scene scroll={scroll} start={manifestoStart} height={manifestoHeight} distance={manifestoDistance}>
          <Manifesto {...layout} width={width} progress={manifestoProgress} reduced={reduced} />
        </Scene>
        {mobile && <View style={{ paddingTop: 26 }}><Shortcuts mobile go={go} inset={inset} /></View>}
        <Editorial layout={layout} bind={bind} go={go} open={setDetail} />
        <Agenda layout={layout} bind={bind} open={setDetail} />
        <Footer layout={layout} bind={bind} go={go} reduced={reduced} visible={footerVisible} />
      </ScrollView>
      {(!mobile || floating) && (
        <Animated.View style={[styles.floating, { bottom: 17 + safe.bottom,
          opacity: reduced ? 1 : interpolate(scroll, mobile ? [205, 300] : [0, 110], mobile ? [0, 1] : [.48, 1]),
          transform: [{ translateY: reduced ? 0 : interpolate(scroll, [205, 300], [mobile ? 10 : 0, 0]) }],
        }]}>
          <Action href={contact()} label={hasWhatsApp ? 'Contactar ETHNOS no WhatsApp' : 'Pedir um serviço à ETHNOS'}
            tone="green" icon={hasWhatsApp ? 'message' : 'mail'} compact>{hasWhatsApp ? 'WhatsApp' : 'Contacto'}</Action>
        </Animated.View>
      )}
      {detail && <Detail item={detail} reduced={reduced} dismiss={() => setDetail(null)} />}
    </View>
  );
}

export default function App() {
  const [loaded, error] = useFonts({
    Geist: Geist_400Regular, GeistMedium: Geist_500Medium, GeistSemibold: Geist_600SemiBold,
    Newsreader: Newsreader_400Regular_Italic, PlexMono: IBMPlexMono_400Regular,
  });
  if (!loaded && !error) return <View style={styles.root} />;
  return <SafeAreaProvider><Home /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  scroll: { flex: 1, backgroundColor: colors.paper },
  header: { backgroundColor: colors.paper, zIndex: 30, borderBottomWidth: 1, borderBottomColor: colors.line },
  headerInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  logo: { minHeight: 44, justifyContent: 'center' },
  headerNav: { flexDirection: 'row', alignItems: 'center' },
  menuButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 4 },
  progressTrack: { position: 'absolute', bottom: -1, height: 2, width: '100%', overflow: 'hidden' },
  progress: { height: 2, flexDirection: 'row', transformOrigin: 'left center' },
  menu: { position: 'absolute', left: 0, right: 0, backgroundColor: colors.paper, borderBottomWidth: 1,
    borderBottomColor: colors.line, paddingVertical: 8, boxShadow: '0 16px 24px -17px rgba(26,22,17,.3)' },
  menuItem: { alignSelf: 'stretch', justifyContent: 'space-between', paddingVertical: 12 },
  floating: { position: 'absolute', right: 19, bottom: 19, zIndex: 20,
    boxShadow: '0 8px 20px -12px rgba(26,22,17,.45)' },
  scrim: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1A1611BB', padding: 15 },
  dialog: { width: '100%', maxWidth: 720, maxHeight: '88%', padding: 17, backgroundColor: colors.paper,
    gap: 11, boxShadow: '0 20px 65px -30px #1A1611' },
  dialogHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.ink },
});

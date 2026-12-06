import React, { useEffect, useRef, useState } from 'react';
import { useEvent } from 'expo';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts } from './content';
import { Icon, Label, Photo, clamp } from './ui';

const web = Platform.OS === 'web';
const time = seconds => {
  const value = Math.max(0, Math.floor(seconds || 0));
  return Math.floor(value / 60).toString().padStart(2, '0') + ':' + (value % 60).toString().padStart(2, '0');
};

const PlayButton = ({ item, playing, onPress, floating }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={(playing ? 'Pausar ' : 'Reproduzir ') + item.title}
    onPress={onPress} style={[styles.control, floating && styles.centerPlay]}>
    <Icon name={playing ? 'pause' : 'play'} color={colors.paper} size={17} />
  </Pressable>
);

function RunningVideo({ item, visible, requested, reduced, audible, onSound, featured, detail }) {
  const [manual, setManual] = useState(requested);
  const [hasFrame, setHasFrame] = useState(false);
  const trackWidth = useRef(0);
  const player = useVideoPlayer(item.video, instance => {
    instance.muted = true;
    instance.loop = true;
    instance.timeUpdateEventInterval = .2;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { currentTime } = useEvent(player, 'timeUpdate', { currentTime: 0 });
  const duration = Number.isFinite(player.duration) ? player.duration : 0;
  const fraction = duration > 0 ? clamp(currentTime / duration) : 0;
  const wantsPlayback = visible && (manual ?? !reduced) && !detail;

  useEffect(() => {
    if (wantsPlayback) player.play();
    else player.pause();
  }, [player, wantsPlayback]);
  useEffect(() => { player.muted = !audible || !visible || !!detail; }, [player, audible, visible, detail]);
  useEffect(() => {
    if (!visible && audible) onSound(false);
  }, [visible, audible]);

  function playPause() {
    const next = !isPlaying;
    setManual(next);
    if (status === 'error') {
      setHasFrame(false);
      player.replaceAsync(item.video).then(() => player.play()).catch(() => {});
    } else if (next) {
      player.play();
    } else {
      player.pause();
    }
  }
  function seek(seconds) {
    if (duration > 0) player.currentTime = Math.max(0, Math.min(duration, seconds));
  }

  return (
    <>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false}
        playsInline onFirstFrameRender={() => setHasFrame(true)} />
      {!hasFrame && <View pointerEvents="none" style={StyleSheet.absoluteFill}><Photo source={item.image} priority="high" /></View>}
      <LinearGradient pointerEvents="none" colors={['#1A161169', 'transparent', '#1A1611DD']} locations={[0, .38, 1]} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" dataSet={{ videoGrain: 1 }} style={styles.grain} aria-hidden />
      <View style={styles.indicator}>
        <View style={styles.dot} dataSet={{ rec: isPlaying ? 'playing' : 'idle' }} />
        <Label color={colors.paper} style={styles.videoText}>
          {status === 'error' ? 'VÍDEO INDISPONÍVEL' : status === 'loading' && !hasFrame ? 'A CARREGAR' :
            isPlaying ? (audible ? 'COM SOM' : 'A REPRODUZIR') : 'EM PAUSA'}
        </Label>
      </View>
      <View style={[styles.trackGroup, featured && styles.featuredTrack]}>
        <PlayButton item={item} playing={isPlaying} onPress={playPause} />
        <View style={styles.progressGroup}>
          <Pressable accessibilityRole="adjustable" accessibilityLabel={'Posição de ' + item.title}
            accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(currentTime) }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={event => seek(currentTime + (event.nativeEvent.actionName === 'increment' ? 1 : -1))}
            onKeyDown={event => {
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                seek(currentTime + (event.key === 'ArrowRight' ? 1 : -1));
              }
            }} onLayout={event => { trackWidth.current = event.nativeEvent.layout.width; }}
            onPress={event => {
              const native = event.nativeEvent;
              const left = web && native.clientX ? event.currentTarget.getBoundingClientRect().left : null;
              const x = left === null ? native.locationX : native.clientX - left;
              if (trackWidth.current > 0 && Number.isFinite(x)) seek(clamp(x / trackWidth.current) * duration);
            }} style={styles.seek}>
            <View pointerEvents="none" style={styles.seekLine}>
              <View style={{ height: '100%', width: fraction * 100 + '%', backgroundColor: colors.gold }} />
            </View>
          </Pressable>
          <Label color={colors.paper} style={styles.videoText}>{time(currentTime)} / {time(duration)}</Label>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={(audible ? 'Silenciar ' : 'Ativar som de ') + item.title}
          accessibilityState={{ selected: audible }}
          onPress={() => { onSound(!audible); if (!audible) { player.muted = false; setManual(true); player.play(); } }}
          style={[styles.sound, audible && { backgroundColor: colors.gold }]}>
          <Icon name={audible ? 'sound' : 'mute'} color={audible ? colors.ink : colors.paper} size={16} />
          <Text style={{ color: audible ? colors.ink : colors.paper, fontFamily: fonts.medium, fontSize: 12 }}>
            {audible ? 'Silenciar' : 'Som'}
          </Text>
        </Pressable>
      </View>
    </>
  );
}

export default function MotionFilm({ item, visible: sectionVisible, reduced, audible, onSound, featured, detail, fill }) {
  const frame = useRef(null);
  const [inView, setInView] = useState(false);
  const [requested, setRequested] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const visible = web ? inView : sectionVisible;
  const playing = loaded || requested || (visible && !reduced);

  useEffect(() => {
    if (!web || !frame.current) return;
    if (!('IntersectionObserver' in window)) {
      setInView(sectionVisible);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= .25);
    }, { threshold: [.25, .55] });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [sectionVisible]);
  useEffect(() => { if (playing) setLoaded(true); }, [playing]);

  return (
    <View ref={frame} style={[styles.frame, fill ? StyleSheet.absoluteFill : { aspectRatio: featured ? 2.1 : 1.72 }]}>
      {playing ? <RunningVideo item={item} visible={visible || (requested && !loaded)} requested={requested ? true : null}
        reduced={reduced} audible={audible} onSound={onSound} featured={featured} detail={detail} /> : <>
        <Photo source={item.image} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['transparent', '#1A1611B0']} style={StyleSheet.absoluteFill} />
        <PlayButton item={item} onPress={() => setRequested(true)} floating />
      </>}
      {!playing && <Label color={colors.paper} style={styles.posterLabel}>{featured ? 'ETHNOS FILMES' : 'VER EXCERTO'}</Label>}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'relative', overflow: 'hidden', backgroundColor: colors.ink },
  indicator: { position: 'absolute', top: 12, left: 11, flexDirection: 'row', gap: 6, alignItems: 'center',
    paddingHorizontal: 7, paddingVertical: 3, backgroundColor: '#1A1611A8' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#DC4434' },
  grain: { ...StyleSheet.absoluteFillObject, borderBottomColor: '#FBFAF71F', borderBottomWidth: 2 },
  trackGroup: { position: 'absolute', bottom: 6, left: 6, right: 6, flexDirection: 'row', alignItems: 'center',
    gap: 6, paddingHorizontal: 4, backgroundColor: '#1A1611B5' },
  featuredTrack: { bottom: 8, left: 9, right: 9 },
  control: { width: 42, height: 44, justifyContent: 'center', alignItems: 'center' },
  centerPlay: { position: 'absolute', top: '50%', left: '50%', borderRadius: 22, borderWidth: 1,
    borderColor: colors.paper, backgroundColor: '#1A1611A4', transform: [{ translateX: -21 }, { translateY: -22 }] },
  progressGroup: { flex: 1, minWidth: 0 },
  seek: { height: 20, justifyContent: 'center' },
  seekLine: { height: 2, backgroundColor: '#FBFAF766' },
  videoText: { letterSpacing: .3, fontSize: 9, lineHeight: 13 },
  sound: { flexDirection: 'row', gap: 4, alignItems: 'center', minHeight: 36, paddingHorizontal: 7, justifyContent: 'center' },
  posterLabel: { position: 'absolute', bottom: 8, left: 11 },
});

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors, fonts, units } from './content';

const paths = {
  graduation: 'M2 9l10-5 10 5-10 5zM6 11v5c2 2 10 2 12 0v-5M22 9v6',
  message: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.8a9 9 0 0 1-.8-3.7A8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5Z',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  play: 'M8 4l12 8-12 8z',
  pause: 'M9 5v14M15 5v14',
  sound: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',
  mute: 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6',
  close: 'M5 5l14 14M19 5 5 19',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.4-5.1h.2',
  facebook: 'M14 22v-9h3l.5-4H14V7c0-1 .5-2 2-2h2V2h-3a5 5 0 0 0-5 5v2H7v4h3v9z',
  linkedin: 'M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm5 6h4v2a4 4 0 0 1 7 3v7h-4v-6a1.5 1.5 0 0 0-3 0v6h-4z',
};
export function Icon({ name, color = colors.ink, size = 20 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false} aria-hidden>
      <Path d={paths[name]} fill={['play', 'facebook', 'linkedin'].includes(name) ? color : 'none'} stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    </Svg>
  );
}

export function Label({ children, color = colors.muted, style }) {
  return <Text style={[styles.label, { color }, style]}>{children}</Text>;
}
export function Copy({ children, color = colors.muted, style }) {
  return <Text style={[styles.copy, { color }, style]}>{children}</Text>;
}
export function Title({ children, italic, size = 58, color = colors.ink, accent = colors.red, level = 2, style, ...props }) {
  return (
    <Text {...props} accessibilityRole="header" aria-level={Platform.OS === 'web' ? level : undefined}
      style={[styles.title, { color, fontSize: size, lineHeight: size * 1.04, letterSpacing: -size * .045 }, style]}>
      {children}{italic && <Text style={{ color: accent, fontFamily: fonts.italic }}>{italic}</Text>}
    </Text>
  );
}

export function Action({ children, href, onPress, tone = 'line', icon, arrow, compact, style, label, badge, custom = false, ...props }) {
  const [backgroundColor, color, borderColor] = {
    red: [colors.red, colors.paper, colors.red],
    green: [colors.green, '#06301A', colors.green],
    dark: [colors.ink, colors.paper, colors.ink],
    light: [colors.paper, colors.ink, colors.paper],
    line: ['transparent', colors.ink, colors.ink],
    whiteLine: ['transparent', colors.paper, '#A39684'],
    text: ['transparent', colors.ink, 'transparent'],
    whiteText: ['transparent', colors.paper, 'transparent'],
  }[tone];
  const web = Platform.OS === 'web';
  const transparent = tone === 'text' || tone === 'whiteText';
  return (
    <Pressable {...props} accessibilityRole={href ? 'link' : 'button'} accessibilityLabel={label}
      href={web ? href : undefined}
      onPress={onPress || (!web && href ? () => Linking.openURL(href) : undefined)}
      style={({ hovered, pressed }) => [
        styles.action, { backgroundColor, borderColor },
        transparent && styles.textAction, compact && styles.compact,
        (hovered || pressed) && { opacity: pressed ? .7 : .84 }, style,
      ]}>
      {icon && <Icon name={icon} color={color} size={compact ? 16 : 19} />}
      {custom ? children : <Text style={[styles.actionText, { color }, compact && { fontSize: 13 }]}>{children}</Text>}
      {badge && <Text style={styles.badge}>{badge}</Text>}
      {arrow && <Text accessible={false} aria-hidden style={[styles.actionText, { color }]}>{arrow === true ? '→' : arrow}</Text>}
    </Pressable>
  );
}

const rectangles = [
  [0, 0, 8, 22], [9, 0, 13, 8], [9, 9, 6, 13], [16, 9, 6, 6], [16.45, 16.45, 5.1, 5.1],
];
export function Symbol({ size = 30, color, unit }) {
  const active = unit ? units.indexOf(unit) : -1;
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" accessible={false} aria-hidden>
      {rectangles.map(([x, y, width, height], i) => (
        <Rect key={i} x={x} y={y} width={width} height={height} fill={active !== -1 && i !== active ? 'none' : color || units[i].color}
          stroke={active !== -1 && i !== active ? color || '#A89B86' : i === 4 ? color || colors.ink : undefined}
          strokeWidth={i === 4 ? .9 : active !== -1 && i !== active ? .45 : 0} />
      ))}
    </Svg>
  );
}

export function Brand({ size = 30, unit, onColor = false }) {
  const foreground = onColor ? unit?.foreground || colors.paper : colors.ink;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * .32 }}>
      <Symbol size={size} unit={unit} color={onColor || !unit ? foreground : undefined} />
      <View style={{ height: size, justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.semibold, color: foreground, letterSpacing: -size * .043,
          fontSize: size * .74, lineHeight: size * .72 }}>ethnos</Text>
        <Text style={{ fontFamily: fonts.mono, color: foreground, fontSize: unit ? Math.max(7, size * .19) : 7,
          lineHeight: 8, letterSpacing: unit ? .9 : 2.9, textTransform: 'uppercase' }}>{unit?.name || 'ANGOLA'}</Text>
      </View>
    </View>
  );
}

export function Photo({ source, style, priority = 'normal', position = 'center' }) {
  return <Image source={source} style={[styles.photo, style]} contentFit="cover" contentPosition={position}
    priority={priority} accessibilityIgnoresInvertColors accessible={false} aria-hidden />;
}

export function PhotoPanel({ source, children, style, position, parallax, start, end, locations, shades = ['transparent', 'rgba(26,22,17,.75)'] }) {
  return (
    <View style={[styles.photoPanel, style]}>
      <View dataSet={parallax ? { motion: 'parallax', depth: parallax } : undefined} style={StyleSheet.absoluteFill}>
        <Photo source={source} position={position} />
      </View>
      <LinearGradient colors={shades} start={start} end={end} locations={locations} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

export const smooth = Easing.bezier(.2, .8, .2, 1);
export const clamp = (value) => Math.max(0, Math.min(1, value));
export function interpolate(value, inputRange, outputRange) {
  return value.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
}

export function Enter({ children, reduced, delay = 0, duration = 760, style, distance = 24, scale = 1 }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const animation = Animated.timing(progress, { toValue: 1, duration, delay,
      easing: smooth, useNativeDriver: Platform.OS !== 'web' });
    animation.start();
    return () => animation.stop();
  }, [progress, delay, duration, reduced]);
  return (
    <Animated.View style={[style, !reduced && { opacity: progress,
      transform: [{ translateY: interpolate(progress, [0, 1], [distance, 0]) }, { scale: interpolate(progress, [0, 1], [scale, 1]) }] }]}>
      {children}
    </Animated.View>
  );
}

export function Section({ children, inset, style }) {
  return <View style={[styles.frame, { paddingHorizontal: inset }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  frame: { width: '100%', maxWidth: 1280, alignSelf: 'center' },
  label: { fontFamily: fonts.mono, fontSize: 11, lineHeight: 17, letterSpacing: 1.05 },
  copy: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 26 },
  title: { fontFamily: fonts.medium, flexShrink: 1 },
  action: { minHeight: 49, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start',
    flexDirection: 'row', gap: 8, borderWidth: 1, paddingHorizontal: 17, paddingVertical: 8 },
  compact: { minHeight: 44, paddingHorizontal: 11, gap: 6 },
  textAction: { paddingHorizontal: 0 },
  badge: { color: colors.red, backgroundColor: colors.paper, fontFamily: fonts.mono, fontSize: 11, paddingHorizontal: 8, paddingVertical: 5 },
  actionText: { fontFamily: fonts.medium, fontSize: 15, flexShrink: 1 },
  photo: { width: '100%', height: '100%' },
  photoPanel: { position: 'relative', overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: colors.sand },
});

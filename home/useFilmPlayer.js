import React, { useMemo, useState } from 'react';
import { useEvent } from 'expo';
import { StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';

export default function useFilmPlayer(source) {
  const [hasFrame, setHasFrame] = useState(false);
  const player = useVideoPlayer(source, instance => {
    instance.muted = true;
    instance.loop = true;
    instance.timeUpdateEventInterval = .2;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { currentTime } = useEvent(player, 'timeUpdate', { currentTime: 0 });
  const controls = useMemo(() => ({
    play: () => player.play(),
    pause: () => player.pause(),
    mute: value => { player.muted = value; },
    seek: seconds => { player.currentTime = seconds; },
    retry: () => {
      setHasFrame(false);
      player.replaceAsync(source).then(() => player.play()).catch(() => {});
    },
  }), [player, source]);
  return {
    controls, isPlaying, status, currentTime, hasFrame, duration: player.duration,
    media: <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover"
      nativeControls={false} playsInline onFirstFrameRender={() => setHasFrame(true)} />,
  };
}

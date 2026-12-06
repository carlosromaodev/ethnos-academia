import React, { useMemo, useRef, useState } from 'react';
import { Asset } from 'expo-asset';

const videoStyle = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' };

export default function useFilmPlayer(source) {
  const video = useRef(null);
  const uri = useMemo(() => Asset.fromModule(source).uri, [source]);
  const [status, setStatus] = useState('loading');
  const [hasFrame, setHasFrame] = useState(false);
  const [isPlaying, setPlaying] = useState(false);
  const [currentTime, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const controls = useMemo(() => ({
    play: () => { video.current?.play().catch(() => {}); },
    pause: () => video.current?.pause(),
    mute: muted => { if (video.current) video.current.muted = muted; },
    seek: seconds => { if (video.current) video.current.currentTime = seconds; },
    retry: () => {
      setHasFrame(false);
      setStatus('loading');
      video.current?.load();
      video.current?.play().catch(() => {});
    },
  }), []);
  return {
    controls, isPlaying, status, currentTime, hasFrame, duration,
    media: <video ref={video} src={uri} style={videoStyle} muted loop playsInline preload="metadata" aria-hidden
      onLoadedData={() => { setHasFrame(true); setStatus('readyToPlay'); }}
      onDurationChange={event => setDuration(event.currentTarget.duration)}
      onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => setStatus('error')} />,
  };
}

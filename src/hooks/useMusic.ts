import { assetUrl } from '../utils/assets';
import { useCallback, useEffect, useRef, useState } from 'react';
import { weddingConfig as config } from '../config/weddingConfig';
export function useMusic(onError: () => void) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const animation = useRef(0);
  const [playing, setPlaying] = useState(false);
  const intent = useRef(false);
  const error = useRef(onError);
  error.current = onError;
  useEffect(() => {
    if (!config.music.src || !config.music.enabled) return;
    const element = new Audio(assetUrl(config.music.src));
    element.loop = true;
    element.preload = 'none';
    element.volume = 0;
    audio.current = element;
    const fail = () => {
      intent.current = false;
      setPlaying(false);
      error.current();
    };
    element.addEventListener('error', fail);
    return () => {
      cancelAnimationFrame(animation.current);
      element.removeEventListener('error', fail);
      element.pause();
      audio.current = null;
    };
  }, []);
  const fade = useCallback((to: number) => {
    const element = audio.current;
    if (!element) return;
    cancelAnimationFrame(animation.current);
    const from = element.volume,
      start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 700);
      element.volume = Math.max(0, Math.min(1, from + (to - from) * progress));
      if (progress < 1) animation.current = requestAnimationFrame(tick);
      else if (to === 0) element.pause();
    };
    animation.current = requestAnimationFrame(tick);
  }, []);
  const stop = useCallback(() => {
    intent.current = false;
    setPlaying(false);
    fade(0);
  }, [fade]);
  const play = useCallback(async () => {
    const element = audio.current;
    if (!element) return;
    intent.current = true;
    try {
      await element.play();
      if (intent.current) {
        setPlaying(true);
        fade(config.music.volume);
      }
    } catch {
      intent.current = false;
      setPlaying(false);
      error.current();
    }
  }, [fade]);
  const toggle = () => {
    const next = !intent.current;
    try {
      sessionStorage.setItem('kankotri-music', next ? 'on' : 'off');
    } catch {
      /* optional */
    }
    if (next) void play();
    else stop();
  };
  const start = useCallback(() => {
    let enabled = config.music.defaultOn;
    try {
      const saved = sessionStorage.getItem('kankotri-music');
      if (saved) enabled = saved === 'on';
    } catch {
      /* optional */
    }
    if (enabled) void play();
  }, [play]);
  useEffect(() => {
    let resume = false;
    const visibility = () => {
      if (document.hidden) {
        resume = intent.current;
        if (resume) stop();
      } else if (resume) {
        resume = false;
        void play();
      }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, [play, stop]);
  return { playing, toggle, start, available: !!config.music.src && config.music.enabled };
}

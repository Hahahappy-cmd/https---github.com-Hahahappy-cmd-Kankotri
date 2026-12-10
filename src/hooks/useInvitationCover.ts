import { useLayoutEffect } from 'react';
import { weddingConfig as config } from '../config/weddingConfig';

/** A fixed body plus gesture containment also covers older iOS overscroll behavior. */
export function useInvitationCover(locked: boolean) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const color = locked ? config.palette.maroon : config.palette.ivory;
    // One value drives the document, app shells, and Safari's fixed edge surface.
    // Updating only theme-color / html / body leaves other sampled layers stale.
    root.style.setProperty('--page-background', color);
    root.style.removeProperty('background-color');
    document.body.style.removeProperty('background-color');
    let theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!theme) {
      theme = document.createElement('meta');
      theme.name = 'theme-color';
      document.head.append(theme);
    }
    theme.content = color;
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      if (meta !== theme) meta.remove();
    });

    if (!locked) {
      root.removeAttribute('data-invitation-locked');
      return;
    }

    root.setAttribute('data-invitation-locked', '');
    const containTouch = (event: TouchEvent) => {
      // Preserve pinch zoom while preventing a single-finger background pan.
      if (event.touches.length === 1 && event.cancelable) event.preventDefault();
    };
    const containWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && event.cancelable) event.preventDefault();
    };
    document.addEventListener('touchmove', containTouch, { passive: false });
    document.addEventListener('wheel', containWheel, { passive: false });
    return () => {
      document.removeEventListener('touchmove', containTouch);
      document.removeEventListener('wheel', containWheel);
      root.removeAttribute('data-invitation-locked');
    };
  }, [locked]);
}

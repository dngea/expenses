import { useEffect } from 'react';

/** How many open overlays currently want the page locked (a dialog can stack on a sheet). */
let locks = 0;
let savedScrollY = 0;

/**
 * Stops the page behind an overlay (sheet, dialog, drawer) from scrolling while `active`.
 * `overflow: hidden` alone is ignored by iOS Safari, so the body is pinned with
 * `position: fixed` and the scroll position is restored when the last lock is released.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;

    if (locks++ === 0) {
      savedScrollY = window.scrollY;
      const { style } = document.body;
      style.position = 'fixed';
      style.top = `-${savedScrollY}px`;
      style.left = '0';
      style.right = '0';
      style.overflow = 'hidden';
    }

    return () => {
      if (--locks === 0) {
        const { style } = document.body;
        style.position = '';
        style.top = '';
        style.left = '';
        style.right = '';
        style.overflow = '';
        window.scrollTo(0, savedScrollY);
      }
    };
  }, [active]);
}

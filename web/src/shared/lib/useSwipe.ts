import { useRef, type MouseEvent, type PointerEvent } from "react";

/** -1 = swiped left to right (go back), 1 = swiped right to left (go forward). */
export type SwipeDirection = -1 | 1;

/** Minimum horizontal distance (px) for a swipe. */
const MIN_DISTANCE = 50;
/** The move must be clearly horizontal: |dx| > RATIO × |dy|. */
const RATIO = 1.5;

/**
 * Horizontal swipe detection with pointer events (touch, pen and mouse drag).
 * Spread the returned props on the element and give it `touch-action: pan-y`
 * (Tailwind `touch-pan-y`) so vertical scrolling keeps working.
 * A click that ends a swipe is swallowed, so swiping over a tappable chart doesn't also tap it.
 */
export function useSwipe(onSwipe: (direction: SwipeDirection) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swallowClick = useRef(false);

  return {
    onPointerDown(e: PointerEvent) {
      start.current = { x: e.clientX, y: e.clientY };
      swallowClick.current = false;
    },
    onPointerUp(e: PointerEvent) {
      if (!start.current) return;
      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) >= MIN_DISTANCE && Math.abs(dx) > RATIO * Math.abs(dy)) {
        swallowClick.current = true;
        onSwipe(dx > 0 ? -1 : 1);
      }
    },
    onPointerCancel() {
      start.current = null;
    },
    onClickCapture(e: MouseEvent) {
      if (swallowClick.current) {
        swallowClick.current = false;
        e.stopPropagation();
        e.preventDefault();
      }
    },
  };
}

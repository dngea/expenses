import { useEffect, type ReactNode } from 'react';
import { useScrollLock } from '../lib/useScrollLock';

interface SheetProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /**
   * Nearly full-screen height, so the fields sit at the top and the mobile keyboard
   * doesn't cover them. Default: as tall as the content (up to 90% of the screen).
   */
  tall?: boolean;
}

/** Bottom sheet that slides up from the bottom edge, on every screen size. */
export function Sheet({ title, open, onClose, children, tall = false }: SheetProps) {
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <div className="absolute inset-0 animate-[fade-in_200ms_ease-out] bg-black/60" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative ${
          tall ? 'h-[calc(100dvh_-_max(1.5rem,env(safe-area-inset-top)_+_0.5rem))]' : 'max-h-[90vh]'
        } w-full max-w-app overscroll-contain animate-[sheet-up_250ms_cubic-bezier(0.32,0.72,0,1)] overflow-y-auto rounded-t-3xl border-t border-line bg-surface p-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl`}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" aria-hidden="true" />
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-ink-muted hover:bg-surface-2"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** The element in the header (centered) where a page can put its own content. */
export const HeaderSlotContext = createContext<HTMLElement | null>(null);

/**
 * Renders its children in the center of the app header instead of in the page, while they
 * stay part of the page's React tree (its state and data keep working as usual).
 */
export function HeaderContent({ children }: { children: ReactNode }) {
  const slot = useContext(HeaderSlotContext);
  return slot ? createPortal(children, slot) : null;
}

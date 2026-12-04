import { useState } from "react";
import { Outlet } from "react-router";
import { Drawer } from "./Drawer";
import { HeaderSlotContext } from "./HeaderSlot";
import { useAuth } from "../features/auth/AuthContext";

import { LoginForm } from "../features/auth/LoginForm";

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  // Center of the header, filled by the page (the balance on the home page).
  const [headerSlot, setHeaderSlot] = useState<HTMLElement | null>(null);

  const { authState } = useAuth();

  console.log("authSate >>", authState);

  return (
    <div className="max-w-app mx-auto flex min-h-screen flex-col space-y-4 py-4">
      {/* Same color as the page (no visible bar), but still opaque so content scrolls under it cleanly.
          Three columns: menu + title | page content, centered on the screen | empty, same width as the first. */}
      <header className="bg-page text-ink sticky top-0 z-20 grid grid-cols-[1fr_auto_1fr] items-center px-2 pt-[env(safe-area-inset-top)]">
        <div className="flex h-12 min-w-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="hover:bg-surface-2 rounded-full p-3"
            aria-label="Open menu"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect y="3" width="20" height="2" rx="1" />
              <rect y="9" width="20" height="2" rx="1" />
              <rect y="15" width="20" height="2" rx="1" />
            </svg>
          </button>
          {/* Hidden on phones to leave room for the balance; the menu shows the name anyway. */}
          <h1 className="text-accent-ink hidden truncate text-lg font-semibold md:block">
            Expenses
          </h1>
        </div>
        <div ref={setHeaderSlot} className="flex justify-center" />
      </header>

      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="flex-1 px-4 py-0">
        {authState.status === "authenticated" && (
          <HeaderSlotContext.Provider value={headerSlot}>
            <Outlet />
          </HeaderSlotContext.Provider>
        )}
        {authState.status === "unauthenticated" && <LoginForm />}
        {authState.status === "loading" && <p>Loading....</p>}
      </main>
    </div>
  );
}

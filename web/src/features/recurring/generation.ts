import { generateRecurringMovements } from "./recurringApi";

/*
 * When recurring movements are generated (from the frontend, on purpose):
 *  - once per app session, before the home screen loads its totals (`ensureRecurringGenerated`);
 *  - right after a rule is created or edited, so its past occurrences show up at once
 *    (`regenerateRecurring`).
 * Generation never blocks the screens: if it fails, the error is logged and the data is
 * loaded anyway; the next call tries again (e.g. after logging in).
 */

let run: Promise<void> | null = null;

function start(): Promise<void> {
  const current: Promise<void> = generateRecurringMovements().then(
    () => undefined,
    (error: unknown) => {
      console.error("Could not generate recurring movements", error);
      if (run === current) run = null; // retry next time
    },
  );
  run = current;
  return current;
}

/** Generates once per session; later calls reuse the same (finished or running) request. */
export function ensureRecurringGenerated(): Promise<void> {
  return run ?? start();
}

/** Generates again now, e.g. after saving a rule. */
export function regenerateRecurring(): Promise<void> {
  return start();
}

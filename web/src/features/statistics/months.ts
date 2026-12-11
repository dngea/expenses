import type { MonthStatistics } from "../../shared/api/types";

/** A saving rate at or above this (in %) is marked as good. */
export const GOOD_SAVING = 50;

export const MONTH_NAMES = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(2000, i, 1)).toLocaleString("en", {
    month: "short",
    timeZone: "UTC",
  }),
);

export type YearMonths = MonthStatistics[];

export function toYearMonths(data: MonthStatistics[]): YearMonths {
  return [...data].sort((a, b) => Number(a.month) - Number(b.month));
}

export function hasMovements(month: MonthStatistics | undefined): boolean {
  return (
    month !== undefined &&
    (Number(month.total_income) !== 0 || Number(month.total_expense) !== 0)
  );
}

/** Open months don't count: their rate can still change. */
export function isGoodSaving(month: MonthStatistics | undefined): boolean {
  return (
    month?.closed === true &&
    month.saving_percentage != null &&
    Number(month.saving_percentage) >= GOOD_SAVING
  );
}

/** Color band of a month by its saving rate. A month without income counts as "low". */
export type SavingTier = "good" | "mid" | "fair" | "low";

/** ≥ GOOD_SAVING: good · 30–49: mid · 15–29: fair · below 15 (or no income): low. */
export function savingTier(month: MonthStatistics): SavingTier {
  if (month.saving_percentage == null) return "low";
  const saving = Number(month.saving_percentage);
  if (saving >= GOOD_SAVING) return "good";
  if (saving >= 30) return "mid";
  if (saving >= 15) return "fair";
  return "low";
}

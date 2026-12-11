import { formatEur } from "../../shared/lib/format";
import {
  hasMovements,
  isGoodSaving,
  MONTH_NAMES,
  savingTier,
  type SavingTier,
  type YearMonths,
} from "./months";

/** Cell background per saving band: the same solid tones as the chart (emerald-400 / red-400). */
const TIER_CLASS: Record<SavingTier, string> = {
  good: "bg-emerald-400",
  mid: "bg-orange-400",
  fair: "bg-yellow-400",
  low: "bg-red-400",
};

interface MonthStripProps {
  months: YearMonths;
  /** Index 0–11 of the selected month, or null. */
  selected: number | null;
  onSelect: (index: number | null) => void;
}

/**
 * The year at a glance: one cell per month, colored by its saving rate (see `savingTier`),
 * ringed with a ★ when it reaches GOOD_SAVING. Tap a cell to select it.
 */
export function MonthStrip({ months, selected, onSelect }: MonthStripProps) {
  return (
    <div>
      <div className="grid grid-cols-12 gap-1">
        {months.map((month, i) => {
          const name = MONTH_NAMES[i] ?? "";
          const good = isGoodSaving(month);
          const isSelected = selected === i;
          const filled = hasMovements(month);
          const open = !month.closed;

          const label = filled
            ? `${name}: balance ${formatEur(month.balance)}${good ? ", saved 50% or more" : ""}${open ? " (in progress)" : ""}`
            : `${name}: no movements${open ? " yet" : ""}`;

          const look = !filled
            ? "border-line text-ink-faint border border-dashed"
            : open
              ? "bg-ink-faint/30 text-ink-muted font-semibold"
              : `text-page font-semibold ${TIER_CLASS[savingTier(month)]}`;

          return (
            <button
              key={name}
              type="button"
              onClick={() => onSelect(isSelected ? null : i)}
              aria-pressed={isSelected}
              aria-label={label}
              title={
                filled
                  ? `${name} · ${formatEur(month.balance)}${open ? " · in progress" : ""}`
                  : name
              }
              className={`focus-visible:outline-accent relative flex aspect-[1/1.35] items-end justify-center rounded-lg pb-1 text-[11px] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 ${look} ${
                isSelected
                  ? "outline-ink -translate-y-1 outline-2 outline-offset-2"
                  : ""
              }`}
            >
              {name[0]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

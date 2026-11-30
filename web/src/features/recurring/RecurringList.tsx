import { ChevronRight } from "lucide-react";
import type { RecurringMovement } from "../../shared/api/types";
import { toUtc } from "../../shared/lib/dates";
import { formatEur } from "../../shared/lib/format";
import { CategoryIcon } from "../categories/CategoryIcon";

interface RecurringListProps {
  rules: RecurringMovement[];
  /** CSS color of a category (same lookup as the categories page). */
  colorOf: (categoryId: number) => string;
  onSelect: (rule: RecurringMovement) => void;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "Day 5 · from 1 Dec 2026 until 31 Dec 2027" */
function scheduleText(rule: RecurringMovement): string {
  const from = dateFormat.format(toUtc(rule.start_date));
  const until = rule.end_date ? ` until ${dateFormat.format(toUtc(rule.end_date))}` : "";
  return `Day ${rule.day_of_repeat} · from ${from}${until}`;
}

/** Recurring movement rules; tap one to edit it. */
export function RecurringList({ rules, colorOf, onSelect }: RecurringListProps) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
      {rules.map((rule) => (
        <li key={rule.id}>
          <button
            type="button"
            onClick={() => onSelect(rule)}
            aria-label={`Edit ${rule.description || rule.category_name}`}
            className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none"
          >
            <CategoryIcon icon={rule.category_icon} color={colorOf(rule.category_id)} size="sm" />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{rule.description || rule.category_name}</span>
              <span className="block truncate text-xs text-ink-muted">
                {rule.description ? `${rule.category_name} · ` : ""}
                {scheduleText(rule)}
              </span>
            </span>
            <span className="font-medium tabular-nums">{formatEur(rule.amount)}</span>
            <ChevronRight size={18} className="text-ink-faint" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

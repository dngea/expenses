import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type {
  DecimalString,
  MonthStatistics,
  PeriodStatistics,
} from "../../shared/api/types";
import { ErrorMessages } from "../../shared/components/ErrorMessages";
import { formatEur, formatEurWhole } from "../../shared/lib/format";
import { useAsync } from "../../shared/lib/useAsync";
import { MonthlyChart } from "./MonthlyChart";
import {
  GOOD_SAVING,
  hasMovements,
  isGoodSaving,
  MONTH_NAMES,
  toYearMonths,
} from "./months";
import { MonthStrip } from "./MonthStrip";
import { getYearStatistics } from "./statisticsApi";

/** Income, expenses, balance and saving rate of each month of a year (?year=2026), plus the year's totals. */
export function StatisticsPage() {
  const [params, setParams] = useSearchParams();
  const currentYear = new Date().getFullYear();
  const yearParam = Number(params.get("year"));
  const year =
    Number.isInteger(yearParam) && yearParam >= 1900 && yearParam <= 9999
      ? yearParam
      : currentYear;

  const stats = useAsync(() => getYearStatistics(year), [year]);
  // Month (0–11) picked in the strip, the chart or the table; highlighted in all three.
  const [selected, setSelected] = useState<number | null>(null);

  // A tap/click anywhere outside the month pickers (strip, chart, table rows), or Escape,
  // clears the selection.
  useEffect(() => {
    if (selected === null) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Element | null;
      if (!target?.closest("[data-month-picker]")) setSelected(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  function setYear(next: number) {
    setSelected(null);
    setParams(next === currentYear ? {} : { year: String(next) }, {
      replace: true,
    });
  }

  const months = toYearMonths(stats.data?.months ?? []);
  const totals = stats.data?.yearTotal ?? EMPTY_TOTALS;
  const yearSaving = toSaving(totals.saving_percentage);

  return (
    <div className="space-y-4 pb-8">
      <h2 className="text-xl font-semibold">Statistics</h2>

      <YearNavigator year={year} onChange={setYear} />

      {stats.error ? (
        <ErrorMessages error={stats.error} />
      ) : stats.loading && !stats.data ? (
        <p className="text-ink-muted">Loading…</p>
      ) : (
        <>
          {/* The year's picture lives inside the summary card: the compact strip on phones,
              the full bar chart from `sm` up. Both share the selected month with the table. */}
          <YearSummary year={year} totals={totals} saving={yearSaving}>
            <div className="sm:hidden" data-month-picker>
              <MonthStrip
                months={months}
                selected={selected}
                onSelect={setSelected}
              />
            </div>
            <div className="hidden sm:block" data-month-picker>
              <MonthlyChart
                months={months}
                selected={selected}
                onSelect={setSelected}
              />
            </div>
          </YearSummary>

          <div className="bg-surface ring-line overflow-hidden rounded-2xl ring-1">
            <table className="w-full text-sm tabular-nums sm:text-base">
              <thead>
                <tr className="text-ink-faint text-xs tracking-wide uppercase sm:text-sm">
                  <th className="py-3 pr-1 pl-4 text-left font-medium sm:pl-5">
                    Month
                  </th>
                  <th className="px-1 py-3 text-right font-medium">Income</th>
                  <th className="px-1 py-3 text-right font-medium">Expenses</th>
                  <th className="px-1 py-3 text-right font-medium">Balance</th>
                  <th className="py-3 pr-4 pl-1 text-right font-medium sm:pr-5">
                    <span className="sm:hidden">Save</span>
                    <span className="hidden sm:inline">Saved</span>
                  </th>
                </tr>
              </thead>
              <tbody data-month-picker>
                {MONTH_NAMES.map((name, i) => (
                  <MonthRow
                    key={name}
                    name={name}
                    month={months[i]}
                    selected={selected === i}
                    dimmed={selected !== null && selected !== i}
                    onSelect={() => setSelected(selected === i ? null : i)}
                  />
                ))}
              </tbody>
              <tfoot>
                <tr className="border-ink-faint/50 bg-surface-2/60 border-t-2 font-semibold">
                  <td className="py-3 pr-1 pl-4 sm:pl-5">Total</td>
                  <td className="px-1 py-3 text-right text-emerald-400">
                    <Amount value={totals.total_income} />
                  </td>
                  <td className="px-1 py-3 text-right text-red-400">
                    <Amount value={totals.total_expense} />
                  </td>
                  <td
                    className={`px-1 py-3 text-right ${isNegative(totals.balance) ? "text-red-400" : "text-ink"}`}
                  >
                    <Amount value={totals.balance} />
                  </td>
                  <td className="py-3 pr-4 pl-1 text-right sm:pr-5">
                    <SavingBadge value={yearSaving} />
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function MonthRow({
  name,
  month,
  selected,
  dimmed,
  onSelect,
}: {
  name: string;
  month: MonthStatistics | undefined;
  selected: boolean;
  /** Another month is selected: this row fades back (like the chart's other columns). */
  dimmed: boolean;
  onSelect: () => void;
}) {
  // When a month is selected the others fade; it keeps its own background (green on a good
  // month, a lighter one otherwise) plus an accent edge on the left.
  const stateClass = `transition-opacity ${dimmed ? "opacity-40" : ""} ${
    selected ? "shadow-[inset_3px_0_0_var(--color-accent)]" : ""
  }`;

  if (!month) {
    return (
      <tr
        onClick={onSelect}
        aria-selected={selected}
        className={`text-ink-faint cursor-pointer ${stateClass} ${selected ? "bg-surface-2" : ""}`}
      >
        <td className="py-2.5 pr-1 pl-4 sm:py-3 sm:pl-5">{name}</td>
        <td className="px-1 py-2.5 text-right sm:py-3">—</td>
        <td className="px-1 py-2.5 text-right sm:py-3">—</td>
        <td className="px-1 py-2.5 text-right sm:py-3">—</td>
        <td className="py-2.5 pr-4 pl-1 text-right sm:py-3 sm:pr-5">—</td>
      </tr>
    );
  }

  const saving = toSaving(month.saving_percentage);

  if (!month.closed) {
    return (
      <tr
        onClick={onSelect}
        aria-selected={selected}
        title="In progress"
        className={`text-ink-faint cursor-pointer ${stateClass} ${selected ? "bg-surface-2" : ""}`}
      >
        <td className="py-2.5 pr-1 pl-4 sm:py-3 sm:pl-5">{name}</td>
        <td className="px-1 py-2.5 text-right sm:py-3">
          <OpenAmount value={month.total_income} />
        </td>
        <td className="px-1 py-2.5 text-right sm:py-3">
          <OpenAmount value={month.total_expense} />
        </td>
        <td className="px-1 py-2.5 text-right sm:py-3">
          {hasMovements(month) ? <Amount value={month.balance} /> : "—"}
        </td>
        <td className="py-2.5 pr-4 pl-1 text-right sm:py-3 sm:pr-5">
          {saving === null ? "—" : `${Math.round(saving)}%`}
        </td>
      </tr>
    );
  }

  const good = isGoodSaving(month);

  return (
    <tr
      onClick={onSelect}
      aria-selected={selected}
      className={`cursor-pointer ${stateClass} ${good ? "bg-emerald-500/[0.07]" : selected ? "bg-surface-2" : ""}`}
    >
      <td className="py-2.5 pr-1 pl-4 font-medium sm:py-3 sm:pl-5">{name}</td>
      <td
        className={`px-1 py-2.5 text-right sm:py-3 ${isZero(month.total_income) ? "text-ink-faint" : "text-emerald-400"}`}
      >
        <Amount value={month.total_income} />
      </td>
      <td
        className={`px-1 py-2.5 text-right sm:py-3 ${isZero(month.total_expense) ? "text-ink-faint" : "text-red-400"}`}
      >
        <Amount value={month.total_expense} />
      </td>
      <td
        className={`px-1 py-2.5 text-right font-medium sm:py-3 ${isNegative(month.balance) ? "text-red-400" : "text-ink"}`}
      >
        <Amount value={month.balance} />
      </td>
      <td className="py-2.5 pr-4 pl-1 text-right sm:py-3 sm:pr-5">
        <SavingBadge value={saving} />
      </td>
    </tr>
  );
}

/** In an open month a zero means data is still missing. */
function OpenAmount({ value }: { value: DecimalString }) {
  return isZero(value) ? <>—</> : <Amount value={value} />;
}

/** Whole euros on phones (five columns are tight), cents from `sm` up. */
function Amount({ value }: { value: DecimalString }) {
  return (
    <>
      <span className="whitespace-nowrap sm:hidden">
        {formatEurWhole(value)}
      </span>
      <span className="hidden whitespace-nowrap sm:inline">
        {formatEur(value)}
      </span>
    </>
  );
}

/** Saving rate in %: highlighted when it reaches GOOD_SAVING, red when negative, — without income. */
function SavingBadge({ value }: { value: number | null }) {
  if (value === null) return <span className="text-ink-faint">—</span>;
  const text = `${Math.round(value)}%`;
  if (value >= GOOD_SAVING) {
    return <span className="font-semibold text-emerald-400">{text}</span>;
  }
  return (
    <span className={value < 0 ? "text-red-400" : "text-ink-muted"}>
      {text}
    </span>
  );
}

function YearSummary({
  year,
  totals,
  saving,
  children,
}: {
  year: number;
  totals: PeriodStatistics;
  saving: number | null;
  children?: React.ReactNode;
}) {
  return (
    <div className="bg-surface ring-line space-y-4 rounded-2xl p-5 ring-1">
      <div className="text-center">
        <p className="text-ink-muted text-sm">Balance {year}</p>
        <p
          className={`text-3xl font-bold tabular-nums ${isNegative(totals.balance) ? "text-red-400" : "text-ink"}`}
        >
          {formatEur(totals.balance)}
        </p>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-surface-2 rounded-xl px-2 py-3">
          <dt className="text-ink-muted text-xs">Income</dt>
          <dd className="mt-1 font-semibold whitespace-nowrap text-emerald-400 tabular-nums">
            {formatEurWhole(totals.total_income)}
          </dd>
        </div>
        <div className="bg-surface-2 rounded-xl px-2 py-3">
          <dt className="text-ink-muted text-xs">Expenses</dt>
          <dd className="mt-1 font-semibold whitespace-nowrap text-red-400 tabular-nums">
            {formatEurWhole(totals.total_expense)}
          </dd>
        </div>
        <div className="bg-surface-2 rounded-xl px-2 py-3">
          <dt className="text-ink-muted text-xs">Saved</dt>
          <dd className="mt-1 font-semibold tabular-nums">
            <SavingBadge value={saving} />
          </dd>
        </div>
      </dl>
      {children}
    </div>
  );
}

function YearNavigator({
  year,
  onChange,
}: {
  year: number;
  onChange: (year: number) => void;
}) {
  const buttonClass =
    "rounded-full px-4 py-2 text-xl text-ink-muted hover:bg-surface-2";
  const currentYear = new Date().getFullYear();
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(year - 1)}
        aria-label="Previous year"
      >
        ‹
      </button>
      <div className="flex flex-col items-center gap-0.5">
        <span className="font-medium tabular-nums">{year}</span>
        {year !== currentYear && (
          <button
            type="button"
            onClick={() => onChange(currentYear)}
            className="text-accent-ink text-xs font-medium hover:underline"
          >
            Back to {currentYear}
          </button>
        )}
      </div>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(year + 1)}
        aria-label="Next year"
      >
        ›
      </button>
    </div>
  );
}

const EMPTY_TOTALS: PeriodStatistics = {
  total_income: "0",
  total_expense: "0",
  balance: "0",
  saving_percentage: null,
};

const toSaving = (value: DecimalString | null) =>
  value === null ? null : Number(value);
const isNegative = (value: DecimalString) => value.startsWith("-");
const isZero = (value: DecimalString) => Number(value) === 0;

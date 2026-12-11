import { useLayoutEffect, useRef, useState } from "react";
import { formatEurWhole } from "../../shared/lib/format";
import { hasMovements, MONTH_NAMES, type YearMonths } from "./months";

type View = "monthly" | "cumulative";

interface MonthlyChartProps {
  months: YearMonths;
  /** Index 0–11 of the selected month, or null. */
  selected: number | null;
  onSelect: (index: number | null) => void;
}

const HEIGHT = 200;
const PAD = { top: 10, right: 8, bottom: 22, left: 44 };

const compactEur = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * Monthly: income up (green), expenses down (red) and the balance as a dot, per month.
 * Cumulative: the year's running balance at the end of each month.
 * Hover or tap highlights a month (tap selects it, shared with the strip and the table);
 * the exact figures are in the table below. Open months are drawn in gray.
 */
export function MonthlyChart({
  months,
  selected,
  onSelect,
}: MonthlyChartProps) {
  const [view, setView] = useState<View>("monthly");
  const [hovered, setHovered] = useState<number | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>();

  // Display only, so plain number math is fine here.
  const income = months.map((m) => Number(m.total_income));
  const expense = months.map((m) => Number(m.total_expense));
  const balance = months.map((m) => Number(m.balance));
  // The running balance stops at the last month with movements (no flat line into the future).
  const lastWithData = months.findLastIndex(hasMovements);
  const lastClosed = Math.min(
    months.findLastIndex((m) => m.closed),
    lastWithData,
  );
  const cumulative = balance.map((_, i) =>
    balance.slice(0, i + 1).reduce((sum, b) => sum + b, 0),
  );

  const values =
    view === "monthly"
      ? [...income, ...expense.map((e) => -e), ...balance]
      : cumulative.slice(0, lastWithData + 1);
  const [lo, hi, ticks] = niceScale(
    Math.min(0, ...values),
    Math.max(0, ...values),
  );

  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const colW = innerW / 12;
  const x = (i: number) => PAD.left + colW * i + colW / 2;
  const y = (v: number) => PAD.top + ((hi - v) / (hi - lo)) * innerH;
  const narrow = width < 380;

  const active = hovered ?? selected;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-ink-muted text-sm font-medium">
          {view === "monthly" ? "Income & expenses" : "Running balance"}
        </p>
        <div
          className="bg-surface-2 inline-flex rounded-full p-0.5 text-xs"
          role="group"
          aria-label="Chart view"
        >
          {(["monthly", "cumulative"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`rounded-full px-3 py-1.5 capitalize ${view === v ? "bg-page text-ink font-semibold" : "text-ink-muted"}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div ref={ref} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={
              view === "monthly"
                ? "Income and expenses per month"
                : "Running balance per month"
            }
            onPointerLeave={() => setHovered(null)}
          >
            {/* Grid + y labels */}
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(t)}
                  y2={y(t)}
                  stroke={
                    t === 0 ? "var(--color-ink-faint)" : "var(--color-line)"
                  }
                  strokeDasharray={t === 0 ? undefined : "2 4"}
                />
                <text
                  x={PAD.left - 6}
                  y={y(t) + 3.5}
                  textAnchor="end"
                  fontSize={10}
                  fill="var(--color-ink-faint)"
                >
                  {compactEur.format(t)}
                </text>
              </g>
            ))}

            {/* Highlight band for the active month */}
            {active !== null && (
              <rect
                x={x(active) - colW / 2 + 1}
                y={PAD.top}
                width={colW - 2}
                height={innerH}
                rx={6}
                fill="var(--color-surface-2)"
              />
            )}

            {view === "monthly" ? (
              months.map((m, i) => {
                if (!hasMovements(m)) return null;
                const w = Math.max(4, Math.min(16, colW * 0.5));
                const open = !m.closed;
                const dim =
                  (active !== null && active !== i ? 0.4 : 1) *
                  (open ? 0.6 : 1);
                return (
                  <g key={i} opacity={dim}>
                    {income[i]! > 0 && (
                      <path
                        d={bar(x(i) - w / 2, w, y(0) - 1, y(income[i]!))}
                        fill={
                          open
                            ? "var(--color-ink-faint)"
                            : "var(--color-emerald-400)"
                        }
                      />
                    )}
                    {expense[i]! > 0 && (
                      <path
                        d={bar(x(i) - w / 2, w, y(0) + 1, y(-expense[i]!))}
                        fill={
                          open ? "var(--color-line)" : "var(--color-red-400)"
                        }
                      />
                    )}
                    <circle
                      cx={x(i)}
                      cy={y(balance[i]!)}
                      r={4.5}
                      fill={open ? "var(--color-surface)" : "var(--color-ink)"}
                      stroke={
                        open ? "var(--color-ink-muted)" : "var(--color-surface)"
                      }
                      strokeWidth={2}
                    />
                  </g>
                );
              })
            ) : lastWithData >= 0 ? (
              <CumulativeLine
                points={cumulative
                  .slice(0, lastWithData + 1)
                  .map((v, i) => [x(i), y(v)])}
                lastClosed={lastClosed}
                zeroY={y(0)}
                labels={cumulative.map((v) => formatEurWhole(v.toFixed(2)))}
                active={
                  active !== null && active <= lastWithData ? active : null
                }
              />
            ) : null}

            {/* Month labels */}
            {MONTH_NAMES.map((name, i) => (
              <text
                key={name}
                x={x(i)}
                y={HEIGHT - 6}
                textAnchor="middle"
                fontSize={10}
                fill={
                  active === i ? "var(--color-ink)" : "var(--color-ink-faint)"
                }
                fontWeight={active === i ? 600 : 400}
              >
                {narrow ? name[0] : name}
              </text>
            ))}

            {/* Hit areas, a full column each (bigger than the marks) */}
            {MONTH_NAMES.map((name, i) => (
              <rect
                key={name}
                x={PAD.left + colW * i}
                y={0}
                width={colW}
                height={HEIGHT}
                fill="transparent"
                className="cursor-pointer"
                onPointerEnter={(e) =>
                  e.pointerType === "mouse" && setHovered(i)
                }
                onClick={() => onSelect(selected === i ? null : i)}
              />
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}

function CumulativeLine({
  points,
  lastClosed,
  zeroY,
  labels,
  active,
}: {
  points: [number, number][];
  /** Later points are open months, drawn dashed in gray. */
  lastClosed: number;
  zeroY: number;
  /** Formatted running balance per month, shown next to the dot. */
  labels: string[];
  active: number | null;
}) {
  const toPath = (pts: [number, number][]) =>
    pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join("");
  const closedPoints = points.slice(0, lastClosed + 1);
  // Starts at the last closed point so both segments join.
  const openPoints = points.slice(Math.max(0, lastClosed));
  const first = closedPoints[0];
  const last = closedPoints[closedPoints.length - 1];
  const color = !last
    ? "var(--color-ink-faint)"
    : last[1] > zeroY
      ? "var(--color-red-400)"
      : "var(--color-emerald-400)";
  const dotIndex = active ?? points.length - 1;
  const dot = points[dotIndex];
  const dotOpen = dotIndex > lastClosed;
  // Label on the side with more room: right of the dot in the first half of the year, left after.
  const labelLeft = dotIndex > 5;

  return (
    <g>
      {first && last && (
        <>
          <defs>
            <linearGradient id="cumulative-fill" x1="0" x2="0" y1="0" y2="1">
              <stop
                offset="0"
                stopColor={color}
                stopOpacity={last[1] > zeroY ? 0.05 : 0.3}
              />
              <stop
                offset="1"
                stopColor={color}
                stopOpacity={last[1] > zeroY ? 0.3 : 0.05}
              />
            </linearGradient>
          </defs>
          <path
            d={`M${first[0]},${zeroY}L${toPath(closedPoints).slice(1)}L${last[0]},${zeroY}Z`}
            fill="url(#cumulative-fill)"
          />
          <path
            d={toPath(closedPoints)}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </>
      )}
      {openPoints.length > 1 && (
        <path
          d={toPath(openPoints)}
          fill="none"
          stroke="var(--color-ink-faint)"
          strokeWidth={2}
          strokeDasharray="4 4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {dot && (
        <circle
          cx={dot[0]}
          cy={dot[1]}
          r={4.5}
          fill={dotOpen ? "var(--color-surface)" : color}
          stroke={dotOpen ? "var(--color-ink-faint)" : "var(--color-surface)"}
          strokeWidth={2}
        />
      )}
      {dot && (
        <text
          x={dot[0] + (labelLeft ? -10 : 10)}
          y={Math.max(dot[1] - 10, 14)}
          textAnchor={labelLeft ? "end" : "start"}
          fontSize={13}
          fontWeight={700}
          fill={dotOpen ? "var(--color-ink-faint)" : "var(--color-ink)"}
          paintOrder="stroke"
          stroke="var(--color-surface)"
          strokeWidth={4}
        >
          {labels[dotIndex]}
        </text>
      )}
    </g>
  );
}

/** A bar from the baseline `y0` to `y1` (up or down), with 4px rounded corners at the data end only. */
function bar(x: number, w: number, y0: number, y1: number): string {
  const r = Math.min(4, w / 2, Math.abs(y1 - y0));
  if (y1 < y0) {
    return `M${x},${y0}V${y1 + r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 + r}V${y0}Z`;
  }
  return `M${x},${y0}V${y1 - r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 - r}V${y0}Z`;
}

/** Rounds [min, max] out to a 1-2-2.5-5 step with at most ~5 ticks, always including 0. */
function niceScale(min: number, max: number): [number, number, number[]] {
  const range = max - min || 1;
  const raw = range / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step =
    ([1, 2, 2.5, 5, 10].find((s) => s * magnitude >= raw) ?? 10) * magnitude;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step || step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(Math.round(t));
  return [lo, hi, ticks];
}

/** Width of an element, kept up to date with a ResizeObserver (charts are drawn at real pixel size). */
function useWidth<T extends HTMLElement>(): [
  React.RefObject<T | null>,
  number,
] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry?.contentRect.width ?? 0),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

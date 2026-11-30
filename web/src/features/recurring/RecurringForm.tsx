import { useState, type ReactNode, type SyntheticEvent } from "react";
import type { NewRecurringMovement } from "../../shared/api/types";
import { ErrorMessages } from "../../shared/components/ErrorMessages";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "../../shared/components/ui";
import { todayString } from "../../shared/lib/dates";
import { useAsync } from "../../shared/lib/useAsync";
import { CategoryPicker } from "../categories/CategoryPicker";
import type { ModeConfig } from "../transactions/mode";

export interface RecurringFormValues {
  amount: string;
  categoryId: number | null;
  dayOfRepeat: string;
  startDate: string;
  endDate: string;
  description: string;
}

export const EMPTY_RULE = (): RecurringFormValues => {
  const today = todayString();
  return {
    amount: "",
    categoryId: null,
    dayOfRepeat: String(Number(today.slice(8, 10))),
    startDate: today,
    endDate: "",
    description: "",
  };
};

interface RecurringFormProps {
  /** Expenses or income: where the categories come from. */
  config: ModeConfig;
  initialValues: RecurringFormValues;
  submitLabel: string;
  /** Saves the values; throw to show the error in the form. */
  onSubmit: (rule: NewRecurringMovement) => Promise<unknown>;
  onDone: () => void;
  autoFocusAmount?: boolean;
  /** Extra content under the submit button (e.g. the delete button when editing). */
  footer?: ReactNode;
}

/**
 * Shared form for creating and editing a recurring movement rule. Use `NewRecurringForm`
 * or `EditRecurringForm` rather than this directly.
 */
export function RecurringForm({
  config,
  initialValues,
  submitLabel,
  onSubmit,
  onDone,
  autoFocusAmount = true,
  footer,
}: RecurringFormProps) {
  const categories = useAsync(config.getCategories, [config]);

  const [amount, setAmount] = useState(initialValues.amount);
  const [categoryId, setCategoryId] = useState<number | null>(initialValues.categoryId);
  const [categoryMissing, setCategoryMissing] = useState(false);
  const [dayOfRepeat, setDayOfRepeat] = useState(initialValues.dayOfRepeat);
  const [startDate, setStartDate] = useState(initialValues.startDate);
  const [endDate, setEndDate] = useState(initialValues.endDate);
  const [description, setDescription] = useState(initialValues.description);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>();

  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();
    if (categoryId === null) {
      setCategoryMissing(true);
      return;
    }
    setSubmitting(true);
    setError(undefined);
    try {
      await onSubmit({
        // Accept "12,50" as well as "12.50". Validation (positive, 2 decimals) is done by the backend.
        amount: Number(amount.replace(",", ".")),
        category_id: categoryId,
        day_of_repeat: Number(dayOfRepeat),
        start_date: startDate,
        // null clears an existing end date when editing.
        end_date: endDate || null,
        description: description.trim(),
      });
      onDone();
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="rule-amount" className={labelClass}>
          Amount (€)
        </label>
        <input
          id="rule-amount"
          className={inputClass}
          inputMode="decimal"
          placeholder="0.00"
          required
          autoFocus={autoFocusAmount}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div>
        <p id="rule-category-label" className={labelClass}>
          Category
        </p>
        {categories.loading && !categories.data ? (
          <p className="text-ink-muted py-4 text-center text-sm">Loading…</p>
        ) : (
          <CategoryPicker
            categories={categories.data ?? []}
            value={categoryId}
            onChange={(id) => {
              setCategoryId(id);
              setCategoryMissing(false);
            }}
            labelledBy="rule-category-label"
          />
        )}
        {categoryMissing && (
          <p role="alert" className="mt-1 text-sm text-red-300">
            Choose a category.
          </p>
        )}
        {categories.data?.length === 0 && (
          <p className="text-ink-muted mt-1 text-sm">{config.noCategoriesText}</p>
        )}
      </div>

      <div>
        <label htmlFor="rule-day" className={labelClass}>
          Day of the month
        </label>
        <input
          id="rule-day"
          type="number"
          inputMode="numeric"
          min={1}
          max={31}
          required
          className={inputClass}
          value={dayOfRepeat}
          onChange={(e) => setDayOfRepeat(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="rule-start" className={labelClass}>
            Starts
          </label>
          <input
            id="rule-start"
            type="date"
            required
            className={inputClass}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="rule-end" className={labelClass}>
            Ends (optional)
          </label>
          <input
            id="rule-end"
            type="date"
            min={startDate}
            className={inputClass}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="rule-description" className={labelClass}>
          Description (optional)
        </label>
        <input
          id="rule-description"
          className={inputClass}
          placeholder="e.g. Rent, Netflix, Salary"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <ErrorMessages error={categories.error} />
      <ErrorMessages error={error} />

      <button
        type="submit"
        className={`${primaryButtonClass} w-full py-3`}
        disabled={submitting}
      >
        {submitting ? "Saving…" : submitLabel}
      </button>

      {footer}
    </form>
  );
}

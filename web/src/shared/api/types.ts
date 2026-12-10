/** Decimal values (PostgreSQL NUMERIC) arrive as strings, e.g. "12.50". Never do float math on them. */
export type DecimalString = string;

/** Plain calendar date "YYYY-MM-DD" (no time zone). */
export type DateString = string;


/** Every category and movement is either an expense or an income (`?type=` in the API). */
export type MovementType = "expense" | "income";

export interface Category {
  id: number;
  name: string;
  /** Color key from `CATEGORY_COLORS` (src/features/categories/categoryColors.ts), e.g. "blue". Not sent by the backend yet. */
  color?: string | null;
  /** Lucide icon name from `CATEGORY_ICONS` (src/features/categories/categoryIcons.ts), e.g. "shopping-cart". Not sent by the backend yet. */
  icon?: string | null;
}

export interface NewCategory {
  name: string;
  color: string;
  icon: string;
}

export interface Movement {
  id: number;
  amount: DecimalString;
  category_id: number;
  category_name: string;
  spent_at: DateString;
  description: string | null;
}

export interface CategoryTotal {
  category_id: number;
  category_name: string;
  total: DecimalString;
}

export interface NewMovement {
  amount: number;
  category_id: number;
  spent_at: DateString;
  /** `null` clears it when editing. */
  description?: string | null;
}

/** A rule that creates a movement every month on `day_of_repeat`, from `start_date` until `end_date` (if any). */
export interface RecurringMovement {
  id: number;
  amount: DecimalString;
  category_id: number;
  category_name: string;
  category_icon: string | null;
  category_color: string | null;
  start_date: DateString;
  end_date: DateString | null;
  /** Day of the month, 1–31. */
  day_of_repeat: number;
  description: string | null;
}

export interface NewRecurringMovement {
  amount: number;
  category_id: number;
  start_date: DateString;
  /** `null` removes the end date when editing. */
  end_date?: DateString | null;
  day_of_repeat: number;
  description?: string;
}

/** One month of `GET /statistics/years/:year`. Months without movements are not sent. */
export interface MonthStatistics {
  /** "1"–"12". */
  month: string;
  total_income: DecimalString;
  total_expense: DecimalString;
  /** total_income − total_expense. */
  balance: DecimalString;
  /** Already a percentage ("56.00" = 56 %). `null` when there was no income that month. */
  saving_percentage: DecimalString | null;
}

export interface YearStatistics {
  count: number;
  data: MonthStatistics[];
}

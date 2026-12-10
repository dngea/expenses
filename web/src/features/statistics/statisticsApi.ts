import { apiFetch } from "../../shared/api/client";
import type { YearStatistics } from "../../shared/api/types";

/** Income, expenses, balance and saving rate per month of `year`. */
export function getYearStatistics(year: number): Promise<YearStatistics> {
  return apiFetch<YearStatistics>(`/statistics/years/${year}`);
}

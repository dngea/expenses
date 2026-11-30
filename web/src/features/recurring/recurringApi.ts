import { apiFetch } from "../../shared/api/client";
import type {
  NewRecurringMovement,
  RecurringMovement,
} from "../../shared/api/types";

/** All rules, expense and income together (the backend has no ?type= filter here). */
export function getRecurringMovements(): Promise<RecurringMovement[]> {
  return apiFetch<RecurringMovement[]>("/recurring-movements");
}

export function createRecurringMovement(
  rule: NewRecurringMovement,
): Promise<RecurringMovement> {
  return apiFetch<RecurringMovement>("/recurring-movements", {
    method: "POST",
    body: rule,
  });
}

export function updateRecurringMovement(
  id: number,
  rule: NewRecurringMovement,
): Promise<RecurringMovement> {
  return apiFetch<RecurringMovement>(`/recurring-movements/${id}`, {
    method: "PATCH",
    body: rule,
  });
}

export function deleteRecurringMovement(id: number): Promise<void> {
  return apiFetch<void>(`/recurring-movements/${id}`, { method: "DELETE" });
}

/**
 * Creates the movements of every rule up to today. Safe to call repeatedly: the backend
 * remembers how far each rule was generated and skips duplicates.
 * Prefer `ensureRecurringGenerated` / `regenerateRecurring` (generation.ts) over calling this directly.
 */
export function generateRecurringMovements(): Promise<unknown> {
  return apiFetch<unknown>("/recurring-movements/generate", { method: "POST" });
}

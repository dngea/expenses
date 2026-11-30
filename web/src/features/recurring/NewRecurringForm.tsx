import type { ModeConfig } from "../transactions/mode";
import { createRecurringMovement } from "./recurringApi";
import { EMPTY_RULE, RecurringForm } from "./RecurringForm";

export function NewRecurringForm({
  config,
  onCreated,
}: {
  config: ModeConfig;
  onCreated: () => void;
}) {
  return (
    <RecurringForm
      config={config}
      initialValues={EMPTY_RULE()}
      submitLabel="Save rule"
      onSubmit={(rule) =>
        createRecurringMovement({
          ...rule,
          // Don't store empty values on a new rule.
          end_date: rule.end_date || undefined,
          description: rule.description || undefined,
        })
      }
      onDone={onCreated}
    />
  );
}

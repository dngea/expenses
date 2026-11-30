import { useState } from "react";
import type { RecurringMovement } from "../../shared/api/types";
import { ConfirmDialog } from "../../shared/components/ConfirmDialog";
import { formatEur } from "../../shared/lib/format";
import type { ModeConfig } from "../transactions/mode";
import { deleteRecurringMovement, updateRecurringMovement } from "./recurringApi";
import { RecurringForm } from "./RecurringForm";

interface EditRecurringFormProps {
  config: ModeConfig;
  rule: RecurringMovement;
  /** Called after saving or deleting. */
  onSaved: () => void;
}

export function EditRecurringForm({ config, rule, onSaved }: EditRecurringFormProps) {
  return (
    <RecurringForm
      config={config}
      initialValues={{
        amount: rule.amount,
        categoryId: rule.category_id,
        dayOfRepeat: String(rule.day_of_repeat),
        startDate: rule.start_date,
        endDate: rule.end_date ?? "",
        description: rule.description ?? "",
      }}
      submitLabel="Save changes"
      // The description is sent as "" to clear it: the backend ignores null for this field.
      onSubmit={(values) => updateRecurringMovement(rule.id, values)}
      onDone={onSaved}
      autoFocusAmount={false}
      footer={<DeleteRuleButton rule={rule} onDeleted={onSaved} />}
    />
  );
}

/** Delete button + confirmation modal (same pattern as deleting an entry). */
function DeleteRuleButton({
  rule,
  onDeleted,
}: {
  rule: RecurringMovement;
  onDeleted: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<unknown>();

  async function handleConfirm() {
    setDeleting(true);
    setError(undefined);
    try {
      await deleteRecurringMovement(rule.id);
      setOpen(false);
      onDeleted();
    } catch (err) {
      setError(err);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(undefined);
          setOpen(true);
        }}
        className="w-full rounded-lg py-3 font-medium text-red-400 hover:bg-red-500/10"
      >
        Delete rule
      </button>

      <ConfirmDialog
        open={open}
        title="Delete rule?"
        confirmLabel="Delete"
        danger
        busy={deleting}
        error={error}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      >
        <p>
          Are you sure you want to delete{" "}
          <strong className="text-ink">{rule.description || rule.category_name}</strong> (
          {formatEur(rule.amount)} every month)? Movements it already created are kept.
        </p>
      </ConfirmDialog>
    </>
  );
}

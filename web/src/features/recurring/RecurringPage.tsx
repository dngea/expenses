import { useState } from "react";
import type { RecurringMovement } from "../../shared/api/types";
import { AddButton } from "../../shared/components/AddButton";
import { ErrorMessages } from "../../shared/components/ErrorMessages";
import { Sheet } from "../../shared/components/Sheet";
import { useAsync } from "../../shared/lib/useAsync";
import { categoryColors } from "../categories/categoryColors";
import { MODES } from "../transactions/mode";
import { ModeSelector } from "../transactions/ModeSelector";
import { useTransactionParams } from "../transactions/useTransactionParams";
import { EditRecurringForm } from "./EditRecurringForm";
import { NewRecurringForm } from "./NewRecurringForm";
import { regenerateRecurring } from "./generation";
import { getRecurringMovements } from "./recurringApi";
import { RecurringList } from "./RecurringList";

export function RecurringPage() {
  // Same Expenses | Income switch (?view=) as the categories page.
  const { mode, setMode } = useTransactionParams();
  const config = MODES[mode];
  const rules = useAsync(getRecurringMovements, []);
  // The rules don't say if they are expense or income, so they are matched against
  // this mode's categories. This also gives the same category colors as everywhere else.
  const categories = useAsync(config.getCategories, [config]);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<RecurringMovement | null>(null);

  const categoryList = categories.data ?? [];
  const categoryIds = new Set(categoryList.map((c) => c.id));
  const list = (rules.data ?? []).filter((r) => categoryIds.has(r.category_id));
  const colorOf = categoryColors(categoryList);
  const loading = (rules.loading && !rules.data) || (categories.loading && !categories.data);

  function handleSaved() {
    setCreating(false);
    setEditing(null);
    rules.reload();
    // Generate the rule's movements right away (up to today). Harmless after a delete.
    void regenerateRecurring();
  }

  return (
    <div className="space-y-4 pb-20">
      <h2 className="text-xl font-semibold">Recurring</h2>

      <ModeSelector value={mode} onChange={setMode} />

      {rules.error || categories.error ? (
        <>
          <ErrorMessages error={rules.error} />
          <ErrorMessages error={categories.error} />
        </>
      ) : loading ? (
        <p className="text-ink-muted">Loading…</p>
      ) : list.length === 0 ? (
        <p className="py-8 text-center text-ink-muted">
          No recurring {config.noun} rules yet. Tap + to create one.
        </p>
      ) : (
        <RecurringList rules={list} colorOf={colorOf} onSelect={setEditing} />
      )}

      <AddButton label="Add recurring rule" onClick={() => setCreating(true)} />

      <Sheet title={`New recurring ${config.noun}`} open={creating} onClose={() => setCreating(false)}>
        <NewRecurringForm config={config} onCreated={handleSaved} />
      </Sheet>

      <Sheet title={`Edit recurring ${config.noun}`} open={editing !== null} onClose={() => setEditing(null)}>
        {editing && (
          <EditRecurringForm key={editing.id} config={config} rule={editing} onSaved={handleSaved} />
        )}
      </Sheet>
    </div>
  );
}

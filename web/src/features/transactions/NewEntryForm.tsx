import { EMPTY_ENTRY, EntryForm } from "./EntryForm";
import type { DateString } from "../../shared/api/types";
import type { ModeConfig } from "./mode";

export function NewEntryForm({
  config,
  initialDate,
  onCreated,
}: {
  config: ModeConfig;
  /** Date the form starts with; today when left out. */
  initialDate?: DateString;
  onCreated: () => void;
}) {
  return (
    <EntryForm
      config={config}
      initialValues={EMPTY_ENTRY(initialDate)}
      submitLabel={config.saveLabel}
      onSubmit={config.create}
      onDone={onCreated}
    />
  );
}

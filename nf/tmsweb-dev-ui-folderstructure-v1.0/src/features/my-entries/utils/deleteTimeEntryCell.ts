import { logService } from "@/features/my-entries/services/MyEntriesService";

export async function deleteTimeEntryCell(params: {
  cell: any;
  onAfterDelete: () => void;
}) {
  const { cell, onAfterDelete } = params;

  const entryId = cell?.entry?.id;
  if (!entryId) {
    // Unsaved entry → just clear UI
    cell.entry.minutes = 0;
    cell.entry.note = null;
    onAfterDelete();
    return;
  }

  await logService.deleteLogTime(entryId);

  // Clear cell after backend success
  cell.entry.id = null;
  cell.entry.minutes = 0;
  cell.entry.note = null;
  cell.entry.status = "NEW";

  onAfterDelete();
}
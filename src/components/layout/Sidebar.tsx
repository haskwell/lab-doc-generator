import TaskStrip from "../task/TaskStrip";
import { useState } from "react";
import { useDocumentStore } from "../../store/useDocumentStore";
import ConfirmDialog from "../modals/ConfirmDialog";
import ThemeSwitcher from "../theme/ThemeSwitcher";
import DocNameInput from "../forms/DocNameInput";
import StudentInfoForm from "../forms/StudentInfoForm";
import { exportToDocx } from "../../export/exportToDocx";

export default function Sidebar() {
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const clearDocument = useDocumentStore((state) => state.clearDocument);

  const handleExport = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      const { documentName, student, taskIds, tasks, blocks } =
        useDocumentStore.getState();
      await exportToDocx({ documentName, student, taskIds, tasks, blocks });
    } catch (error) {
      console.error("Could not export document", error);
      setExportError("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="w-full border-b border-border bg-surface md:h-full md:w-1/2 md:overflow-y-auto md:border-r md:border-b-0">
      <div className="mx-auto w-full max-w-2xl p-4 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Document builder
            </p>
            <h1 className="mt-1 text-xl font-bold text-text-primary">Tasks</h1>
            <p className="mt-1 text-sm text-text-muted">
              Build each task from pictures, text, and code.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <ThemeSwitcher />
            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting}
              className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
              title="Export document as Word (.docx)"
            >
              {isExporting ? "Exporting..." : "Export"}
            </button>
            <button
              type="button"
              onClick={() => setShowClearDialog(true)}
              className="rounded-md border border-danger/30 px-3 py-2 text-xs font-semibold text-danger transition hover:bg-danger/10"
              title="Clear all document content"
            >
              Clear all
            </button>
          </div>
        </div>
        {exportError && (
          <p className="-mt-3 mb-5 text-xs text-danger">{exportError}</p>
        )}

        <div className="mb-5 space-y-4 rounded-2xl border border-border bg-elevated p-4">
          <DocNameInput />
          <StudentInfoForm />
        </div>

        <TaskStrip />
      </div>
      {showClearDialog && (
        <ConfirmDialog
          title="Clear all content?"
          message="This will permanently remove every task and content item from this document."
          confirmLabel="Clear all"
          onCancel={() => setShowClearDialog(false)}
          onConfirm={() => {
            clearDocument();
            setShowClearDialog(false);
          }}
        />
      )}
    </section>
  );
}
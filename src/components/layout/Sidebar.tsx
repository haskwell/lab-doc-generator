import TaskStrip from "../task/TaskStrip";
import { useState } from "react";
import { useDocumentStore } from "../../store/useDocumentStore";
import ConfirmDialog from "../modals/ConfirmDialog";

export default function Sidebar() {
  const [showClearDialog, setShowClearDialog] = useState(false);
  const clearDocument = useDocumentStore((state) => state.clearDocument);

  return (
    <section className="w-full border-b border-slate-200 bg-white md:w-1/2 md:border-r md:border-b-0">
      <div className="mx-auto w-full max-w-2xl p-4 sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Document builder</p>
            <h1 className="mt-1 text-xl font-bold text-slate-900">Tasks</h1>
            <p className="mt-1 text-sm text-slate-500">Build each task from pictures, text, and code.</p>
          </div>
          <button type="button" onClick={() => setShowClearDialog(true)} className="shrink-0 rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50" title="Clear all document content">Clear all</button>
        </div>
        <TaskStrip />
      </div>
      {showClearDialog && <ConfirmDialog title="Clear all content?" message="This will permanently remove every task and content item from this document." confirmLabel="Clear all" onCancel={() => setShowClearDialog(false)} onConfirm={() => { clearDocument(); setShowClearDialog(false); }} />}
    </section>
  );
}

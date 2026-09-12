type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/40 p-4" role="presentation" onMouseDown={onCancel}>
      <section className="w-full max-w-md rounded-xl border border-border bg-surface p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
        <h2 id="confirm-dialog-title" className="text-lg font-bold text-text-primary">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-text-secondary">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-md border border-border px-3 py-2 text-sm font-semibold text-text-secondary transition hover:bg-elevated">Cancel</button>
          <button type="button" onClick={onConfirm} className="rounded-md bg-danger px-3 py-2 text-sm font-semibold text-surface transition hover:bg-danger-hover">{confirmLabel}</button>
        </div>
      </section>
    </div>
  );
}

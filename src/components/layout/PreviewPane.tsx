export default function PreviewPane() {
  return (
    <section className="flex min-h-64 w-full flex-1 items-center justify-center p-6 md:w-1/2">
      <div className="w-full max-w-md rounded-xl border border-dashed border-border bg-surface p-8 text-center shadow-sm">
        <span className="text-sm text-text-muted">Live preview</span>
      </div>
    </section>
  );
}

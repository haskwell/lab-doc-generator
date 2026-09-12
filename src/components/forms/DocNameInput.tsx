import { useDocumentStore } from "../../store/useDocumentStore";

export default function DocNameInput() {
  const documentName = useDocumentStore((state) => state.documentName);
  const updateDocumentName = useDocumentStore((state) => state.updateDocumentName);

  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Document name</span>
      <input
        type="text"
        value={documentName}
        onChange={(event) => updateDocumentName(event.target.value)}
        placeholder="Untitled Document"
        className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

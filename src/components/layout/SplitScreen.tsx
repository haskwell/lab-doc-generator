import PreviewPane from "./PreviewPane";
import Sidebar from "./Sidebar";
import { useDocumentStore } from "../../store/useDocumentStore";

export default function SplitScreen() {
  const isDocGenerating = useDocumentStore((state) => state.isDocGenerating);

  return (
    <main className="relative flex min-h-screen flex-col bg-background font-sans text-text-primary md:flex-row">
      <Sidebar />
      <PreviewPane />
      {isDocGenerating && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-text-primary/30 backdrop-blur-[1px]"
          role="status"
          aria-live="polite"
          aria-label="Regenerating document preview"
        >
          <div className="size-10 animate-spin rounded-full border-4 border-surface border-t-primary" />
        </div>
      )}
    </main>
  );
}

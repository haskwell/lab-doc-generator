import { useEffect, useRef } from "react";
import { renderAsync } from "docx-preview";
import { useDocumentStore } from "../../store/useDocumentStore";
import { buildDocxBlob } from "../../export/exportToDocx";

export default function PreviewPane() {
  const documentName = useDocumentStore((state) => state.documentName);
  const student = useDocumentStore((state) => state.student);
  const taskIds = useDocumentStore((state) => state.taskIds);
  const tasks = useDocumentStore((state) => state.tasks);
  const blocks = useDocumentStore((state) => state.blocks);
  const hydrated = useDocumentStore((state) => state.hydrated);
  const setDocGenerating = useDocumentStore((state) => state.setDocGenerating);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;

    const regenerate = async () => {
      setDocGenerating(true);
      try {
        const blob = await buildDocxBlob({
          documentName,
          student,
          taskIds,
          tasks,
          blocks,
        });
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = "";
        await renderAsync(blob, containerRef.current, containerRef.current, {
          ignoreLastRenderedPageBreak: false,
        });
      } catch (error) {
        console.error("Could not render document preview", error);
      } finally {
        if (!cancelled) setDocGenerating(false);
      }
    };

    void regenerate();
    return () => {
      cancelled = true;
    };
  }, [
    documentName,
    student,
    taskIds,
    tasks,
    blocks,
    hydrated,
    setDocGenerating,
  ]);

  return (
    <section className="flex min-h-64 w-full flex-1 flex-col p-6 md:w-1/2">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
        Live preview
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-border bg-elevated p-4">
        <div ref={containerRef} />
      </div>
    </section>
  );
}

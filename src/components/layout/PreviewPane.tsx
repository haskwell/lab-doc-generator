import { useEffect, useRef, useState } from "react";
import { renderAsync } from "docx-preview";
import { useDocumentStore } from "../../store/useDocumentStore";
import { buildDocxBlob } from "../../export/exportToDocx";

// Quick edits regenerate the preview in a few milliseconds. Popping a
// spinner in and out that fast reads as a flash, so we only reveal it once
// generation has genuinely taken a moment, and then keep it up for a
// minimum stretch so it never itself becomes the flash.
const SHOW_SPINNER_AFTER_MS = 200;
const MIN_SPINNER_VISIBLE_MS = 400;

export default function PreviewPane() {
  const documentName = useDocumentStore((state) => state.documentName);
  const student = useDocumentStore((state) => state.student);
  const taskIds = useDocumentStore((state) => state.taskIds);
  const tasks = useDocumentStore((state) => state.tasks);
  const blocks = useDocumentStore((state) => state.blocks);
  const hydrated = useDocumentStore((state) => state.hydrated);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showSpinner, setShowSpinner] = useState(false);
  const showTimeoutRef = useRef<number | null>(null);
  const hideTimeoutRef = useRef<number | null>(null);
  const shownAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;

    if (showTimeoutRef.current !== null) window.clearTimeout(showTimeoutRef.current);
    if (hideTimeoutRef.current !== null) window.clearTimeout(hideTimeoutRef.current);

    showTimeoutRef.current = window.setTimeout(() => {
      showTimeoutRef.current = null;
      shownAtRef.current = Date.now();
      setShowSpinner(true);
    }, SHOW_SPINNER_AFTER_MS);

    const regenerate = async () => {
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
        if (cancelled) return;
        if (showTimeoutRef.current !== null) {
          // Finished before the spinner ever appeared: nothing to hide.
          window.clearTimeout(showTimeoutRef.current);
          showTimeoutRef.current = null;
        } else if (shownAtRef.current !== null) {
          const elapsed = Date.now() - shownAtRef.current;
          const remaining = Math.max(0, MIN_SPINNER_VISIBLE_MS - elapsed);
          hideTimeoutRef.current = window.setTimeout(() => {
            shownAtRef.current = null;
            setShowSpinner(false);
          }, remaining);
        }
      }
    };

    void regenerate();
    return () => {
      cancelled = true;
      if (showTimeoutRef.current !== null) window.clearTimeout(showTimeoutRef.current);
      if (hideTimeoutRef.current !== null) window.clearTimeout(hideTimeoutRef.current);
    };
  }, [documentName, student, taskIds, tasks, blocks, hydrated]);

  return (
    <section className="flex min-h-64 w-full flex-1 flex-col p-6 md:h-full md:w-1/2">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">
        Live preview
      </p>
      <div className="relative min-h-0 flex-1 rounded-xl border border-border bg-elevated">
        <div className="h-full overflow-y-auto p-4">
          <div ref={containerRef} />
        </div>
        {showSpinner && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-elevated/60 backdrop-blur-[1px]"
            role="status"
            aria-live="polite"
            aria-label="Regenerating document preview"
          >
            <div className="size-8 animate-spin rounded-full border-4 border-border border-t-primary" />
          </div>
        )}
      </div>
    </section>
  );
}
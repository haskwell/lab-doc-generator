import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useDocumentStore } from "../../store/useDocumentStore";
import type { BlockType, ContentBlock } from "../../types";
import binIcon from "../../../Icons/bin.png";

const contentOptions: { type: BlockType; label: string; icon: string; color: string }[] = [
  { type: "screenshot", label: "Screenshot", icon: "Image", color: "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" },
  { type: "text", label: "Text", icon: "T", color: "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100" },
  { type: "code", label: "Code", icon: "</>", color: "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100" },
];

function useVerticalStripDrag(itemId: string, selector: string, onSwap: (targetId: string) => void) {
  const [offset, setOffset] = useState<number | null>(null);
  const cleanup = useRef<(() => void) | null>(null);

  useEffect(() => () => cleanup.current?.(), []);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const startY = event.clientY;
    let baseShift = 0;
    let currentOffset = 0;
    const bounds = event.currentTarget.getBoundingClientRect();
    let anchorY = bounds.top + bounds.height / 2;
    let lastTargetId = "";
    event.currentTarget.setPointerCapture(event.pointerId);
    setOffset(0);

    const onMove = (moveEvent: PointerEvent) => {
      currentOffset = moveEvent.clientY - startY - baseShift;
      setOffset(currentOffset);
      const candidates = Array.from(document.querySelectorAll<HTMLElement>(selector));
      const source = candidates.find((element) => element.dataset.sortId === itemId);
      const movingDown = moveEvent.clientY > anchorY;
      const target = candidates
        .filter((element) => {
          if (element.dataset.sortId === itemId) return false;
          const bounds = element.getBoundingClientRect();
          const centerY = bounds.top + bounds.height / 2;
          return movingDown ? centerY > anchorY && centerY <= moveEvent.clientY : centerY < anchorY && centerY >= moveEvent.clientY;
        })
        .sort((first, second) => Math.abs(first.getBoundingClientRect().top + first.getBoundingClientRect().height / 2 - moveEvent.clientY) - Math.abs(second.getBoundingClientRect().top + second.getBoundingClientRect().height / 2 - moveEvent.clientY))[0];
      const targetId = target?.dataset.sortId;
      if (targetId && targetId !== lastTargetId) {
        lastTargetId = targetId;
        const sourceBounds = source?.getBoundingClientRect();
        onSwap(targetId);
        const targetBounds = target.getBoundingClientRect();
        if (sourceBounds) {
          const sourceBaseTop = sourceBounds.top - currentOffset;
          baseShift += targetBounds.top - sourceBaseTop;
          currentOffset = moveEvent.clientY - startY - baseShift;
          setOffset(currentOffset);
        }
        anchorY = targetBounds.top + targetBounds.height / 2;
      }
    };
    const stop = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      cleanup.current = null;
      setOffset(null);
    };
    cleanup.current?.();
    cleanup.current = stop;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  };
  return { onPointerDown, offset };
}

function ScreenshotPreview({ image, fileName }: { image: Blob; fileName: string }) {
  const [source, setSource] = useState("");
  useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => setSource(String(reader.result ?? ""));
    reader.readAsDataURL(image);
    return () => reader.abort();
  }, [image]);
  return <img src={source} alt={fileName} draggable={false} className="size-14 rounded object-cover ring-1 ring-emerald-200" />;
}

function AddedBlock({ block, taskId }: { block: ContentBlock; taskId: string }) {
  const deleteBlock = useDocumentStore((state) => state.deleteBlock);
  const moveBlock = useDocumentStore((state) => state.moveBlock);
  const group = `blocks-${taskId}`;
  const selector = `[data-sort-group="${group}"]`;
  const { onPointerDown, offset } = useVerticalStripDrag(block.id, selector, (targetId) => {
    const targetIndex = Array.from(document.querySelectorAll<HTMLElement>(selector)).findIndex((element) => element.dataset.sortId === targetId);
    if (targetIndex >= 0) moveBlock(taskId, block.id, targetIndex);
  });
  const dragStyle = offset === null ? undefined : { transform: `translateY(${offset}px)`, zIndex: 10 };
  const deleteButton = <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => deleteBlock(taskId, block.id)} className="ml-auto shrink-0 rounded p-1.5 transition hover:bg-white" aria-label="Delete content item"><img src={binIcon} alt="" draggable={false} className="size-4" /></button>;
  if (block.type === "screenshot") return <div data-sort-group={group} data-sort-id={block.id} onPointerDown={onPointerDown} style={dragStyle} className="flex cursor-grab touch-none select-none items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 transition-transform duration-200 ease-out active:cursor-grabbing"><ScreenshotPreview image={block.image} fileName={block.fileName} /><span className="min-w-0 truncate text-sm font-medium text-emerald-900">{block.fileName}</span>{deleteButton}</div>;
  if (block.type === "text") return <div data-sort-group={group} data-sort-id={block.id} onPointerDown={onPointerDown} style={dragStyle} className="cursor-grab touch-none select-none rounded-lg border border-sky-200 bg-sky-50 p-3 transition-transform duration-200 ease-out active:cursor-grabbing"><div className="flex items-start gap-2"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-sky-700">Text</p>{deleteButton}</div><p className="whitespace-pre-wrap text-sm text-sky-950">{block.content}</p></div>;
  return <div data-sort-group={group} data-sort-id={block.id} onPointerDown={onPointerDown} style={dragStyle} className="cursor-grab touch-none select-none rounded-lg border border-violet-200 bg-violet-50 p-3 transition-transform duration-200 ease-out active:cursor-grabbing"><div className="flex items-start gap-2"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-violet-700">Code</p>{deleteButton}</div><pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-violet-950">{block.content}</pre></div>;
}

function AddContentForm({ taskId, type, onClose }: { taskId: string; type: BlockType; onClose: () => void }) {
  const addTextBlock = useDocumentStore((state) => state.addTextBlock);
  const addCodeBlock = useDocumentStore((state) => state.addCodeBlock);
  const addScreenshotBlock = useDocumentStore((state) => state.addScreenshotBlock);
  const [content, setContent] = useState("");
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const dropZone = useRef<HTMLDivElement>(null);
  const choice = contentOptions.find((item) => item.type === type)!;
  useEffect(() => {
    if (type === "screenshot") dropZone.current?.focus();
  }, [type]);
  const addImage = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;
    addScreenshotBlock(taskId, file, file.name || "Pasted screenshot");
    onClose();
  };
  if (type === "screenshot") return <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3">
    <input ref={input} type="file" accept="image/*" className="hidden" onChange={(event) => addImage(event.target.files?.[0])} />
    <div ref={dropZone} tabIndex={0} onPaste={(event) => addImage(Array.from(event.clipboardData.files).find((file) => file.type.startsWith("image/")))} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); addImage(Array.from(event.dataTransfer.files).find((file) => file.type.startsWith("image/"))); }} onClick={() => input.current?.click()} className={`cursor-pointer rounded-lg border-2 border-dashed p-5 text-center outline-none ${dragging ? "border-emerald-600 bg-emerald-100" : "border-emerald-300"}`}>
      <p className="text-sm font-semibold text-emerald-900">Drop or paste a screenshot here</p><p className="mt-1 text-xs text-emerald-700">Ctrl + V, drag an image, or click to browse files</p>
    </div><button type="button" onClick={onClose} className="mt-2 text-xs font-medium text-emerald-800 underline">Cancel</button>
  </div>;
  const submit = () => { const value = content.trim(); if (!value) return; if (type === "text") addTextBlock(taskId, value); else addCodeBlock(taskId, value); onClose(); };
  return <div className={`rounded-xl border p-3 ${choice.color}`}><label className="mb-2 block text-sm font-semibold">Add {choice.label.toLowerCase()}</label><textarea autoFocus value={content} onChange={(event) => setContent(event.target.value)} rows={type === "code" ? 8 : 5} placeholder={type === "code" ? "Paste your code here..." : "Write your explanation here..."} className="w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" /><div className="mt-2 flex gap-2"><button type="button" onClick={submit} className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700">Add {choice.label}</button><button type="button" onClick={onClose} className="px-2 text-sm font-medium text-slate-600 hover:text-slate-900">Cancel</button></div></div>;
}

function TaskCard({ taskId, depth = 0 }: { taskId: string; depth?: number }) {
  const task = useDocumentStore((state) => state.tasks[taskId]);
  const blocks = useDocumentStore((state) => state.blocks);
  const createTask = useDocumentStore((state) => state.createTask);
  const deleteTask = useDocumentStore((state) => state.deleteTask);
  const moveTask = useDocumentStore((state) => state.moveTask);
  const taskGroup = `tasks-${task.parentId ?? "root"}`;
  const { onPointerDown: onTaskPointerDown, offset: taskOffset } = useVerticalStripDrag(task.id, `[data-sort-group="${taskGroup}"]`, (targetId) => moveTask(task.id, targetId));
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeForm, setActiveForm] = useState<BlockType | null>(null);
  if (!task) return null;

  return (
    <article data-sort-group={taskGroup} data-sort-id={task.id} style={taskOffset === null ? undefined : { transform: `translateY(${taskOffset}px)`, zIndex: 10 }} className={`${depth ? "mt-3 border-l-2 border-indigo-100 pl-3 " : ""}relative transition-transform duration-200 ease-out`}>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div onPointerDown={onTaskPointerDown} className="flex touch-none select-none items-stretch bg-slate-50">
        <button
          type="button"
          onClick={() => setIsExpanded((value) => !value)}
          className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-100"
          aria-expanded={isExpanded}
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-xs font-bold text-white">
            {task.title.replace("Task ", "")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-slate-800">{task.title}</span>
            <span className="block text-xs text-slate-500">{task.blockIds.length ? `${task.blockIds.length} content item${task.blockIds.length === 1 ? "" : "s"}` : "Add content to this task"}</span>
          </span>
          <span className="text-sm text-slate-400">{isExpanded ? "^" : "v"}</span>
        </button>
        <button type="button" onPointerDown={(event) => event.stopPropagation()} onClick={() => deleteTask(task.id)} className="mr-2 self-center rounded p-1.5 transition hover:bg-white" aria-label={`Delete ${task.title}`}><img src={binIcon} alt="" draggable={false} className="size-4" /></button>
        </div>

        {isExpanded && (
          <div className="space-y-3 p-3">
            {task.blockIds.map((blockId) => blocks[blockId] && <AddedBlock key={blockId} block={blocks[blockId]} taskId={task.id} />)}
            {activeForm && <AddContentForm taskId={task.id} type={activeForm} onClose={() => setActiveForm(null)} />}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{contentOptions.map((choice) => <button key={choice.type} type="button" onClick={() => setActiveForm(choice.type)} className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${choice.color}`}><span>{choice.icon}</span>Add {choice.label}</button>)}</div>

            <button
              type="button"
              onClick={() => createTask(task.id)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-200 px-3 py-2.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
            >
              <span>+</span> Add subtask
            </button>
          </div>
        )}
      </div>

      {task.childTaskIds.map((childId) => <TaskCard key={childId} taskId={childId} depth={depth + 1} />)}
    </article>
  );
}

export default function TaskStrip() {
  const taskIds = useDocumentStore((state) => state.taskIds);
  const hydrated = useDocumentStore((state) => state.hydrated);
  const createTask = useDocumentStore((state) => state.createTask);
  const clearDocument = useDocumentStore((state) => state.clearDocument);
  const hydrate = useDocumentStore((state) => state.hydrate);
  useEffect(() => { void hydrate(); }, [hydrate]);
  if (!hydrated) return <p className="py-6 text-center text-sm text-slate-500">Loading saved document...</p>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-xs text-slate-500">Drag a task or content strip to change its order.</p>
        <button type="button" onClick={clearDocument} className="flex shrink-0 items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"><img src={binIcon} alt="" className="size-4" />Clear all</button>
      </div>
      {taskIds.map((taskId) => <TaskCard key={taskId} taskId={taskId} />)}
      <button
        type="button"
        onClick={() => createTask()}
        className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50 px-4 py-4 text-left text-indigo-700 transition hover:border-indigo-500 hover:bg-indigo-100"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-lg leading-none text-white">+</span>
        <span>
          <span className="block text-sm font-semibold">Add task</span>
          <span className="block text-xs text-indigo-500">Create a new task section</span>
        </span>
      </button>
    </div>
  );
}

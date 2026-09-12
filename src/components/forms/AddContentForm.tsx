import { useEffect, useRef, useState } from "react";
import { useDocumentStore } from "../../store/useDocumentStore";
import type { BlockType } from "../../types";
import { findImageFile } from "../../utils/clipboardPaste";
import { contentOptions } from "../task/contentOptions";

type AddContentFormProps = {
  taskId: string;
  type: BlockType;
  onClose: () => void;
};

export default function AddContentForm({ taskId, type, onClose }: AddContentFormProps) {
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

  if (type === "screenshot") return <div className="rounded-xl border border-accent-screenshot/30 bg-accent-screenshot/10 p-3">
    <input ref={input} type="file" accept="image/*" className="hidden" onChange={(event) => addImage(event.target.files?.[0])} />
    <div ref={dropZone} tabIndex={0} onPaste={(event) => addImage(findImageFile(event.clipboardData.files))} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); addImage(findImageFile(event.dataTransfer.files)); }} onClick={() => input.current?.click()} className={`cursor-pointer rounded-lg border-2 border-dashed p-5 text-center outline-none ${dragging ? "border-accent-screenshot bg-accent-screenshot/20" : "border-accent-screenshot/30"}`}>
      <p className="text-sm font-semibold text-text-primary">Drop or paste a screenshot here</p><p className="mt-1 text-xs text-accent-screenshot">Ctrl + V, drag an image, or click to browse files</p>
    </div><button type="button" onClick={onClose} className="mt-2 text-xs font-medium text-accent-screenshot underline">Cancel</button>
  </div>;

  const submit = () => { const value = content.trim(); if (!value) return; if (type === "text") addTextBlock(taskId, value); else addCodeBlock(taskId, value); onClose(); };
  return <div className={`rounded-xl border p-3 ${choice.color}`}><label className="mb-2 block text-sm font-semibold">Add {choice.label.toLowerCase()}</label><textarea autoFocus value={content} onChange={(event) => setContent(event.target.value)} rows={type === "code" ? 8 : 5} placeholder={type === "code" ? "Paste your code here..." : "Write your explanation here..."} className="w-full resize-y rounded-lg border border-border bg-surface p-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /><div className="mt-2 flex gap-2"><button type="button" onClick={submit} className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-surface hover:bg-primary-hover">Add {choice.label}</button><button type="button" onClick={onClose} className="px-2 text-sm font-medium text-text-secondary hover:text-text-primary">Cancel</button></div></div>;
}

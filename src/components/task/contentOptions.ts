import type { BlockType } from "../../types";

export const contentOptions: { type: BlockType; label: string; icon: string; color: string }[] = [
  { type: "screenshot", label: "Screenshot", icon: "Image", color: "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" },
  { type: "text", label: "Text", icon: "T", color: "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100" },
  { type: "code", label: "Code", icon: "</>", color: "border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100" },
];
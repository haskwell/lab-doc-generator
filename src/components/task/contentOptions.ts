import type { BlockType } from "../../types";

export const contentOptions: { type: BlockType; label: string; icon: string; color: string }[] = [
  { type: "screenshot", label: "Screenshot", icon: "Image", color: "border-accent-screenshot/30 bg-accent-screenshot/10 text-accent-screenshot hover:bg-accent-screenshot/20" },
  { type: "text", label: "Text", icon: "T", color: "border-accent-text/30 bg-accent-text/10 text-accent-text hover:bg-accent-text/20" },
  { type: "code", label: "Code", icon: "</>", color: "border-accent-code/30 bg-accent-code/10 text-accent-code hover:bg-accent-code/20" },
];

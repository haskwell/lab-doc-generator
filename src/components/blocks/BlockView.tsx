import type { ContentBlock } from "../../types";
import CodeBlockView from "./CodeBlockView";
import ScreenshotBlockView from "./ScreenshotBlockView";
import TextBlockView from "./TextBlockView";

export default function BlockView({ block }: { block: ContentBlock }) {
  if (block.type === "screenshot") return <div className="flex items-center gap-3 rounded-lg border border-accent-screenshot/30 bg-accent-screenshot/10 p-2.5"><ScreenshotBlockView image={block.image} fileName={block.fileName} /><span className="min-w-0 truncate text-sm font-medium text-accent-screenshot">{block.fileName}</span></div>;
  if (block.type === "text") return <TextBlockView content={block.content} />;
  return <CodeBlockView content={block.content} />;
}

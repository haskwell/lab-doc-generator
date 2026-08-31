export type BlockType = "screenshot" | "text" | "code";

export type ScreenshotBlock = {
  id: string;
  type: "screenshot";
  image: Blob;
  fileName: string;
  createdAt: number;
};

export type TextBlock = {
  id: string;
  type: "text";
  content: string;
  createdAt: number;
};

export type CodeBlock = {
  id: string;
  type: "code";
  content: string;
  createdAt: number;
};

export type ContentBlock = ScreenshotBlock | TextBlock | CodeBlock;

export type Task = {
  id: string;
  title: string;
  parentId: string | null;
  childTaskIds: string[];
  /** Content is displayed in this order, ready for future drag-and-drop reordering. */
  blockIds: string[];
};

export type DocumentData = {
  taskIds: string[];
  tasks: Record<string, Task>;
  blocks: Record<string, ContentBlock>;
};

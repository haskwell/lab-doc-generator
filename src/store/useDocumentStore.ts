import { create } from "zustand";
import { loadDocument, saveDocument } from "../storage/documentDb";
import type { ContentBlock, DocumentData, StudentInfo, Task } from "../types";
import { createId } from "../utils/idGenerator";

const emptyStudent: StudentInfo = {
  name: "",
  batch: "",
  roll: "",
  course: "",
};

const emptyDocument: DocumentData = {
  documentName: "Untitled Document",
  student: emptyStudent,
  taskIds: [],
  tasks: {},
  blocks: {},
};

let saveQueue = Promise.resolve();

type DocumentStore = DocumentData & {
  hydrated: boolean;
  /** True while the live preview is regenerating the .docx from the current document data. Not persisted. */
  isDocGenerating: boolean;
  setDocGenerating: (value: boolean) => void;
  updateDocumentName: (name: string) => void;
  updateStudentField: (field: keyof StudentInfo, value: string) => void;
  createTask: (parentId?: string) => void;
  addTextBlock: (taskId: string, content: string) => void;
  addCodeBlock: (taskId: string, content: string) => void;
  addScreenshotBlock: (taskId: string, image: Blob, fileName: string) => void;
  updateTextBlock: (blockId: string, content: string) => void;
  updateCodeBlock: (blockId: string, content: string) => void;
  updateScreenshotBlock: (blockId: string, image: Blob, fileName: string) => void;
  moveBlock: (taskId: string, blockId: string, targetIndex: number) => void;
  deleteBlock: (taskId: string, blockId: string) => void;
  moveTask: (taskId: string, targetTaskId: string) => void;
  deleteTask: (taskId: string) => void;
  clearDocument: () => void;
  hydrate: () => Promise<void>;
};

function snapshot(state: DocumentStore): DocumentData {
  return {
    documentName: state.documentName,
    student: state.student,
    taskIds: state.taskIds,
    tasks: state.tasks,
    blocks: state.blocks,
  };
}

function queueSave(state: DocumentStore) {
  const document = snapshot(state);
  saveQueue = saveQueue
    .then(() => saveDocument(document))
    .catch((error: unknown) => console.error("Could not save document", error));
}

function appendBlock(
  state: DocumentStore,
  taskId: string,
  block: ContentBlock,
) {
  const task = state.tasks[taskId];
  if (!task) return { tasks: state.tasks, blocks: state.blocks };
  return {
    blocks: { ...state.blocks, [block.id]: block },
    tasks: {
      ...state.tasks,
      [taskId]: { ...task, blockIds: [...task.blockIds, block.id] },
    },
  };
}

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  ...emptyDocument,
  hydrated: false,
  isDocGenerating: false,
  setDocGenerating: (value) => set({ isDocGenerating: value }),
  updateDocumentName: (name) => {
    set({ documentName: name || "Untitled Document" });
    queueSave(get());
  },
  updateStudentField: (field, value) => {
    set((state) => ({
      student: { ...state.student, [field]: value },
    }));
    queueSave(get());
  },
  createTask: (parentId) => {
    const state = get();
    const parent = parentId ? state.tasks[parentId] : undefined;
    if (parentId && !parent) return;
    const id = createId("task");
    const task: Task = {
      id,
      title: parent
        ? `${parent.title}.${parent.childTaskIds.length + 1}`
        : `Task ${state.taskIds.length + 1}`,
      parentId: parentId ?? null,
      childTaskIds: [],
      blockIds: [],
    };
    set((current) => {
      const tasks = { ...current.tasks, [id]: task };
      if (parentId)
        tasks[parentId] = {
          ...tasks[parentId],
          childTaskIds: [...tasks[parentId].childTaskIds, id],
        };
      return {
        tasks,
        taskIds: parentId ? current.taskIds : [...current.taskIds, id],
      };
    });
    queueSave(get());
  },
  addTextBlock: (taskId, content) => {
    set((state) =>
      appendBlock(state, taskId, {
        id: createId("block"),
        type: "text",
        content,
        createdAt: Date.now(),
      }),
    );
    queueSave(get());
  },
  addCodeBlock: (taskId, content) => {
    set((state) =>
      appendBlock(state, taskId, {
        id: createId("block"),
        type: "code",
        content,
        createdAt: Date.now(),
      }),
    );
    queueSave(get());
  },
  addScreenshotBlock: (taskId, image, fileName) => {
    set((state) =>
      appendBlock(state, taskId, {
        id: createId("block"),
        type: "screenshot",
        image,
        fileName,
        createdAt: Date.now(),
      }),
    );
    queueSave(get());
  },
  updateTextBlock: (blockId, content) => {
    set((state) => {
      const block = state.blocks[blockId];
      if (!block || block.type !== "text") return state;
      return { blocks: { ...state.blocks, [blockId]: { ...block, content } } };
    });
    queueSave(get());
  },
  updateCodeBlock: (blockId, content) => {
    set((state) => {
      const block = state.blocks[blockId];
      if (!block || block.type !== "code") return state;
      return { blocks: { ...state.blocks, [blockId]: { ...block, content } } };
    });
    queueSave(get());
  },
  updateScreenshotBlock: (blockId, image, fileName) => {
    set((state) => {
      const block = state.blocks[blockId];
      if (!block || block.type !== "screenshot") return state;
      return { blocks: { ...state.blocks, [blockId]: { ...block, image, fileName } } };
    });
    queueSave(get());
  },
  moveBlock: (taskId, blockId, targetIndex) => {
    set((state) => {
      const task = state.tasks[taskId];
      const oldIndex = task?.blockIds.indexOf(blockId) ?? -1;
      if (!task || oldIndex < 0) return state;
      const blockIds = [...task.blockIds];
      blockIds.splice(oldIndex, 1);
      blockIds.splice(
        Math.max(0, Math.min(targetIndex, blockIds.length)),
        0,
        blockId,
      );
      return { tasks: { ...state.tasks, [taskId]: { ...task, blockIds } } };
    });
    queueSave(get());
  },
  deleteBlock: (taskId, blockId) => {
    set((state) => {
      const task = state.tasks[taskId];
      if (!task || !state.blocks[blockId]) return state;
      const blocks = { ...state.blocks };
      delete blocks[blockId];
      return {
        blocks,
        tasks: {
          ...state.tasks,
          [taskId]: {
            ...task,
            blockIds: task.blockIds.filter((id) => id !== blockId),
          },
        },
      };
    });
    queueSave(get());
  },
  moveTask: (taskId, targetTaskId) => {
    set((state) => {
      const task = state.tasks[taskId];
      const target = state.tasks[targetTaskId];
      if (
        !task ||
        !target ||
        taskId === targetTaskId ||
        task.parentId !== target.parentId
      )
        return state;
      const siblings = task.parentId
        ? state.tasks[task.parentId].childTaskIds
        : state.taskIds;
      const fromIndex = siblings.indexOf(taskId);
      const targetIndex = siblings.indexOf(targetTaskId);
      if (fromIndex < 0 || targetIndex < 0) return state;
      const reordered = [...siblings];
      reordered.splice(fromIndex, 1);
      reordered.splice(targetIndex, 0, taskId);
      if (!task.parentId) return { taskIds: reordered };
      return {
        tasks: {
          ...state.tasks,
          [task.parentId]: {
            ...state.tasks[task.parentId],
            childTaskIds: reordered,
          },
        },
      };
    });
    queueSave(get());
  },
  deleteTask: (taskId) => {
    set((state) => {
      const task = state.tasks[taskId];
      if (!task) return state;
      const idsToDelete = new Set<string>();
      const collect = (id: string) => {
        idsToDelete.add(id);
        state.tasks[id]?.childTaskIds.forEach(collect);
      };
      collect(taskId);
      const tasks = { ...state.tasks };
      const blocks = { ...state.blocks };
      idsToDelete.forEach((id) => {
        tasks[id]?.blockIds.forEach((blockId) => delete blocks[blockId]);
        delete tasks[id];
      });
      if (task.parentId && tasks[task.parentId])
        tasks[task.parentId] = {
          ...tasks[task.parentId],
          childTaskIds: tasks[task.parentId].childTaskIds.filter(
            (id) => id !== taskId,
          ),
        };
      return {
        tasks,
        blocks,
        taskIds: task.parentId
          ? state.taskIds
          : state.taskIds.filter((id) => id !== taskId),
      };
    });
    queueSave(get());
  },
  clearDocument: () => {
    set({ ...emptyDocument });
    queueSave(get());
  },
  hydrate: async () => {
    try {
      const stored = await loadDocument();
      set({ ...(stored ?? emptyDocument), hydrated: true });
    } catch (error) {
      console.error("Could not restore saved document", error);
      set({ hydrated: true });
    }
  },
}));
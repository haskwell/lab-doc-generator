import { useDocumentStore } from "../store/useDocumentStore";

const TASK_COUNT = 6;
const SUBTASKS_PER_TASK = 2;

function sampleText(taskNumber: number, subtaskNumber?: number): string {
  const label = subtaskNumber
    ? `Subtask ${taskNumber}.${subtaskNumber}`
    : `Task ${taskNumber}`;
  return [
    `${label} — sample text block.`,
    "This is placeholder text seeded for testing the document export.",
    "Replace this with your actual observations, explanations, or writeup for this part of the lab.",
  ].join("\n");
}

function sampleCode(taskNumber: number, subtaskNumber?: number): string {
  const label = subtaskNumber
    ? `${taskNumber}.${subtaskNumber}`
    : `${taskNumber}`;
  const fnName = `solveTask${taskNumber}${subtaskNumber ? `_${subtaskNumber}` : ""}`;
  return [
    `// Seeded sample code for Task ${label}`,
    `function ${fnName}(input) {`,
    "  // TODO: replace with real code",
    "  let result = 0;",
    "  for (let i = 0; i < input.length; i++) {",
    "    result += input[i];",
    "  }",
    "  return result;",
    "}",
  ].join("\n");
}

/**
 * Populates the document store with 6 top-level tasks, each with 2 subtasks.
 * Every task/subtask gets one text block and one code block (no screenshots).
 * Intended for manually exercising the export feature without clicking through the UI.
 */
export async function seedDocument(): Promise<void> {
  const store = useDocumentStore;

  for (let taskNumber = 1; taskNumber <= TASK_COUNT; taskNumber++) {
    store.getState().createTask();
    const topLevelIds = store.getState().taskIds;
    const taskId = topLevelIds[topLevelIds.length - 1];

    store.getState().addTextBlock(taskId, sampleText(taskNumber));
    store.getState().addCodeBlock(taskId, sampleCode(taskNumber));

    for (
      let subtaskNumber = 1;
      subtaskNumber <= SUBTASKS_PER_TASK;
      subtaskNumber++
    ) {
      store.getState().createTask(taskId);
      const childIds = store.getState().tasks[taskId].childTaskIds;
      const subtaskId = childIds[childIds.length - 1];

      store
        .getState()
        .addTextBlock(subtaskId, sampleText(taskNumber, subtaskNumber));
      store
        .getState()
        .addCodeBlock(subtaskId, sampleCode(taskNumber, subtaskNumber));
    }
  }
}

declare global {
  interface Window {
    seedDocument?: typeof seedDocument;
  }
}

// Dev-only: exposes `seedDocument()` on the browser console so it can be run without
// wiring up a temporary button. Only takes effect if this file is imported somewhere
// (e.g. a throwaway `import "./dev/seedDocument"` in main.tsx while testing).
if (import.meta.env.DEV) {
  window.seedDocument = seedDocument;
}

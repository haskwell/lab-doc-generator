import { useState } from "react";
import { useDocumentStore } from "../../store/useDocumentStore";
import type { BlockType } from "../../types";
import AddContentForm from "../forms/AddContentForm";
import BlockView from "../blocks/BlockView";
import { contentOptions } from "./contentOptions";
import ConfirmDialog from "../modals/ConfirmDialog";
import deleteTaskIcon from "./deleteTaskIcon";

function countTaskContents(taskId: string, tasks: Record<string, { blockIds: string[]; childTaskIds: string[] }>): number {
  const task = tasks[taskId];
  if (!task) return 0;
  return task.blockIds.length + task.childTaskIds.reduce((total, childId) => total + 1 + countTaskContents(childId, tasks), 0);
}

export default function TaskCard({ taskId, depth = 0 }: { taskId: string; depth?: number }) {
  const task = useDocumentStore((state) => state.tasks[taskId]);
  const blocks = useDocumentStore((state) => state.blocks);
  const tasks = useDocumentStore((state) => state.tasks);
  const createTask = useDocumentStore((state) => state.createTask);
  const deleteTask = useDocumentStore((state) => state.deleteTask);
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeForm, setActiveForm] = useState<BlockType | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  if (!task) return null;

  const taskContentCount = countTaskContents(taskId, tasks);
  const removeTask = () => {
    if (taskContentCount > 3) {
      setShowDeleteDialog(true);
      return;
    }
    deleteTask(taskId);
  };

  return (
    <article className={depth ? "mt-3 border-l-2 border-primary/20 pl-3" : ""}>
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        <div className="flex w-full items-center gap-3 bg-elevated px-4 py-3 text-left transition hover:bg-background">
          <button type="button" onClick={() => setIsExpanded((value) => !value)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={isExpanded}>
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-surface">{task.title.replace("Task ", "")}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-text-primary">{task.title}</span>
            <span className="block text-xs text-text-muted">{task.blockIds.length ? `${task.blockIds.length} content item${task.blockIds.length === 1 ? "" : "s"}` : "Add content to this task"}</span>
          </span>
          </button>
          <span className="text-sm text-text-muted">{isExpanded ? "^" : "v"}</span>
          <button type="button" onClick={(event) => { event.stopPropagation(); removeTask(); }} className="shrink-0 rounded-md p-1 transition hover:bg-danger/10" title="Delete task" aria-label={`Delete ${task.title}`}>
            <img src={deleteTaskIcon} alt="" className="size-6" />
          </button>
        </div>

        {isExpanded && <div className="space-y-3 p-3">
          {task.blockIds.map((blockId) => blocks[blockId] && <BlockView key={blockId} block={blocks[blockId]} />)}
          {activeForm && <AddContentForm taskId={task.id} type={activeForm} onClose={() => setActiveForm(null)} />}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{contentOptions.map((choice) => <button key={choice.type} type="button" onClick={() => setActiveForm(choice.type)} className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${choice.color}`}><span>{choice.icon}</span>Add {choice.label}</button>)}</div>
          <button type="button" onClick={() => createTask(task.id)} className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 px-3 py-2.5 text-primary transition hover:bg-primary/10"><span>+</span> Add subtask</button>
        </div>}
      </div>

      {task.childTaskIds.map((childId) => <TaskCard key={childId} taskId={childId} depth={depth + 1} />)}
      {showDeleteDialog && <ConfirmDialog title={`Delete ${task.title}?`} message={`This task contains ${taskContentCount} items, including nested subtasks. Deleting it will remove the entire task tree.`} confirmLabel="Delete task" onCancel={() => setShowDeleteDialog(false)} onConfirm={() => { deleteTask(taskId); setShowDeleteDialog(false); }} />}
    </article>
  );
}

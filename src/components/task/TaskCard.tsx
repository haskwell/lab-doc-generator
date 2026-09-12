import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useDocumentStore } from "../../store/useDocumentStore";
import type { BlockType } from "../../types";
import AddContentForm from "../forms/AddContentForm";
import BlockView from "../blocks/BlockView";
import { contentOptions } from "./contentOptions";
import ConfirmDialog from "../modals/ConfirmDialog";
import DragHandle from "../dnd/DragHandle";
import { useSortableList } from "../../hooks/useSortableList";
import type { SortableHandleProps } from "../../hooks/useSortableList";

function countTaskContents(taskId: string, tasks: Record<string, { blockIds: string[]; childTaskIds: string[] }>): number {
  const task = tasks[taskId];
  if (!task) return 0;
  return task.blockIds.length + task.childTaskIds.reduce((total, childId) => total + 1 + countTaskContents(childId, tasks), 0);
}

type TaskCardProps = {
  taskId: string;
  depth?: number;
  /** Provided by the parent list (TaskStrip, or this component for subtasks) so the
   * card can render a grip that reorders it among its siblings. Absent for a task
   * with no siblings to reorder against. */
  dragHandleProps?: SortableHandleProps;
  isDragging?: boolean;
};

export default function TaskCard({ taskId, depth = 0, dragHandleProps, isDragging = false }: TaskCardProps) {
  const task = useDocumentStore((state) => state.tasks[taskId]);
  const blocks = useDocumentStore((state) => state.blocks);
  const tasks = useDocumentStore((state) => state.tasks);
  const createTask = useDocumentStore((state) => state.createTask);
  const deleteTask = useDocumentStore((state) => state.deleteTask);
  const deleteBlock = useDocumentStore((state) => state.deleteBlock);
  const moveTask = useDocumentStore((state) => state.moveTask);
  const moveBlock = useDocumentStore((state) => state.moveBlock);
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeForm, setActiveForm] = useState<BlockType | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);

  const blockIds = task?.blockIds ?? [];
  const childTaskIds = task?.childTaskIds ?? [];

  const blockSortable = useSortableList(blockIds, (activeId, _fromIndex, toIndex) => {
    moveBlock(taskId, activeId, toIndex);
  });
  const childSortable = useSortableList(childTaskIds, (activeId, _fromIndex, toIndex) => {
    const targetId = childTaskIds[toIndex];
    if (targetId && targetId !== activeId) moveTask(activeId, targetId);
  });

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
    <article className={`${depth ? "mt-3 border-l-2 border-primary/20 pl-3" : ""} ${isDragging ? "ring-2 ring-primary/50" : ""} rounded-xl`}>
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
        <div className="flex w-full items-center gap-2 bg-elevated px-3 py-3 text-left transition hover:bg-background">
          {dragHandleProps && <DragHandle handleProps={dragHandleProps} isDragging={isDragging} />}
          <button type="button" onClick={() => setIsExpanded((value) => !value)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={isExpanded}>
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-surface">{task.title.replace("Task ", "")}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-text-primary">{task.title}</span>
            <span className="block text-xs text-text-muted">{task.blockIds.length ? `${task.blockIds.length} content item${task.blockIds.length === 1 ? "" : "s"}` : "Add content to this task"}</span>
          </span>
          </button>
          <span className="text-sm text-text-muted">{isExpanded ? "^" : "v"}</span>
          <button type="button" onClick={(event) => { event.stopPropagation(); removeTask(); }} className="group flex size-7 shrink-0 items-center justify-center rounded-md transition hover:bg-danger/10" title="Delete task" aria-label={`Delete ${task.title}`}>
            <Trash2 className="size-4 text-text-muted transition-colors group-hover:text-danger" aria-hidden="true" />
          </button>
        </div>

        {isExpanded && <div className="space-y-3 p-3">
          {blockIds.map((blockId) => {
            const block = blocks[blockId];
            if (!block) return null;
            const blockDragging = blockSortable.draggingId === blockId;
            if (editingBlockId === blockId) {
              return (
                <div key={blockId} {...blockSortable.getItemProps(blockId)}>
                  <AddContentForm
                    taskId={task.id}
                    type={block.type}
                    editingBlock={block}
                    onClose={() => setEditingBlockId(null)}
                  />
                </div>
              );
            }
            return (
              <div key={blockId} {...blockSortable.getItemProps(blockId)} className={`rounded-lg ${blockDragging ? "ring-2 ring-primary/50" : ""}`}>
                <div className="flex items-start gap-2">
                  <DragHandle
                    handleProps={blockSortable.getHandleProps(blockId, "Reorder content item")}
                    isDragging={blockDragging}
                    size="sm"
                  />
                  <div
                    className="min-w-0 flex-1 cursor-pointer"
                    onDoubleClick={() => setEditingBlockId(blockId)}
                    title="Double-click to edit"
                  >
                    <BlockView block={block} />
                  </div>
                  <button
                    type="button"
                    onClick={(event) => { event.stopPropagation(); deleteBlock(taskId, blockId); }}
                    className="group flex size-7 shrink-0 items-center justify-center self-start rounded-md transition hover:bg-danger/10"
                    title="Delete this item"
                    aria-label="Delete this item"
                  >
                    <Trash2 className="size-4 text-text-muted transition-colors group-hover:text-danger" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
          {activeForm && <AddContentForm taskId={task.id} type={activeForm} onClose={() => setActiveForm(null)} />}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{contentOptions.map((choice) => <button key={choice.type} type="button" onClick={() => setActiveForm(choice.type)} className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${choice.color}`}><span>{choice.icon}</span>Add {choice.label}</button>)}</div>
          <button type="button" onClick={() => createTask(task.id)} className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 px-3 py-2.5 text-primary transition hover:bg-primary/10"><span>+</span> Add subtask</button>
        </div>}
      </div>

      {childTaskIds.map((childId) => (
        <div key={childId} {...childSortable.getItemProps(childId)}>
          <TaskCard
            taskId={childId}
            depth={depth + 1}
            dragHandleProps={childSortable.getHandleProps(childId, "Reorder subtask")}
            isDragging={childSortable.draggingId === childId}
          />
        </div>
      ))}
      {showDeleteDialog && <ConfirmDialog title={`Delete ${task.title}?`} message={`This task contains ${taskContentCount} items, including nested subtasks. Deleting it will remove the entire task tree.`} confirmLabel="Delete task" onCancel={() => setShowDeleteDialog(false)} onConfirm={() => { deleteTask(taskId); setShowDeleteDialog(false); }} />}
    </article>
  );
}
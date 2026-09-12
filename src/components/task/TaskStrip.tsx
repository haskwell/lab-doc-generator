import { useEffect } from "react";
import { useDocumentStore } from "../../store/useDocumentStore";
import { useSortableList } from "../../hooks/useSortableList";
import TaskCard from "./TaskCard";

export default function TaskStrip() {
  const taskIds = useDocumentStore((state) => state.taskIds);
  const hydrated = useDocumentStore((state) => state.hydrated);
  const createTask = useDocumentStore((state) => state.createTask);
  const moveTask = useDocumentStore((state) => state.moveTask);
  const hydrate = useDocumentStore((state) => state.hydrate);

  const { getItemProps, getHandleProps, draggingId } = useSortableList(
    taskIds,
    (activeId, _fromIndex, toIndex) => {
      const targetId = taskIds[toIndex];
      if (targetId && targetId !== activeId) moveTask(activeId, targetId);
    },
  );

  useEffect(() => { void hydrate(); }, [hydrate]);
  if (!hydrated) return <p className="py-6 text-center text-sm text-text-muted">Loading saved document...</p>;

  return (
    <div className="space-y-3">
      {taskIds.map((taskId) => (
        <div key={taskId} {...getItemProps(taskId)}>
          <TaskCard
            taskId={taskId}
            dragHandleProps={getHandleProps(taskId, "Reorder task")}
            isDragging={draggingId === taskId}
          />
        </div>
      ))}
      <button type="button" onClick={() => createTask()} className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-primary/30 bg-primary/10 px-4 py-4 text-left text-primary transition hover:border-primary hover:bg-primary/20">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-lg leading-none text-surface">+</span>
        <span><span className="block text-sm font-semibold">Add task</span><span className="block text-xs text-primary">Create a new task section</span></span>
      </button>
    </div>
  );
}
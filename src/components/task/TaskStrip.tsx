import { useEffect } from "react";
import { useDocumentStore } from "../../store/useDocumentStore";
import TaskCard from "./TaskCard";

export default function TaskStrip() {
  const taskIds = useDocumentStore((state) => state.taskIds);
  const hydrated = useDocumentStore((state) => state.hydrated);
  const createTask = useDocumentStore((state) => state.createTask);
  const hydrate = useDocumentStore((state) => state.hydrate);

  useEffect(() => { void hydrate(); }, [hydrate]);
  if (!hydrated) return <p className="py-6 text-center text-sm text-slate-500">Loading saved document...</p>;

  return (
    <div className="space-y-3">
      {taskIds.map((taskId) => <TaskCard key={taskId} taskId={taskId} />)}
      <button type="button" onClick={() => createTask()} className="flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50 px-4 py-4 text-left text-indigo-700 transition hover:border-indigo-500 hover:bg-indigo-100">
        <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-lg leading-none text-white">+</span>
        <span><span className="block text-sm font-semibold">Add task</span><span className="block text-xs text-indigo-500">Create a new task section</span></span>
      </button>
    </div>
  );
}
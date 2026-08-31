import TaskStrip from "../task/TaskStrip";

export default function Sidebar() {
  return (
    <section className="w-full border-b border-slate-200 bg-white md:w-1/2 md:border-r md:border-b-0">
      <div className="mx-auto w-full max-w-2xl p-4 sm:p-6">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Document builder</p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">Build each task from pictures, text, and code.</p>
        </div>
        <TaskStrip />
      </div>
    </section>
  );
}

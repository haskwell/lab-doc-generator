import { useDocumentStore } from "../../store/useDocumentStore";

const fields: Array<{ key: "name" | "batch" | "roll" | "course"; label: string; placeholder: string }> = [
  { key: "name", label: "Name", placeholder: "Student name" },
  { key: "batch", label: "Batch", placeholder: "Batch" },
  { key: "roll", label: "Roll", placeholder: "Roll number" },
  { key: "course", label: "Course", placeholder: "Course" },
];

export default function StudentInfoForm() {
  const student = useDocumentStore((state) => state.student);
  const updateStudentField = useDocumentStore((state) => state.updateStudentField);

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Student info</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="block">
            <span className="mb-1 block text-xs font-medium text-text-secondary">{field.label}</span>
            <input
              type="text"
              value={student[field.key]}
              onChange={(event) => updateStudentField(field.key, event.target.value)}
              placeholder={field.placeholder}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

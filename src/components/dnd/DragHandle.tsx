import type { SortableHandleProps } from "../../hooks/useSortableList";

type DragHandleProps = {
  handleProps: SortableHandleProps;
  isDragging: boolean;
  size?: "sm" | "md";
};

/**
 * A grip icon that signals "you can pick this up". While a drag is active it
 * switches to a filled/primary look and grows slightly, instead of just
 * fading the row out, so the affordance stays legible mid-drag.
 */
export default function DragHandle({ handleProps, isDragging, size = "md" }: DragHandleProps) {
  const dimension = size === "sm" ? "size-6" : "size-7";
  return (
    <button
      type="button"
      {...handleProps}
      className={`group flex ${dimension} shrink-0 items-center justify-center rounded-md transition-all duration-150 ${
        isDragging
          ? "scale-110 bg-primary text-surface shadow-sm"
          : "text-text-muted hover:bg-border/60 hover:text-text-secondary active:scale-95"
      }`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none"
      >
        <circle cx="4" cy="3" r="1.3" fill="currentColor" />
        <circle cx="10" cy="3" r="1.3" fill="currentColor" />
        <circle cx="4" cy="7" r="1.3" fill="currentColor" />
        <circle cx="10" cy="7" r="1.3" fill="currentColor" />
        <circle cx="4" cy="11" r="1.3" fill="currentColor" />
        <circle cx="10" cy="11" r="1.3" fill="currentColor" />
      </svg>
    </button>
  );
}
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

/** Props to spread onto the element that wraps a sortable row. */
export type SortableItemProps = {
  ref: (element: HTMLElement | null) => void;
};

/** Props to spread onto the small grip button that starts a drag. */
export type SortableHandleProps = {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  style: CSSProperties;
  "aria-label": string;
  title: string;
};

type Rect = { top: number; height: number };

type DragInfo = {
  id: string;
  fromIndex: number;
  overIndex: number;
  startClientY: number;
  startRects: Map<string, Rect>;
  pointerId: number;
  handleEl: HTMLElement;
  moved: boolean;
};

const SWAP_TRANSITION = "transform 180ms cubic-bezier(0.22, 0.8, 0.2, 1)";
const DRAG_MOVE_THRESHOLD = 3;

/**
 * Drag-to-reorder for a flat list of sibling ids. Nothing is written back to
 * the caller's state until the drag ends (`onDrop` fires once) — while
 * dragging, everything is animated purely with transforms so it stays smooth
 * even though the real data (and the live document preview) only updates on
 * drop.
 */
export function useSortableList(
  ids: string[],
  onDrop: (activeId: string, fromIndex: number, toIndex: number) => void,
) {
  const idsRef = useRef(ids);
  const onDropRef = useRef(onDrop);
  useEffect(() => {
    idsRef.current = ids;
  }, [ids]);
  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  const itemEls = useRef(new Map<string, HTMLElement>());
  const dragInfoRef = useRef<DragInfo | null>(null);
  const liveHandlersRef = useRef<{
    move: (event: PointerEvent) => void;
    up: (event: PointerEvent) => void;
  } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const registerItem = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      if (el) itemEls.current.set(id, el);
      else itemEls.current.delete(id);
    },
    [],
  );

  const applyShift = useCallback(
    (fromIndex: number, overIndex: number, dragHeight: number, dragId: string) => {
      idsRef.current.forEach((id, index) => {
        if (id === dragId) return;
        const el = itemEls.current.get(id);
        if (!el) return;
        let shift = 0;
        if (fromIndex < overIndex && index > fromIndex && index <= overIndex) shift = -dragHeight;
        else if (fromIndex > overIndex && index >= overIndex && index < fromIndex) shift = dragHeight;
        el.style.transition = SWAP_TRANSITION;
        el.style.transform = shift ? `translateY(${shift}px)` : "";
      });
    },
    [],
  );

  const resetAll = useCallback(() => {
    itemEls.current.forEach((el) => {
      el.style.transition = "";
      el.style.transform = "";
      el.style.boxShadow = "";
      el.style.zIndex = "";
      el.style.cursor = "";
      el.style.willChange = "";
    });
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEvent) => {
      const info = dragInfoRef.current;
      if (!info) return;
      const dy = event.clientY - info.startClientY;

      if (!info.moved) {
        if (Math.abs(dy) < DRAG_MOVE_THRESHOLD) return;
        info.moved = true;
        setDraggingId(info.id);
      }

      const dragEl = itemEls.current.get(info.id);
      if (dragEl) {
        dragEl.style.transform = `translateY(${dy}px) scale(1.02) rotate(1deg)`;
      }

      let overIndex = 0;
      for (let i = 0; i < idsRef.current.length; i++) {
        const rect = info.startRects.get(idsRef.current[i]);
        if (!rect) continue;
        const center = rect.top + rect.height / 2;
        if (event.clientY >= center) overIndex = i;
      }
      info.overIndex = overIndex;

      const dragRect = info.startRects.get(info.id);
      applyShift(info.fromIndex, overIndex, dragRect?.height ?? 0, info.id);
    },
    [applyShift],
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent) => {
      const info = dragInfoRef.current;
      if (!info) return;
      const handlers = liveHandlersRef.current;
      if (handlers) {
        window.removeEventListener("pointermove", handlers.move);
        window.removeEventListener("pointerup", handlers.up);
      }
      try {
        info.handleEl.releasePointerCapture(event.pointerId);
      } catch {
        // pointer capture may already have been released
      }

      resetAll();
      dragInfoRef.current = null;
      setDraggingId(null);

      if (info.moved && info.fromIndex !== info.overIndex) {
        onDropRef.current(info.id, info.fromIndex, info.overIndex);
      }
    },
    [resetAll],
  );

  useEffect(() => {
    liveHandlersRef.current = { move: handlePointerMove, up: handlePointerUp };
  }, [handlePointerMove, handlePointerUp]);

  const getItemProps = useCallback(
    (id: string): SortableItemProps => ({
      ref: registerItem(id),
    }),
    [registerItem],
  );

  const getHandleProps = useCallback(
    (id: string, label: string): SortableHandleProps => ({
      onPointerDown: (event) => {
        if (event.button !== 0) return;
        const fromIndex = idsRef.current.indexOf(id);
        if (fromIndex < 0) return;

        const startRects = new Map<string, Rect>();
        idsRef.current.forEach((itemId) => {
          const el = itemEls.current.get(itemId);
          if (!el) return;
          const rect = el.getBoundingClientRect();
          startRects.set(itemId, { top: rect.top, height: rect.height });
        });

        dragInfoRef.current = {
          id,
          fromIndex,
          overIndex: fromIndex,
          startClientY: event.clientY,
          startRects,
          pointerId: event.pointerId,
          handleEl: event.currentTarget,
          moved: false,
        };

        const dragEl = itemEls.current.get(id);
        if (dragEl) {
          dragEl.style.zIndex = "30";
          dragEl.style.boxShadow = "0 12px 28px -8px rgb(0 0 0 / 0.35)";
          dragEl.style.cursor = "grabbing";
          dragEl.style.willChange = "transform";
        }

        event.currentTarget.setPointerCapture(event.pointerId);
        event.preventDefault();
        const handlers = liveHandlersRef.current;
        if (handlers) {
          window.addEventListener("pointermove", handlers.move);
          window.addEventListener("pointerup", handlers.up);
        }
      },
      style: { touchAction: "none", cursor: "grab" },
      "aria-label": label,
      title: label,
    }),
    [],
  );

  return { getItemProps, getHandleProps, draggingId };
}
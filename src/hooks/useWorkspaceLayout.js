import { useLayoutEffect, useMemo, useState } from "react";

/** Height reserved at the bottom of the stage for the dock. */
export const DOCK_SPACE = 96;
/** Gap kept between a maximized window and the stage edges. */
export const MAX_MARGIN = 12;
/** Space kept at the top of a maximized window for the workspace top panel. */
export const TOPBAR_SPACE = 42;

const FALLBACK_WIDTH = 1100;

/**
 * Computes non-overlapping desktop slots for `totalCount` windows inside a
 * stage of a given width. A small deterministic jitter keeps the layout
 * organic while every window stays fully readable. `visibleCount` drives the
 * stage height so collapsing the extra projects shrinks the desktop.
 */
export function computeWorkspaceLayout(stageWidth, totalCount, visibleCount = totalCount) {
  const safeW = Math.max(Math.round(stageWidth) || FALLBACK_WIDTH, 320);
  const padX = safeW >= 900 ? 28 : 18;
  const padTop = 48;
  const gap = safeW >= 900 ? 28 : 20;
  const cols = safeW >= 1120 ? 3 : safeW >= 640 ? 2 : 1;

  const winW = Math.min(430, Math.floor((safeW - padX * 2 - gap * (cols - 1)) / cols));
  const winH = Math.round(Math.min(560, Math.max(460, winW * 1.32)));
  const rowStride = winH + gap;
  const rows = Math.max(1, Math.ceil(Math.max(totalCount, 1) / cols));
  const visibleRows = Math.max(1, Math.ceil(Math.max(visibleCount, 1) / cols));
  const stageHeight = Math.max(540, padTop + visibleRows * rowStride - gap + DOCK_SPACE + 24);

  const slots = [];
  for (let row = 0; row < rows; row += 1) {
    const rowIndexes = [];
    for (let i = row * cols; i < Math.min(totalCount, (row + 1) * cols); i += 1) {
      rowIndexes.push(i);
    }
    const rowWidth = rowIndexes.length * winW + (rowIndexes.length - 1) * gap;
    const startX = Math.round((safeW - rowWidth) / 2);

    rowIndexes.forEach((index, positionInRow) => {
      const jitterX = ((index * 37) % 19) - 9;
      const jitterY = ((index * 53) % 15) - 7;
      slots[index] = {
        x: Math.max(8, Math.min(safeW - winW - 8, startX + positionInRow * (winW + gap) + jitterX)),
        y: Math.max(8, padTop + row * rowStride + jitterY),
        w: winW,
        h: winH,
      };
    });
  }

  return {
    slots,
    cols,
    stageWidth: safeW,
    stageHeight,
    dockSpace: DOCK_SPACE,
    maxRect: {
      x: MAX_MARGIN,
      y: MAX_MARGIN + TOPBAR_SPACE,
      w: Math.max(280, safeW - MAX_MARGIN * 2),
      h: Math.max(300, stageHeight - DOCK_SPACE - MAX_MARGIN * 2 - TOPBAR_SPACE),
    },
  };
}

/** Observes the stage element and returns the current layout for the windows. */
export function useWorkspaceLayout(stageRef, totalCount, visibleCount = totalCount, enabled = true) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (!enabled) return undefined;
    const el = stageRef.current;
    if (!el) return undefined;

    const measure = () => {
      const next = el.clientWidth;
      setWidth((prev) => (Math.abs(prev - next) > 1 ? next : prev));
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [stageRef, enabled]);

  return useMemo(
    () => computeWorkspaceLayout(width, totalCount, visibleCount),
    [width, totalCount, visibleCount],
  );
}

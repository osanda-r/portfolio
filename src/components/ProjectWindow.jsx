import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Info, Maximize2, Minus, Square, X } from "lucide-react";
import { FiGithub } from "react-icons/fi";
import ProjectCover from "./ProjectCover";
import { getProjectLinks, getTagList } from "../data/projects";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/** Shared window/card body: original preview, description, tags and links. */
export function ProjectBody({ project, accent, onDetails }) {
  const { github, live, liveLabel } = getProjectLinks(project);
  const tags = getTagList(project.tag);
  const hasLinks = Boolean(github || live);

  return (
    <div className="os-window-body os-scroll">
      <button
        type="button"
        onClick={onDetails}
        aria-label={`Open full details for ${project.title}`}
        className="os-preview group"
      >
        <ProjectCover project={project} />
        <span aria-hidden="true" className="os-preview-shade" />
        {project.tag ? (
          <span className="os-preview-tag" style={{ "--os-glow": accent.glow }}>
            {project.tag}
          </span>
        ) : null}
        <span className="os-preview-hint" aria-hidden="true">
          <Info className="h-3.5 w-3.5" />
          Details
        </span>
      </button>

      <div className="os-window-content">
        <p className="os-description text-fg-2">{project.description}</p>

        {tags.length ? (
          <div className="flex flex-wrap gap-1.5" aria-label="Category">
            {tags.map((tag) => (
              <span key={tag} className="os-tag">
                {tag}
              </span>
            ))}
          </div>
        ) : null}

        <div className="os-window-actions">
          {github ? (
            <a href={github} target="_blank" rel="noopener noreferrer" className="os-link-btn">
              <FiGithub className="h-3.5 w-3.5" aria-hidden="true" />
              GitHub
            </a>
          ) : null}

          {live ? (
            <a
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              className="os-link-btn os-link-btn-accent"
            >
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              {liveLabel}
            </a>
          ) : null}

          {!hasLinks ? <span className="kicker os-soon">Available soon</span> : null}

          <button
            type="button"
            onClick={onDetails}
            className="os-link-btn os-link-btn-ghost ml-auto"
          >
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

function AppIcon({ accent, Icon, size = "h-3.5 w-3.5" }) {
  return (
    <span
      aria-hidden="true"
      className="os-app-icon"
      style={{
        background: `linear-gradient(150deg, ${accent.from}, ${accent.to})`,
        boxShadow: `0 6px 18px -8px rgb(${accent.glow} / 0.9)`,
      }}
    >
      <Icon className={size} />
    </span>
  );
}

/** Title bar with the project's icon, title and window controls. */
function WindowTitleBar({
  project,
  accent,
  Icon,
  maximized,
  onMinimize,
  onMaximize,
  onClose,
  ...rest
}) {
  return (
    <div className="os-titlebar" {...rest}>
      <AppIcon accent={accent} Icon={Icon} />
      <span className="os-titlebar-title" title={project.title}>
        {project.title}
      </span>
      <span className="os-controls">
        <button
          type="button"
          data-window-control
          onClick={onMinimize}
          className="os-ctrl os-ctrl-min"
          aria-label={`Minimize ${project.title}`}
          title="Minimize"
        >
          <Minus className="h-3 w-3" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-window-control
          onClick={onMaximize}
          className="os-ctrl os-ctrl-max"
          aria-label={`${maximized ? "Restore" : "Maximize"} ${project.title}`}
          title={maximized ? "Restore" : "Maximize"}
        >
          {maximized ? (
            <Square className="h-2.5 w-2.5" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          data-window-control
          onClick={onClose}
          className="os-ctrl os-ctrl-close"
          aria-label={`Close ${project.title}`}
          title="Close"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      </span>
    </div>
  );
}

/** A floating, draggable desktop window presenting one project. */
function ProjectWindow({
  project,
  accent,
  Icon,
  slot,
  pos,
  maxRect,
  stageWidth,
  stageHeight,
  dockSpace,
  maximized,
  status,
  hidden,
  zIndex,
  isActive,
  delay = 0,
  onFocus,
  onMove,
  onMinimize,
  onMaximize,
  onClose,
  onDetails,
}) {
  const rootRef = useRef(null);
  const dragRef = useRef(null);
  const [entering, setEntering] = useState(!hidden);
  const [wasHidden, setWasHidden] = useState(hidden);
  const minimized = status === "minimized";
  const closed = status === "closed";
  const width = slot.w;
  const height = slot.h;
  const interactive = !hidden && !minimized && !closed;

  const boundsFor = () => ({
    maxX: Math.max(8, stageWidth - width - 8),
    maxY: Math.max(8, stageHeight - dockSpace - height - 4),
  });

  // Clamp the stored position so a resized stage can never push a window out of bounds.
  const bounds = boundsFor();
  const x = clamp(pos?.x ?? slot.x, 8, bounds.maxX);
  const y = clamp(pos?.y ?? slot.y, 8, bounds.maxY);

  // Replay the entrance animation (staggered) whenever a hidden window is revealed.
  if (wasHidden !== hidden) {
    setWasHidden(hidden);
    setEntering(!hidden);
  }

  useEffect(() => {
    if (!entering) return undefined;
    const timer = window.setTimeout(() => setEntering(false), 760 + delay);
    return () => window.clearTimeout(timer);
  }, [entering, delay, hidden]);

  const handlePointerDown = (event) => {
    if (hidden || minimized || closed || maximized) return;
    if (event.target instanceof Element && event.target.closest("[data-window-control]")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    // Touch drags are handled natively by the browser (touch-action: none on the
    // title bar), which keeps the page from scrolling while a window moves.
    if (event.pointerType === "touch") return;

    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      type: "pointer",
      startX: event.clientX,
      startY: event.clientY,
      originX: x,
      originY: y,
      next: null,
    };
    rootRef.current?.classList.add("is-dragging");
  };

  const applyDrag = (clientX, clientY, drag) => {
    const { maxX, maxY } = boundsFor();
    const nx = clamp(drag.originX + clientX - drag.startX, 8, maxX);
    const ny = clamp(drag.originY + clientY - drag.startY, 8, maxY);
    if (drag.next && drag.next.x === nx && drag.next.y === ny) return;
    drag.next = { x: nx, y: ny };
    if (rootRef.current) {
      rootRef.current.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
    }
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.type !== "pointer" || drag.pointerId !== event.pointerId) return;
    applyDrag(event.clientX, event.clientY, drag);
  };

  const handleTouchStart = (event) => {
    if (hidden || minimized || closed || maximized) return;
    if (event.target instanceof Element && event.target.closest("[data-window-control]")) return;
    const touch = event.touches[0];
    if (!touch) return;
    dragRef.current = {
      type: "touch",
      touchId: touch.identifier,
      startX: touch.clientX,
      startY: touch.clientY,
      originX: x,
      originY: y,
      next: null,
    };
    rootRef.current?.classList.add("is-dragging");
  };

  const findTouch = (list) => {
    const drag = dragRef.current;
    if (!drag) return null;
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].identifier === drag.touchId) return list[i];
    }
    return null;
  };

  const handleTouchMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.type !== "touch") return;
    const touch = findTouch(event.touches);
    if (!touch) return;
    event.preventDefault();
    applyDrag(touch.clientX, touch.clientY, drag);
  };

  const handleTouchEnd = () => {
    const drag = dragRef.current;
    if (!drag || drag.type !== "touch") return;
    dragRef.current = null;
    rootRef.current?.classList.remove("is-dragging");
    if (drag.next) onMove(drag.next);
  };

  const endDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.type !== "pointer" || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    rootRef.current?.classList.remove("is-dragging");
    if (drag.next) onMove(drag.next);
  };

  const handleTitleKeyDown = (event) => {
    if (event.key === "Escape" && maximized) {
      event.stopPropagation();
      onMaximize();
      return;
    }
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onMaximize();
      return;
    }

    const step = event.shiftKey ? 48 : 16;
    const delta = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[event.key];
    if (!delta || maximized) return;
    event.preventDefault();
    const { maxX, maxY } = boundsFor();
    onMove({ x: clamp(x + delta[0], 8, maxX), y: clamp(y + delta[1], 8, maxY) });
  };

  const hiddenOrClosed = hidden || minimized || closed;
  const offsetY = minimized ? 64 : closed ? 36 : hidden ? 36 : 0;
  const scale = minimized ? 0.86 : closed ? 0.94 : hidden ? 0.9 : 1;
  const useMaxRect = maximized && !hiddenOrClosed;

  const style = useMaxRect
    ? {
        zIndex,
        width: maxRect.w,
        height: maxRect.h,
        transform: `translate3d(${maxRect.x}px, ${maxRect.y}px, 0)`,
        "--os-glow": accent.glow,
        "--os-delay": `${delay}ms`,
      }
    : {
        zIndex,
        width,
        height,
        transform: `translate3d(${x}px, ${y + offsetY}px, 0) scale(${scale})`,
        opacity: hiddenOrClosed ? 0 : 1,
        "--os-glow": accent.glow,
        "--os-delay": `${delay}ms`,
      };

  return (
    <article
      ref={rootRef}
      className={`os-window ${isActive && interactive ? "is-active" : ""} ${
        maximized ? "is-maximized" : ""
      } ${minimized ? "is-minimized" : ""} ${closed ? "is-closed" : ""} ${
        hidden ? "is-hidden" : ""
      } ${entering ? "is-entering" : ""}`}
      style={style}
      aria-label={`${project.title} project window`}
      aria-hidden={hidden || undefined}
      inert={!interactive}
      onPointerDownCapture={() => {
        if (interactive) onFocus();
      }}
    >
      <WindowTitleBar
        project={project}
        accent={accent}
        Icon={Icon}
        maximized={maximized}
        onMinimize={onMinimize}
        onMaximize={onMaximize}
        onClose={onClose}
        tabIndex={interactive ? 0 : -1}
        role="group"
        aria-label={`${project.title} window. Drag or use arrow keys to move, press Enter to maximize or restore.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onDoubleClick={(event) => {
          if (event.target instanceof Element && event.target.closest("[data-window-control]")) {
            return;
          }
          onMaximize();
        }}
        onKeyDown={handleTitleKeyDown}
      />

      <ProjectBody project={project} accent={accent} onDetails={onDetails} />
    </article>
  );
}

/** Static application-style card used on mobile, where free dragging is disabled. */
export function ProjectCardMobile({ project, accent, Icon, onDetails, delay = 0 }) {
  return (
    <article
      className="os-card"
      style={{ "--os-glow": accent.glow, animationDelay: `${delay}ms` }}
      aria-label={`${project.title} project`}
    >
      <div className="os-titlebar is-static">
        <AppIcon accent={accent} Icon={Icon} />
        <span className="os-titlebar-title" title={project.title}>
          {project.title}
        </span>
      </div>
      <ProjectBody project={project} accent={accent} onDetails={onDetails} />
    </article>
  );
}

export default ProjectWindow;

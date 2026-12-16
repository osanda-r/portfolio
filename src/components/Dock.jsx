import { getAccent, getProjectIcon } from "../data/projectMeta";

/** Bottom dock: one tile per project. Click to focus, restore, or reopen. */
function Dock({
  projects,
  visibleCount,
  statuses,
  active,
  onActivate,
  onRestore,
  onReopen,
  onHoverClosed,
}) {
  return (
    <div className="os-dock" role="toolbar" aria-label="Project dock">
      {projects.map((project, index) => {
        if (index >= visibleCount) {
          // Keep the dock layout stable once every project is shown.
          return null;
        }
        const accent = getAccent(index);
        const Icon = getProjectIcon(project.tag);
        const status = statuses[index] ?? "normal";
        const minimized = status === "minimized";
        const closed = status === "closed";

        const label = closed
          ? `Reopen ${project.title}`
          : minimized
            ? `Restore ${project.title}`
            : `Bring ${project.title} to front`;

        return (
          <button
            key={project.title}
            type="button"
            className={`os-dock-app ${minimized || closed ? "is-inactive" : ""} ${
              active === index && !minimized && !closed ? "is-active" : ""
            }`}
            style={{ "--os-glow": accent.glow }}
            onClick={() => {
              if (closed) onReopen(index);
              else if (minimized) onRestore(index);
              else onActivate(index);
            }}
            onMouseEnter={() => {
              if (closed) onHoverClosed(index);
            }}
            aria-label={label}
            title={project.title}
          >
            <span
              aria-hidden="true"
              className="os-dock-icon"
              style={{ background: `linear-gradient(150deg, ${accent.from}, ${accent.to})` }}
            >
              <Icon className="h-4 w-4" />
            </span>
            {!closed ? (
              <span aria-hidden="true" className={`os-dock-dot ${minimized ? "is-min" : ""}`} />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export default Dock;

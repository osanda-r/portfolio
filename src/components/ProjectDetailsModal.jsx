import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { FiGithub } from "react-icons/fi";
import ProjectCover from "./ProjectCover";
import { getProjectLinks, getTagList } from "../data/projects";

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Expanded project details view showing all of the project's original data. */
function ProjectDetailsModal({ project, accent, Icon, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  // Close on Escape / backdrop and trap focus inside the dialog. The page
  // behind is dimmed but stays scrollable (scrollbar width is compensated).
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    closeRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const nodes = dialogRef.current?.querySelectorAll(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus?.();
    };
  }, [onClose]);

  if (!project) return null;

  const { github, live, liveLabel } = getProjectLinks(project);
  const tags = getTagList(project.tag);
  const hasLinks = Boolean(github || live);
  const titleId = "project-details-title";

  return (
    <div
      className="os-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="os-modal"
        style={{ "--os-glow": accent.glow }}
      >
        <div
          aria-hidden="true"
          className="os-modal-glow"
          style={{
            background: `radial-gradient(60% 50% at 20% 0%, rgb(${accent.glow} / 0.22), transparent 70%)`,
          }}
        />

        <header className="os-modal-header">
          <span
            aria-hidden="true"
            className="os-app-icon"
            style={{
              background: `linear-gradient(150deg, ${accent.from}, ${accent.to})`,
              boxShadow: `0 8px 22px -10px rgb(${accent.glow} / 0.9)`,
            }}
          >
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="kicker text-[0.62rem]">Project Details</p>
            <h3 id={titleId} className="os-modal-title">
              {project.title}
            </h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="os-modal-close"
            aria-label="Close project details"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="os-modal-body os-scroll">
          <div className="os-modal-preview group">
            <ProjectCover project={project} markClassName="max-h-[62%] max-w-[30%]" />
            <span aria-hidden="true" className="os-preview-shade" />
          </div>

          <div className="os-modal-section">
            {tags.length ? (
              <div className="flex flex-wrap gap-2" aria-label="Category">
                {tags.map((tag) => (
                  <span key={tag} className="pill">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <h4 className="kicker mt-6 text-[0.62rem] text-fg-3">Description</h4>
            <p className="mt-2 text-[0.95rem] leading-7 text-fg-2">{project.description}</p>
          </div>

          <div className="os-modal-footer">
            {hasLinks ? (
              <>
                {github ? (
                  <a
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="os-link-btn os-modal-link"
                  >
                    <FiGithub className="h-4 w-4" aria-hidden="true" />
                    View on GitHub
                  </a>
                ) : null}
                {live ? (
                  <a
                    href={live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="os-link-btn os-link-btn-accent os-modal-link"
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    {liveLabel === "Live Demo" ? "Open Live Demo" : "Open Project"}
                  </a>
                ) : null}
              </>
            ) : (
              <span className="kicker text-fg-3">Available soon</span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="os-link-btn os-link-btn-ghost os-modal-link ml-auto"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDetailsModal;

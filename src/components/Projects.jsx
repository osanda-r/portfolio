// src/components/Projects.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import SectionHeader from "./SectionHeader";
import ProjectWindow, { ProjectCardMobile } from "./ProjectWindow";
import ProjectDetailsModal from "./ProjectDetailsModal";
import Dock from "./Dock";
import { sortedProjects } from "../data/projects";
import { getAccent, getProjectIcon } from "../data/projectMeta";
import { useMediaQuery, REDUCED_MOTION } from "../hooks/useMediaQuery";
import { DOCK_SPACE, useWorkspaceLayout } from "../hooks/useWorkspaceLayout";
import { useInView } from "../hooks/useInView";
import { useCountUp } from "../hooks/useCountUp";

/** Number of most-recent projects shown before "View More Projects". */
const INITIAL_COUNT = 6;
const MOBILE_QUERY = "(max-width: 767px)";

function Stat({ value, suffix, label, active, instant }) {
  const shown = useCountUp(value, active, { instant });
  return (
    <div className="glass mission-stat rounded-2xl p-5 md:p-6">
      <div className="text-3xl font-semibold tracking-tight tabular-nums md:text-4xl">
        {shown}
        {suffix}
      </div>
      <div className="kicker mt-3 text-[10px] text-fg-3">{label}</div>
    </div>
  );
}

function Projects() {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const reducedMotion = useMediaQuery(REDUCED_MOTION);
  const [statsRef, statsVisible] = useInView({ threshold: 0.4 });

  const projects = useMemo(() => sortedProjects, []);
  const total = projects.length;
  const [showAll, setShowAll] = useState(false);
  const visibleCount = showAll ? total : Math.min(INITIAL_COUNT, total);

  // Per-window workspace state: position, status, stacking order and maximized state.
  const [positions, setPositions] = useState({});
  const [statuses, setStatuses] = useState({});
  const [maximized, setMaximized] = useState({});
  const [order, setOrder] = useState(() => projects.map((_, index) => index));
  const [active, setActive] = useState(null);
  const [detailsIndex, setDetailsIndex] = useState(null);
  const [resetTick, setResetTick] = useState(0);

  const stageRef = useRef(null);
  const layout = useWorkspaceLayout(stageRef, total, visibleCount, !isMobile);

  const stats = useMemo(
    () => [
      { value: total, suffix: "", label: "Projects" },
      { value: 7, suffix: "+", label: "Categories" },
      { value: 100, suffix: "%", label: "Real-world" },
      { value: 100, suffix: "%", label: "Hands-on" },
    ],
    [total],
  );

  const isOpen = useCallback(
    (index) => (statuses[index] ?? "normal") === "normal",
    [statuses],
  );

  const bringToFront = useCallback((index) => {
    setOrder((prev) => {
      if (prev[prev.length - 1] === index) return prev;
      return [...prev.filter((item) => item !== index), index];
    });
    setActive(index);
  }, []);

  const handleFocus = useCallback(
    (index) => {
      if (!isOpen(index)) return;
      bringToFront(index);
    },
    [bringToFront, isOpen],
  );

  const handleMove = useCallback((index, next) => {
    setPositions((prev) => ({ ...prev, [index]: next }));
  }, []);

  const handleMinimize = useCallback((index) => {
    setMaximized((prev) => ({ ...prev, [index]: false }));
    setStatuses((prev) => ({ ...prev, [index]: "minimized" }));
    setActive((prev) => (prev === index ? null : prev));
  }, []);

  const handleMaximize = useCallback((index) => {
    bringToFront(index);
    setStatuses((prev) => ({ ...prev, [index]: "normal" }));
    setMaximized((prev) => ({ ...prev, [index]: !prev[index] }));
  }, [bringToFront]);

  const handleClose = useCallback((index) => {
    setMaximized((prev) => ({ ...prev, [index]: false }));
    setStatuses((prev) => ({ ...prev, [index]: "closed" }));
    setActive((prev) => (prev === index ? null : prev));
  }, []);

  const restoreWindow = useCallback(
    (index, focus = true) => {
      setStatuses((prev) => ({ ...prev, [index]: "normal" }));
      if (focus) {
        bringToFront(index);
      } else {
        setActive(index);
      }
    },
    [bringToFront],
  );

  const restoreAll = useCallback(() => {
    setStatuses({});
    setMaximized({});
    setActive(null);
  }, []);

  const resetWorkspace = useCallback(() => {
    setStatuses({});
    setMaximized({});
    setPositions({});
    setActive(null);
    setOrder(projects.map((_, index) => index));
    setResetTick((tick) => tick + 1);
  }, [projects]);

  const openDetails = useCallback(
    (index) => {
      if (!isMobile && isOpen(index)) bringToFront(index);
      setDetailsIndex(index);
    },
    [bringToFront, isMobile, isOpen],
  );

  const closeDetails = useCallback(() => setDetailsIndex(null), []);

  // Escape restores everything when no details dialog is open.
  useEffect(() => {
    if (detailsIndex !== null) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") restoreAll();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [detailsIndex, restoreAll]);

  // Collapsing back to the latest projects also resets the state of the
  // projects that are being hidden, so reopening them starts fresh.
  const toggleShowAll = useCallback(() => {
    setShowAll((currentlyShowingAll) => {
      if (currentlyShowingAll) {
        const clearFrom = (map) => {
          const next = { ...map };
          for (let i = INITIAL_COUNT; i < total; i += 1) delete next[i];
          return next;
        };
        setStatuses(clearFrom);
        setMaximized(clearFrom);
        setActive((prev) => (prev !== null && prev >= INITIAL_COUNT ? null : prev));
        setDetailsIndex((prev) => (prev !== null && prev >= INITIAL_COUNT ? null : prev));
      }
      return !currentlyShowingAll;
    });
  }, [total]);

  const zIndexOf = (index) => 10 + order.indexOf(index);
  const detailsProject = detailsIndex !== null ? projects[detailsIndex] : null;

  return (
    <section id="projects" className="relative px-5 py-24 md:px-8 md:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="04"
          eyebrow="Featured Work"
          title={
            <>
              Selected work from <span className="serif-accent">the frontier.</span>
            </>
          }
        />

        <div ref={statsRef} className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((stat) => (
            <Stat
              key={stat.label}
              value={stat.value}
              suffix={stat.suffix}
              label={stat.label}
              active={statsVisible}
              instant={reducedMotion}
            />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <p className="lead max-w-xl text-sm leading-7 md:text-[0.95rem]">
            A desktop workspace of my latest {Math.min(INITIAL_COUNT, total)} projects —
            open the dock to explore the full archive.
          </p>
          {!isMobile ? (
            <button
              type="button"
              onClick={resetWorkspace}
              className="os-link-btn os-link-btn-ghost"
              title="Restore every window to its starting position"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset workspace
            </button>
          ) : null}
        </div>

        {/* ------------------------------ Desktop / tablet workspace ------------------------------ */}
        {!isMobile ? (
          <div
            ref={stageRef}
            className="os-stage"
            style={{ height: layout.stageHeight }}
            aria-label="Project workspace"
          >
            <div aria-hidden="true" className="os-wallpaper" />
            <div aria-hidden="true" className="os-wallpaper-grid" />
            <div aria-hidden="true" className="os-topbar">
              <span className="os-topbar-dots">
                <span />
                <span />
                <span />
              </span>
              <span className="os-topbar-title">Projects — Workspace</span>
              <span className="os-topbar-meta">
                {visibleCount} / {total} apps
              </span>
            </div>

            {projects.map((project, index) => {
              const accent = getAccent(index);
              const Icon = getProjectIcon(project.tag);
              const slot = layout.slots[index];
              if (!slot) return null;
              const status = statuses[index] ?? "normal";
              return (
                <ProjectWindow
                  key={`${project.title}-${resetTick}`}
                  project={project}
                  accent={accent}
                  Icon={Icon}
                  slot={slot}
                  pos={positions[index]}
                  maxRect={layout.maxRect}
                  stageWidth={layout.stageWidth}
                  stageHeight={layout.stageHeight}
                  dockSpace={DOCK_SPACE}
                  maximized={Boolean(maximized[index])}
                  status={status}
                  hidden={index >= visibleCount}
                  zIndex={zIndexOf(index)}
                  isActive={active === index}
                  delay={index >= INITIAL_COUNT ? (index - INITIAL_COUNT) * 70 : 0}
                  onFocus={() => handleFocus(index)}
                  onMove={(next) => handleMove(index, next)}
                  onMinimize={() => handleMinimize(index)}
                  onMaximize={() => handleMaximize(index)}
                  onClose={() => handleClose(index)}
                  onDetails={() => openDetails(index)}
                />
              );
            })}

            <Dock
              projects={projects}
              visibleCount={visibleCount}
              statuses={statuses}
              active={active}
              onActivate={bringToFront}
              onRestore={(index) => restoreWindow(index, true)}
              onReopen={(index) => restoreWindow(index, true)}
              onHoverClosed={(index) => restoreWindow(index, false)}
            />
          </div>
        ) : (
          /* ------------------------------------ Mobile cards ------------------------------------ */
          <div className="mt-8 grid gap-5">
            {projects.map((project, index) => {
              if (index >= visibleCount) return null;
              return (
                <ProjectCardMobile
                  key={project.title}
                  project={project}
                  accent={getAccent(index)}
                  Icon={getProjectIcon(project.tag)}
                  onDetails={() => openDetails(index)}
                  delay={(index - (showAll ? INITIAL_COUNT : 0)) * 60}
                />
              );
            })}
          </div>
        )}

        {/* ------------------------------------- View more ------------------------------------- */}
        {total > INITIAL_COUNT ? (
          <div className="mt-10 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={toggleShowAll}
              aria-expanded={showAll}
              aria-controls="projects"
              className="btn-primary os-more-btn"
            >
              {showAll ? "Show Less" : "View More Projects"}
              {showAll ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <span className="kicker text-[0.6rem] text-fg-3">
              {showAll
                ? `Showing all ${total} projects`
                : `Showing the latest ${visibleCount} of ${total} projects`}
            </span>
          </div>
        ) : null}
      </div>

      {detailsProject ? (
        <ProjectDetailsModal
          project={detailsProject}
          accent={getAccent(detailsIndex)}
          Icon={getProjectIcon(detailsProject.tag)}
          onClose={closeDetails}
        />
      ) : null}
    </section>
  );
}

export default Projects;

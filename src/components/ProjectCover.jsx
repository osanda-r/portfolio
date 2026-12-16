import githubCover from "../images/github_pro.png";

/**
 * Renders a project's original preview image inside an absolutely positioned
 * wrapper. Repos without a screenshot keep the existing GitHub-mark cover.
 */
function ProjectCover({ project, markClassName = "max-h-[70%] max-w-[38%]" }) {
  if (project.image === githubCover) {
    return (
      <div className="cover-github absolute inset-0 grid place-items-center">
        <img
          src={githubCover}
          alt=""
          loading="lazy"
          decoding="async"
          className={`${markClassName} h-auto w-auto invert object-contain opacity-90 mix-blend-screen transition-transform duration-700 ease-premium group-hover:scale-110`}
        />
      </div>
    );
  }

  return (
    <img
      src={project.image}
      alt={project.title}
      loading="lazy"
      decoding="async"
      className="os-cover-img absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.05]"
    />
  );
}

export default ProjectCover;

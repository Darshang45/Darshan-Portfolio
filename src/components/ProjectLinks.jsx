const ProjectLinks = ({ github, live, inDevelopment }) => {
  return (
    <div className="project-links">
      {github && (
        <a href={github} target="_blank" rel="noopener noreferrer">
          <i className="ri-github-fill"></i>
          GitHub
          <i className="ri-arrow-up-right-line"></i>
        </a>
      )}

      {inDevelopment ? (
        <span className="coming-soon">
          <i className="ri-time-line"></i>
          Live Demo Coming Soon
        </span>
      ) : live ? (
        <a href={live} target="_blank" rel="noopener noreferrer">
          <i className="ri-external-link-line"></i>
          Live Demo
          <i className="ri-arrow-up-right-line"></i>
        </a>
      ) : null}
    </div>
  );
};

export default ProjectLinks;
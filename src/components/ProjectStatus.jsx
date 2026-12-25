const ProjectStatus = ({ status }) => {
  return (
    <span className={`project-status ${status === "In Development" ? "development" : "completed"}`}>
      {status}
    </span>
  );
};

export default ProjectStatus;
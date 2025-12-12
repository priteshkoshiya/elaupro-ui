import React from "react";
import { Link } from "react-router-dom";
import { getMembersWithAva } from "./index";
import ImageAlt from "../Helpers/ImageAlt";

import ProjectDropdown from "./ProjectDropdown";

const ProjectForm = ({ project = {}, copy, deleteProject }) => {
  const { members, membersPlus } = getMembersWithAva(project.members);
  return (
    <>
      <div className="col-auto pb-3">
        <div className="cl-plate">
          <div className="row g-0 mb-2">
            <div className="col pe-3">
              <h5 className="fw-bold txt-color-dark-1">
                <Link to={`/projects/${project._id}`}>{project.name}</Link>
              </h5>
            </div>
            <div className="col-auto">
              <ProjectDropdown
                project={project}
                copy={copy}
                deleteProject={deleteProject}
              />
            </div>
          </div>
          <div className="ph-4 txt-color-dark-2 mb-4">
            {project?.description}
          </div>
          <div className="ph-5 fw-medium txt-color-dark-3 mb-3">
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9.00016 10.0725C10.2925 10.0725 11.3402 9.0248 11.3402 7.73246C11.3402 6.44011 10.2925 5.39246 9.00016 5.39246C7.70781 5.39246 6.66016 6.44011 6.66016 7.73246C6.66016 9.0248 7.70781 10.0725 9.00016 10.0725Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M2.71527 6.3675C4.19277 -0.127498 13.8153 -0.119998 15.2853 6.375C16.1478 10.185 13.7778 13.41 11.7003 15.405C10.1928 16.86 7.80777 16.86 6.29277 15.405C4.22277 13.41 1.85277 10.1775 2.71527 6.3675Z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <span className="me-2">{project?.location}</span>
          </div>
          <div className="row g-0 align-items-center">
            <div className="col-6">
              <div className="members-list">
                {members.map(({ ava, FL }, index) => (
                  <ImageAlt key={index} src={ava} alt={FL} />
                ))}
                {membersPlus > 0 && (
                  <div className="more-members">+{membersPlus}</div>
                )}
              </div>
            </div>
            <div className="col-6 text-end">
              <div className="cl-status st-2 c-warning">{project?.status}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
function ProjectsGrid({ projects = [], copy, deleteProject }) {
  return (
    <>
      <div className="row flex-wrap mb-4">
        {projects
          .filter((f) => !f.isShared)
          .map((project) => (
            <ProjectForm
              project={project}
              copy={copy}
              deleteProject={deleteProject}
            />
          ))}
      </div>

      <h4 className="fw-black mb-3">Projects Shared With Me</h4>
      <div className="row flex-wrap mb-4">
        {projects
          .filter((f) => !!f.isShared)
          .map((project) => (
            <ProjectForm
              project={project}
              copy={copy}
              deleteProject={deleteProject}
            />
          ))}
      </div>
    </>
  );
}

export default ProjectsGrid;

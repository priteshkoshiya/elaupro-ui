import React, { useEffect, useState } from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import Project from "../components/Projects/project";
import { useParams } from "react-router";
import { getContactsForProjectAPI, getProjectPermissionsAPI } from "../api";
import { setPermissionsObject } from "../permissions/check-permission";

function ProjectPage() {
  const { project_id = "*" } = useParams();
  const [contacts, setContacts] = useState([]);
  useEffect(() => {
    if (project_id && project_id.length > 3) {
      getProjectPermissionsAPI(project_id).then(
        ({ error, data }) => !error && setPermissionsObject(project_id, data),
      );
    }
    getContactsForProjectAPI()
      .then(({ error, data }) => {
        if (error) {
          return console.error(error);
        }
        setContacts(data);
      })
      .catch(console.error);
  }, []);
  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} `} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} `}</title>
      </Helmet>
      <Project project_id={project_id} contacts={contacts} />
      <ToastContainer
        position="bottom-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false}
        draggable={false}
        pauseOnHover={false}
        transition={Slide}
      />
    </>
  );
}

export default ProjectPage;

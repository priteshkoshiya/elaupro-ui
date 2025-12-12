import React from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import Projects from "../components/Projects";

function ProjectsPage() {
  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} Projects`} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} Projects`}</title>
      </Helmet>
      <Projects />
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

export default ProjectsPage;

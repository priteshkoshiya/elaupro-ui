import React, { useEffect, useState } from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import Panels from "../components/Panels";
import { useParams } from "react-router-dom";

function PanelsPage() {
  const { project_id, building_id } = useParams();
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem("isReloading", "true");
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    const currentUrl = window.location.href;
    const previousUrl = sessionStorage.getItem("previousUrl");
    const isReloading = sessionStorage.getItem("isReloading") === "true";

    if (!isReloading) {
      
        sessionStorage.setItem("previousUrl", currentUrl);
        sessionStorage.setItem("project_id", project_id);
        sessionStorage.setItem("building_id", building_id);
        window.location.reload();
      
    } else {
      sessionStorage.removeItem("isReloading");
      setShouldRender(true);
    }
  }, [project_id, building_id]);

  if (!shouldRender) {
    return null;
  }

  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} Panels`} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} Panels`}</title>
      </Helmet>
      <Panels />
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

export default PanelsPage;

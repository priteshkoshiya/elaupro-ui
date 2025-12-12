import React from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import Schematics from "../components/Schematics";

function SchematicsPage() {
  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} - Schematics`} />
        <meta name="description" content={`${APP_DESCRIPTION} - View electrical schematics for actuators`} />
        <title>{`${APP_TITLE} - Schematics`}</title>
      </Helmet>
      <Schematics showOnlyMasterActuators={true} />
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

export default SchematicsPage;
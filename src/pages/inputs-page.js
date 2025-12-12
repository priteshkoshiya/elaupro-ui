import React from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import Inputs from "../components/Inputs";

function InputsPage() {
  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} Inputs`} />
        <meta name="description" content={APP_DESCRIPTION} />{" "}
        <title>{`${APP_TITLE} Inputs`}</title>
      </Helmet>
      <Inputs />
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

export default InputsPage;

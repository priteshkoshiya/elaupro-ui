import React from "react";
import Helmet from "react-helmet";
import { Slide, ToastContainer } from "react-toastify";
import SignIn from "../components/Auth/sign-in";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";

function LoginPage(props) {
  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} SignIn`} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} SignIn`}</title>
      </Helmet>
      <SignIn />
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

export default LoginPage;

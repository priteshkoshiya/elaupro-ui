import React, { useEffect } from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import UserRoles from "../components/Contacts/user-roles";
import { getRolesAPI } from "../api";
import { useDispatch } from "react-redux";
import { loadRoles } from "../reducers/roles";

function UserRolesPage() {
  const dispatch = useDispatch();
  useEffect(() => {
    getRolesAPI()
      .then(({ error, data }) =>
        !error ? dispatch(loadRoles(data)) : console.error(error),
      )
      .catch(console.error);
  });
  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} User roles`} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} User roles`}</title>
      </Helmet>
      <UserRoles />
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

export default UserRolesPage;

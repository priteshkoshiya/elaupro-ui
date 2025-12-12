import React, { useEffect } from "react";
import Helmet from "react-helmet";
import { APP_DESCRIPTION, APP_TITLE } from "../app-config";
import { Slide, ToastContainer } from "react-toastify";
import ContactList from "../components/Contacts/contact-list";
import { getContactsAPI, getRolesAPI } from "../api";
import { useDispatch } from "react-redux";
import { loadContacts } from "../reducers/contacts";
import { loadRoles } from "../reducers/roles";

function ContactListPage() {
  const dispatch = useDispatch();
  useEffect(() => {
    getRolesAPI()
      .then(({ error, data }) =>
        !error ? dispatch(loadRoles(data)) : console.error(error),
      )
      .catch(console.error);
    getContactsAPI()
      .then(({ error, data }) =>
        !error ? dispatch(loadContacts(data)) : console.error(error),
      )
      .catch(console.error);
  });
  return (
    <>
      <Helmet>
        <meta name="title" content={`${APP_TITLE} Contact list`} />
        <meta name="description" content={APP_DESCRIPTION} />
        <title>{`${APP_TITLE} Contact list`}</title>
      </Helmet>
      <ContactList />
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

export default ContactListPage;

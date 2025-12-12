import React, { useMemo, useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import NewContact from "./new-contact";
import { useDispatch, useSelector } from "react-redux";
import "./contacts.scss";
import { toast } from "react-toastify";
import {
  createContactAPI,
  deleteContactAPI,
  sendInvitationToContactAPI,
  sendSharedProjectEmailAPI,
  updateContactAPI,
} from "../../api";
import ReactTable from "../ReactTable";
import { contactListColumns } from "./contact-list-columns";
import { addContact, deleteContact } from "../../reducers/contacts";
import { usePreloader } from "../Preloader";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

function ContactList(props) {
  const [contact, setContact] = useState();
  const {
    projects = [],
    contacts = [],
    roles = [],
    account = {},
  } = useSelector((s) => s);
  const contactsRef = useRef();
  const { showPreloader } = usePreloader();
  const [filter, setFilter] = useState({});
  contactsRef.current = contacts;
  const dispatch = useDispatch();
  const onEditContact = (_id) => {
    const d = contactsRef.current.find(
      (f) => f._id.toString() === _id.toString(),
    );
    if (!d) {
      return;
    }
    setContact(d);
  };
  const onSave = async (d) => {
    try {
      const { data, error } = !d._id
        ? await createContactAPI(d)
        : await updateContactAPI(d._id, d);
      if (error) {
        toast.error(error);
      } else {
        setContact();
        dispatch(addContact(data));
      }
    } catch (e) {
      toast.error(e);
    }
  };
  const onSendInvitation = async (_id) => {
    showPreloader(true);
    try {
      const { error } = sendInvitationToContactAPI(_id);
      showPreloader(false);
      if (error) {
        toast.error(error);
      } else {
        toast.success(await t("Invitation has been sent!"));
      }
    } catch (e) {
      showPreloader(false);
      toast.error(e);
    }
  };
  const onDelete = async (_id) => {
    if (
      await confirmModal(await t(`Do you really want to delete this contact?`))
    ) {
      try {
        const { error } = await deleteContactAPI(_id);
        if (error) {
          toast.error(error);
        } else {
          setContact();
          dispatch(deleteContact(_id));
        }
      } catch (e) {
        toast.error(e);
      }
    }
  };
  const onSendProjectSharedMessage = async (_id) => {
    showPreloader(true);
    try {
      const { error } = sendSharedProjectEmailAPI(_id);
      showPreloader(false);
      if (error) {
        toast.error(error);
      } else {
        toast.success(await t("Email has been sent!"));
      }
    } catch (e) {
      showPreloader(false);
      toast.error(e);
    }
  };

  const [columns, setColumns] = useState([]);
  useEffect(() => {
    contactListColumns({
      ...props,
      onEdit: onEditContact,
      onSendInvitation,
      onSendProjectSharedMessage,
      onDelete,
    }).then(setColumns);
  }, []);

  const applyFilter = ({ target: { name, value } }) => {
    setFilter({ ...filter, [name]: value });
  };
  const filteredContacts = useMemo(() => {
    if (filter.search && filter.search.length > 0) {
      return contacts.filter(({ email, fullName }) => {
        return (
          (email &&
            email.toLowerCase().indexOf(filter.search.toLowerCase()) > -1) ||
          (fullName &&
            fullName.toLowerCase().indexOf(filter.search.toLowerCase()) > -1)
        );
      });
    }
    return contacts || [];
  }, [filter, contacts]);

  const [filterPH, setFilterPH] = useState("");
  useEffect(() => {
    t("Filter contacts").then(setFilterPH);
  }, []);

  return (
    <>
      <section className="sec-main sec-default">
        <div className="row align-items-center mb-4">
          <div className="col-5">
            <h3 className="fw-black">
              <T s="Contact List" />
            </h3>
          </div>
          <div className="col-7 text-end d-flex align-items-center justify-content-end">
            <button
              className="cl-btn s-sm has-plus"
              onClick={() => setContact({})}
            >
              <T s="Add Contact" />
            </button>
            <Link to={"/user-roles"} className="cl-btn s-sm ms-3">
              <T s="Edit Roles" />
            </Link>
            <div className="search-block search-filter ms-3">
              <div className="inp-bl has-icn-s">
                <input
                  type="text"
                  name="search"
                  placeholder={filterPH}
                  onChange={applyFilter}
                  className="form-control search-inp"
                />
                <div className="icn icn-pos-s">
                  <svg
                    width="17"
                    height="18"
                    viewBox="0 0 17 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.4375 13.25C10.3715 13.25 12.75 10.8715 12.75 7.9375C12.75 5.00349 10.3715 2.625 7.4375 2.625C4.50349 2.625 2.125 5.00349 2.125 7.9375C2.125 10.8715 4.50349 13.25 7.4375 13.25Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14.8752 15.3749L11.3335 11.8333"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ReactTable data={filteredContacts} columns={columns} />
      </section>
      <NewContact
        data={contact}
        onClose={setContact}
        onSave={onSave}
        projects={projects}
        roles={roles}
        account={account}
      />
    </>
  );
}

export default ContactList;

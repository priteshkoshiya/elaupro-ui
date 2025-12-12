import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import countries from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";
import SelectWrapper from "../../libs/select-wrapper";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

countries.registerLocale(enLocale);

function NewContact({ data, onClose, onSave, projects, roles, account }) {
  const [contact, setContact] = useState(data || {});
  useEffect(() => {
    setContact(data || {});
  }, [data]);
  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value, checked, type } = event.target;
    // Exempt phone fields from integer conversion to preserve leading zeros
    const isPhoneField = name && name.toLowerCase().includes("phone");
    const _value = (isInteger(value) && !isPhoneField) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      if (name.includes(".")) {
        const [obj, val] = name.split(".");
        const o = contact[obj] || {};

        o[val] = type === "checkbox" ? checked : _value;
        setContact({
          ...contact,
          [obj]: o,
        });
      } else {
        setContact({
          ...contact,
          [name]: type === "checkbox" ? checked : _value,
        });
      }
    }
  };
  // Returns an object not a list
  const countryObj = countries.getNames("en", { select: "official" });
  const countries_list = useMemo(
    () =>
      Object.entries(countryObj).map(([key, value]) => {
        return {
          label: value,
          value: key,
        };
      }),
    [],
  );
  const projectOptions = useMemo(() =>
    projects.map(({ name: label, _id: value }) => ({ label, value })),
  );
  const roleOptions = useMemo(() =>
    roles.map(({ name: label, _id: value }) => ({ label, value })),
  );

  const save = async (e) => {
    e.preventDefault();
    onSave({ ...contact });
  };
  const isOwner = useMemo(
    () => account?.profile?.userType === "owner",
    [account],
  );

  const [rolePH, setRolePH] = useState("");
  const [countryPH, setCountryPH] = useState("");
  const [projectPH, setProjectPH] = useState("");

  useEffect(() => {
    t("Select role").then(setRolePH);
    t("Select country").then(setCountryPH);
    t("Select project").then(setProjectPH);
  }, []);

  return (
    <Modal
      show={!!data}
      dialogClassName={"modal-dialog-centered"}
      className={"modal-form"}
    >
      <button
        type="button"
        className="cl-btn-close btn-icn"
        onClick={(e) => onClose(undefined)}
        aria-label="Close"
      >
        <img src="/assets/images/icons/modal-close.svg" />
      </button>
      <div className="modal-body">
        <h3 className="fw-bold txt-color-dark-1 mb-4">
          <T s="Add New Contact" />
        </h3>
        <form>
          <div className="row">
            <div className="col-6">
              <div className="mb-4">
                <label htmlFor="inp-ctfname" className="h5 fw-medium mb-2">
                  <T s="First Name" />
                </label>
                <input
                  type="text"
                  className="form-control"
                  onChange={onChangeInput}
                  name={"firstName"}
                  value={contact?.firstName || ""}
                  id="inp-ctfname"
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctlname" className="h5 fw-medium mb-2">
                  <T s="Last Name" />
                </label>
                <input
                  type="text"
                  className="form-control"
                  onChange={onChangeInput}
                  name={"lastName"}
                  value={contact?.lastName || ""}
                  id="inp-ctlname"
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctemail" className="h5 fw-medium mb-2">
                  <T s="Email" />
                </label>
                <input
                  type="email"
                  className="form-control"
                  onChange={onChangeInput}
                  name={"email"}
                  value={contact?.email || ""}
                  id="inp-ctemail"
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctphone" className="h5 fw-medium mb-2">
                  <T s="Phone" />
                </label>
                <input
                  type="tel"
                  className="form-control"
                  id="inp-ctphone"
                  onChange={onChangeInput}
                  name={"phone"}
                  value={contact?.phone || ""}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctrole" className="h5 fw-medium mb-2">
                  <T s="Role" />
                </label>
                <SelectWrapper
                  classNamePrefix="react-select"
                  className={"react-select"}
                  name="roleId"
                  closeOnSelect={true}
                  isMulti={false}
                  onChange={(roleId) => setContact({ ...contact, roleId })}
                  options={roleOptions}
                  placeholder={rolePH}
                  removeSelected={true}
                  simpleValue
                  isClearable={true}
                  initData={contact?.roleId}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctproj" className="h5 fw-medium mb-2">
                  <T s="Projects" />
                </label>
                <SelectWrapper
                  classNamePrefix="react-select"
                  className={"react-select"}
                  name="projects"
                  closeOnSelect={true}
                  isMulti={true}
                  onChange={(projects) => setContact({ ...contact, projects })}
                  options={projectOptions}
                  placeholder={projectPH}
                  removeSelected={true}
                  initData={contact?.projects || []}
                  isClearable={true}
                />
              </div>
            </div>
            <div className="col-6">
              <div
                className="mb-3 d-flex align-items-center flex-row flex-nowrap gap-2"
                style={{
                  height: 89,
                  visibility: isOwner ? "visible" : "hidden",
                }}
              >
                <input
                  type="checkbox"
                  className=""
                  id="inp-cname"
                  disabled={!isOwner}
                  onChange={onChangeInput}
                  name={"isCompanyMember"}
                  checked={contact?.isCompanyMember || ""}
                />
                <label
                  htmlFor="inp-cname"
                  className="h5 fw-medium align-items-center d-flex"
                >
                  <T s="This user is a part of my own company" />
                </label>
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctcomp" className="h5 fw-medium mb-2">
                  <T s="Company Name" />
                </label>
                <input
                  disabled={!!contact?.isCompanyMember}
                  type="text"
                  className="form-control"
                  id="inp-ctcomp"
                  name={"companyName"}
                  onChange={onChangeInput}
                  value={contact?.companyName || ""}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctvat" className="h5 fw-medium mb-2">
                  <T s="VAT" />
                </label>
                <input
                  disabled={!!contact?.isCompanyMember}
                  type="text"
                  className="form-control"
                  id="inp-ctvat"
                  name={"vat"}
                  onChange={onChangeInput}
                  value={contact?.vat || ""}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctstrt" className="h5 fw-medium mb-2">
                  <T s="Street" />
                </label>
                <input
                  disabled={!!contact?.isCompanyMember}
                  type="text"
                  className="form-control"
                  id="inp-ctstrt"
                  name={"street"}
                  onChange={onChangeInput}
                  value={contact?.street || ""}
                />
              </div>
              <div className="mb-4 row g-0">
                <div className="col-4">
                  <label
                    htmlFor="inp-ctpostcode"
                    className="h5 fw-medium  mb-2"
                  >
                    <T s="Postcode" />
                  </label>
                  <input
                    disabled={!!contact?.isCompanyMember}
                    type="text"
                    className="form-control px-3"
                    name={"postCode"}
                    onChange={onChangeInput}
                    value={contact?.postCode || ""}
                    id="inp-ctpostcode"
                  />
                </div>
                <div className="col-8 ps-3">
                  <label htmlFor="inp-ctcity" className="h5 fw-medium  mb-2">
                    <T s="City" />
                  </label>
                  <input
                    disabled={!!contact?.isCompanyMember}
                    type="text"
                    className="form-control"
                    name={"city"}
                    onChange={onChangeInput}
                    value={contact?.city || ""}
                    id="inp-ctcity"
                  />
                </div>
              </div>
              <div className="mb-4">
                <label htmlFor="inp-ctcountry" className="h5 fw-medium   mb-2">
                  <T s="Country" />
                </label>
                <SelectWrapper
                  isDisabled={!!contact?.isCompanyMember}
                  classNamePrefix="react-select"
                  className={"react-select"}
                  name="country"
                  closeOnSelect={true}
                  isMulti={false}
                  onChange={(country) => setContact({ ...contact, country })}
                  options={countries_list}
                  placeholder={countryPH}
                  removeSelected={true}
                  simpleValue
                  isClearable={true}
                  initData={contact?.country}
                />
              </div>
            </div>
          </div>
          <div>
            <button className="cl-btn w-100" onClick={save}>
              <T s="Save" />
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export default NewContact;

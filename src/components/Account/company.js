import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactSelect from "react-select";
import countries from "i18n-iso-countries";
import enLocale from "i18n-iso-countries/langs/en.json";
import { toast } from "react-toastify";
import readFileContent from "../../libs/readFileContent";
import ImageAlt from "../Helpers/ImageAlt";
import toInitials from "../../libs/toInitials";
import ROCell from "./ROCell";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

countries.registerLocale(enLocale);

function Company({ readOnlyUser, company = {}, onSaveCompany }) {
  const [file, setFile] = useState();
  const [data, setData] = useState(company);
  const countryObj = countries.getNames("en", { select: "official" });
  const countries_list = useMemo(
    () =>
      Object.entries(countryObj).map(([key, value]) => {
        return { label: value, value: key };
      }),
    [],
  );
  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value } = event.target;
    // Exempt phone fields from integer conversion to preserve leading zeros
    const isPhoneField = name && name.toLowerCase().includes("phone");
    const _value = (isInteger(value) && !isPhoneField) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      if (name.includes(".")) {
        const [obj, val] = name.split(".");
        const o = data[obj] || {};

        o[val] = value;
        setData({
          ...data,
          [obj]: o,
        });
      } else {
        setData({
          ...data,
          [name]: _value,
        });
      }
    }
  };

  // file is uploaded - send to backend
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileBinary = await readFileContent(file);
    const fileType = file.type;

    // build POST query with content
    const postBody = {
      fileBinary: btoa(fileBinary), // base64 encode bytes
      fileType: fileType,
    };
    const postHeaders = {
      Accept: "application/json",
      "Content-Type": "application/json",
    };

    // upload company image
    const res = await fetch(`/api/v1/companies/image/upload/`, {
      method: "PUT",
      headers: postHeaders,
      body: JSON.stringify(postBody),
    });

    // reload page to simulate form submit
    if (res.ok) {
      return window.location.reload();
    }

    // result is not ok - show error
    let errorMessage = await t("An error occurred. Please try again later");
    switch (res.status) {
      case 403:
        errorMessage = await t("You are not allowed to upload images");
        break;
    }

    toast.error(errorMessage);
  };

  useEffect(() => {
    setData(company);
  }, [company]);
  const onSave = async () => {
    if (!data.vat) {
      return toast.error(await t("VAT required and must be unique!"));
    }
    if (file?.filename) {
      data.logo = file.filename;
    }
    onSaveCompany(data);
  };
  const uploadInput = useRef();
  const country = useMemo(
    () => countries_list.find((f) => f.value === data.country, {}),
    [countries_list, data],
  );

  const [countryPH, setCountryPH] = useState("");
  useEffect(() => {
    t("Select country").then(setCountryPH);
  }, []);

  return (
    <>
      <div className="col-auto">
        <div className="cl-card">
          <h3 className="fw-bold mb-4">
            <T s="My company" />
          </h3>
          <div className="avatar-bl mb-3">
            <div className="h5 fw-medium mb-3">
              <T s="Company Logo" />
            </div>
            <div className="row g-0 align-items-center">
              <div className="col-auto">
                <div className="image-avatar">
                  <ImageAlt
                    src={`/api/v1/companies/image/show/${company.id}`}
                    alt={toInitials(company.name)}
                  />
                </div>
              </div>
              {!readOnlyUser && (
                <div className="col ps-4">
                  <button
                    className="cl-btn s-sm"
                    type="button"
                    onClick={() => uploadInput.current.click()}
                  >
                    <input
                      ref={uploadInput}
                      type="file"
                      name="file"
                      id={"uploader"}
                      style={{ visibility: "hidden", width: 1, height: 1 }}
                      onChange={handleFileChange}
                    />
                    <T s="Upload" />
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="form-bl">
            <div className="mb-3">
              <label htmlFor="inp-cname" className="h5 fw-medium">
                <T s="Company Name" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  id="inp-cname"
                  onChange={onChangeInput}
                  value={data?.name || ""}
                  disabled={readOnlyUser}
                />
              )) || <ROCell s={data?.name || ""} />}
            </div>
            <div className="mb-3">
              <label htmlFor="inp-vat" className="h5 fw-medium">
                <T s="VAT" /> <T s="Number" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="text"
                  name="vat"
                  className="form-control"
                  id="inp-vat"
                  onChange={onChangeInput}
                  value={data?.vat || ""}
                  required={true}
                  disabled={readOnlyUser}
                />
              )) || <ROCell s={data?.vat || ""} />}
            </div>
            <div className="mb-3">
              <label htmlFor="inp-phone" className="h5 fw-medium">
                <T s="Phone" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  id="inp-phone"
                  onChange={onChangeInput}
                  value={data?.phone || ""}
                  disabled={readOnlyUser}
                />
              )) || <ROCell s={data?.phone || ""} />}
            </div>
            <div className="mb-3">
              <label htmlFor="inp-street" className="h5 fw-medium">
                <T s="Street" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="text"
                  name="street"
                  className="form-control"
                  id="inp-street"
                  onChange={onChangeInput}
                  value={data?.street || ""}
                  disabled={readOnlyUser}
                />
              )) || <ROCell s={data?.street || ""} />}
            </div>
            <div className="mb-3 row g-0">
              <div className="col-3">
                <label htmlFor="inp-postcode" className="h5 fw-medium">
                  <T s="Postcode" />
                </label>
                {(!readOnlyUser && (
                  <input
                    type="text"
                    name="postcode"
                    className="form-control"
                    id="inp-postcode"
                    onChange={onChangeInput}
                    value={data?.postcode || ""}
                    disabled={readOnlyUser}
                  />
                )) || <ROCell s={data?.postcode || ""} />}
              </div>
              <div className="col-9 ps-3">
                <label htmlFor="inp-city" className="h5 fw-medium">
                  <T s="City" />
                </label>
                {(!readOnlyUser && (
                  <input
                    type="text"
                    name="city"
                    className="form-control"
                    id="inp-city"
                    onChange={onChangeInput}
                    value={data?.city || ""}
                    disabled={readOnlyUser}
                  />
                )) || <ROCell s={data?.city || ""} />}
              </div>
            </div>
            <div className="mb-0">
              <label htmlFor="inp-country" className="h5 fw-medium">
                <T s="Country" />
              </label>
              {(!readOnlyUser && (
                <ReactSelect
                  classNamePrefix="react-select"
                  className={"react-select"}
                  name="country"
                  closeOnSelect={true}
                  isMulti={false}
                  onChange={(d) => setData({ ...data, country: d?.value })}
                  options={countries_list}
                  placeholder={countryPH}
                  removeSelected={true}
                  simpleValue
                  value={country}
                  isClearable={true}
                  isDisabled={readOnlyUser}
                />
              )) || <ROCell s={country?.label || ""} />}
            </div>
          </div>
        </div>
        {!readOnlyUser && (
          <div className="mt-4 text-end">
            <button className="cl-btn icn-r" onClick={onSave}>
              <T s="Save" />
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7.4248 16.5999L12.8581 11.1666C13.4998 10.5249 13.4998 9.4749 12.8581 8.83324L7.4248 3.3999"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeMiterlimit="10"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default Company;

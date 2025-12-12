import React, { useEffect, useMemo, useRef, useState } from "react";
import eyeSlash from "./assets/images/icons/eye-slash.svg";
import eye from "./assets/images/icons/eye.svg";
import lock from "../Auth/assets/images/icons/lock.svg";
import ReactSelect from "react-select";
import { getLanguagesAPI } from "../../api/config-api";
import { toast } from "react-toastify";
import readFileContent from "../../libs/readFileContent";
import ImageAlt from "../Helpers/ImageAlt";
import toInitials from "../../libs/toInitials";
import confirmModal from "../Modals/Confirm";
import ROCell from "./ROCell";
import { deleteProfileAPI } from "../../api/account-api";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

function Profile({
  readOnlyUser,
  onUserTypeChange,
  userType,
  ROUserType,
  saveProfile,
  account,
}) {
  const [file, setFile] = useState();
  const [languages, setLanguages] = useState([]);
  const [data, setData] = useState(account || {});
  const [showPassword, setShowPassword] = useState(false);

  // label for RO Cell of user type
  const [userTypeLabel, setUserTypeLabel] = useState(userType);
  useEffect(() => {
    (async () => {
      const match =
        {
          owner: await t("Company Owner"),
          member: await t("Company Member"),
          private: await t("Private Person"),
        }[userType] ?? "";
      setUserTypeLabel(match);
    })();
  }, [userType]);

  const [ROUserTypeLabel] = useState(undefined);
  useEffect(() => {
    (async () => {
      const match = {
        owner: await t("Company Owner"),
        member: await t("Company Member"),
        private: await t("Private Person"),
      }[ROUserType];
      setUserTypeLabel(match);
    })();
  }, [ROUserType]);

  const { profile = {} } = data;
  useEffect(() => {
    if (account) {
      setData(account);
    }
  }, [account]);
  useEffect(() => {
    getLanguagesAPI().then(({ error, data }) => {
      if (error) {
        console.error(error);
      } else {
        setLanguages(data);
      }
    });
  }, []);
  const onChangeType = async ({ target }) => {
    const currentType = data.profile.userType;
    if (currentType !== target.value && currentType === "member") {
      if (
        !(await confirmModal(
          await t(
            "If you change profile type you will lost access to company projects! Continue?",
          ),
        ))
      ) {
        return;
      }
    }
    data.profile.userType = target.value;
    setData({ ...data });
    onUserTypeChange(currentType, target.value);
  };

  // file is uploaded - send ot backend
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

    // upload profile picture image
    const res = await fetch(`/api/v1/account/image/upload/`, {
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
    if (res.status === 403) {
        errorMessage = await t("You are not allowed to upload images");
    }

    toast.error(errorMessage);
  };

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
  const languageOptions = useMemo(() => {
    const langs = languages.map(({ code, name, nativeName }) => ({
      value: code,
      label: name,
    }));
    const language = langs.find((f) => f.value === "en") || {};
    setData({
      ...data,
      language,
    });
    return langs;
  }, [languages]);
  const currentLanguage = useMemo(() => {
    return languageOptions.find(
      (f) => f.value === data?.profile?.language,
      languageOptions[0],
    );
  }, [data, languageOptions]);

  const [languagePH, setLanguagePH] = useState("");
  useEffect(() => {
    t("Select your language").then(setLanguagePH);
  }, []);

  const uploadInput = useRef();
  return (
    <div className="col-auto">
      <div className="cl-card">
        <h3 className="fw-bold mb-4">
          {(!readOnlyUser && <T s="My Profile" />) || <T s="User Profile" />}
        </h3>
        <div className="avatar-bl mb-3">
          <div className="h5 fw-medium mb-3">
            {(!readOnlyUser && <T s="Change Icon" />) || <T s="User Icon" />}
          </div>
          <div className="row g-0 align-items-center">
            <div className="col-auto">
              <div className="image-avatar">
                <ImageAlt
                  src={`/api/v1/account/image/show/${account.id}`}
                  alt={toInitials(
                    `${account?.profile?.firstName} ${account?.profile?.lastName}`,
                  )}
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
        <form>
          <div className="form-bl">
            <div className="mb-3">
              <label htmlFor="inp-fname" className="h5 fw-medium">
                <T s="First Name" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="text"
                  name="profile.firstName"
                  className="form-control"
                  id="inp-fname"
                  value={profile.firstName}
                  onChange={onChangeInput}
                  disabled={readOnlyUser}
                />
              )) || <ROCell s={profile.firstName} />}
            </div>
            <div className="mb-3">
              <label htmlFor="inp-lname" className="h5 fw-medium">
                <T s="Last Name" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="text"
                  name="profile.lastName"
                  className="form-control"
                  id="inp-lname"
                  value={profile.lastName}
                  onChange={onChangeInput}
                  disabled={readOnlyUser}
                />
              )) || <ROCell s={profile.lastName} />}
            </div>
            <div className="mb-3">
              <label htmlFor="inp-email" className="h5 fw-medium">
                <T s="Email" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  id="inp-email"
                  disabled={true}
                  value={data?.login}
                />
              )) || <ROCell s={data?.login} />}
            </div>
            <div className="mb-3">
              <label htmlFor="inp-phone" className="h5 fw-medium">
                <T s="Phone" />
              </label>
              {(!readOnlyUser && (
                <input
                  type="tel"
                  name="profile.phone"
                  className="form-control"
                  id="inp-phone"
                  value={profile.phone}
                  onChange={onChangeInput}
                  disabled={readOnlyUser}
                />
              )) || <ROCell s={profile.phone} />}
            </div>
            {!readOnlyUser && (
              <div className="mb-3">
                <label htmlFor="inp-password" className="h5 fw-medium">
                  <T s="Password" />
                </label>
                <div className="inp-bl has-icn-s has-icn-e">
                  <input
                    type={showPassword ? "text" : `password`}
                    name="password"
                    className="form-control"
                    id="inp-password"
                    autoComplete={"new-password"}
                    value={data.password}
                    onChange={onChangeInput}
                    disabled={readOnlyUser}
                  />
                  <img src={lock} className="icn icn-pos-s" />
                  <img
                    onClick={() => setShowPassword(!showPassword)}
                    src={!showPassword ? eyeSlash : eye}
                    className="toggle-pass-view icn icn-pos-e"
                  />
                </div>
              </div>
            )}
            <div className="mb-3">
              <label
                htmlFor="inp-lang"
                name="language"
                className="h5 fw-medium"
              >
                <T s="Language" />
              </label>
              {(!readOnlyUser && (
                <ReactSelect
                  name="language"
                  closeOnSelect={true}
                  isMulti={false}
                  classNamePrefix={"react-select"}
                  className={"react-select"}
                  onChange={(language) => {
                    data.profile.language = language?.value;
                    setData({ ...data });
                  }}
                  options={languageOptions}
                  placeholder={languagePH}
                  removeSelected={false}
                  value={currentLanguage}
                  isDisabled={readOnlyUser}
                />
              )) || <ROCell s={currentLanguage?.label ?? "English"} />}
            </div>
            <div className="mb-0">
              <label
                htmlFor="inp-lang"
                name="language"
                className="h5 fw-medium"
              >
                <T s="Account type" />
              </label>
              {(!readOnlyUser && (
                <select
                  className="form-select"
                  id="inp-lang"
                  value={userType}
                  onChange={onChangeType}
                  disabled={readOnlyUser}
                >
                  <option value="owner" selected>
                    <T s="Company owner" />
                  </option>
                  <option value="member" disabled={true}>
                    <T s="Company member" />
                  </option>
                  <option value="private">
                    <T s="Private Person" />
                  </option>
                </select>
              )) || <ROCell s={ROUserTypeLabel ?? userTypeLabel} />}
            </div>
          </div>
        </form>
      </div>
      {!readOnlyUser && (
        <div className="mt-4 d-flex justify-content-between align-items-center w-100">
          <button
            className="cl-btn c-danger"
            type="button"
            onClick={async () => {
              if (
                !(await confirmModal(
                  await t("Do you really want to delete your account?")
                ))
              ) {
                return;
              }
              try {
                const response = await deleteProfileAPI(account.id);
                
                if (!response.ok) {
                  const errorData = await response.json();
                  toast.error(errorData.message || 'Failed to delete account');
                  return;
                }

                const data = await response.json();

                if (data.success === true) {
                  toast.success('Account deleted successfully');

                  localStorage.clear();
                  sessionStorage.clear();

                  window.location = "/login";
                } else {
                  toast.error(data.message || 'Something went wrong');
                }
              } catch (error) {
                console.error('Error during account deletion:', error);
                toast.error('An unexpected error occurred');
              }
            }}
          >
            <T s="Delete" />
          </button>

          <button
            className="cl-btn icn-r"
            onClick={() => {
              const _data = { ...data };
              if (!_data.profile) {
                _data.profile = {};
              }
              if (file?.filename) {
                _data.profile.photo = file.filename;
              }
              saveProfile(_data);
            }}
          >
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
  );
}

export default Profile;

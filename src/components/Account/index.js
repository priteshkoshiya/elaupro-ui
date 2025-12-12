import React, { useEffect, useMemo, useState } from "react";
import "./account.scss";

import Company from "./company";
import Profile from "./profile";
import { saveProfileAPI, updateMyCompanyAPI } from "../../api";
import { toast } from "react-toastify";
import { usePreloader } from "../Preloader";
import { useDispatch, useSelector } from "react-redux";
import { updateAccount } from "../../reducers/account";
import { useSearchParams } from "react-router-dom";

import t from "../../libs/translate/function";
import T from "../../libs/translate/Component";

function Account() {
  const [userType, setUserType] = useState("private");
  const { showPreloader } = usePreloader();
  const dispatch = useDispatch();
  const { account = {} } = useSelector((s) => s);
  const [company, setCompany] = useState(account?.company);

  const [searchParams, setSearchParams] = useSearchParams();
  const [readOnlyUser, setReadOnlyUser] = useState(undefined);
  useEffect(() => {
    setReadOnlyUser(searchParams.get("show"));
  }, [searchParams]);

  const [ROAccount, setROAccount] = useState({});
  useEffect(() => {
    fetch(`/api/v1/account/${readOnlyUser}`)
      .then((r) => r.json())
      .then(({ data }) => setROAccount(data));
  }, [readOnlyUser]);

  const onUserTypeChange = (currentType, newType) => {
    if (currentType !== newType && newType === "owner") {
      setCompany({});
    }
    setUserType(newType);
  };
  const saveCompany = async (_data) => {
    try {
      showPreloader(true);
      const { data, error } = await updateMyCompanyAPI(_data);
      showPreloader(false);
      if (error) {
        return toast.error(error);
      }
      dispatch(updateAccount({ ...account, company: data }));
      toast(await t("Company data was updated!"));
    } catch (err) {
      showPreloader(false);
      return toast.error(err.message);
    }
  };
  const saveProfile = async (_data) => {
    if (!_data.profile) {
      _data.profile = {};
    }
    _data.profile.userType = userType;
    try {
      showPreloader(true);
      const { data, error } = await saveProfileAPI(_data);
      showPreloader(false);
      if (error) {
        return toast.error(error);
      }
      dispatch(updateAccount(data));

      // reload page to refresh language if needed
      window.location.reload();
    } catch (err) {
      showPreloader(false);
      return toast.error(err.message);
    }
  };

  useEffect(() => {
    setUserType(account?.profile?.userType || "private");
    setCompany(account?.company);
  }, [account]);

  const [ROUserType, setROUserType] = useState();

  useEffect(() => {
    setROUserType(ROAccount?.profile?.userType);
  }, [ROAccount]);

  return (
    <section className="sec-main sec-profile">
      <h3 className="fw-black mb-4">
        <T s="Account" />
      </h3>
      <>
        <div className="row">
          <Profile
            userType={userType}
            onUserTypeChange={onUserTypeChange}
            saveProfile={saveProfile}
            account={!readOnlyUser ? account : ROAccount}
            readOnlyUser={readOnlyUser}
            ROUserType={ROUserType}
          />
          <div className="col-auto mx-3"></div>
          {((!readOnlyUser && userType === "owner") ||
            (readOnlyUser && ROUserType === "owner")) && (
            <Company
              readOnlyUser={readOnlyUser}
              company={!readOnlyUser ? company : ROAccount.company}
              onSaveCompany={saveCompany}
            />
          )}
        </div>
      </>
    </section>
  );
}
export default Account;

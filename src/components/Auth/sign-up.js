import React, { useEffect, useMemo, useRef, useState } from "react";
import { Lock } from "lucide-react";
import logoFull from "./assets/images/logo-full.svg";
import { Link } from "react-router-dom";
import { getLanguagesAPI } from "../../api/config-api";
import ReactSelect from "react-select";
import { toast } from "react-toastify";
import { checkLoginApi } from "../../api";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

function SignUp() {
  const [languages, setLanguages] = useState([]);
  const [data, setData] = useState({
    userType: { label: "Private Person", value: "private" },
  });
  const form = useRef();
  const [error, setError] = useState();

  useEffect(() => {
    getLanguagesAPI().then(({ error, data }) => {
      if (error) {
        console.error(error);
      } else {
        setLanguages(data);
      }
    });
  }, []);

  const languageOptions = useMemo(() => {
    const langs = languages.map(({ code, name, nativeName }) => ({
      value: code,
      label: nativeName,
    }));
    const language = langs.find((f) => f.value === "en") || {};
    setData((prevData) => ({
      ...prevData,
      language,
    }));
    return langs;
  }, [languages]);

  const onSubmit = async (e) => {
    e.preventDefault();
    // BYPASS RECAPTCHA: Remove the check for recaptchaToken and verification
    // if (!recaptchaToken) {
    //   return toast.error(await t("Please check the re-captcha"));
    // }
    // try {
    //   let r = await verifyReCaptchaAPI({
    //     "g-recaptcha-response": recaptchaToken,
    //   });
    //   if (!r.success) {
    //     toast.error(await t("Please check the re-captcha"));
    //     return;
    //   }
    // } catch (err) {
    //   setError(err.message);
    //   return;
    // }
    // Set a dummy recaptchaToken so the rest of the logic works
    const d = {};
    d.login = form.current.login.value;
    d.language = data.language.value;
    d.password = form.current.password.value;
    const confirm_password = form.current.confirm_password.value;
    if (d.password !== confirm_password) {
      return toast.error(await t("Passwords do not match"));
    }
    try {
      const { error } = await checkLoginApi(d.login);

      if (error) {
        return toast.error(error);
      } else {
        form.current.submit();
      }
    } catch (e) {
      toast.error(e.message);
    }
  };

  const [emailPH, setEmailPH] = useState("");
  const [firstNamePH, setFirstNamePH] = useState("");
  const [companyNamePH, setCompanyNamePH] = useState("");
  const [vatPH, setVatPH] = useState("");
  const [lastNamePH, setLastNamePH] = useState("");
  useEffect(() => {
    t("Use email as login").then(setEmailPH);
    t("First Name").then(setFirstNamePH);
    t("Last Name").then(setLastNamePH);
    t("Company Name").then(setCompanyNamePH);
    t("VAT").then(setVatPH);
  }, []);

  return (
    <div className="tw-min-h-screen tw-bg-[#1c284b] tw-flex tw-items-center tw-justify-center tw-py-8">
      <main className="tw-w-full tw-max-w-full">
        <section className="tw-w-full">
          <div className="tw-container tw-mx-auto tw-px-4 tw-w-full">
            <div className="tw-flex tw-flex-col lg:tw-flex-row tw-items-center tw-gap-8">
              <div className="tw-w-full lg:tw-w-1/3 tw-flex tw-justify-center">
                <img
                  src={logoFull}
                  alt="ELAUPRO"
                  className="tw-max-w-full tw-h-auto"
                />
              </div>
              <div className="tw-w-full lg:tw-w-2/3 tw-ml-40">
                <Card className="tw-w-full tw-bg-white tw-rounded-2xl tw-border tw-shadow-lg tw-p-6">
                  <CardHeader>
                    <CardTitle className="tw-text-2xl tw-font-bold">
                      <T s="Registration" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      action="/sign-up"
                      method="POST"
                      ref={form}
                      onSubmit={onSubmit}
                      className="tw-space-y-4"
                    >
                      <input
                        style={{ display: "none" }}
                        type="email"
                        name="fakeusernameremembered"
                      />
                      <input
                        style={{ display: "none" }}
                        type="password"
                        name="fakepasswordremembered"
                      />

                      <div className="tw-grid tw-grid-cols-1 lg:tw-grid-cols-12 tw-gap-6 tw-mt-0" style={{ marginTop: '0px' }}>
                        <div className="lg:tw-col-span-5 tw-space-y-6">
                          <div>
                            <Label htmlFor="inp-email" className="tw-text-lg tw-font-medium">
                              <T s="Email" />
                            </Label>
                            <Input
                              type="email"
                              name="login"
                              id="inp-email"
                              autoComplete="new-password"
                              defaultValue=""
                              placeholder={emailPH}
                              required
                              className="tw-w-full tw-py-6 tw-px-6 tw-border-gray-400 tw-rounded-lg placeholder:tw-text-gray-900"
                            />
                          </div>

                          <div>
                            <Label htmlFor="password" className="tw-text-lg tw-font-medium">
                              <T s="Password" />
                            </Label>
                            <div className="tw-relative">
                              <Lock className="tw-absolute tw-left-6 tw-top-1/2 tw-text-gray-500 tw-w-5 tw-h-5" style={{ transform: 'translateY(-50%)' }} />
                              <Input
                                type="password"
                                name="password"
                                id="password"
                                autoComplete="new-password"
                                required
                                defaultValue=""
                                className="tw-w-full tw-pl-14 tw-py-6 tw-border-gray-400 tw-rounded-lg placeholder:tw-text-gray-900"
                              />
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="password_confirm" className="tw-text-lg tw-font-medium">
                              <T s="Confirm Password" />
                            </Label>
                            <div className="tw-relative">
                              <Lock className="tw-absolute tw-left-6 tw-top-1/2 tw-text-gray-500 tw-w-5 tw-h-5" style={{ transform: 'translateY(-50%)' }} />
                              <Input
                                type="password"
                                name="confirm_password"
                                id="password_confirm"
                                autoComplete="new-password"
                                required
                                defaultValue=""
                                className="tw-w-full tw-pl-14 tw-py-6 tw-border-gray-400 tw-rounded-lg placeholder:tw-text-gray-900"
                              />
                            </div>
                          </div>

                          <div>
                            <Label htmlFor="inp-first-name" className="tw-text-lg tw-font-medium">
                              <T s="First Name" />
                            </Label>
                            <Input
                              type="text"
                              name="first-name"
                              id="inp-first-name"
                              autoComplete="first-name"
                              defaultValue=""
                              placeholder={firstNamePH}
                              required
                              className="tw-w-full tw-py-6 tw-px-6 tw-border-gray-400 tw-rounded-lg placeholder:tw-text-gray-900"
                            />
                          </div>

                          <div>
                            <Label htmlFor="inp-last-name" className="tw-text-lg tw-font-medium">
                              <T s="Last Name" />
                            </Label>
                            <Input
                              type="text"
                              name="last-name"
                              id="inp-last-name"
                              autoComplete="last-name"
                              defaultValue=""
                              placeholder={lastNamePH}
                              required
                              className="tw-w-full tw-py-6 tw-px-6 tw-border-gray-400 tw-rounded-lg placeholder:tw-text-gray-900"
                            />
                          </div>

                          <div>
                            <Label htmlFor="inp-ctcountry" className="tw-text-lg tw-font-medium">
                              <T s="Language" />
                            </Label>
                            <div>
                              <ReactSelect
                                name="language"
                                closeOnSelect={true}
                                isMulti={false}
                                classNamePrefix="react-select"
                                className="react-select"
                                onChange={(language) =>
                                  setData({ ...data, language })
                                }
                                options={languageOptions}
                                removeSelected={false}
                                value={data?.language}
                                styles={{
                                  control: (base) => ({
                                    ...base,
                                    minHeight: '3rem',
                                    paddingTop: '0.5rem',
                                    paddingBottom: '0.5rem',
                                    borderColor: '#99A1AE',
                                    borderRadius: '8px',
                                    paddingLeft: '14px',
                                  }),
                                }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="lg:tw-col-span-1 tw-flex tw-justify-center">
                          <div className="tw-w-px tw-h-full tw-bg-gray-300"></div>
                        </div>

                        <div className="lg:tw-col-span-6 tw-flex tw-flex-col tw-justify-between tw-space-y-4">
                          <div className="tw-space-y-4">
                            <div>
                              <Label htmlFor="inp-ctcountry" className="tw-text-lg tw-font-medium">
                                <T s="Account Type" />
                              </Label>
                              <div>
                                <ReactSelect
                                  name="user-type"
                                  closeOnSelect={true}
                                  isMulti={false}
                                  classNamePrefix="react-select"
                                  className="react-select"
                                  onChange={(userType) =>
                                    setData({ ...data, userType })
                                  }
                                  options={[
                                    { label: "Private Person", value: "private" },
                                    { label: "Company Owner", value: "owner" },
                                  ]}
                                  removeSelected={false}
                                  value={data?.userType}
                                  styles={{
                                    control: (base) => ({
                                      ...base,
                                      minHeight: '3rem',
                                      paddingTop: '0.4rem',
                                      paddingBottom: '0.4rem',
                                      borderColor: '#99A1AE',
                                      borderRadius: '8px',
                                      paddingLeft: '14px',
                                    }),
                                  }}
                                />
                              </div>
                            </div>

                            {data?.userType?.value === "owner" && (
                              <>
                                <div>
                                  <Label htmlFor="inp-company-name" className="tw-text-lg tw-font-medium">
                                    <T s="Company Name" />
                                  </Label>
                                  <Input
                                    type="text"
                                    name="company-name"
                                    id="inp-company-name"
                                    autoComplete="company-name"
                                    defaultValue=""
                                    placeholder={companyNamePH}
                                    required
                                    className="tw-w-full tw-py-6 tw-px-6 tw-border-gray-400 tw-rounded-lg placeholder:tw-text-gray-900"
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="inp-vat" className="tw-text-lg tw-font-medium">
                                    <T s="VAT" />
                                  </Label>
                                  <Input
                                    type="text"
                                    name="vat"
                                    id="inp-vat"
                                    autoComplete="vat"
                                    defaultValue=""
                                    placeholder={vatPH}
                                    required
                                    className="tw-w-full tw-py-6 tw-px-6 tw-border-gray-400 tw-rounded-lg placeholder:tw-text-gray-900"
                                  />
                                </div>
                              </>
                            )}
                          </div>

                          <div>
                            {/* <ReCAPTCHA
                              sitekey={
                                process.env.REACT_APP_RE_CAPTCHA_SITE_KEY
                              }
                              onChange={onChange}
                              badge={"inline"}
                              ref={recaptchaRef}
                            /> */}
                          </div>
                        </div>
                      </div>

                      <div className="tw-max-h-[1.25rem]">
                        {error && (
                          <span className="tw-text-red-600 tw-text-sm">
                            {error}
                          </span>
                        )}
                      </div>

                      <Button type="submit" variant="skyBlue" className="tw-w-full">
                        <T s="Register" />
                      </Button>

                      <div className="tw-w-full tw-flex tw-justify-center ">
                        <div className="tw-text-base">
                          <T s="Already have an account?" />{" "}
                          <Link
                            to={"/login"}
                            className="tw-text-[#62e1ff] hover:tw-text-[#62e1ff] tw-font-medium"
                          >
                            <T s="Login" />
                          </Link>
                        </div>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default SignUp;

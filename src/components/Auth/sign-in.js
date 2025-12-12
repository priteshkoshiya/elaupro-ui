import React, { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import logoFull from "./assets/images/logo-full.svg";
import { Link } from "react-router-dom";
import {
  checkCredentialsApi,
  sendResetPasswordCodeApi,
  sendVerificationCodeApi,
} from "../../api";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

function SignIn(props) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState([]);
  const form = useRef();

  // are we coming from th eregister page?
  const location = useLocation();
  useEffect(() => {
    (async () => {
      if (location.search === "?message=true") {
        toast.info(
          await t(
            "Please check your emails and confirm your email address to enable your account",
          ),
        );
      }
    })();
  }, [location]);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const login = form.current.username.value;
      const password = form.current.password.value;
      const r = await checkCredentialsApi({ login, password });
      if (r.error) {
        setError([r.error, r.status]);
      } else {
        e.target.submit();
      }
    } catch (e) {
      setError([e.message, 500]);
    }
  };
  const sendCode = async () => {
    try {
      const login = form.current.username.value;
      const r = await sendVerificationCodeApi(login);
      if (r.error) {
        toast.error(r.error);
      } else {
        toast.success(await t(`Email was sent`));
      }
    } catch (e) {
      toast.error(e.message);
    }
  };
  const sendResetPasswordCode = async (e) => {
    try {
      e.preventDefault();
      const login = form.current.username.value;
      const r = await sendResetPasswordCodeApi(login);
      if (r.error) {
        toast.error(r.error);
      } else {
        toast.success(await t(`Email was sent`));
      }
    } catch (e) {
      toast.error(e.message);
    }
  };
  return (
    <div className="tw-min-h-screen tw-bg-[#1c284b] tw-flex tw-items-center tw-justify-center tw-py-8">
      <main className="tw-w-full tw-max-w-6xl">
        <section className="tw-w-full">
          <div className="tw-container tw-mx-auto tw-px-4 tw-w-full">
            <div className="tw-flex tw-flex-col md:tw-flex-row tw-items-center tw-gap-8">
              <div className="tw-w-2/3 md:tw-w-1/2 tw-flex tw-justify-center">
                <img
                  src={logoFull}
                  alt="ELAUPRO"
                  className="tw-max-w-full tw-h-auto"
                />
              </div>
              <div className="tw-w-full md:tw-w-1/2">
                <Card className="tw-w-full tw-bg-white tw-rounded-2xl border tw-shadow-lg p-3">
                  <CardHeader>
                    <CardTitle className="tw-text-2xl tw-font-bold">
                      <T s="Connection" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form
                      action="/login"
                      method="POST"
                      ref={form}
                      onSubmit={onSubmit}
                      className="tw-space-y-6"
                    >
                      <div>
                        <Label htmlFor="username" className="tw-text-lg tw-font-medium">
                          <T s="Email" />
                        </Label>
                        <Input
                          type="email"
                          name="username"
                          id="username"
                          required
                          className="tw-w-full tw-py-6 tw-border tw-border-blue-200 tw-rounded-lg"
                        />
                      </div>
                      <div className="tw-mb-2">
                        <Label htmlFor="password" className="tw-text-base tw-font-medium">
                          <T s="Password" />
                        </Label>
                        <div className="tw-relative">
                          <Lock className="tw-absolute tw-left-3 tw-top-1/2 tw-text-gray-400 tw-w-5 tw-h-5" style={{ transform: 'translateY(-50%)' }} />
                          <Input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            id="password"
                            required
                            className="tw-w-full tw-pl-10 tw-pr-10 tw-py-6 tw-border-blue-200 tw-rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="tw-absolute tw-right-3 tw-top-1/2 tw-text-gray-400 hover:tw-text-gray-600 tw-transition-colors"
                            style={{ transform: 'translateY(-50%)' }}
                          >
                            {showPassword ? (
                              <EyeOff className="tw-w-5 tw-h-5" />
                            ) : (
                              <Eye className="tw-w-5 tw-h-5" />
                            )}
                          </button>
                        </div>
                      </div>
                      {error[0] && (
                        <div className="tw-max-h-5 tw-m-0" style={{ margin: 0 }}>
                          <div className="tw-text-red-600 tw-text-sm tw-space-y-1">
                            <div>{error[0]}</div>
                            {error[1] === 403 && (
                              <div className="tw-text-sm">
                                <T s="Haven't received an email?" />{" "}
                                <T s="Click" />{" "}
                                <Button
                                  type="button"
                                  variant="link"
                                  className="tw-p-0 tw-h-auto tw-text-red-600 hover:tw-text-red-700"
                                  onClick={sendCode}
                                >
                                  <T s="here" />
                                </Button>{" "}
                                <T s="to send it again" />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="-tw-mt-6" style={{ marginTop: 0 }}>
                        <Button
                          type="button"
                          className="tw-p-0 tw-h-auto tw-text-gray-500 hover:tw-text-gray-600 tw-mb-2"
                          onClick={sendResetPasswordCode}
                          style={{ padding: 0 }}
                        >
                          <T s="Password Forgotten" />?
                        </Button>
                        <div>
                          <Link
                            to={"/sign-up"}
                            className="tw-p-0 tw-h-auto tw-text-gray-500 tw-text-sm tw-font-medium hover:tw-text-gray-600 tw-mb-2"
                            style={{ padding: 0, textDecoration: "none" }}
                          >
                            <T s="Register" />?
                          </Link>
                        </div>
                      </div>
                      <Button type="submit" variant="skyBlue" className="tw-w-full">
                        <T s="Log in" />
                      </Button>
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

export default SignIn;

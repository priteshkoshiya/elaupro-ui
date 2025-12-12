import React, { useRef, useState, useEffect } from "react";
import { updateMobileServerNumberAPI } from "../../../api";
import { toast } from "react-toastify";
import { updateBuilding } from "../../../reducers/buildings";
import { useParams } from "react-router";
import { useDispatch } from "react-redux";
import confirmModal from "../../Modals/Confirm";
import { activateServerAPI, reachableProtocolAPI } from "../../../api/activate-server-api";

import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";
import EditButton from "../../common/Buttons/EditButton";

function Server({ serverSerialNumber = "", serverToken = "" }) {
  const { project_id = "*", building_id = "*" } = useParams();
  const httpsUrl = "https://elausys.cloud/";
  const httpUrl = "http://elausys.cloud:8080/";

  const [includeUsers, setIncludeUsers] = useState(false);

  // server state (activated or not)
  const [state, setState] = useState("Offline");

  const [url, setUrl] = useState(httpUrl);

  const form = useRef();

  const [isSNEditable, setIsSNEditable] = useState(false);

  useEffect(() => {
    // Use the prop directly
    if (!serverSerialNumber) return;
    (async () => {
      try {
        const response = await reachableProtocolAPI(project_id, serverSerialNumber);
        if (response.ok)
        {
          const data = await response.json();
          if (data.protocol === "https")
            setUrl(httpsUrl);
          else if (data.protocol === "http")
            setUrl(httpUrl);
        }
        else
        {
          console.warn("HyperVisu server is not reachable");
        }
      } catch (error) {
        console.warn("HyperVisu server is not reachable");
      }
    })();
  }, [serverSerialNumber]);

  // first fetch of state at first page paint
  useEffect(() => {
    async function refreshState(SN) {
      // do nothing if vars are empty
      if (!SN || !project_id) return;

      // fetch status
      (async () => {
        const uri = `/api/v1/${project_id}/hypervisu/status/${SN}`;
        const r = await fetch(uri);
        let s = { status: "Offline" };
        if (r.ok) {
          s = await r.json();
        }
        setState(s.status);
      })();
    }

    refreshState(serverSerialNumber);
  }, [serverSerialNumber, project_id]);

  const dispatch = useDispatch();

  const onSave = async (e) => {
    e.preventDefault();
    const formData = new FormData(form.current);
    const serverSerialNumber = formData.get("serverSerialNumber");
    const serverToken = formData.get("serverToken");

    const success = await updateServerNumber(project_id, building_id, serverSerialNumber, serverToken);

    if (success) {
      toast.success((await t("Saved")) + "!");
      setIsSNEditable(false);
    }
  };

  // activating server
  const activateClicked = async () => {
    const formData = new FormData(form.current);
    const serverSerialNumber = formData.get("serverSerialNumber");
    const serverToken = formData.get("serverToken");

    // do nothing if vars are empty
    if (state === "On" || !serverSerialNumber || !serverToken) return;

    try {
      // Activate server via API
      const response = await activateServerAPI(project_id, {
        serverSerialNumber: serverSerialNumber || "",
        serverToken: serverToken || ""
      });

      if (response !== 204) {
        // Activation failed
        toast.error(`${await t("Cannot activate")} ${serverSerialNumber}`);
        return false;
      }

      // Activation successful
      toast.success(
        `${await t("Server")} ${serverSerialNumber} ${await t("has been activated")}`,
      );
      setState("On");
      setIsSNEditable(false);

      await updateServerNumber(project_id, building_id, serverSerialNumber, serverToken);

    } catch (error) {
      // Handle activation error
      toast.error(`${await t("Cannot activate")} ${serverSerialNumber}`);
    }
  };

  const updateServerNumber = async (project_id, building_id, serverSerialNumber, serverToken) => {
    try {
      const { error, data, message } = await updateMobileServerNumberAPI(
        project_id,
        building_id,
        {
          serverSerialNumber: serverSerialNumber || "",
          serverToken: serverToken || ""
        }
      );
      if (error) {
        toast.error(message || error);
        return false;
      } else {
        dispatch(updateBuilding(data));
        return true;
      }
    } catch (e) {
      toast.error(e.message);
      return false;
    }
  };

  // download - import all db data to hypervisu server
  const downloadClicked = async () => {
    // confirm popup
    if (
      !(await confirmModal(
        await t(
          "Are you sure you want to download the configuration to the HyperVisu server ?",
        ),
      ))
    ) {
      return;
    }
    let query = includeUsers ? "?includeUsers=true" : "";
    // tell backend to import data
    const res = await fetch(
      `/api/v1/${project_id}/hypervisu/download/${building_id}/${serverSerialNumber}${query}`,
    );

    // error occurred
    if (!res.ok) {
      let errMessage = `${await t("Cannot download")} ${serverSerialNumber}`;
      res
        .json()
        .then(({ error }) => toast.error(errMessage + ": " + error))
        .catch(() => toast.error(errMessage));
    }

    // notify user
    toast.success(
      `${await t("Data has been imported to")} ${serverSerialNumber}`,
    );
  };

  return (
    <div className="cl-tab-content">
      <form onSubmit={onSave} ref={form}>
        <div className="row align-items-center w-100">
          <div className="col-12 mb-3">
            State:{" "}
            <b
              style={{
                marginLeft: "10px",
                color: state === "Online" || state === "On" ? "green" : "red",
              }}
            >
              {state === "On" ? "Online" : state}
            </b>
          </div>
          <div className="col-12">
            <label htmlFor="inp-name" className="h5 fw-medium mb-2">
              <T s="Serial Number" />
              <EditButton
                onClick={(e) => {
                  e.preventDefault();
                  setIsSNEditable(!isSNEditable);
                }}
              />
            </label>
          </div>

          <div className="col-4 d-flex align-items-center">
            <input
              type="text"
              name="serverSerialNumber"
              defaultValue={serverSerialNumber}
              className="form-control"
              readOnly={!isSNEditable}
              style={{
                backgroundColor: isSNEditable ? "white" : "#e9ecef",
                color: isSNEditable ? "black" : "#495057",
                cursor: isSNEditable ? "auto" : "not-allowed",
              }}/>
          </div>

          {isSNEditable && (
            <button
              type="button"
              href={url + serverSerialNumber + "/admin/"}
              target="_blank"
              className="cl-btn c-shaded col-2"
              onClick={activateClicked}
              disabled={state === "Online" || state === "Offline"}
              style={{
                ...(state === "Online" || state === "Offline" ? { cursor: "not-allowed" } : {}),
                width: '16%'
              }}
            >
              <T s="Activate" />
            </button>
          )}

          {isSNEditable && (
            <>
              <div className="col-12 mt-2">
                <label htmlFor="inp-name" className="h5 fw-medium mb-2">
                  <T s="Token" />
                </label>
              </div>

              <div className="col-6">
                <input
                  type="text"
                  name="serverToken"
                  defaultValue={serverToken}
                  className="form-control"
                />
              </div>
            </>
          )}

          {!isSNEditable && (
            <div className="d-flex mt-5">
              <div
                className="d-flex align-items-stretch flex-column col-3"
                style={{ gap: "20px" }}
              >
                <button
                  type="button"
                  className="cl-btn c-shaded"
                  onClick={downloadClicked}
                  disabled={state === "Offline"}
                  style={state === "Offline" ? { cursor: "not-allowed" } : {}}
                >
                  <T s="Download" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    window
                      .open(url + serverSerialNumber + "/admin/", "_blank")
                      .focus()
                  }
                  className="cl-btn c-shaded"
                  disabled={state === "Offline"}
                  style={state === "Offline" ? { cursor: "not-allowed" } : {}}
                >
                  <T s="Admin Page" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    window
                      .open(url + serverSerialNumber + "/webapp/", "_blank")
                      .focus()
                  }
                  className="cl-btn c-shaded"
                  disabled={state === "Offline"}
                  style={state === "Offline" ? { cursor: "not-allowed" } : {}}
                >
                  <T s="Web App" />
                </button>
              </div>

              <div className="mt-3">
                <input
                  className="form-check-input ms-5"
                  type="checkbox"
                  name="log"
                  onClick={() => setIncludeUsers(!includeUsers)}
                  checked={includeUsers}
                />
                <label className="form-check-label ms-2" htmlFor="ob-ch-1">
                  <T s="Include users during download" />
                </label>
              </div>
            </div>
          )}

          {isSNEditable && (
            <div className="mt-4">
              <button 
                type="submit"
                className="cl-btn has-arrow"
              >
                <T s="Save" />
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

export default Server;

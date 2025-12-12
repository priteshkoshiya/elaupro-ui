import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  updateKnxActuatorConfigAPI,
  updateKnxConfigAPI,
} from "../../api/config-api";
import { toast } from "react-toastify";
import { updateBuilding } from "../../reducers/buildings";
import GroupAddresses from "../Visualization/Widgets/GroupAddresses";
import T from "../../libs/translate/Component";

function KNX(props) {
  const { project_id = "*", building_id = "*" } = useParams();
  const { buildings = [] } = useSelector((s) => s);
  const form = useRef();
  const navigate = useNavigate();
  const building = useMemo(
    () => buildings.find((f) => f._id === building_id) || {},
    [buildings, building_id]
  );
  const dispatch = useDispatch();

  const [isImported, setisImported] = useState(true);

  useEffect(() => {
    fetch(`/api/v1/projects/${project_id}`)
      .then((r) => r.json())
      .then((project) => {
        if (project.data) {
          setisImported(project.data.imported);
        }
      })
      .catch((err) => {
        toast.error(err.message);
      });
  }, [project_id]);

  useEffect(() => {
    if (building_id !== "*") {
      return;
    }
    let b = buildings[0];
    if (b) {
      navigate(`/projects/${project_id}/buildings/${b._id}/knx`);
    }
  }, [buildings, building_id]);

  const updateKnx = () => {
    const data = {
      name: false,
      tag: false,
      object: false,
      description: false,
      isEts5: false,
    };
    data.name = form.current.name.checked;
    data.tag = form.current.tag.checked;
    data.object = form.current.object.checked;
    data.description = form.current.description.checked;
    data.isEts5 = form.current.ets.value === "ets5";
    updateKnxConfigAPI(project_id, building_id, data)
      .then(({ error, data }) => {
        if (error) {
          return toast.error(error);
        }
        dispatch(updateBuilding(data));
      })
      .catch((err) => {
        toast.error(err.message);
      });
  };

  const updateKnxActuator = () => {
    const data = {
      name: false,
      tag: false,
    };
    data.name = form.current.nameActuator.checked;
    data.tag = form.current.tagActuator.checked;
    updateKnxActuatorConfigAPI(project_id, building_id, data)
      .then(({ error, data }) => {
        if (error) {
          return toast.error(error);
        }
        dispatch(updateBuilding(data));
      })
      .catch((err) => {
        toast.error(err.message);
      });
  };

  const downloadLink = async (e, name, url) => {
    e.preventDefault();
    const r = await fetch(url);
    const blob = await r.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.setAttribute("download", name);
    a.click();
  };

  const radioCSS = {
    width: 20,
    height: 20,
    background: "#00AEEF",
  };

  return (
    <section className="sec-main sec-default">
      {!isImported && (
        <div className="row align-items-center mb-4">
          <div className="col-6">
            <h3 className="fw-black">
              <T s="KNX Configuration" />
            </h3>
          </div>
          <div className="col-6 text-end d-flex align-items-center justify-content-end">
            <div
              role="button"
              className="cl-btn c-transp c-dark-3 s-sm has-expr"
              onClick={async (e) => {
                const project = await fetch(
                  `/api/v1/projects/${project_id}`
                ).then((r) => r.json());
                downloadLink(
                  e,
                  `Project ${project.data.name}.knxproj`,
                  `/api/v1/projects/${project_id}/buildings/${building_id}/xml/project`
                );
              }}
            >
              <T s="Export project" />
            </div>
          </div>
        </div>
      )}
      {!isImported && (
        <form ref={form} className="cl-card">
          <div className="row">
            <div className="col">
              <h4 className="fw-black txt-color-dark-1 mb-4">
                <T s="Group Address Description" />
              </h4>
              <div className="d-flex gap-5">
                <div>
                  <div className="form-check d-flex align-items-center mb-3">
                    <input
                      className="form-check-input s-md"
                      type="checkbox"
                      name="tag"
                      checked={!!building?.knxConfig?.tag}
                      id="tag"
                      onChange={updateKnx}
                    />
                    <label
                      className="form-check-label ms-2 fw-medium"
                      htmlFor="ch-1"
                    >
                      <T s="Tag" />
                    </label>
                  </div>
                  <div className="form-check d-flex align-items-center mb-3">
                    <input
                      className="form-check-input s-md"
                      type="checkbox"
                      name="name"
                      checked={!!building?.knxConfig?.name}
                      id="name"
                      onChange={updateKnx}
                    />
                    <label
                      className="form-check-label ms-2 fw-medium"
                      htmlFor="ch-2"
                    >
                      <T s="Name" />
                    </label>
                  </div>
                </div>
                <div>
                  <div className="form-check d-flex align-items-center mb-3">
                    <input
                      className="form-check-input s-md"
                      type="checkbox"
                      name="description"
                      checked={!!building?.knxConfig?.description}
                      id="description"
                      onChange={updateKnx}
                    />
                    <label
                      className="form-check-label ms-2 fw-medium"
                      htmlFor="ch-3"
                    >
                      <T s="Description" />
                    </label>
                  </div>
                  <div className="form-check d-flex align-items-center mb-3">
                    <input
                      className="form-check-input s-md"
                      type="checkbox"
                      name="object"
                      checked={!!building?.knxConfig?.object}
                      id="object"
                      onChange={updateKnx}
                    />
                    <label
                      className="form-check-label ms-2 fw-medium"
                      htmlFor="ch-4"
                    >
                      <T s="Object" />
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-auto align-self-stretch">
              <div className="col-vert-hr"></div>
            </div>
            <div className="col">
              <h4 className="fw-black txt-color-dark-1 mb-4">
                <T s="Actuators Channels Description" />
              </h4>
              <div className="form-check d-flex align-items-center mb-3">
                <input
                  className="form-check-input s-md"
                  type="checkbox"
                  name="tagActuator"
                  id="tagActuator"
                  checked={!!building?.knxActuatorConfig?.tag}
                  onChange={updateKnxActuator}
                />
                <label
                  className="form-check-label ms-2 fw-medium"
                  htmlFor="cha-1"
                >
                  <T s="Tag" />
                </label>
              </div>
              <div className="form-check d-flex align-items-center mb-3">
                <input
                  className="form-check-input s-md"
                  type="checkbox"
                  name="nameActuator"
                  id="nameActuator"
                  checked={!!building?.knxActuatorConfig?.name}
                  onChange={updateKnxActuator}
                />
                <label
                  className="form-check-label ms-2 fw-medium"
                  htmlFor="cha-2"
                >
                  <T s="Name" />
                </label>
              </div>
            </div>
            <div className="col-auto align-self-stretch">
              <div className="col-vert-hr"></div>
            </div>
            <div className="col">
              <h4 className="fw-black txt-color-dark-1 mb-4">
                <T s="ETS" /> <T s="Version" />
              </h4>
              <div className="mb-3 d-flex flex-column gap-3">
                <div className="d-flex align-items-center">
                  <input
                    style={radioCSS}
                    type="radio"
                    id="ets5-radio"
                    name="ets"
                    value="ets5"
                    onChange={updateKnx}
                    checked={building?.knxConfig?.isEts5}
                  />
                  <label
                    className="form-check-label ms-2 fw-medium"
                    htmlFor="ets6-radio"
                  >
                    ETS 5
                  </label>
                </div>
                <div className="d-flex align-items-center">
                  <input
                    style={radioCSS}
                    type="radio"
                    id="ets6-radio"
                    name="ets"
                    value="ets6"
                    onChange={updateKnx}
                    checked={!building?.knxConfig?.isEts5}
                  />
                  <label
                    className="form-check-label ms-2 fw-medium"
                    htmlFor="ets6-radio"
                  >
                    ETS 6
                  </label>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}
      <div className="mt-5">
        <GroupAddresses toExport={true} />
      </div>
    </section>
  );
}

export default KNX;

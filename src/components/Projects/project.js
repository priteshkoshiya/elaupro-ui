import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadActiveProject } from "../../reducers/active-project";
import { addProjectAPI, updateProjectAPI } from "../../api";
import { toast } from "react-toastify";
import { updateAccount } from "../../reducers/account";
import { usePreloader } from "../Preloader";
import SelectWrapper from "../../libs/select-wrapper";
import { getMembersWithAva } from "./index";
import { useParams } from "react-router";
import ImageAlt from "../Helpers/ImageAlt";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import ProjectSettings from "./ProjectSettings";

function Project({ project_id, contacts = [] }) {
  const [data, setData] = useState({});
  const { projects = [], buildings = [] } = useSelector((s) => s);
  const dispatch = useDispatch();
  const { building_id } = useParams();
  const { showPreloader } = usePreloader();

  // trasnfer a project
  async function onTransferClicked() {
    // jsx to add a line break
    const modalContent = (
      <>
        <div>
          {await t(
            "Are you sure you want to transfert this projet to the customer?",
          )}
        </div>
        <div className="text-secondary mt-3">
          <div>{await t("The customer will become the project owner.")}</div>
          <div>
            {await t(
              "You will not have access to the projet anymore until the customer share it with you.",
            )}
          </div>
        </div>
      </>
    );

    // confirmatino popup
    if (!(await confirmModal(modalContent))) {
      return;
    }

    // try to transfer the project
    const response = await fetch(`/api/v1/projects/${project_id}/transfer`);
    if (!response.ok) {
      const { error } = await response.json();
      toast.error(error);
      return;
    }

    // project has been transferred. Go back to project list.
    window.location.href = "/projects";
  }

  const contactOptions = useMemo(
    () =>
      contacts.map(({ _id: value, fullName: label }) => ({
        value,
        label,
      })),
    [contacts, project_id],
  );
  useEffect(() => {
    if (project_id !== undefined) {
      const project = projects.find(({ _id }) => _id === project_id);
      if (project) {
        setData(project);
        const buildingId =
          !building_id && buildings[0] ? buildings[0]._id : building_id;
        (async () => {
          dispatch(
            loadActiveProject({
              _id: project_id,
              name: project?.name || (await t("No Name")),
              buildingId,
            }),
          );
        })();
      }
    }
  }, [project_id, projects, contactOptions, buildings]);

  const onSave = async () => {
    try {
      showPreloader(true);
      const { data: d, error } =
        project_id === "*"
          ? await addProjectAPI(data)
          : await updateProjectAPI(project_id, data);
      showPreloader(false);
      if (error) {
        return toast.error(error);
      }
      dispatch(updateAccount(d));
      const project = d;
      const buildingId =
        !building_id && buildings[0] ? buildings[0]._id : building_id;
      dispatch(
        loadActiveProject({
          _id: project_id,
          name: project?.name || (await t("No Name")),
          buildingId,
        }),
      );
      if (project_id === "*") {
        toast(await t("New project was created"));
        window.location = `/projects/${d._id}`;
      } else {
        window.location.reload();
      }
    } catch (err) {
      showPreloader(false);
      console.error(err.message);
      return toast.error(err.message);
    }
  };
  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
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
  const { members, membersPlus } = getMembersWithAva(data?.members, 30);

  const [contactPH, setContactPH] = useState("");
  useEffect(() => {
    t("Select contact").then(setContactPH);
  }, []);

  const [project, setProject] = useState(undefined);
  useEffect(
    () => setProject(projects?.find((proj) => proj?._id == project_id)),
    [projects, project_id],
  );

  // project settings variables
  const [disableAutomaticTagCreation, setDisableAutomaticTagCreation] =
    useState(false);
  const [disableAutomaticKnxAddressing, setDisableAutomaticKnxAddressing] =
    useState(false);
  const [disableAutomaticGlobalCommands, setDisableAutomaticGlobalCommands] =
    useState(false);

  // set settings variables once project is loaded
  useEffect(() => {
    if (project) {
      setDisableAutomaticKnxAddressing(
        project?.settings?.disableAutomaticKnxAddressing ?? false,
      );
      setDisableAutomaticTagCreation(
        project?.settings?.disableAutomaticTagCreation ?? false,
      );
      setDisableAutomaticGlobalCommands(
        project?.settings?.disableAutomaticGlobalCommands ?? false,
      );
    }
  }, [project]);

  // if settings variables change - update data edition object
  useEffect(() => {
    const settings = data.settings ?? {};
    settings.disableAutomaticKnxAddressing = disableAutomaticKnxAddressing;
    settings.disableAutomaticTagCreation = disableAutomaticTagCreation;
    settings.disableAutomaticGlobalCommands = disableAutomaticGlobalCommands;
    data.settings = settings;
  }, [
    disableAutomaticKnxAddressing,
    disableAutomaticTagCreation,
    disableAutomaticGlobalCommands,
  ]);

  return (
    <>
      <section className="sec-main sec-profile">
        <h3 className="fw-black mb-4">
          {project_id === "*" ? (
            <T s="Create Project" />
          ) : (
            <T s="Edit Project" />
          )}
        </h3>
        <div className="row">
          <div className="col-xl-8 col-12">
            <div className="cl-card">
              <div className="form-bl">
                <div className="mb-3">
                  <label htmlFor="inp-prname" className="h5 fw-medium mb-1">
                    <T s="Project Name" />
                  </label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    id="inp-prname"
                    onChange={onChangeInput}
                    value={data.name}
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="inp-prdesc" className="h5 fw-medium mb-1">
                    <T s="Project Description" />
                  </label>
                  <textarea
                    name="description"
                    id="inp-prdesc"
                    className="form-control"
                    onChange={onChangeInput}
                    value={data.description}
                  ></textarea>
                </div>
                <div className="mb-3">
                  <label htmlFor="inp-prcustomer" className="h5 fw-medium mb-1">
                    <T s="Customer" />
                  </label>
                  <div className="d-flex justify-content-between">
                    <div style={{ width: "65%" }}>
                      <SelectWrapper
                        classNamePrefix="react-select"
                        className={"react-select"}
                        name="contactId"
                        closeOnSelect={true}
                        isMulti={false}
                        onChange={(contactId) =>
                          setData({
                            ...data,
                            contactId,
                          })
                        }
                        options={contactOptions}
                        placeholder={contactPH}
                        removeSelected={true}
                        simpleValue
                        isClearable={true}
                        initData={data?.contactId}
                      />
                    </div>
                    <button
                      disabled={!data.contactId}
                      onClick={onTransferClicked}
                      style={{ width: "30%" }}
                      className="cl-btn"
                    >
                      <T s="Transfer Project" />
                    </button>
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="inp-prlocation" className="h5 fw-medium mb-1">
                    <T s="Location" />
                  </label>
                  <div className="inp-bl has-icn-s">
                    <input
                      type="text"
                      name="location"
                      className="form-control"
                      id="inp-prlocation"
                      onChange={onChangeInput}
                      value={data.location}
                    />
                    <img
                      src="/assets/images/icons/location.svg"
                      className="icn icn-pos-s"
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="inp-prstatus" className="h5 fw-medium mb-1">
                    <T s="Status" />
                  </label>
                  <select
                    className="form-select"
                    name="status"
                    id="inp-prstatus"
                    onChange={onChangeInput}
                    value={data.status}
                  >
                    <option value="" selected>
                      <T s="Select Status" />
                    </option>
                    <option value="Quote">
                      <T s="Quote" />
                    </option>
                    <option value="Order">
                      <T s="Order" />
                    </option>
                    <option value="Design">
                      <T s="Design" />
                    </option>
                    <option value="Programming">
                      <T s="Programming" />
                    </option>
                    <option value="Installation">
                      <T s="Installation" />
                    </option>
                    <option value="Commissioning">
                      <T s="Commissioning" />
                    </option>
                    <option value="Completed">
                      <T s="Completed" />
                    </option>
                  </select>
                </div>
                <div className="mb-3 d-flex flex-column">
                  <label htmlFor="inp-prstatus" className="h5 fw-medium mb-1">
                    <T s="Members" />
                  </label>
                  <div className="members-list">
                    {members.map(({ ava, FL }, index) => (
                      <ImageAlt key={index} src={ava} alt={FL} />
                    ))}
                    {membersPlus > 0 && (
                      <div className="more-members">+{membersPlus}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {project && (
            <div className="col-xl-4 col-12 mt-xl-0 mt-4">
              <ProjectSettings
                disableAutomaticKnxAddressing={disableAutomaticKnxAddressing}
                setDisableAutomaticKnxAddressing={
                  setDisableAutomaticKnxAddressing
                }
                disableAutomaticTagCreation={disableAutomaticTagCreation}
                setDisableAutomaticTagCreation={setDisableAutomaticTagCreation}
                disableAutomaticGlobalCommands={disableAutomaticGlobalCommands}
                setDisableAutomaticGlobalCommands={
                  setDisableAutomaticGlobalCommands
                }
                imported={project.imported}
              />
            </div>
          )}
        </div>
        <div>
          <button className="cl-btn mt-5" onClick={onSave}>
            <T s="Save" />
          </button>
        </div>
      </section>
    </>
  );
}

export default Project;

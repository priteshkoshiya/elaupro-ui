import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createRoleAPI, deleteRoleAPI, updateRoleAPI } from "../../api";
import { toast } from "react-toastify";
import { addRole, deleteRole, updateRole } from "../../reducers/roles";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

const defaultPermissions = {
  buildings: 0,
  inputs: 0,
  panels: 0,
  knx: 0,
  visualization: 0,
  deviceList: 0,
  deviceTypes: 0,
  categories: 0,
  reports: 0,
  files: 0,
};

function RoleRoles() {
  const [selectedRole, setSelectedRole] = useState();
  const { roles = [] } = useSelector((s) => s);

  const dispatch = useDispatch();
  useEffect(() => {
    if (roles.length > 0 && !selectedRole?._id) {
      setSelectedRole({ ...roles[0], re_password: roles[0].password });
    }
  }, [roles]);
  const addNewRole = async () => {
    try {
      const name = await t("New role");
      const { error, data, message } = await createRoleAPI({
        name,
        permissions: defaultPermissions,
      });
      if (error) {
        return toast.error(message || error);
      } else {
        dispatch(addRole(data));
        setTimeout(() => {
          setSelectedRole(data);
        }, 100);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };
  async function onEditRole(roleId) {
    let role = roles.find(({ _id }) => _id === roleId);
    if (role) {
      setSelectedRole({ ...role });
      return true;
    }
    const nr = await t("New role");
    role = roles.find(({ name }) => name === nr);
    if (role) {
      setSelectedRole(role);
      return true;
    }
    return false;
  }
  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value, checked, type } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      if (name.includes(".")) {
        const [obj, val] = name.split(".");
        const o = selectedRole[obj] || {};

        o[val] = type === "checkbox" ? checked : value;
        setSelectedRole({
          ...selectedRole,
          [obj]: o,
        });
      } else {
        setSelectedRole({
          ...selectedRole,
          [name]: type === "checkbox" ? checked : _value,
        });
      }
    }
  };
  const onSave = async () => {
    let _id = selectedRole._id;

    try {
      const { error, data, message } = await updateRoleAPI(_id, selectedRole);
      if (error) {
        return toast.error(message || error);
      } else {
        dispatch(updateRole(data));
      }
      toast.success("Saved!");
    } catch (err) {
      toast.error(err.message);
    }
  };
  const onDeleteRole = async () => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete current role?"),
      ))
    ) {
      return;
    }
    try {
      const { error, message } = await deleteRoleAPI(selectedRole?._id);
      if (error) {
        return toast.error(message || error);
      } else {
        setSelectedRole({});
        dispatch(deleteRole(selectedRole?._id));
      }
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <>
      <section className="sec-main sec-default">
        <h3 className="fw-black mb-4">
          <T s="Roles" />
        </h3>

        <div className="cl-card card-table">
          <div className="row">
            <div className="col-auto pe-4">
              <nav className="nav-pane s-sm">
                <button
                  className="btn cl-btn s-md has-plus w-100 mb-4"
                  onClick={addNewRole}
                >
                  <T s="Add New Role" />
                </button>
                {roles.map((role) => {
                  return (
                    <button
                      onClick={(e) => onEditRole(role?._id)}
                      key={role?._id}
                      className={`cl-btn c-shaded has-arrow  w-100 mb-2 justify-content-between ${role?._id === selectedRole?._id && "active"}`}
                    >
                      {role?.name}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="col-auto align-self-stretch">
              <div className="col-vert-hr c-light"></div>
            </div>
            {selectedRole && JSON.stringify(selectedRole) !== "{}" && (
              <div className="col ps-5">
                <div>
                  <h4 className="fw-bold txt-color-dark-1 mb-2">
                    <T s="Role name" />
                  </h4>
                  <input
                    className="form-control mb-4"
                    value={selectedRole?.name || ""}
                    name="name"
                    onChange={onChangeInput}
                  />
                  <h4 className="fw-bold txt-color-dark-1 mb-4">Permissions</h4>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlbuild"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Buidlings" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.buildings"
                          value={selectedRole?.permissions?.buildings}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rldevlist"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Devices List" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.deviceList"
                          value={selectedRole?.permissions?.deviceList}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlinpt"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Inputs" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.inputs"
                          value={selectedRole?.permissions?.inputs}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rldevtype"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Devices Types" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.deviceTypes"
                          value={selectedRole?.permissions?.deviceTypes}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlpans"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Panels" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.panels"
                          value={selectedRole?.permissions?.panels}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlcats"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Categories" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.categories"
                          value={selectedRole?.permissions?.categories}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlknx"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="KNX" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.knx"
                          value={selectedRole?.permissions?.knx}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlreps"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Reports" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.reports"
                          value={selectedRole?.permissions?.reports}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlvis"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Visualization" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.visualization"
                          value={selectedRole?.permissions?.visualization}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View only" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-4">
                        <label
                          htmlFor="inp-rlfiles"
                          className="h5 fw-medium mb-2"
                        >
                          <T s="Files" />
                        </label>
                        <select
                          className="form-select"
                          name="permissions.files"
                          value={selectedRole?.permissions?.files}
                          onChange={onChangeInput}
                        >
                          <option value="-1">
                            <T s="None" />
                          </option>
                          <option value="0">
                            <T s="View" />
                          </option>
                          <option value="1">
                            <T s="Edit" />
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="controls mt-5 text-end">
                    <button className="cl-btn c-danger" onClick={onDeleteRole}>
                      <T s="Delete" />
                    </button>
                    <button className="cl-btn has-arrow ms-4" onClick={onSave}>
                      <T s="Save" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default RoleRoles;

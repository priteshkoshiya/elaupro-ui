import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import ReactSelect from "react-select";
import { updateBuilding } from "../../../reducers/buildings";
import { useParams } from "react-router";
import {
  addMobileUserAPI,
  deleteMobileUserAPI,
  updateMobileUserAPI,
} from "../../../api";
import confirmModal from "../../Modals/Confirm";

import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";

function UserList({ rooms = [], users = [], categories = [] }) {
  const { project_id = "*", building_id = "*" } = useParams();
  const [selectedUser, setSelectedUser] = useState({});
  const dispatch = useDispatch();
  const categoriesOptions = useMemo(
    () => categories.map((m) => ({ ...m, label: m.name, value: m._id })),
    [categories],
  );

  const roomsOptions = useMemo(
    () => rooms.map((m) => ({ ...m, label: m.name, value: m._id })),
    [rooms],
  );
  useEffect(() => {
    if (users.length > 0 && !selectedUser?._id) {
      setSelectedUser({ ...users[0], re_password: users[0].password });
    }
  }, [users]);
  const formattedRoomOptions = useMemo(() => {
    if (!selectedUser?.limitToRooms) {
      return [];
    }
    return roomsOptions.filter(({ _id }) =>
      selectedUser?.limitToRooms.includes(_id),
    );
  }, [selectedUser?.limitToRooms]);

  const formattedCategoryOptions = useMemo(() => {
    if (!selectedUser?.limitToCategories) {
      return [];
    }
    return categoriesOptions.filter(({ _id }) =>
      selectedUser?.limitToCategories.includes(_id),
    );
  }, [selectedUser?.limitToCategories]);

  const addNewUser = async () => {
    try {
      const { error, data, message } = await addMobileUserAPI(
        project_id,
        building_id,
        { name: await t("New user") },
      );
      if (error) {
        return toast.error(message || error);
      } else {
        dispatch(updateBuilding(data));
        setTimeout(() => {
          const u =
            data.users.length === 0 ? {} : data.users[data.users.length - 1];
          setSelectedUser(u);
        }, 100);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  async function onEditUser(userId) {
    let user = users.find(({ _id }) => _id === userId);
    if (user) {
      setSelectedUser({ ...user, re_password: user.password });
      return true;
    }
    const userPlaceholder = await t("New user");
    user = users.find(({ name }) => name === userPlaceholder);
    if (user) {
      setSelectedUser(user);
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
        const o = selectedUser[obj] || {};

        o[val] = type === "checkbox" ? checked : value;
        setSelectedUser({
          ...selectedUser,
          [obj]: o,
        });
      } else {
        setSelectedUser({
          ...selectedUser,
          [name]: type === "checkbox" ? checked : _value,
        });
      }
    }
  };
  const onChangeSelect = (key, value) => {
    const values = value.map(({ _id }) => _id);

    setSelectedUser({ ...selectedUser, [key]: values });
  };
  const onSave = async () => {
    const userData = { 
      ...selectedUser, 
      groupPermissionLevel: selectedUser?.groupPermissionLevel || 1 
    };

    if (!userData.password) {
      return toast.error(await t("Please add password!"));
    }
    try {
      const { error, data, message } = await updateMobileUserAPI(
        project_id,
        building_id,
        userData._id,
        userData,
      );
      if (error) {
        return toast.error(message || error);
      } else {
        dispatch(updateBuilding(data));
      }
      toast.success("Saved!");
    } catch (err) {
      toast.error(err.message);
    }
  };
  const onDeleteUser = async () => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete current user?"),
      ))
    ) {
      return;
    }
    try {
      const { error, data, message } = await deleteMobileUserAPI(
        project_id,
        building_id,
        selectedUser?._id,
      );
      if (error) {
        return toast.error(message || error);
      } else {
        setSelectedUser({});
        dispatch(updateBuilding(data));
      }
      toast.success(await t("Deleted!"));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <div className="cl-tab-content">
        <div className="row">
          <div className="col-auto pe-4">
            <nav className="nav-pane s-sm">
              <button
                className="btn cl-btn s-md has-plus w-100 mb-4"
                onClick={addNewUser}
              >
                <T s="Add New User" />
              </button>
              {users.map((user) => {
                return (
                  <button
                    onClick={() => onEditUser(user?._id)}
                    key={user?._id}
                    className={`cl-btn c-shaded has-arrow  w-100 mb-2 justify-content-between ${user?._id === selectedUser?._id && "active"}`}
                  >
                    {user?.name}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="col-auto align-self-stretch">
            <div className="col-vert-hr c-light"></div>
          </div>
          <div className="col ps-5">
            <>
              <input
                id="username"
                style={{ display: "none" }}
                type="text"
                name="fakeusernameremembered"
              />
              <input
                id="password"
                style={{ display: "none" }}
                type="password"
                name="fakepasswordremembered"
              />
              <h4 className="fw-bold txt-color-dark-1 mb-4">
                <T s="Personal Information" />
              </h4>
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <label htmlFor="inp-name" className="h5 fw-medium mb-2">
                      <T s="User Name" />
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      autoComplete={"username"}
                      onChange={onChangeInput}
                      disabled={!selectedUser?._id}
                      value={selectedUser?.name || ""}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <label htmlFor="inp-email" className="h5 fw-medium mb-2">
                      <T s="Email Address" />
                    </label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      onChange={onChangeInput}
                      disabled={!selectedUser?._id}
                      value={selectedUser?.email || ""}
                    />
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-0">
                    <label htmlFor="inp-password" className="h5 fw-medium">
                      <T s="Password" />
                    </label>
                    <div className="inp-bl has-icn-e">
                      <input
                        type="password"
                        disabled={!selectedUser?._id}
                        name="password"
                        className="form-control"
                        autoComplete={"new-password"}
                        onChange={onChangeInput}
                        value={selectedUser.password || ""}
                        id="inp-password"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-0">
                    <label htmlFor="inp-password2" className="h5 fw-medium">
                      <T s="Confirm Password" />
                    </label>
                    <div className="inp-bl has-icn-e">
                      <input
                        type="password"
                        disabled={!selectedUser?._id}
                        name="re_password"
                        className="form-control"
                        autoComplete={"new-password"}
                        onChange={onChangeInput}
                        value={selectedUser.re_password || ""}
                        id="inp-password2"
                        required
                      />
                    </div>
                  </div>
                </div>
                <span
                  className="col-12 text-danger"
                  style={{
                    marginBottom: 10,
                    visibility:
                      selectedUser.password &&
                      selectedUser.password !== selectedUser.re_password
                        ? "visible"
                        : "hidden",
                  }}
                >
                  <T s="Passwords do not match" />
                </span>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <label htmlFor="inp-apptitle" className="h5 fw-medium mb-2">
                      <T s="App Title" />
                    </label>
                    <input
                      type="text"
                      name="appTitle"
                      className="form-control"
                      disabled={!selectedUser?._id}
                      id="inp-apptitle"
                      onChange={onChangeInput}
                      value={selectedUser?.appTitle || ""}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <label htmlFor="inp-perm" className="h5 fw-medium mb-2">
                      <T s="Group Permission Level" />
                    </label>
                    <select
                      className="form-select"
                      name="groupPermissionLevel"
                      id="inp-perm"
                      disabled={!selectedUser?._id}
                      onChange={onChangeInput}
                      value={selectedUser?.groupPermissionLevel || 1}
                    >
                      {[1, 2, 3, 4, 5].map((m) => {
                        return (
                          <option value={m} key={m}>
                            {m === 5 ? "5 (admin)" : m}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </div>
              <h4 className="fw-bold txt-color-dark-1 mb-3">
                <T s="Limit user to specific rooms or categories" />
              </h4>
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-4">
                    <label htmlFor="inp-rooms" className="h5 fw-medium mb-2">
                      <T s="Rooms" />
                    </label>
                    <ReactSelect
                      isDisabled={!selectedUser?._id}
                      options={roomsOptions}
                      value={formattedRoomOptions}
                      isMulti={true}
                      isClearable={true}
                      onChange={(value) =>
                        onChangeSelect("limitToRooms", value)
                      }
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb-4">
                    <label htmlFor="inp-cats" className="h5 fw-medium mb-2">
                      <T s="Categories" />
                    </label>
                    <ReactSelect
                      isDisabled={!selectedUser?._id}
                      options={categoriesOptions}
                      value={formattedCategoryOptions}
                      isMulti={true}
                      isClearable={true}
                      onChange={(value) =>
                        onChangeSelect("limitToCategories", value)
                      }
                    />
                  </div>

                  <div className="controls mt-5 text-end">
                    <button onClick={onDeleteUser} className="cl-btn c-danger">
                      <T s="Delete" />
                    </button>
                    <button
                      type="button"
                      onClick={onSave}
                      className="cl-btn has-arrow ms-4"
                      disabled={
                        !selectedUser?._id ||
                        (selectedUser.password &&
                          selectedUser.password !== selectedUser.re_password)
                      }
                    >
                      <T s="Save" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          </div>
        </div>
      </div>
    </>
  );
}

export default UserList;

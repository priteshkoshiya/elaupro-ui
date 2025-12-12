import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import DeviceRoom from "./device-room";
import { Accordion, Modal } from "react-bootstrap";
import "./accordion.scss";
import ReactSelect from "react-select";
import {
  addDeviceAPI,
  deleteDeviceAPI,
  getProjectAPI,
  updateBuildingAPI,
  updateDeviceAPI,
} from "../../api";
import { toast } from "react-toastify";
import * as _ from "lodash";
import { updateBuilding } from "../../reducers/buildings";
import { usePreloader } from "../Preloader";
import { checkPermission } from "../../permissions/check-permission";
import confirmModal from "../Modals/Confirm";
import { moveDeviceBeforeAPI } from "../../api/device-api";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import { DeviceCategoryButton } from "../common/Buttons/DeviceCategoryButton";

// Helper function to remove accents for search tolerance
function removeAccents(str) {
  if (!str) return "";
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function DevicesList() {
  const { project_id = "*", building_id = "*" } = useParams();
  const {
    buildings = [],
    categories = [],
    widgetTypes = [],
    deviceTypes = [],
  } = useSelector((s) => s);
  const [editDevice, setEditDevice] = useState();
  const [editDevices, setEditDevices] = useState();
  const [isImported, setIsImported] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [areas, setAreas] = useState([]);
  const [editScenes, setEditScenes] = useState();
  const { hash = "" } = useLocation();
  const activeRoom = hash.replace("#", "");
  const [filter, setFilter] = useState({ room: activeRoom });
  const { showPreloader } = usePreloader();
  const building = useMemo(() => {
    if (building_id === "*" && buildings.length > 0) {
      return buildings[0];
    }
    return buildings.find((f) => f._id === building_id) || {};
  }, [buildings, building_id]);

  const devices = useMemo(() => {
    if (!building?.devices) {
      return [];
    }
    const dev = _.cloneDeep(building.devices);
    return dev
      .map((m, index) => {
        if (building.deviceTypeLinked[index]) {
          m.deviceTypeLinked = building.deviceTypeLinked[index];
        }
        return m;
      })
      .filter(({ deletedAt }) => !deletedAt);
  }, [building]);

  const deviceTypesOptions = useMemo(
    () =>
      deviceTypes.map(
        ({
          _id: value,
          name: label,
          widgetType,
          widgetSubtype,
          deviceCategory,
        }) => ({ label, value, widgetType, widgetSubtype, deviceCategory }),
      ),
    [deviceTypes],
  );
  const categoriesOptions = useMemo(
    () => categories.map(({ _id: value, name: label }) => ({ label, value })),
    [categories],
  );
  const widgetsOptions = useMemo(() => {
    return widgetTypes.map((wt) => {
      let w = {};
      w.label = wt.name;
      w.value = wt.id;
      const subtypes = wt?.subtypes || [];
      w.subtypes = subtypes.map(({ id: value, name: label }) => ({
        value,
        label,
      }));
      return w;
    });
  }, [widgetTypes]);
  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value, checked, type } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      setEditDevice({
        ...editDevice,
        [name]: type === "checkbox" ? checked : _value,
      });
    }
  };

  const onChangeDevicesInput = (event, index) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value, checked, type } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      const updatedDevices = [...editDevices.devices];
      updatedDevices[index] = {
        ...updatedDevices[index],
        [name]: type === "checkbox" ? checked : _value,
      };
      setEditDevices({
        ...editDevices,
        devices: updatedDevices,
      });
    }
  };

  const addDeviceToList = () => {
    const deviceType = editDevices.selectedDeviceType;

    // Create new device with same template logic as type selection
    const newDevice = {
      name: '',
      tag: '',
      deviceType: deviceType,
      roomId: editDevices.roomId
    };

    // Apply same logic as single device type change
    if (deviceType?.deviceCategory) {
      newDevice.deviceCategory = categoriesOptions.find(
        ({ value }) => deviceType.deviceCategory === value,
      );
    }
    if (deviceType?.widgetType) {
      newDevice.widgetType =
        widgetsOptions.find(({ value }) => deviceType.widgetType === value) ||
        deviceType.widgetType;
      if (deviceType.widgetSubtype && newDevice.widgetType?.subtypes) {
        newDevice.widgetSubtype =
          newDevice.widgetType.subtypes.find(
            ({ value }) => deviceType.widgetSubtype === value,
          ) || deviceType.widgetSubtype;
      }
    }

    setEditDevices({
      ...editDevices,
      devices: [...editDevices.devices, newDevice],
    });
  };

  const removeDeviceFromList = (index) => {
    const updatedDevices = editDevices.devices.filter((_, i) => i !== index);
    setEditDevices({
      ...editDevices,
      devices: updatedDevices,
    });
  };

  const onChangeMultiDeviceType = (deviceType) => {
    // Create device template with same logic as single device
    const deviceTemplate = {
      deviceType: deviceType
    };

    // Apply same logic as single device type change
    if (deviceType.deviceCategory) {
      deviceTemplate.deviceCategory = categoriesOptions.find(
        ({ value }) => deviceType.deviceCategory === value,
      );
    }
    if (deviceType.widgetType) {
      deviceTemplate.widgetType =
        widgetsOptions.find(({ value }) => deviceType.widgetType === value) ||
        deviceType.widgetType;
      if (deviceType.widgetSubtype && deviceTemplate.widgetType?.subtypes) {
        deviceTemplate.widgetSubtype =
          deviceTemplate.widgetType.subtypes.find(
            ({ value }) => deviceType.widgetSubtype === value,
          ) || deviceType.widgetSubtype;
      }
    }

    // Update all devices with the new type and associated properties
    const updatedDevices = editDevices.devices.map(device => ({
      ...device,
      ...deviceTemplate
    }));

    setEditDevices({
      ...editDevices,
      selectedDeviceType: deviceType,
      devices: updatedDevices,
    });
  };
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const project = await getProjectAPI(project_id);
        if (project.data?.imported !== undefined)
          setIsImported(project.data.imported);
        else
          setIsImported(false);
      } catch (error) {
        console.error("Error fetching project:", error);
      }
    };
    fetchProject();
    if (building_id !== "*") {
      return;
    }

    let b = buildings[0];
    if (b) {
      navigate(`/projects/${project_id}/buildings/${b._id}/devices`);
    }
  }, [buildings, building_id, project_id, navigate]);

  const onSave = async (d) => {
    const isObject = (obj) => typeof obj === "object" && obj !== null;
    const obj = d ? d : { ...editDevice };

    try {
      if (isObject(obj.widgetType)) {
        obj.widgetType = obj.widgetType?.value;
      }
      if (isObject(obj.widgetSubtype)) {
        obj.widgetSubtype = obj.widgetSubtype?.value;
      }
      if (isObject(obj.deviceType)) {
        obj.deviceType = obj.deviceType?.value;
      }
      if (isObject(obj.deviceCategory)) {
        obj.deviceCategory = obj.deviceCategory?.value;
      }

      // see if device type has been changed
      const deviceIndex =
        building?.devices?.findIndex((dev) => dev._id === obj._id) ?? -2;

      const typeBefore = building?.devices?.[deviceIndex]?.deviceType;
      const typeAfter = obj.deviceType;
      const deviceTypeChange = typeBefore !== typeAfter;

      const deviceAfter = building?.devices?.[deviceIndex + 1];

      let device;
      if (deviceTypeChange && obj._id && obj.deviceType) {
        // changed device type - delete then recreate it
        device = await deleteDeviceAPI(project_id, building_id, obj._id);
        if (!device.error) {
          device = await addDeviceAPI(project_id, building_id, obj);
        }
        if (!device.error) {
          // device is now at the end - put it back in place
          device = await moveDeviceBeforeAPI(
            project_id,
            building_id,
            obj?._id,
            deviceAfter?._id,
          );
        }
      } else {
        // just update it (or add it if new)
        device = obj._id
          ? await updateDeviceAPI(project_id, building_id, obj._id, obj)
          : await addDeviceAPI(project_id, building_id, obj);
      }

      if (device.error) {
        toast.error(device.error);
      } else {
        setEditDevice();
        setEditDevices();
        dispatch(updateBuilding(device.data));
      }
    } catch (e) {
      toast.error(e.message);
    }
  };

  const onSaveMultiple = async () => {
    const { devices, roomId } = editDevices;
    if (!devices || devices.length === 0) {
      return;
    }

    try {
      showPreloader(true);
      let latestData = null;

      // Save each device sequentially
      for (const device of devices) {
        if (device.name && typeof device.name === 'string' && device.name.trim() !== '' && device.deviceType) {
          const deviceToSave = { ...device };

          // Handle object types from react-select
          if (typeof deviceToSave.deviceType === "object" && deviceToSave.deviceType !== null) {
            deviceToSave.deviceType = deviceToSave.deviceType?.value;
          }
          if (typeof deviceToSave.deviceCategory === "object" && deviceToSave.deviceCategory !== null) {
            deviceToSave.deviceCategory = deviceToSave.deviceCategory?.value;
          }
          if (typeof deviceToSave.widgetType === "object" && deviceToSave.widgetType !== null) {
            deviceToSave.widgetType = deviceToSave.widgetType?.value;
          }
          if (typeof deviceToSave.widgetSubtype === "object" && deviceToSave.widgetSubtype !== null) {
            deviceToSave.widgetSubtype = deviceToSave.widgetSubtype?.value;
          }

          deviceToSave.roomId = roomId;

          const { error, data } = await addDeviceAPI(project_id, building_id, deviceToSave);
          if (error) {
            showPreloader(false);
            return toast.error(error);
          }
          latestData = data;
        }
      }

      showPreloader(false);
      if (latestData) {
        dispatch(updateBuilding(latestData));
      }
      setEditDevices();
    } catch (e) {
      showPreloader(false);
      toast.error(e.message);
    }
  };

  const onEdit = (d, e) => {
    // Prevent default browser behavior that causes scrolling
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const dev = { ...d };
    if (dev.deviceType) {
      dev.deviceType = deviceTypesOptions.find(
        ({ value }) => dev.deviceType === value,
      );
    }
    if (dev.deviceCategory) {
      dev.deviceCategory = categoriesOptions.find(
        ({ value }) => dev.deviceCategory === value,
      );
    }
    if (dev.widgetType) {
      dev.widgetType =
        widgetsOptions.find(({ value }) => dev.widgetType === value) ||
        dev.widgetType;
      if (dev.widgetSubtype && dev.widgetType.subtypes) {
        dev.widgetSubtype =
          dev.widgetType.subtypes.find(
            ({ value }) => dev.widgetSubtype === value,
          ) || dev.widgetSubtype;
      }
    }
    setEditDevice(dev);
  };

  const onEditMultiple = (d) => {
    // Initialize multi-device modal for a specific room with empty device
    setEditDevices({
      roomId: d.roomId,
      selectedDeviceType: null,
      devices: [{
        name: '',
        tag: '',
        deviceType: null,
        deviceCategory: null,
        widgetType: null,
        widgetSubtype: null,
        roomId: d.roomId
      }]
    });
  };
  const updateSwitchers = ({ target: { name, checked } }, _id) => {
    onSave({ _id, [name]: checked });
  };
  const devicesFormatted = useMemo(() => {
    let dts = _.cloneDeep(devices) || [];
    if (filter.search && filter.search.length > 0) {
      const searchTerm = removeAccents(filter.search.toLowerCase());
      dts = dts.filter(
        (f) =>
          removeAccents(f.name.toLowerCase()).indexOf(searchTerm) > -1 ||
          (f.description &&
            removeAccents(f.description.toLowerCase()).indexOf(searchTerm) > -1) ||
          (f.tag &&
            removeAccents(f.tag.toLowerCase()).indexOf(searchTerm) > -1),
      );
    }

    return dts
      .filter(({ deletedAt }) => !deletedAt)
      .map((dt, index) => {
        dt.deviceCategoryFormatted =
          categories.find((f) => f._id === dt.deviceCategory)?.name ||
          dt.deviceCategory;
        dt.deviceTypeFormatted =
          deviceTypes.find((f) => f.id === dt.deviceType)?.name ||
          dt.deviceType;
        dt.direction = dt.deviceTypeLinked?.channels.reduce(
          (a, c) => (c.channelType !== 2 ? c.channelType : a),
          -1,
        );
        dt.index = index + 1;
        return dt;
      });
  }, [devices, categories, filter]);

  const onDelete = async (device_id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete this device?"),
      ))
    ) {
      return;
    }

    showPreloader(true);
    try {
      const { error, data } = await deleteDeviceAPI(
        project_id,
        building_id,
        device_id,
      );
      showPreloader(false);
      if (error) {
        return toast.error(error);
      }

      setEditDevices();
      dispatch(updateBuilding(data));
    } catch (err) {
      showPreloader(false);
      console.error(err.message);
      return toast.error(err.message);
    }
  };

  const applyFilter = ({ target: { name, value } }) => {
    setFilter({ ...filter, [name]: value });
  };

  const inputRooms = useMemo(() => {
    let building = buildings.find((f) => f._id === building_id);
    if (!building || !building.areas) {
      return [];
    }
    return building.areas.reduce((a, { rooms = [] }) => {
      if (filter.room) {
        let r = rooms.filter((f) => f._id === filter.room);
        return [...a, ...r];
      }
      return [...a, ...rooms];
    }, []);
  }, [buildings, building_id, filter, devices, deviceTypes]);

  useEffect(() => {
    const b = building;
    if (b?.areas) {
      let filtered = [...b.areas];
      if (filter.area && filter.area !== "*") {
        filtered = filtered.filter((f) => f.name === filter.area);
      }
      const dev = devicesFormatted.map(({ roomId }) => roomId);
      if (filter.search && filter.search.length > 0) {
        filtered = filtered.filter(({ rooms = [] }) => {
          return rooms.filter(({ _id }) => dev.indexOf(_id) > -1).length > 0;
        });
      }
      if (filter.room) {
        filtered = filtered.map((m) => {
          if (!m.rooms) {
            return m;
          }
          let rooms = m.rooms.filter((f) => f._id === filter.room);
          return { ...m, rooms };
        });
      }
      setAreas(filtered);
    } else {
      setAreas([]);
    }
  }, [building, filter, devicesFormatted]);
  const onChangeDeviceType = (deviceType) => {
    const dev = { ...editDevice };
    if (deviceType.deviceCategory) {
      dev.deviceCategory = categoriesOptions.find(
        ({ value }) => deviceType.deviceCategory === value,
      );
    }
    if (deviceType.widgetType) {
      dev.widgetType =
        widgetsOptions.find(({ value }) => deviceType.widgetType === value) ||
        dev.widgetType;
      if (deviceType.widgetSubtype && dev.widgetType.subtypes) {
        dev.widgetSubtype =
          dev.widgetType.subtypes.find(
            ({ value }) => deviceType.widgetSubtype === value,
          ) || dev.widgetSubtype;
      }
    }
    setEditDevice({ ...dev, deviceType });
  };
  const roomsOptions = useMemo(
    () => inputRooms.map((m) => ({ ...m, label: m.name, value: m._id })),
    [inputRooms],
  );
  async function onSaveScenes() {
    try {
      const { data, error } = await updateBuildingAPI(project_id, building_id, {
        scenes: editScenes,
      });

      if (error) {
        return toast.error(error);
      }
      dispatch(updateBuilding(data));
      setEditScenes();
      window.location.reload();
    } catch (err) {
      return toast.error(err.message);
    }
  }

  const [roomPH, setRoomPH] = useState("");
  const [searchPH, setSearchPH] = useState("");
  const [deviceNamePH, setDeviceNamePH] = useState("");
  const [deviceDescPH, setDeviceDescPH] = useState("");
  const [deviceTagPH, setDeviceTagPH] = useState("");
  const [removeDeviceTip, setRemoveDeviceTip] = useState("");
  const [addDeviceTip, setAddDeviceTip] = useState("");

  useEffect(() => {
    t("Room Filter").then(setRoomPH);
    t("Search Filter").then(setSearchPH);
    t("Device name").then(setDeviceNamePH);
    t("Device description").then(setDeviceDescPH);
    t("Device tag").then(setDeviceTagPH);
    t("Remove device").then(setRemoveDeviceTip);
    t("Add another device").then(setAddDeviceTip);
  }, []);

  return (
    <>
      <section className="sec-main sec-default">
        <div className="row align-items-center mb-4">
          <div className="col-3 d-flex align-items-center">
            <h3 className="fw-black">
              <span className="">
                <T s="Devices List" />
              </span>
            </h3>
            <div className="cl-collapse bg-transparent border-0">
              <div
                className="cl-collp-head row g-0"
                data-bs-toggle="collapse"
                data-bs-target={`[id^='cl-collp-']`}
                aria-expanded={true}
              >
                <img
                  src="/assets/images/icons/collp-arrow-up.svg"
                  className="cl-collp-arrow"
                  alt="Toggle collapse"
                />
              </div>
            </div>
          </div>

          <div className="col-9 text-end d-flex align-items-center justify-content-end">
            <div className="search-block search-filter ms-0">
              <div className="inp-bl has-icn-s">
                <input
                  type="text"
                  name="search"
                  placeholder={searchPH}
                  onChange={applyFilter}
                  className="form-control search-inp"
                />
                <div className="icn icn-pos-s">
                  <svg
                    width="17"
                    height="18"
                    viewBox="0 0 17 18"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.4375 13.25C10.3715 13.25 12.75 10.8715 12.75 7.9375C12.75 5.00349 10.3715 2.625 7.4375 2.625C4.50349 2.625 2.125 5.00349 2.125 7.9375C2.125 10.8715 4.50349 13.25 7.4375 13.25Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14.8752 15.3749L11.3335 11.8333"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <select
              className="form-select select-filter w-md ms-3"
              name="area"
              onChange={applyFilter}
              style={{ maxWidth: 150 }}
            >
              <option value="*" selected>
                <T s="Select area" />
              </option>
              {building &&
                building.areas &&
                building.areas.map((area) => {
                  return (
                    <option key={area.name} value={area.name}>
                      {area.name}
                    </option>
                  );
                })}
            </select>
            <ReactSelect
              defaultValue={roomsOptions[0]}
              options={roomsOptions}
              placeholder={roomPH}
              isClearable={true}
              onChange={(data) =>
                applyFilter({ target: { name: "room", value: data?.value } })
              }
              className="col-3 w-md ms-3"
              style={{ borderRadius: 10 }}
            />
            <DeviceCategoryButton project_id={project_id} checkPermission={checkPermission} />
            <Link
              to={`/projects/${project_id}/device-types`}
              className="cl-btn c-transp c-dark-3 s-sm ms-3"
              data-permission={"deviceTypes"}
              onClick={checkPermission}
            >
              <svg
                width="22"
                height="18"
                viewBox="0 0 22 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9.16683 15.5375H5.69266C2.6035 15.5375 1.8335 14.7675 1.8335 11.6784V6.17838C1.8335 3.08921 2.6035 2.31921 5.69266 2.31921H15.3452C18.4343 2.31921 19.2043 3.08921 19.2043 6.17838"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.1665 19.6808V15.5375"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M1.8335 11.8708H9.16683"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M6.17822 19.6808H9.16656"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M20.1667 11.7334V16.9675C20.1667 19.14 19.6258 19.6809 17.4533 19.6809H14.1992C12.0267 19.6809 11.4858 19.14 11.4858 16.9675V11.7334C11.4858 9.56085 12.0267 9.02002 14.1992 9.02002H17.4533C19.6258 9.02002 20.1667 9.56085 20.1667 11.7334Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M15.8073 16.7292H15.8155"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Types
            </Link>
            { !isImported && (<button
              className="cl-btn c-transp c-dark-3 s-sm has-pen ms-3"
              onClick={(e) => setEditScenes(building?.scenes || {})}
            >
              <T s="Edit Scenes" />
            </button>)}
          </div>
        </div>
        {areas &&
          areas.map((area, index) => {
            if (!area?.rooms || area.rooms.length === 0) {
              return <></>;
            }
            return (
              <div className="cl-collapse c-transp mb-4" key={`${area._id}`}>
                <div
                  className="cl-collp-head row g-0"
                  data-bs-toggle="collapse"
                  data-bs-target={`#cl-collp-${area._id}`}
                  aria-expanded="true"
                >
                  <div className="col">
                    <h4 className="fw-bold">{area.name}</h4>
                  </div>
                  <div className="col-auto ps-4">
                    <img
                      src="/assets/images/icons/collp-arrow-up.svg"
                      className="cl-collp-arrow"
                      alt="Toggle collapse"
                    />
                  </div>
                </div>
                <div className="collapse show" id={`#cl-collp-${area._id}`}>
                  <div className="cl-collp-body">
                    <Accordion
                      defaultActiveKey={area?.rooms.map((m) => m._id)}
                      alwaysOpen
                    >
                      {area?.rooms &&
                        area.rooms.map((room) => (
                          <DeviceRoom
                            project_id={project_id}
                            scenes={building?.scenes || {}}
                            filter={filter}
                            room={room}
                            key={room._id}
                            updateSwitchers={updateSwitchers}
                            onDelete={onDelete}
                            onEdit={onEdit}
                            onEditMultiple={onEditMultiple}
                            devices={devicesFormatted}
                            building_id={building_id}
                            building={building}
                            imported={isImported}
                          />
                        ))}
                    </Accordion>
                  </div>
                </div>
              </div>
            );
          })}
      </section>

      <Modal
        show={!!editDevice}
        dialogClassName={"modal-dialog-centered"}
        className={"modal-form"}
      >
        <button
          type="button"
          className="cl-btn-close btn-icn"
          onClick={() => setEditDevice()}
          aria-label="Close"
        >
          <img src="/assets/images/icons/modal-close.svg" alt="Close modal" />
        </button>
        <div className="modal-body">
          <h3 className="fw-bold txt-color-dark-1 mb-4">
            <T s="Add/Edit Device" />
          </h3>
          <div className="mb-4">
            <label htmlFor="inp-dvtype" className="h5 fw-medium mb-2">
              <T s="Type" />
            </label>
            <ReactSelect
              name={"deviceType"}
              options={deviceTypesOptions}
              onChange={onChangeDeviceType}
              value={editDevice?.deviceType}
            />
          </div>
          <div className="row mb-4 align-items-center">
            <div className="col-7">
              <div>
                <label htmlFor="inp-dvname" className="h5 fw-medium mb-2">
                  <T s="Device Name" />
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  id="inp-dvname"
                  onChange={onChangeInput}
                  value={editDevice?.name}
                />
              </div>
            </div>
            <div className="col-5">
              <div>
                <label htmlFor="inp-dvtag" className="h5 fw-medium mb-2">
                  <T s="Device Tag" />
                </label>
                <input
                  type="text"
                  name="tag"
                  className="form-control"
                  id="inp-dvtag"
                  onChange={onChangeInput}
                  value={editDevice?.tag}
                />
              </div>
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="inp-dvdesc" className="h5 fw-medium mb-2">
              <T s="Device Description" />
            </label>
            <textarea
              name="description"
              id="inp-dvdesc"
              className="form-control"
              onChange={onChangeInput}
              value={editDevice?.description}
            ></textarea>
          </div>
          {editDevice?.direction === 3 && (
            <>
              <div className="mb-4">
                <label htmlFor="inp-dvcat" className="h5 fw-medium mb-2">
                  Category
                </label>

                <ReactSelect
                  name={"deviceCategory"}
                  options={categoriesOptions}
                  onChange={(deviceCategory) => {
                    setEditDevice({ ...editDevice, deviceCategory });
                  }}
                  isClearable={true}
                  value={editDevice?.deviceCategory}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-dvwidget" className="h5 fw-medium mb-2">
                  <T s="Widget Type" />
                </label>
                <ReactSelect
                  name={"widgetType"}
                  options={widgetsOptions}
                  onChange={(e) => {
                    setEditDevice({
                      ...editDevice,
                      widgetType: e,
                      widgetSubtype: {},
                    });
                  }}
                  isClearable={true}
                  value={editDevice?.widgetType}
                />
              </div>
              {editDevice?.widgetType?.subtypes &&
                editDevice?.widgetType?.subtypes.length > 0 && (
                  <div className="mb-4">
                    <label
                      htmlFor="inp-dvwidgets"
                      className="h5 fw-medium mb-2"
                    >
                      <T s="Widget Subtype" />
                    </label>

                    <ReactSelect
                      name={"widgetSubtype"}
                      options={editDevice?.widgetType?.subtypes}
                      onChange={(e) => {
                        setEditDevice({ ...editDevice, widgetSubtype: e });
                      }}
                      isClearable={true}
                      value={editDevice?.widgetSubtype}
                    />
                  </div>
                )}
            </>
          )}
          <div>
            <button
              disabled={!editDevice?.name || !editDevice?.deviceType}
              className="cl-btn w-100"
              onClick={(e) => onSave()}
            >
              <T s="Save" />
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        show={!!editScenes}
        dialogClassName={"modal-dialog-centered"}
        className={"modal-form"}
      >
        <button
          type="button"
          className="cl-btn-close btn-icn"
          onClick={() => setEditScenes(undefined)}
          aria-label="Close"
        >
          <img src="/assets/images/icons/modal-close.svg" alt="Close modal" />
        </button>
        <div className="modal-body">
          <h3 className="fw-bold txt-color-dark-1 mb-4">
            <T s="Change scenes here" />
          </h3>
          <div className="d-flex flex-column">
            <div className="mb-3 row">
              <label htmlFor="scene1" className="col-sm-2 col-form-label">
                <T s="Scene" /> 1
              </label>
              <div className="col-sm-10">
                <input
                  className="form-control"
                  value={editScenes?.scene1}
                  name="scene1"
                  onChange={({ target: { name, value } }) =>
                    setEditScenes({ ...editScenes, [name]: value })
                  }
                />
              </div>
            </div>
            <div className="mb-3 row">
              <label htmlFor="scene2" className="col-sm-2 col-form-label">
                <T s="Scene" /> 2
              </label>
              <div className="col-sm-10">
                <input
                  className="form-control"
                  value={editScenes?.scene2}
                  name="scene2"
                  onChange={({ target: { name, value } }) =>
                    setEditScenes({ ...editScenes, [name]: value })
                  }
                />
              </div>
            </div>
            <div className="mb-3 row">
              <label htmlFor="scene3" className="col-sm-2 col-form-label">
                <T s="Scene" /> 3
              </label>
              <div className="col-sm-10">
                <input
                  className="form-control"
                  value={editScenes?.scene3}
                  name="scene3"
                  onChange={({ target: { name, value } }) =>
                    setEditScenes({ ...editScenes, [name]: value })
                  }
                />
              </div>
            </div>
            <div className="mb-3 row">
              <label htmlFor="scene4" className="col-sm-2 col-form-label">
                <T s="Scene" /> 4
              </label>
              <div className="col-sm-10">
                <input
                  className="form-control"
                  value={editScenes?.scene4}
                  name="scene4"
                  onChange={({ target: { name, value } }) =>
                    setEditScenes({ ...editScenes, [name]: value })
                  }
                />
              </div>
            </div>
          </div>
          <div>
            <button className="cl-btn w-100" onClick={onSaveScenes}>
              <T s="Save" />
            </button>
          </div>
        </div>
      </Modal>
      {editDevices && (
        <Modal
          show={!!editDevices}
          dialogClassName={"modal-dialog-centered modal-lg"}
          className={"modal-form"}
        >
          <button
            type="button"
            className="cl-btn-close btn-icn"
            onClick={() => setEditDevices()}
            aria-label="Close"
          >
            <img src="/assets/images/icons/modal-close.svg" alt="Close modal" />
          </button>
          <div className="modal-body">
            <h3 className="fw-bold txt-color-dark-1 mb-4">
              <T s="Add Devices" />
            </h3>

            <div className="mb-4">
              <label htmlFor="inp-dvtype-multi" className="h5 fw-medium mb-2">
                <T s="Device Type" />
              </label>
              <ReactSelect
                name={"deviceType"}
                options={deviceTypesOptions}
                onChange={onChangeMultiDeviceType}
                value={editDevices?.selectedDeviceType}
                placeholder="Select device type..."
              />
            </div>

            <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
              {editDevices.devices.map((device, index) => (
                <div key={index} className="border rounded p-3 mb-3 position-relative">
                  {editDevices.devices.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger position-absolute"
                      style={{ top: '10px', right: '10px' }}
                      onClick={() => removeDeviceFromList(index)}
                      title={removeDeviceTip}
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M9 3L3 9M3 3L9 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </button>
                  )}

                  <div className="row" style={{ paddingRight: '50px' }}>
                    <div className="col-8 mb-2">
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={device.name || ''}
                        onChange={(e) => onChangeDevicesInput(e, index)}
                        placeholder={deviceNamePH}
                      />
                    </div>
                    <div className="col-4 mb-2">
                      <input
                        type="text"
                        name="tag"
                        className="form-control"
                        value={device.tag || ''}
                        onChange={(e) => onChangeDevicesInput(e, index)}
                        placeholder={deviceTagPH}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="text-center mb-3">
                <button
                  type="button"
                  className="cl-btn c-transp s-sm has-plus"
                  onClick={addDeviceToList}
                  title={addDeviceTip}
                  disabled={!editDevices?.selectedDeviceType}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="me-2">
                    <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <T s="Add Another Device" />
                </button>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                className="cl-btn flex-fill"
                onClick={onSaveMultiple}
                disabled={!editDevices.devices.some(d => d.name && typeof d.name === 'string' && d.name.trim() !== '' && editDevices?.selectedDeviceType)}
              >
                <T s="Save All Devices" />
              </button>
              <button
                className="cl-btn c-transp flex-fill"
                onClick={() => setEditDevices()}
              >
                <T s="Cancel" />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default DevicesList;

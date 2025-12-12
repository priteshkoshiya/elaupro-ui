import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import DeviceChannels from "./device-channels";
import { useParams } from "react-router";
import {
  addDeviceTypeAPI,
  updateDeviceTypeAPI,
} from "../../api/device-types-api";
import { addDeviceType } from "../../reducers/device-types";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

function DeviceType() {
  const {
    categories = [],
    widgetTypes = [],
    deviceTypes = [],
    channelTypes = [],
  } = useSelector((s) => s);
  const [data, setData] = useState({});
  const { device_type_id = "*", project_id = "*" } = useParams();
  const dataRef = useRef();
  dataRef.current = data;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value, checked, type } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      if (name === "widgetType") {
        data.widgetSubtype = undefined;
      }
      if (name.includes(".")) {
        const [obj, val] = name.split(".");
        const o = data[obj] || {};

        o[val] = type === "checkbox" ? checked : value;
        setData({
          ...data,
          [obj]: o,
        });
      } else {
        setData({
          ...data,
          [name]: type === "checkbox" ? checked : _value,
        });
      }
    }
  };
  const widgetSubTypes = useMemo(() => {
    if (!widgetTypes || !data.widgetType) {
      return [];
    }
    const widget = widgetTypes.find((f) => f.id === data.widgetType);
    if (!widget) {
      return [];
    }
    return widget.subtypes || [];
  }, [widgetTypes, data.widgetType]);

  const onUpdateChannels = (ch) => {
    const channels = ch.map(({ _id, channelFunction, channelType }) => {
      return {
        _id,
        channelFunction: channelFunction?.value,
        channelType: channelType?.value,
      };
    });
    setData({ ...dataRef.current, channels });
  };

  const inputOnly = useMemo(() => {
    const { channels = [] } = dataRef.current;
    let inp = true;
    for (let ch of channels) {
      if (ch?.channelType === 3) {
        inp = false;
      }
    }
    return false;
  }, [dataRef.current]);

  useEffect(() => {
    let deviceType = deviceTypes.find((m) => m._id === device_type_id);
    if (deviceType) {
      setData(deviceType);
    }
  }, [device_type_id, deviceTypes]);

  const saveToServer = async () => {
    try {
      const deviceType =
        device_type_id === "*"
          ? await addDeviceTypeAPI(project_id, data)
          : await updateDeviceTypeAPI(project_id, device_type_id, data);
      if (deviceType.error) {
        console.error(deviceType.error);
      } else {
        toast(await t("Saved!"));
        dispatch(addDeviceType(deviceType.data));
        navigate(`/projects/${project_id}/device-types`);
      }
    } catch (e) {
      console.error(e.message);
    }
  };

  // only show "Category" and "Widget Type" inputs of at least one
  // "Output" channel is present
  const shouldDisplayBottomForm = (data?.channels || [])
    .map(
      (channel) =>
        channelTypes?.find(
          (channelType) => channelType.id == channel.channelType,
        )?.name,
    )
    .includes("Output");

  return (
    <div
      className="modal-dialog modal-dialog-centered mw-100 m-3 mt-1 p-3"
      style={{ backgroundColor: "white", borderRadius: 10 }}
    >
      <div className="modal-content">
        <button
          type="button"
          className="cl-btn-close btn-icn"
          data-bs-dismiss="modal"
          aria-label="Close"
        >
          <img src="/assets/images/icons/modal-close.svg" />
        </button>
        <div className="modal-body">
          <h3 className="fw-bold txt-color-dark-1 mb-4">
            {device_type_id === "*" ? "Add" : "Edit"} <T s="Device Type" />
          </h3>
          <div className="d-flex justify-content-between">
            <div className="d-flex flex-column col">
              <div className="mb-4">
                <label htmlFor="inp-dvname" className="h5 fw-medium mb-2">
                  <T s="Device Name" />
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  id="inp-dvname"
                  value={data?.name}
                  onChange={onChangeInput}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-dvdesc" className="h5 fw-medium mb-2">
                  <T s="Device Description" />
                </label>
                <textarea
                  name="description"
                  id="inp-dvdesc"
                  className="form-control"
                  value={data?.description}
                  onChange={onChangeInput}
                ></textarea>
              </div>
              <div>
                {shouldDisplayBottomForm && (
                  <>
                    <div className={`mb-4 ${inputOnly && "d-none"}`}>
                      <label htmlFor="inp-dvcat" className="h5 fw-medium mb-2">
                        <T s="Category" />
                      </label>
                      <select
                        className="form-select"
                        name="deviceCategory"
                        id="inp-dvcat"
                        value={data?.deviceCategory}
                        onChange={onChangeInput}
                      >
                        <option disabled={true} selected={true}>
                          <T s="Choose category" />
                          ...
                        </option>
                        {categories.map((category) => {
                          return (
                            <option key={category._id} value={category._id}>
                              {category.name}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div className={`mb-4 ${inputOnly && "d-none"}`}>
                      <label
                        htmlFor="inp-dvwidget"
                        className="h5 fw-medium mb-2"
                      >
                        <T s="Widget Type" />
                      </label>
                      <select
                        className="form-select"
                        name="widgetType"
                        id="inp-dvwidget"
                        value={data?.widgetType}
                        onChange={onChangeInput}
                      >
                        <option disabled={true} selected={true}>
                          <T s="Choose widget type" />
                          ...
                        </option>
                        {widgetTypes.map((wt) => {
                          return (
                            <option key={wt.id} value={wt.id}>
                              {wt.name}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </>
                )}
              </div>
              {widgetSubTypes && widgetSubTypes.length > 0 && (
                <div className={`mb-4 ${inputOnly && "d-none"}`}>
                  <label htmlFor="inp-dvwidgets" className="h5 fw-medium mb-2">
                    <T s="Widget Subtype" />
                  </label>
                  <select
                    className="form-select"
                    name="widgetSubtype"
                    id="inp-dvwidgets"
                    value={data?.widgetSubtype}
                    onChange={onChangeInput}
                  >
                    <option disabled={true} selected={!data?.widgetSubtype}>
                      <T s="Choose widget subtype" />
                      ...
                    </option>
                    {widgetSubTypes.map((wt) => {
                      return (
                        <option key={wt.id} value={wt.id}>
                          {wt.name}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}
              <div className="mb-4 d-flex align-items-center">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="panelMounted"
                    value={!!data?.panelMounted}
                    id="ch-1"
                    onChange={onChangeInput}
                  />
                  <label className="form-check-label ms-2" htmlFor="ch-1">
                    <T s="Panel mounted" />
                  </label>
                </div>
              </div>
              <div>
                <button className="cl-btn w-100" onClick={saveToServer}>
                  <T s="Save" />
                </button>
              </div>
            </div>
            <div style={{ width: 25 }}></div>
            <DeviceChannels
              updateChannels={onUpdateChannels}
              channels={data?.channels || []}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeviceType;

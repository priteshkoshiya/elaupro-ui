import React, { useEffect, useMemo, useState } from "react";
import ReactTable from "../../ReactTable";
import objectColumns from "./object-columns";
import { Modal } from "react-bootstrap";
import ReactSelect from "react-select";
import { useSelector } from "react-redux";
import { useParams } from "react-router";

import T from "../../../libs/translate/Component";
import ModbusWidgetObjectModal from "./ModbusWidgetObjectModal";

function WidgetObjects({
  widgetObjects = [],
  widgetDataTypeObjects = [],
  onSaveWidgetObject,
  draggedNode,
  widgetTypeInfo = {},
  currentProtocol = {},
}) {
  const [editObject, setEditObject] = useState();
  const [columns, setColumns] = useState([]);

  // Get building protocols from Redux store
  const { buildings = [] } = useSelector((select) => select);
  const { building_id = "*" } = useParams();
  const building = useMemo(() => {
    return buildings.find((build) => build._id === building_id);
  }, [buildings, building_id]);

  // Widget types that should use simplified object forms
  const simplifiedWidgetTypes = ["WEBVIEW", "CAMERA", "VIDEOPHONE"];

  // Check if current widget type should use simplified form
  const useSimplifiedForm = simplifiedWidgetTypes.includes(widgetTypeInfo?.widget_type);

  // Check if current protocol is Modbus TCP
  const isModbusTCP = currentProtocol?.name === "Modbus TCP";

  useEffect(() => {
    objectColumns({ setEditObject, draggedNode, onSaveWidgetObject, currentProtocol }).then(
      setColumns,
    );
  }, [setEditObject, draggedNode, onSaveWidgetObject, currentProtocol]);

  useEffect(() => {
    if (editObject && editObject.notif_value && 
        (!editObject.notif_value_raw)) {
      setEditObject(prev => ({
        ...prev,
        notif_value_raw: editObject.notif_value
      }));
    }
  }, [editObject?.id, editObject?.notif_value]);

  useEffect(() => {
    if (editObject && editObject.notif) {
      const newObject = { ...editObject };
      let changed = false;
      
      // Parse notification settings if it's a JSON string
      if (typeof editObject.notif === 'string' && editObject.notif.startsWith('{')) {
        try {
          const notifObj = JSON.parse(editObject.notif);
          
          // Set interval from duration if needed
          if (!newObject.notif_interval && notifObj.duration) {
            newObject.notif_interval = notifObj.duration;
            changed = true;
          }
          
          // Make sure notif_value_raw is set
          if (editObject.notif_value && !editObject.notif_value_raw) {
            newObject.notif_value_raw = editObject.notif_value;
            changed = true;
          }
        } catch (err) {
          console.error('Error parsing notification JSON', err);
        }
      }
      
      // Update the object if we made changes
      if (changed) {
        setEditObject(newObject);
      }
    }
  }, [editObject?.id]);

  const onChangeInput = (event) => {
    // new Value of widget
    let newWidget = { ...editObject };

    // autofill units and decimal on data_type change
    if (event.target.name === "data_type") {
      // get all data types
      const allDataTypes = [].concat(...Object.values(widgetDataTypeObjects));
      // find data type data from dropdown value
      const dataTypeData =
        allDataTypes.find((d) => d.value === event.target.value) ?? {};

      // extract units + decimals
      const { units, decimals } = dataTypeData;
      newWidget = {
        ...newWidget,
        units,
        digits: decimals,
      };
    }

    const isInteger = (str) => /^(-)?\d+$/.test(str);
    const { name, value, checked, type } = event.target;

    let _value;
    if (name === "value_out" && value === "") {
      _value = undefined;
    } else if (value === "") {
      _value = "";
    } else if (isInteger(value)) {
      _value = parseInt(value);
    } else {
      _value = value;
    }
    
    if (name !== undefined && value !== undefined) {
      newWidget = {
        ...newWidget,
        [name]: type === "checkbox" ? checked : _value,
      };

      // Reset notification fields when "No" is selected
      if (name === "notif") {
        const notifObj = { type: parseInt(_value) || 0, duration: 0 };
        newWidget.notif = JSON.stringify(notifObj);
        
        if (_value === 0) {
          newWidget.notif_value_raw = "";
          newWidget.notif_interval = "";
          newWidget.notif_value = "";
        }
      }
    }

    // set widget to its new value
    setEditObject(newWidget);
  };

  /**
   * Handles changes to notification-related fields and updates the notification JSON structure
   * @param {Event} e - The change event from the input field
   */
  const handleNotificationFieldChange = (e) => {
    const { name: fieldName, value: fieldValue } = e.target;
    const newWidget = { ...editObject };
    
    newWidget[fieldName] = fieldValue;
    
    // Get the notification type and interval values
    const currentNotifType = fieldName === 'notif' ? 
      parseInt(fieldValue) || 0 : 
      (typeof newWidget.notif === 'string' && newWidget.notif.startsWith('{') ? 
        JSON.parse(newWidget.notif).type : 
        parseInt(newWidget.notif) || 0);
        
    const currentInterval = fieldName === 'notif_interval' ? 
      parseInt(fieldValue) || 0 : 
      parseInt(newWidget.notif_interval) || 0;
    
    // Create a notification object for updating
    const notifObj = { 
      type: currentNotifType, 
      duration: currentInterval 
    };
    
    // Update specific fields based on the changed field
    updateNotificationValues(fieldName, fieldValue, notifObj, newWidget);
    
    // Decide whether to use JSON or simple string format
    if (currentNotifType !== 0 && currentInterval !== 0) {
      // Both type and interval are non-zero, use JSON format
      newWidget.notif = JSON.stringify({ 
        type: currentNotifType, 
        duration: currentInterval 
      });
    } else {
      // Either type is 0 or interval is 0, use simple string format
      newWidget.notif = String(currentNotifType);
      
      // If type is 0, reset all notification fields
      if (currentNotifType === 0) {
        newWidget.notif_value = "";
        newWidget.notif_value_raw = "";
        newWidget.notif_interval = "";
      }
    }
    
    setEditObject(newWidget);
  };

  /**
   * Parses the notification object from JSON or creates a default one
   * @param {Object} widget - The widget object containing notification data
   * @returns {Object} - The parsed notification object
   */
  const parseNotificationObject = (widget) => {
    const defaultNotifObj = { type: 0, duration: 0 };
    
    try {
      if (typeof widget.notif === 'string' && widget.notif.startsWith('{')) {
        return JSON.parse(widget.notif);
      } 
      
      if (widget.notif !== undefined) {
        return { 
          type: parseInt(widget.notif) || 0, 
          duration: widget.notif_interval || 0 
        };
      }
      
      return defaultNotifObj;
    } catch (err) {
      console.error('Error parsing notification JSON', err);
      return { 
        type: parseInt(widget.notif) || 0, 
        duration: widget.notif_interval || 0
      };
    }
  };

  /**
   * Updates notification values based on which field changed
   * @param {string} fieldName - The name of the field that changed
   * @param {string} fieldValue - The new value of the field
   * @param {Object} notifObj - The notification object to update
   * @param {Object} widget - The widget object to update
   */
  const updateNotificationValues = (fieldName, fieldValue, notifObj, widget) => {
    switch (fieldName) {
      case "notif_interval":
        // Convert empty string to 0, otherwise parse as integer
        notifObj.duration = fieldValue === "" ? 0 : (parseInt(fieldValue) || 0);
        break;
        
      case "notif":
        notifObj.type = parseInt(fieldValue) || 0;
        
        if (parseInt(fieldValue) === 0) {
          resetNotificationFields(notifObj, widget);
        }
        break;
        
      case "notif_value_raw":
        widget.notif_value = fieldValue;
        break;
    }
  };

  /**
   * Resets notification fields when notification is turned off
   * @param {Object} notifObj - The notification object to update
   * @param {Object} widget - The widget object to update
   */
  const resetNotificationFields = (notifObj, widget) => {
    notifObj.duration = 0;
    widget.notif_value = "";
    widget.notif_value_raw = "";
    widget.notif_interval = "";
  };

  const handleIntegerKeyPress = (e) => {
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];
    
    const isDigit = /^\d$/.test(e.key);
    const isAllowedKey = allowedKeys.includes(e.key);
    
    if (!isDigit && !isAllowedKey) {
      e.preventDefault();
    }
  };

  const isDisable = (name) => {
    if (!editObject?.permissions) {
      return true;
    }
    return (
      editObject.permissions[name]?.unused ||
      editObject.permissions[name]?.readonly
    );
  };

  // Check if a field should be completely hidden (unused or readonly fields)
  const isHidden = (name) => {
    if (!editObject?.permissions) {
      return false; // Show field if no permissions (fallback)
    }
    return editObject.permissions[name]?.unused || editObject.permissions[name]?.readonly || false;
  };

  const dataTypes = useMemo(() => {
    if (!editObject?.compatible_data_types) {
      return [];
    }
    return editObject.compatible_data_types
      .reduce((a, c) => {
        const arr = widgetDataTypeObjects[c];
        if (arr) {
          return [...a, ...arr];
        } else {
          return a;
        }
      }, [])
      .map(({ value, name }) => ({ value, label: `${value} - ${name}` }));
  }, [editObject, widgetDataTypeObjects]);

  const onSave = async () => {
    onSaveWidgetObject(editObject);
    setEditObject();
  };

  // Render simplified form fields based on widget type
  const renderSimplifiedForm = () => {
    switch (widgetTypeInfo?.widget_type) {
      case "WEBVIEW":
        return (
          <div className="mb-4">
            <label htmlFor="inp-webview-url" className="h5 fw-medium mb-2">
              <T s="URL" />
            </label>
            <input
              type="url"
              name="knx_address"
              className="form-control"
              id="inp-webview-url"
              placeholder="https://example.com"
              value={editObject?.knx_address || ""}
              onChange={onChangeInput}
            />
          </div>
        );
      case "CAMERA":
        return (
          <div className="mb-4">
            <label htmlFor="inp-camera-url" className="h5 fw-medium mb-2">
              <T s="Camera Stream URL" />
            </label>
            <input
              type="url"
              name="knx_address"
              className="form-control"
              id="inp-camera-url"
              placeholder="rtsp://camera-ip:port/stream"
              value={editObject?.knx_address || ""}
              onChange={onChangeInput}
            />
          </div>
        );
      case "VIDEOPHONE":
        return (
          <div className="mb-4">
            <label htmlFor="inp-videophone-address" className="h5 fw-medium mb-2">
              <T s="Videophone Address" />
            </label>
            <input
              type="text"
              name="knx_address"
              className="form-control"
              id="inp-videophone-address"
              placeholder="Device address or IP"
              value={editObject?.knx_address || ""}
              onChange={onChangeInput}
            />
          </div>
        );
      default:
        return null;
    }
  };
  const dataTypeOption = useMemo(() => {
    if (!editObject?.data_type) {
      return {};
    }
    return dataTypes.find(({ value }) => value === editObject?.data_type) || {};
  }, [editObject?.data_type, dataTypes]);
  return (
    <div>
      <ReactTable
        data={widgetObjects.map((o, i) => {
          o.index = o.index ?? i + 1;
          return o;
        })}
        columns={columns}
        style={{ width: "auto", padding: 10 }}
        enableRowHover={true}
        onRowClick={(row) => {
          const isValueVisible =
            row.widget_type === "PUSH BUTTON" &&
            row.widget_sub_type === "VALUE";
          setEditObject({
            ...row,
            isValueVisible: isValueVisible
          });
        }}
      />
      {/* Render Modbus TCP Modal if protocol is Modbus TCP */}
      {editObject && isModbusTCP && (
        <ModbusWidgetObjectModal
          editObject={editObject}
          setEditObject={setEditObject}
          onSaveWidgetObject={onSaveWidgetObject}
          protocols={building?.protocols || []}
          widgetProtocolId={currentProtocol?._id}
          widgetTypeInfo={widgetTypeInfo}
        />
      )}
      {/* Render default modal for other protocols */}
      {editObject && !isModbusTCP && (
        <Modal
          show={editObject}
          dialogClassName={"modal-dialog-centered"}
          className={"modal-form"}
        >
          <button
            type="button"
            className="cl-btn-close btn-icn"
            onClick={() => setEditObject()}
          >
            <img src="/assets/images/icons/modal-close.svg" />
          </button>
          <div className="modal-body">
            <h3 className="fw-bold txt-color-dark-1 mb-4">
              <T s="Edit Object" />
            </h3>
            {useSimplifiedForm ? (
              <>
                <div className="mb-4">
                  <label htmlFor="inp-obname-simple" className="h5 fw-medium mb-2">
                    <T s="Object Name" />
                  </label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    id="inp-obname-simple"
                    value={editObject?.name}
                    disabled={isDisable("name")}
                    onChange={onChangeInput}
                  />
                </div>
                {renderSimplifiedForm()}
                <div>
                  <button className="cl-btn w-100" onClick={onSave}>
                    <T s="Save" />
                  </button>
                </div>
              </>
            ) : (
              <>
              {/* Object Name - Outside sections */}
              <div className="mb-4">
                <label htmlFor="inp-obname" className="h6 fw-medium mb-2">
                  <T s="Object Name" />
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  style={{ backgroundColor: 'white' }}
                  value={editObject?.name}
                  disabled={isDisable("name")}
                  onChange={onChangeInput}
                />
              </div>

              {/* Settings Section */}
              <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <h5 className="fw-bold mb-3">
                  <T s="Settings" />
                </h5>

                {/* Range Values */}
                {(!isHidden("min") || !isHidden("max")) && (
                  <div className="row">
                    {!isHidden("min") && (
                      <div className={isHidden("max") ? "col-md-12" : "col-md-6"}>
                        <div className="mb-3">
                          <label htmlFor="inp-obrmin" className="h6 fw-medium mb-2">
                            <T s="Range - Min" />
                          </label>
                          <input
                            type="text"
                            name="min"
                            className="form-control"
                            style={{ backgroundColor: isDisable("min") ? undefined : 'white' }}
                            value={editObject?.min}
                            disabled={isDisable("min")}
                            onChange={onChangeInput}
                          />
                        </div>
                      </div>
                    )}
                    {!isHidden("max") && (
                      <div className={isHidden("min") ? "col-md-12" : "col-md-6"}>
                        <div className="mb-3">
                          <label htmlFor="inp-obrmax" className="h6 fw-medium mb-2">
                            <T s="Range - Max" />
                          </label>
                          <input
                            type="text"
                            name="max"
                            className="form-control"
                            style={{ backgroundColor: isDisable("max") ? undefined : 'white' }}
                            value={editObject?.max}
                            disabled={isDisable("max")}
                            onChange={onChangeInput}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Range Labels */}
                {(!isHidden("min_label") || !isHidden("max_label")) && (
                  <div className="row">
                    {!isHidden("min_label") && (
                      <div className={isHidden("max_label") ? "col-md-12" : "col-md-6"}>
                        <div className="mb-3">
                          <label htmlFor="inp-oblabmin" className="h6 fw-medium mb-2">
                            <T s="Label - Min" />
                          </label>
                          <input
                            type="text"
                            name="min_label"
                            className="form-control"
                            style={{ backgroundColor: isDisable("min_label") ? undefined : 'white' }}
                            value={editObject?.min_label ?? ""}
                            disabled={isDisable("min_label")}
                            onChange={onChangeInput}
                          />
                        </div>
                      </div>
                    )}
                    {!isHidden("max_label") && (
                      <div className={isHidden("min_label") ? "col-md-12" : "col-md-6"}>
                        <div className="mb-3">
                          <label htmlFor="inp-oblabmax" className="h6 fw-medium mb-2">
                            <T s="Label - Max" />
                          </label>
                          <input
                            type="text"
                            name="max_label"
                            className="form-control"
                            style={{ backgroundColor: isDisable("max_label") ? undefined : 'white' }}
                            value={editObject?.max_label ?? ""}
                            disabled={isDisable("max_label")}
                            onChange={onChangeInput}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Decimal Digits and Units */}
                {(!isHidden("digits") || !isHidden("units")) && (
                  <div className="row">
                    {!isHidden("digits") && (
                      <div className={isHidden("units") ? "col-md-12" : "col-md-6"}>
                        <div className="mb-3">
                          <label htmlFor="inp-obdeci" className="h6 fw-medium mb-2">
                            <T s="Decimal digits" />
                          </label>
                          <input
                            type="text"
                            name="digits"
                            className="form-control"
                            style={{ backgroundColor: isDisable("digits") ? undefined : 'white' }}
                            value={editObject?.digits ?? ""}
                            disabled={isDisable("digits")}
                            onChange={onChangeInput}
                          />
                        </div>
                      </div>
                    )}
                    {!isHidden("units") && (
                      <div className={isHidden("digits") ? "col-md-12" : "col-md-6"}>
                        <div className="mb-3">
                          <label htmlFor="inp-obunits" className="h6 fw-medium mb-2">
                            <T s="Units" />
                          </label>
                          <input
                            type="text"
                            name="units"
                            className="form-control"
                            style={{ backgroundColor: isDisable("units") ? undefined : 'white' }}
                            value={editObject?.units ?? ""}
                            disabled={isDisable("units")}
                            onChange={onChangeInput}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Datatype */}
                <div className="mb-3">
                  <label htmlFor="inp-obdatatype" className="h6 fw-medium mb-2">
                    <T s="Datatype" />
                  </label>
                  {dataTypes.length > 0 && (
                    <ReactSelect
                      value={dataTypeOption}
                      options={dataTypes}
                      onChange={(d) =>
                        onChangeInput({
                          target: {
                            name: "data_type",
                            value: d?.value,
                          },
                        })
                      }
                      disabled={isDisable("data_type")}
                    />
                  )}
                  {dataTypes.length === 0 && (
                    <input
                      type="text"
                      className="form-control"
                      style={{ backgroundColor: 'white' }}
                      value={editObject?.data_type ?? ""}
                      disabled={true}
                    />
                  )}
                </div>

                {/* Address and Value */}
                <div className="row">
                  <div className={editObject?.isValueVisible ? "col-md-6" : "col-md-12"}>
                    <div className="mb-3">
                      <label htmlFor="inp-obaddress" className="h6 fw-medium mb-2">
                        <T s="Address" />
                      </label>
                      <input
                        className="form-control"
                        style={{ backgroundColor: isDisable("communication_address") ? undefined : 'white' }}
                        type="text"
                        name="knx_address"
                        value={editObject?.knx_address}
                        disabled={isDisable("communication_address")}
                        onChange={onChangeInput}
                      />
                    </div>
                  </div>

                  {editObject?.isValueVisible && (
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="inp-pbvalue" className="h6 fw-medium mb-2">
                          <T s="Value" />
                        </label>
                        <input
                          className="form-control"
                          style={{ backgroundColor: isDisable("value_out") ? undefined : 'white' }}
                          type="number"
                          name="value_out"
                          value={editObject?.value_out ?? ""}
                          disabled={isDisable("value_out")}
                          onChange={onChangeInput}
                          onKeyDown={handleIntegerKeyPress}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notifications Section */}
              <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <h5 className="fw-bold mb-3">
                  <T s="Notifications" />
                </h5>

                <div className="row">
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label className="h6 fw-medium mb-2" htmlFor="ob-ch-2">
                        <T s="Type" />
                      </label>
                      <select
                        className="form-select"
                        style={{ backgroundColor: isDisable("notif") ? undefined : 'white' }}
                        name="notif"
                        value={editObject?.notif ?
                          (typeof editObject.notif === 'string' && editObject.notif.startsWith('{') ?
                            JSON.parse(editObject.notif).type :
                            editObject.notif) :
                          0}
                        disabled={isDisable("notif")}
                        onChange={handleNotificationFieldChange}
                      >
                        <option value={0}>
                          <T s="No" />
                        </option>
                        <option value={1}>
                          <T s="Equal" />
                        </option>
                        <option value={2}>
                          <T s="Greater than" />
                        </option>
                        <option value={3}>
                          <T s="Lower than" />
                        </option>
                      </select>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label htmlFor="inp-obnotifval" className="h6 fw-medium mb-2">
                        <T s="Value" />
                      </label>
                      <input
                        type="number"
                        name="notif_value_raw"
                        className="form-control"
                        style={{ backgroundColor: (isDisable("notif_value_raw") ||
                          (typeof editObject?.notif === 'string' && editObject?.notif.startsWith('{') ?
                            JSON.parse(editObject.notif).type === 0 :
                            parseInt(editObject?.notif) === 0)) ? undefined : 'white' }}
                        value={editObject?.notif_value_raw ?? ""}
                        disabled={
                          isDisable("notif_value_raw") ||
                          (typeof editObject?.notif === 'string' && editObject?.notif.startsWith('{') ?
                            JSON.parse(editObject.notif).type === 0 :
                            parseInt(editObject?.notif) === 0)
                        }
                        onChange={handleNotificationFieldChange}
                        onKeyDown={handleIntegerKeyPress}
                      />
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="mb-3">
                      <label htmlFor="inp-obinterval" className="h6 fw-medium mb-2">
                        <T s="Interval (s)" />
                      </label>
                      <input
                        type="number"
                        name="notif_interval"
                        className="form-control"
                        style={{ backgroundColor: (isDisable("notif_interval") ||
                          (typeof editObject?.notif === 'string' && editObject?.notif.startsWith('{') ?
                            JSON.parse(editObject.notif).type === 0 :
                            parseInt(editObject?.notif) === 0)) ? undefined : 'white' }}
                        value={editObject?.notif_interval ?? ""}
                        disabled={
                          isDisable("notif_interval") ||
                          (typeof editObject?.notif === 'string' && editObject?.notif.startsWith('{') ?
                            JSON.parse(editObject.notif).type === 0 :
                            parseInt(editObject?.notif) === 0)
                        }
                        onChange={handleNotificationFieldChange}
                        onKeyDown={handleIntegerKeyPress}
                      />
                    </div>
                  </div>
                </div>

                {/* Log Historical Values */}
                <div className="mb-3">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="ob-ch-1"
                      name="log"
                      checked={!!editObject?.log}
                      disabled={isDisable("log")}
                      onChange={onChangeInput}
                    />
                    <label className="form-check-label ms-2" htmlFor="ob-ch-1">
                      <T s="Log historical values" />
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <button className="cl-btn w-100" onClick={onSave}>
                  <T s="Save" />
                </button>
              </div>
            </>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default WidgetObjects;

import { React, useEffect, useMemo, useState, useRef } from "react";
import WidgetObjects from "./widget-objects";
import { useParams, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import * as _ from "lodash";
import ReactSelect from "react-select";
import {
  addWidgetAPI,
  getDefaultWidgetObjects,
  updateWidgetAPI,
} from "../../../api";
import { getServerServicesAPI, getHomeAssistantEntitiesAPI } from "../../../api/mobile-server-api";
import { toast } from "react-toastify";
import { addBuilding } from "../../../reducers/buildings";
import { useNavigate } from "react-router-dom";
import GroupAddresses from "./GroupAddresses";
import HomeAssistantEntities from "./HomeAssistantEntities";
import { loadServerServices, loadServerConfiguration } from "../../../reducers/serverServices";
import { loadHomeAssistantEntities } from "../../../reducers/homeAssistantEntities";

import T from "../../../libs/translate/Component";
import DeviceCategoryModal from "../../common/Modal/DeviceCategoryModal";
import { addCategory } from "../../../reducers/categories";

function Widget(props) {
  const { widget_id = "*", building_id = "*", project_id } = useParams();
  const [searchParams] = useSearchParams();
  const {
    buildings = [],
    widgetTypes = [],
    deviceTypes = [],
    categories = [],
    widgetDataTypeObjects = [],
    serverServices: allServerServices = {},
    homeAssistantEntities: allHomeAssistantEntities = {},
  } = useSelector((s) => s);
  const building = useMemo(
    () => buildings.find((f) => f._id === building_id),
    [building_id, buildings],
  );

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Track if we've already fetched data for this server to prevent infinite loops
  const hasFetchedRef = useRef(new Set());

  // Get server services for current building from Redux
  const serverServices = useMemo(() => {
    const serverSerialNumber = building?.serverSerialNumber;
    if (!serverSerialNumber) return null;
    return allServerServices[serverSerialNumber]?.services || null;
  }, [building?.serverSerialNumber, allServerServices]);

  // Fetch server data (services and HA entities) if not already in Redux
  useEffect(() => {
    async function fetchServerData() {
      const serverSerialNumber = building?.serverSerialNumber;

      // Skip if no serial number
      if (!serverSerialNumber || !project_id || serverSerialNumber.trim() === '') {
        return;
      }

      // Skip if we've already fetched for this server
      if (hasFetchedRef.current.has(serverSerialNumber)) {
        return;
      }

      // Check if we already have both server services AND Home Assistant entities for this server
      const hasServerServices = allServerServices[serverSerialNumber]?.services;
      const hasHAEntities = allHomeAssistantEntities[serverSerialNumber]?.entities;

      // Only skip if we have both services and entities
      if (hasServerServices && hasHAEntities && hasHAEntities.length > 0) {
        hasFetchedRef.current.add(serverSerialNumber);
        return;
      }

      // Mark as fetching
      hasFetchedRef.current.add(serverSerialNumber);

      try {
        // Fetch server status (which includes configuration and services)
        const response = await getServerServicesAPI(project_id, serverSerialNumber);

        // The /status endpoint returns { status, configuration, services }
        if (response.services) {
          dispatch(loadServerServices(serverSerialNumber, response.services));

          // Check if Home Assistant protocol is enabled in server services
          const haProtocol = response.services?.protocols?.list?.find(
            (p) => p.name === "HOMEASSISTANT" && p.enabled === true
          );

          if (haProtocol) {
            // Find Home Assistant protocol in building protocols to get API token
            const haProtocolConfig = building?.protocols?.find(
              (p) => p.name === "HOME ASSISTANT"
            );

            // If Home Assistant is enabled and has an API token (stored in address field), fetch entities
            if (haProtocolConfig?.address && haProtocolConfig.address.trim() !== '') {
              try {
                const entities = await getHomeAssistantEntitiesAPI(
                  project_id,
                  serverSerialNumber,
                  haProtocolConfig.address
                );

                if (Array.isArray(entities)) {
                  dispatch(loadHomeAssistantEntities(serverSerialNumber, entities));
                }
              } catch (haError) {
                // Silently fail - don't show errors to user
              }
            }
          }
        }

        if (response.configuration) {
          dispatch(loadServerConfiguration(serverSerialNumber, response.configuration));
        }
      } catch (error) {
        // Silently fail - server data not available
      }
    }

    fetchServerData();
  }, [building?.serverSerialNumber, building?.protocols, project_id, dispatch, allServerServices]);

  const [widgetObjects, setWidgetObjects] = useState([]);
  const [reloadObject, setReloadObject] = useState(false);
  const isNew = widget_id === "*";
  const widgetLink = `/projects/${project_id}/buildings/${building_id}/visualization`;
  const rooms = useMemo(() => {
    if (!building) {
      return [];
    }
    if (!building || !building.areas) {
      return [];
    }
    return building.areas.reduce((a, { rooms = [] }) => [...a, ...rooms], []);
  }, [building]);

  const categoriesOptions = useMemo(
    () => categories.map((m) => ({ ...m, label: m.name, value: m._id })),
    [categories],
  );
  const roomsOptions = useMemo(
    () => rooms.map((m) => ({ ...m, label: m.name, value: m._id })),
    [rooms],
  );

  // Filter protocols based on server services
  // HOME ASSISTANT protocol should only be shown if server has HOMEASSISTANT protocol enabled
  const protocolOptions = useMemo(() => {
    if (!building?.protocols) return [];

    const filteredProtocols = building.protocols.filter((protocol) => {
      // Show all protocols except HOME ASSISTANT by default
      if (protocol.name !== "HOME ASSISTANT") {
        return true;
      }

      // For HOME ASSISTANT, check if server has it enabled
      if (!serverServices?.protocols?.list) {
        // If server services not available, hide HOME ASSISTANT
        return false;
      }

      // Check if HOMEASSISTANT protocol exists and is enabled on the server
      const homeAssistantProtocol = serverServices.protocols.list.find(
        (p) => p.name === "HOMEASSISTANT"
      );

      return homeAssistantProtocol && homeAssistantProtocol.enabled === true;
    });

    return filteredProtocols.map((m) => {
      // Show displayName if present, with protocol type in parentheses
      let label = m.name;
      if (m.displayName && m.displayName.trim() !== '') {
        label = `${m.displayName} (${m.name})`;
      }
      return { ...m, label, value: m._id };
    });
  }, [building, serverServices]);

  const [editWidget, setEditWidget] = useState({ visible: true });

  const [isForcedVirtual, setIsForcedVirtual] = useState(false);
  const [hasUnsavedTypeChanges, setHasUnsavedTypeChanges] = useState(false);
  useEffect(() => {
    // get data to see if VIRTUAL protocol should be forced
    const virtualOption = protocolOptions.find((o) => o.name === "VIRTUAL");
    const typesOnlyVirtual = ["CAMERA", "VIDEOPHONE", "WEBVIEW"];
    const currentType = editWidget.widgetTypeFormatted?.label ?? "";

    // new value for isFOrcedVirtual
    const newForcedVirtual =
      typesOnlyVirtual.includes(currentType) && virtualOption;

    // nothing changed - quit
    if (newForcedVirtual === isForcedVirtual) return;

    // set new value of force virtual
    setIsForcedVirtual(newForcedVirtual);

    // not a type that can be virtual and must be virtual - quit
    if (!newForcedVirtual) return;

    // updat eedit widget values
    setEditWidget({
      ...editWidget,
      protocolNameFormatted: virtualOption,
      protocolName: virtualOption?.label,
    });
  }, [protocolOptions, editWidget, isForcedVirtual]);

  useEffect(() => {
    const protNameFormat =
      protocolOptions.length > 0 ? protocolOptions[0] : undefined;
    const newEditWidget = {
      ...editWidget,
      protocolNameFormatted: protNameFormat,
      protocolName: protNameFormat?.label,
    };

    setEditWidget(newEditWidget);
  }, [protocolOptions]);

  // set widget subtype when is undefined
  useEffect(() => {
    if (editWidget.widgetSubtype !== undefined) {
      return;
    }
    const type = editWidget?.widgetTypeFormatted;
    if (!type?.subtypes?.length || type?.subtypes?.length == 0) {
      // No subtypes available - trigger reload immediately
      if (editWidget.widgetType && !reloadObject && (isNew || !editWidget.objects?.length)) {
        setReloadObject(true);
      }
      return;
    }

    setEditWidget({
      ...editWidget,
      widgetSubtype: type.subtypes[0]?.value,
    });
    // Don't trigger reload here - let the subtype onChange handle it
  }, [editWidget]);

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

  useEffect(() => {
    // Handle new widget creation
    if (widget_id === "*") {
      handleNewWidgetCreation();
      return;
    }

    loadExistingWidget();
    
    // Helper functions
    function handleNewWidgetCreation() {
      const storedFilter = localStorage.getItem('widgetFilter');
      if (!storedFilter) return;
      
      const widgetTypeParam = JSON.parse(storedFilter);
      if (!widgetTypeParam || !widgetsOptions.length) return;
      
      const selectedWidgetType = widgetsOptions.find(
        option => option.label === widgetTypeParam
      );
      
      if (!selectedWidgetType) return;

      const hasSubtypes = selectedWidgetType?.subtypes && selectedWidgetType.subtypes.length > 0;

      // Only update widget state if it's different, but always ensure objects are loaded
      const needsWidgetUpdate = editWidget?.widgetTypeFormatted?.label !== selectedWidgetType?.label;
      const needsObjectsLoad = !widgetObjects.length; // Load objects if none exist

      if (needsWidgetUpdate) {
        setEditWidget(prevEditWidget => ({
          ...prevEditWidget,
          widgetTypeFormatted: selectedWidgetType,
          widgetType: selectedWidgetType?.value,
          widgetSubtype: hasSubtypes ? selectedWidgetType.subtypes?.[0]?.value : undefined,
          widgetSubtypeFormatted: hasSubtypes ? selectedWidgetType.subtypes?.[0] : undefined
        }));
      }

      // Always ensure objects are loaded for the selected type/subtype
      if (needsWidgetUpdate || needsObjectsLoad) {
        setReloadObject(true);
      }
    }
    
    function loadExistingWidget() {
      if (!building?.widgets) return;
      
      let widget = building.widgets.find(({ _id }) => _id === widget_id);
      if (!widget) {
        console.warn("Wrong widget");
        return;
      }
      
      widget = formatWidgetWithReferences(widget);
      loadWidgetObjects(widget);
      setEditWidget(widget);
    }
    
    function formatWidgetWithReferences(widget) {
      const formattedWidget = { ...widget };

      formattedWidget.widgetTypeFormatted = findWidgetType(widget.widgetType);
      formattedWidget.widgetSubtypeFormatted = findWidgetSubtype(formattedWidget);
      formattedWidget.deviceCategoryFormatted = findReference(categoriesOptions, widget.deviceCategory);
      formattedWidget.roomFormatted = findReference(roomsOptions, widget.roomId);

      // Use protocol_id if available (new approach), otherwise fall back to protocolName (backward compatibility)
      if (widget.protocol_id) {
        formattedWidget.protocolNameFormatted = findReference(protocolOptions, widget.protocol_id);
      } else {
        formattedWidget.protocolNameFormatted = findReferenceByLabel(protocolOptions, widget.protocolName);
      }

      return formattedWidget;
    }
    
    function findWidgetType(typeId) {
      return widgetsOptions.find(option => option.value === typeId);
    }
    
    function findWidgetSubtype(widget) {
      if (widget.widgetSubtype === undefined || !widget.widgetTypeFormatted?.subtypes) {
        return undefined;
      }
      
      return widget.widgetTypeFormatted.subtypes.find(
        ({ value }) => widget.widgetSubtype === value
      ) || widget.widgetSubtype;
    }
    
    function findReference(options, id) {
      return options.find(option => option.value === id);
    }
    
    function findReferenceByLabel(options, label) {
      return options.find(option => option.label === label);
    }
    
    function loadWidgetObjects(widget) {

      getDefaultWidgetObjects(
        project_id,
        building_id,
        widget.widgetType,
        widget.widgetSubtype
      )
        .then(handleWidgetObjectsResponse(widget))
        .catch(handleWidgetObjectsError(widget));
    }
    
    function handleWidgetObjectsResponse(widget) {
      return ({ error, data }) => {
        if (error) {
          console.error(error);
          setWidgetObjects(widget.objects || []);
          return;
        }
        
        if (!widget.objects || widget.objects.length === 0) {
          const dataRemapped = mapWidgetObjects(data);
          setWidgetObjects(dataRemapped);
        } else {
          const mergedObjects = mergeExistingWithDefaultObjects(widget.objects, data);
          const objectsWithTypeInfo = mergedObjects.map(obj => ({
            ...obj,
            widget_type: widget.widgetTypeFormatted?.label,
            widget_sub_type: widget.widgetSubtypeFormatted?.label
          }));
          setWidgetObjects(objectsWithTypeInfo);
        }
      };
    }
    
    function mapWidgetObjects(data) {
      return data.map((item, index) => ({
        ...item,
        index: index + 1
      }));
    }
    
    function mergeExistingWithDefaultObjects(existingObjects, defaultObjects) {
      const merged = [];
      let index = 0;
      
      for (const obj of existingObjects) {
        index++;
        const objectDefault = defaultObjects.find(item => item.id === obj.id);
        if (!objectDefault) continue;
        
        merged.push({
          index,
          ...obj,
          permissions: objectDefault.permissions,
          compatible_data_types: objectDefault.compatible_data_types
        });
      }
      
      return merged;
    }
    
    function handleWidgetObjectsError(widget) {
      return (err) => {
        console.error(err);
        setWidgetObjects(widget.objects || []);
      };
    }
    
  }, [
    building,
    roomsOptions,
    categoriesOptions,
    widgetsOptions,
    protocolOptions,
    widget_id
  ]);

  useEffect(() => {
    const { _id, widgetType, widgetSubtype } = editWidget;
    if (!reloadObject) {
      return;
    }

    setReloadObject(false);

    if (widgetType) {
      const needsReload = widgetObjects.length === 0 ||
                          widgetObjects[0]?.widget_type !== editWidget?.widgetTypeFormatted?.label ||
                          widgetObjects[0]?.widget_sub_type !== editWidget?.widgetSubtypeFormatted?.label;

      if (!needsReload) {
        return;
      }

      getDefaultWidgetObjects(
        project_id,
        building_id,
        widgetType,
        widgetSubtype,
      )
        .then(({ error, data }) => {
          if (error) {
            setWidgetObjects([]);
            console.error(error);
          } else {
            const mappedData = data.map((obj, index) => ({
              ...obj,
              index: index + 1,
              widget_type: editWidget?.widgetTypeFormatted?.label,
              widget_sub_type: editWidget?.widgetSubtypeFormatted?.label
            }));
            setWidgetObjects(mappedData);
          }
        })
        .catch((err) => {
          setWidgetObjects([]);
          console.error(err);
        });
    } else {
      setWidgetObjects([]);
    }
  }, [reloadObject]);

  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value, checked, type } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      setEditWidget({
        ...editWidget,
        [name]: type === "checkbox" ? checked : _value,
      });
    }
  };
  const onSaveWidget = async (wo, displayToast = true) => {
    try {

      // For simplified widgets, inject the simplified values into objects
      let objectsToSave = wo ?? widgetObjects;
      if (isSimplifiedWidget && objectsToSave.length > 0) {
        const widgetType = editWidget?.widgetTypeFormatted?.label;

        if (widgetType === "VIDEOPHONE" && objectsToSave.length >= 3) {
          // Map videophone fields to the 3 objects
          objectsToSave = objectsToSave.map((obj, index) => {
            switch (index) {
              case 0: // Video Stream URL
                return { ...obj, knx_address: videophoneFields.videoStreamUrl };
              case 1: // Username
                return { ...obj, knx_address: videophoneFields.username };
              case 2: // Password
                return { ...obj, knx_address: videophoneFields.password };
              default:
                return obj;
            }
          });
        } else if (simplifiedObjectValue.trim()) {
          // For WEBVIEW and CAMERA (single field)
          objectsToSave = objectsToSave.map((obj, index) => {
            if (index === 0) {
              return { ...obj, knx_address: simplifiedObjectValue };
            }
            return obj;
          });
        }
      }

      // Ensure VIRTUAL protocol is set for simplified widgets
      const widgetDataToSave = { ...editWidget };
      if (isSimplifiedWidget) {
        const virtualOption = protocolOptions.find((o) => o.name === "VIRTUAL");
        if (virtualOption) {
          widgetDataToSave.protocolName = "VIRTUAL";
          widgetDataToSave.protocolNameFormatted = virtualOption;
        }
      }

      const { data, error } = isNew
        ? await addWidgetAPI(project_id, building_id, {
            ...widgetDataToSave,
            objects: objectsToSave,
          })
        : await updateWidgetAPI(project_id, building_id, widget_id, {
            ...widgetDataToSave,
            objects: objectsToSave,
          });
      if (error) {
        return toast.error(error);
      }
      dispatch(addBuilding(data));

      // Clear unsaved changes flag after successful save
      setHasUnsavedTypeChanges(false);

      if (!isNew && displayToast) {
        toast.success("Widget saved");
      } else if (displayToast) {
        toast.success("Widget created");
        const newWidgetId = data.widgets[data.widgets.length - 1]._id;
        navigate(
          `/projects/${project_id}/buildings/${building_id}/visualization/widgets/${newWidgetId}`,
        );
        // After creating widget, switch to Objects tab if not simplified
        if (!isSimplifiedWidget) {
          setTimeout(() => setActiveTab('objects'), 100);
        }
      }
    } catch (e) {
      return toast.error(e.message);
    }
  };

  // Widget types that should use simplified inline object forms
  const simplifiedWidgetTypes = ["WEBVIEW", "CAMERA", "VIDEOPHONE"];
  const isSimplifiedWidget = simplifiedWidgetTypes.includes(editWidget?.widgetTypeFormatted?.label);

  // Local state for simplified object values to avoid API calls on every keystroke
  const [simplifiedObjectValue, setSimplifiedObjectValue] = useState("");
  const [videophoneFields, setVideophoneFields] = useState({
    videoStreamUrl: "",
    username: "",
    password: ""
  });

  // Initialize simplified object values when widget objects load
  useEffect(() => {
    if (isSimplifiedWidget && widgetObjects.length > 0) {
      const widgetType = editWidget?.widgetTypeFormatted?.label;

      if (widgetType === "VIDEOPHONE" && widgetObjects.length >= 3) {
        // Map the 3 videophone objects to local state
        setVideophoneFields({
          videoStreamUrl: widgetObjects[0]?.knx_address || "",  // Object 1: Video Stream URL
          username: widgetObjects[1]?.knx_address || "",        // Object 2: User
          password: widgetObjects[2]?.knx_address || ""         // Object 3: Password
        });
      } else {
        // For WEBVIEW and CAMERA (single field)
        setSimplifiedObjectValue(widgetObjects[0]?.knx_address || "");
      }
    }
  }, [widgetObjects, isSimplifiedWidget, editWidget?.widgetTypeFormatted?.label]);

  // Handle simplified object field changes (local state only)
  const handleSimplifiedObjectChange = (event) => {
    const { value } = event.target;
    setSimplifiedObjectValue(value);
  };

  // Handle videophone field changes
  const handleVideophoneFieldChange = (fieldName) => (event) => {
    const { value } = event.target;
    setVideophoneFields(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  // For simplified widgets, we just store the value locally
  // The value will be injected into objects when the main "Create/Save Widget" button is pressed
  const handleSimplifiedObjectBlur = () => {
    // Do nothing - simplified widgets save via main save button only
    // This prevents duplicate widget creation
  };

  // Render simplified object field based on widget type
  const renderSimplifiedObjectField = () => {
    const widgetType = editWidget?.widgetTypeFormatted?.label;

    switch (widgetType) {
      case "WEBVIEW":
        return (
          <div className="col-md-6">
            <div className="mb-4">
              <label htmlFor="inp-webview-url" className="h5 fw-medium mb-2">
                <T s="URL" />
              </label>
              <input
                type="url"
                className="form-control"
                id="inp-webview-url"
                placeholder="https://example.com"
                value={simplifiedObjectValue}
                onChange={handleSimplifiedObjectChange}
                onBlur={handleSimplifiedObjectBlur}
              />
            </div>
          </div>
        );
      case "CAMERA":
        return (
          <div className="col-md-6">
            <div className="mb-4">
              <label htmlFor="inp-camera-url" className="h5 fw-medium mb-2">
                <T s="Camera Stream URL" />
              </label>
              <input
                type="url"
                className="form-control"
                id="inp-camera-url"
                placeholder="rtsp://camera-ip:port/stream"
                value={simplifiedObjectValue}
                onChange={handleSimplifiedObjectChange}
                onBlur={handleSimplifiedObjectBlur}
              />
            </div>
          </div>
        );
      case "VIDEOPHONE":
        return (
          <>
            <div className="col-md-4">
              <div className="mb-4">
                <label htmlFor="inp-videophone-stream" className="h5 fw-medium mb-2">
                  <T s="Video Stream URL" />
                </label>
                <input
                  type="url"
                  className="form-control"
                  id="inp-videophone-stream"
                  placeholder="http://192.168.129.244/bha-api/video.cgi"
                  value={videophoneFields.videoStreamUrl}
                  onChange={handleVideophoneFieldChange('videoStreamUrl')}
                  onBlur={handleSimplifiedObjectBlur}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-4">
                <label htmlFor="inp-videophone-username" className="h5 fw-medium mb-2">
                  <T s="Username" />
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="inp-videophone-username"
                  placeholder="Videophone username"
                  value={videophoneFields.username}
                  onChange={handleVideophoneFieldChange('username')}
                  onBlur={handleSimplifiedObjectBlur}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="mb-4">
                <label htmlFor="inp-videophone-password" className="h5 fw-medium mb-2">
                  <T s="Password" />
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="inp-videophone-password"
                  placeholder="Password"
                  value={videophoneFields.password}
                  onChange={handleVideophoneFieldChange('password')}
                  onBlur={handleSimplifiedObjectBlur}
                />
              </div>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  const onSaveWidgetObject = async (widgetObject, displayToast = true) => {
    // Create a new array of widget objects with the updated object
    // Use _id for existing objects (from DB) or id for new objects (from defaults)
    const newWidgetObjects = widgetObjects.map((obj) => {
      // For existing objects saved to DB, compare by _id
      if (obj._id && widgetObject._id) {
        return obj._id === widgetObject._id ? widgetObject : obj;
      }
      // For new objects (from default widget objects), compare by id
      if (obj.id && widgetObject.id) {
        return obj.id === widgetObject.id ? widgetObject : obj;
      }
      // Fallback: keep original object if no match criteria
      return obj;
    });

    // Update the state
    setWidgetObjects(newWidgetObjects);

    // Save the widget with the updated objects, pass the displayToast flag
    await onSaveWidget(newWidgetObjects, displayToast);
  };

  // node dragged from treeView
  const [draggedNode, setDraggedNode] = useState(null);

  const currentProtocol = (editWidget?.protocolNameFormatted ??
    (protocolOptions.length > 0 ? protocolOptions[0] : undefined));
  const isKNX = currentProtocol?.name === "KNX";
  const isHomeAssistant = currentProtocol?.name === "HOME ASSISTANT";

  /**
   * Handle protocol change - resets data_type fields to defaults when switching protocols
   * This prevents KNX DPT values from corrupting Modbus widgets and vice versa
   */
  const handleProtocolChange = async (protocolNameFormatted) => {
    const previousProtocol = editWidget?.protocolNameFormatted?.name;
    const newProtocol = protocolNameFormatted?.name;

    // Update the widget with new protocol
    setEditWidget({
      ...editWidget,
      protocolNameFormatted,
      protocolName: protocolNameFormatted?.name,
      protocol_id: protocolNameFormatted?._id,
    });

    // If protocol actually changed and we have widget objects, reset their data_type to defaults
    if (previousProtocol !== newProtocol && widgetObjects.length > 0 && editWidget?.widgetType) {
      try {
        // Fetch the default widget objects to get original data_type values
        const { error, data: defaultObjects } = await getDefaultWidgetObjects(
          project_id,
          building_id,
          editWidget.widgetType,
          editWidget.widgetSubtype
        );

        if (!error && defaultObjects) {
          // Reset data_type on each widget object to its default value
          const resetWidgetObjects = widgetObjects.map(obj => {
            // Find the matching default object by id
            const defaultObj = defaultObjects.find(d => d.id === obj.id);
            if (defaultObj) {
              return {
                ...obj,
                data_type: defaultObj.data_type, // Reset to default data_type
                // Also clear knx_address when switching protocols as it may have protocol-specific format
                knx_address: ''
              };
            }
            return {
              ...obj,
              data_type: '', // Clear if no default found
              knx_address: ''
            };
          });

          setWidgetObjects(resetWidgetObjects);
        }
      } catch (err) {
        console.error('Error fetching default widget objects for protocol change:', err);
        // On error, just clear the data_type and knx_address to be safe
        const clearedWidgetObjects = widgetObjects.map(obj => ({
          ...obj,
          data_type: '',
          knx_address: ''
        }));
        setWidgetObjects(clearedWidgetObjects);
      }
    }
  };

  // Widget types constants moved earlier to fix hoisting issue

  const handleWidgetTypeChange = (e, triggeredAction) => {
    if (triggeredAction.action === "clear") {
      // Remove from localStorage on clear
      localStorage.removeItem('widgetFilter');
      setEditWidget({
        ...editWidget,
        widgetTypeFormatted: {},
        widgetSubtypeFormatted: {},
        widgetSubtype: undefined,
        widgetType: undefined,
      });
      setReloadObject(true);
      return;
    }
    
    // Only update and reload if the widget type is different from the current one
    if (editWidget?.widgetType !== e?.value) {
      // Update localStorage
      localStorage.setItem('widgetFilter', JSON.stringify(e.label));

      const hasSubtypes = e?.subtypes && e.subtypes.length > 0;

      setEditWidget({
        ...editWidget,
        widgetTypeFormatted: e,
        widgetSubtypeFormatted: hasSubtypes ? e.subtypes[0] : {},
        widgetSubtype: hasSubtypes ? e.subtypes[0]?.value : undefined,
        widgetType: e?.value,
      });

      // Mark as having unsaved changes if this is an existing widget
      if (!isNew) {
        setHasUnsavedTypeChanges(true);
      }

      // Always trigger reload immediately with the selected type and default subtype
      setReloadObject(true);
    }
  };

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [activeTab, setActiveTab] = useState('general');

  return (
    <div className="m-5">
      <div className="row">
        <div
          className="p-4 col-12"
          style={{ backgroundColor: "white", borderRadius: 20 }}
        >
          <div className="modal-content">
            <div className="modal-body">
              <h3 className="fw-bold txt-color-dark-1 mb-4">
                {widget_id === "*" ? <T s="Add" /> : <T s="Edit" />}{" "}
                <T s="Widget" />
              </h3>

              {/* Tab Navigation */}
              <ul className="nav nav-tabs mb-4" role="tablist">
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'general' ? 'active' : ''}`}
                    onClick={() => setActiveTab('general')}
                    type="button"
                  >
                    <i className="fa-light fa-info-circle me-2"></i>
                    <T s="General Info" />
                  </button>
                </li>
                <li className="nav-item" role="presentation">
                  <button
                    className={`nav-link ${activeTab === 'objects' ? 'active' : ''} ${isNew || isSimplifiedWidget ? 'disabled' : ''}`}
                    onClick={() => !isNew && !isSimplifiedWidget && setActiveTab('objects')}
                    type="button"
                    disabled={isNew || isSimplifiedWidget}
                    title={isNew ? "Save the widget first to configure objects" : (isSimplifiedWidget ? "This widget type doesn't require object configuration" : "")}
                  >
                    <i className="fa-light fa-cube me-2"></i>
                    <T s="Objects" />
                    {isNew && <span className="badge bg-secondary ms-2 small">Save first</span>}
                  </button>
                </li>
              </ul>

              {/* Tab Content */}
              <div className="tab-content">{activeTab === 'general' && (
                <div className="tab-pane fade show active"  role="tabpanel">

              {/* Basic Information */}
              <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '12px', border: '1px solid #e0e0e0' }}>
                <h5 className="fw-bold mb-3 txt-color-dark-1">
                  <T s="Basic Information" />
                </h5>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="inp-wgname" className="form-label fw-medium">
                        <T s="Widget Name" /> <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        className="form-control"
                        id="inp-wgname"
                        value={editWidget?.name}
                        onChange={onChangeInput}
                        placeholder="Enter widget name"
                        style={{ backgroundColor: 'white' }}
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="inp-room" className="form-label fw-medium">
                        <T s="Room" /> <span className="text-danger">*</span>
                      </label>
                      <ReactSelect
                        options={roomsOptions}
                        onChange={(roomFormatted) => {
                          setEditWidget({
                            ...editWidget,
                            roomFormatted,
                            roomId: roomFormatted?.value,
                          });
                        }}
                        isClearable={true}
                        value={editWidget?.roomFormatted}
                        placeholder="Select room"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="inp-wgdesc" className="form-label fw-medium">
                        <T s="Widget Description" />
                      </label>
                      <input
                        type="text"
                        name="description"
                        className="form-control"
                        id="inp-wgdesc"
                        value={editWidget?.description}
                        onChange={onChangeInput}
                        placeholder="Optional description"
                        style={{ backgroundColor: 'white' }}
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="inp-cat" className="form-label fw-medium">
                        <T s="Category" /> <span className="text-danger">*</span>
                      </label>
                      <ReactSelect
                        name={"deviceCategory"}
                        options={categoriesOptions}
                        onChange={(deviceCategoryFormatted) => {
                          setEditWidget({
                            ...editWidget,
                            deviceCategoryFormatted,
                            deviceCategory: deviceCategoryFormatted?.value,
                          });
                        }}
                        onInputChange={(inputValue) => {
                          setNewCategoryInput(inputValue);
                        }}
                        onKeyDown={(e) => {
                          if ((e.key === "Enter" || e.key === "Escape") && newCategoryInput && newCategoryInput.trim().length > 0) {
                            if (!categoriesOptions.some(cat =>
                              cat.label.toLowerCase() === newCategoryInput.toLowerCase())) {
                              e.preventDefault();
                              e.stopPropagation();
                              setShowCategoryModal(true);
                            }
                          }
                        }}
                        isClearable={true}
                        value={editWidget?.deviceCategoryFormatted}
                        placeholder="Select category"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-12">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="visible"
                        id="inp-visible"
                        checked={!!editWidget?.visible}
                        onChange={onChangeInput}
                      />
                      <label className="form-check-label ms-2" htmlFor="inp-visible">
                        <T s="Visible" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Widget Configuration */}
              <div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '12px', border: '1px solid #e0e0e0' }}>
                <h5 className="fw-bold mb-3 txt-color-dark-1">
                  <T s="Widget Configuration" />
                </h5>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="inp-wgtype" className="form-label fw-medium">
                        <T s="Widget Type" /> <span className="text-danger">*</span>
                      </label>
                      <ReactSelect
                        name={"widgetType"}
                        options={widgetsOptions}
                        onChange={handleWidgetTypeChange}
                        isClearable={true}
                        value={editWidget?.widgetTypeFormatted}
                        placeholder="Select widget type"
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="inp-wgstype" className="form-label fw-medium">
                        <T s="Widget Sub-Type" />
                      </label>
                      <ReactSelect
                        name={"widgetSubtype"}
                        options={editWidget?.widgetTypeFormatted?.subtypes}
                        onChange={(widgetSubtypeFormatted) => {
                          setEditWidget({
                            ...editWidget,
                            widgetSubtypeFormatted,
                            widgetSubtype: widgetSubtypeFormatted?.value,
                          });

                          // Mark as having unsaved changes if this is an existing widget
                          if (!isNew) {
                            setHasUnsavedTypeChanges(true);
                          }

                          setReloadObject(true);
                        }}
                        isClearable={false}
                        isDisabled={
                          !editWidget?.widgetTypeFormatted?.subtypes ||
                          editWidget?.widgetTypeFormatted?.subtypes.length === 0
                        }
                        value={(() => {
                          // if subtype chosen - return it
                          const subType = editWidget?.widgetSubtypeFormatted;
                          if (
                            subType !== undefined &&
                            JSON.stringify(subType) !== "{}"
                          ) {
                            return subType;
                          }

                          // else - return first available subtype
                          const type = editWidget?.widgetTypeFormatted;
                          if (type?.subtypes?.length > 0) {
                            return type?.subtypes[0];
                          }

                          // should not happen
                          return undefined;
                        })()}
                        placeholder="Select sub-type"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label htmlFor="inp-protocol" className="form-label fw-medium">
                        <T s="Protocol" /> <span className="text-danger">*</span>
                      </label>
                      <ReactSelect
                        options={protocolOptions}
                        onChange={handleProtocolChange}
                        isClearable={false}
                        isDisabled={isForcedVirtual}
                        value={
                          editWidget?.protocolNameFormatted ??
                          (protocolOptions.length > 0
                            ? protocolOptions[0]
                            : undefined)
                        }
                        placeholder="Select protocol"
                      />
                    </div>
                  </div>
                </div>

                {/* Simplified Widget Configuration Fields */}
                {isSimplifiedWidget && (
                  <>
                    <div className="alert alert-info mb-3" style={{ backgroundColor: '#e3f2fd', borderColor: '#90caf9' }}>
                      <i className="fa-light fa-info-circle me-2"></i>
                      <T s="This widget type only requires the following configuration:" />
                    </div>
                    <div className="row">
                      {renderSimplifiedObjectField()}
                    </div>
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="d-flex justify-content-end gap-2">
                <button
                  className="btn btn-secondary px-4"
                  onClick={() => navigate(widgetLink)}
                >
                  <T s="Cancel" />
                </button>
                <button
                  disabled={
                    !editWidget?.name ||
                    !editWidget?.widgetType ||
                    !editWidget?.roomId ||
                    !editWidget?.protocolName ||
                    !editWidget?.deviceCategory
                  }
                  className="cl-btn px-4"
                  onClick={() => onSaveWidget()}
                >
                  {widget_id === "*" ? (
                    <T s="Create Widget" />
                  ) : (
                    <T s="Save Widget" />
                  )}
                </button>
              </div>

              {/* Unsaved Changes Warning - shown in General tab */}
              {!isNew && hasUnsavedTypeChanges && (
                <div className="alert alert-warning mt-4 text-center">
                  <h5 className="fw-bold mb-2">
                    <i className="fa-light fa-exclamation-triangle me-2"></i>
                    <T s="Widget Configuration Changed" />
                  </h5>
                  <p className="mb-0">
                    <T s="Please save the widget to access the objects section." />
                  </p>
                </div>
              )}

              </div>
              )}

              {/* Objects Tab */}
              {activeTab === 'objects' && !isNew && !hasUnsavedTypeChanges && !isSimplifiedWidget && (
                <div className="tab-pane fade show active" role="tabpanel">
                  <div className="mb-3">
                    <p className="text-muted mb-3">
                      <i className="fa-light fa-info-circle me-2"></i>
                      {(isKNX || isHomeAssistant) ? (
                        <T s="Configure the communication objects for this widget. Drag addresses from the panel on the right to assign them." />
                      ) : (
                        <T s="Configure the communication objects for this widget." />
                      )}
                    </p>
                  </div>

                  <div className="row">
                    <div className={(isKNX || isHomeAssistant) ? "col-7 h-full" : "col-12 h-full"}
                      style={{ maxHeight: "55vh", overflowY: "auto" }}
                    >
                      <WidgetObjects
                        draggedNode={draggedNode}
                        widgetObjects={widgetObjects.map(obj => ({
                          ...obj,
                          widget_type: editWidget?.widgetTypeFormatted?.label,
                          widget_sub_type: editWidget?.widgetSubtypeFormatted?.label
                        }))}
                        widgetDataTypeObjects={widgetDataTypeObjects}
                        onSaveWidgetObject={onSaveWidgetObject}
                        currentProtocol={currentProtocol}
                        widgetTypeInfo={{
                          widget_type: editWidget?.widgetTypeFormatted?.label,
                          widget_sub_type: editWidget?.widgetSubtypeFormatted?.label
                        }}
                      />
                    </div>
                    {(isKNX || isHomeAssistant) && (
                      <div
                        className="col-5 h-full"
                        style={{ maxHeight: "55vh", overflowY: "auto" }}
                      >
                        {isKNX && (
                          <GroupAddresses setDraggedNode={setDraggedNode} />
                        )}
                        {isHomeAssistant && (
                          <HomeAssistantEntities setDraggedNode={setDraggedNode} />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              </div>
            </div>
          </div>
        </div>
      </div>
      {showCategoryModal && (
        <DeviceCategoryModal
          category={{ name: newCategoryInput }}
          onClose={() => setShowCategoryModal(false)}
          onSave={(savedCategory) => {

            dispatch(addCategory(savedCategory));

            setShowCategoryModal(false);

            setTimeout(() => {

              const updatedCategories = [...categories, savedCategory].map(m => ({ 
                ...m, 
                label: m.name, 
                value: m._id 
              }));

              const newCategoryOption = updatedCategories.find(
                option => option.value === savedCategory._id
              );
              
              if (newCategoryOption) {
                setEditWidget(prevWidget => ({
                  ...prevWidget,
                  deviceCategoryFormatted: newCategoryOption,
                  deviceCategory: savedCategory._id
                }));
              }
            }, 0);
            
            toast.success("Category created and selected");
          }}
        />
      )}
    </div>
  );
}

export default Widget;

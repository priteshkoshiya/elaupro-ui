import React, { useEffect, useMemo, useRef, useState } from "react";
import * as _ from "lodash";
import { loadPanels } from "../../reducers/panels";
import { useParams } from "react-router";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { panelOutputsColumns } from "./panel-outputs-columns";
import ReactTable from "../ReactTable";
import OutputList from "../Inputs/output-list";
import { toast } from "react-toastify";
import ReactSelect from "react-select";
import { Modal } from "react-bootstrap";
import {
  addPanelDeviceExtAPI,
  deletePanelDeviceExtAPI,
  releaseModuleChannelsAPI,
  reorderPanelDeviceExtAPI,
  updateDeviceTagAPI,
  updatePanelDeviceAPI,
  updatePanelDeviceExtAPI,
} from "../../api";
import { updateBuilding } from "../../reducers/buildings";
import { addDragData } from "../../reducers/dragData";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import DeleteButton from "../common/Buttons/DeleteButton";

// Helper function to remove accents for search tolerance
function removeAccents(str) {
  if (!str) return "";
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function MasterModuleMap({
  masterModule,
  masterExtensions,
  onDragStart,
  onDragExit,
  onDragLive,
  onDropExp,
  onDeleteExt,
  coloredChannels,
  onDrop,
  filterChannels,
  onUnlinkDeviceExt,
  onUpdateDescriptionAndCircuit,
  onDragOver,
  onDragOverExp,
}) {
  const [tableColumns, setTableColumns] = useState({});
  useEffect(() => {
    (async () => {
      const ob = {};
      for (const ext of masterModule?.extensions ?? []) {
        ob[ext._id] = await panelOutputsColumns({
          onUnlinkDevice: (deviceId) => onUnlinkDeviceExt(ext._id, deviceId),
        });
      }
      setTableColumns(ob);
    })();
  }, [masterModule]);

  const extensions = (masterModule?.extensions ?? []).filter(
    (e) => e.extref.type === "Output",
  );

  return extensions.map((ext, ind) => {
    const { description = "" } =
      masterExtensions.find((f) => f.reference === ext.reference) || {};
    const extChannels = filterChannels(ext.channels);
    if (extChannels.length === 0) {
      return <></>;
    }
    return (
      <div key={ext._id}>
        {ind === 0 && (
          <div
            style={{ color: "transparent", height: 10 }}
            onDragOver={onDragOverExp}
            onDragLeave={onDragLive}
            onDrop={(e) => onDropExp(e, ind)}
            className="d-flex justify-content-center align-items-center fw-bold"
          >
            <T s="DROP HERE" />
          </div>
        )}
        <div
          className="cl-collapse mb-4"
          draggable={true}
          onDragStart={onDragStart}
          onDragExit={onDragExit}
          onDragEnd={onDragExit}
          id={ext._id}
        >
          <div
            className="cl-collp-head row g-0"
            data-bs-toggle="collapse"
            data-bs-target={`#cl-collp-${ext._id}`}
            aria-expanded="false"
          >
            <div className="col">
              <div className="row align-items-center">
                <div className="col">
                  <h4 className="fw-bold txt-color-dark-1">
                    <T s="Extension" /> {ind + 1} - {description}
                  </h4>
                </div>
                <div className="col-auto">
                  <h5 className="fw-medium txt-color-dark-4">
                    <T s="Ref" />: {ext.reference}
                  </h5>
                </div>
                <div className="col-auto">
                  <h5 className="fw-medium txt-color-dark-4 d-flex align-items-baseline">
                    <T s="Size" />: {ext?.extref?.size || 0}U
                    <div className="d-flex align-items-center ms-3">
                      <DeleteButton
                        onClick={() => onDeleteExt(ext._id)}
                        className="ms-2"
                      />
                    </div>
                  </h5>
                </div>
              </div>
            </div>
            <div className="col-auto ps-4">
              <img
                src="/assets/images/icons/collp-arrow-up.svg"
                className="cl-collp-arrow"
              />
            </div>
          </div>
          <div className="collapse show" id={`cl-collp-${ext._id}`}>
            <div className="cl-collp-body hr-top">
              <ReactTable
                data={extChannels}
                columns={tableColumns[ext._id] ?? []}
                updateEditableCell={(id, columnName, value) =>
                  onUpdateDescriptionAndCircuit(id, columnName, value, ext._id)
                }
                onDragOver={(e) => onDragOver(e, ext._id)}
                style={{ width: "100%", padding: 0 }}
                colors={coloredChannels[ext._id]}
                onDrop={(a, b) => onDrop(a, b, ext._id)}
              />
            </div>
          </div>
        </div>
        <div
          style={{ color: "transparent", height: 10 }}
          onDragOver={onDragOverExp}
          onDragLeave={onDragLive}
          onDrop={(e) => onDropExp(e, ind + 1)}
          className="d-flex justify-content-center align-items-center fw-bold"
        >
          <T s="DROP HERE" />
        </div>
      </div>
    );
  });
}

function PanelOutputs() {
  const { project_id = "*", building_id = "*", device_id = "*" } = useParams();
  const [editExtension, setEditExtension] = useState();
  const [filter, setFilter] = useState({});
  const channelsRef = useRef([]);
  const [compatibleChannels, setCompatibleChannels] = useState([]);
  const compatibleChannelsRef = useRef();
  compatibleChannelsRef.current = compatibleChannels;

  const {
    dragData,
    buildings = [],
    panelDeviceTemplates = [],
    masterExtensions = [],
    deviceTypes = [],
    panelDevices = [],
    channelTypes = [],
    projects = [],
  } = useSelector((s) => s);

  const [currentProject, setCurrentProject] = useState({});

  useEffect(() => {
    const project = projects.find((project) => project._id == project_id) ?? {};
    setCurrentProject(project);
  }, [projects]);

  const dispatch = useDispatch();
  const building = useMemo(
    () => buildings.find((f) => f._id === building_id),
    [buildings, building_id],
  );

  const devices = useMemo(() => {
    if (!building?.devices) {
      return [];
    }
    const dev = _.cloneDeep(building.devices || []);
    return dev
      .map((m, index) => {
        if (building.deviceTypeLinked[index]) {
          m.deviceTypeLinked = building.deviceTypeLinked[index];
          m.direction = m.deviceTypeLinked?.channels.reduce(
            (a, c) => (c.channelType !== 2 ? c.channelType : a),
            -1,
          );
        }
        return m;
      })
      .filter(({ deletedAt }) => !deletedAt);
  }, [building]);
  const isFreeOutputDevice = ({ _id: deviceId }) => {
    if (!building || !building.panelDevices) {
      return true;
    }
    for (const device of building.panelDevices) {
      if (device.deletedAt) {
        continue;
      }
      if (!device.channels || !Array.isArray(device.channels)) {
        continue;
      }
      for (const { outputDeviceId } of device.channels) {
        if (deviceId === outputDeviceId) {
          return false;
        }
      }
      if (!device.extensions || !Array.isArray(device.extensions)) {
        continue;
      }
      for (const extension of device.extensions) {
        if (!extension.channels || !Array.isArray(extension.channels)) {
          continue;
        }
        for (const { outputDeviceId } of extension.channels) {
          if (deviceId === outputDeviceId) {
            return false;
          }
        }
      }
    }
    return true;
  };
  const outputDevices = useMemo(() => {
    let deviceTypes = _.cloneDeep(devices) || [];
    const outputType = channelTypes.find((f) => f.id === 3);
    if (!outputType) {
      return [];
    }
    return deviceTypes
      .map((deviceType, index) => {
        const outputChannel = deviceType.deviceTypeLinked?.channels.find(
          (f) => f.channelType === 3,
        );
        // Convert the type from Channel Function
        if (outputChannel && outputChannel.channelFunction) {
          deviceType.functionFormatted = outputType.functions.find(
            (f) => f.id === outputChannel.channelFunction,);
          deviceType.functionName = deviceType.functionFormatted.name;
        }

        deviceType.color = deviceType.deviceTypeLinked?.channels.reduce(
          (a, c) => (c.channelType !== 2 ? c.channelType : a), -1,);

        deviceType.outputChannel = outputChannel;

        return deviceType;
      }).filter((f) => f.direction === 3);
  }, [devices, deviceTypes, channelTypes]);
  const rooms = useMemo(() => {
    if (!building || !building.areas) {
      return [];
    }
    return building.areas.reduce((a, { rooms = [] }) => [...a, ...rooms], []);
  }, [building]);

  const channels = useMemo(() => {
    if (building && building.panelDevices) {
      let act = _.cloneDeep(building.panelDevices) || [];
      let actuator = act
        .filter(({ deletedAt }) => !deletedAt)
        .find((f) => f._id === device_id);
      if (!actuator) {
        return [];
      }
      const ch = actuator.channels || [];
      return ch.map((channel) => {
        const od = outputDevices.find((f) => f._id === channel.outputDeviceId);
        if (!od || !od.functionFormatted) {
          return channel;
        }
        if (!od) {
          return channel;
        }
        let room = rooms.find(({ _id }) => od?.roomId === _id) || {};
        channel.description = room?.name + " - " + od?.name;
        channel.tag = od?.tag;
        channel.functionName = od?.functionName;
        return channel;
      });
    }
    return [];
  }, [building, outputDevices, rooms]);

  channelsRef.current = channels;
  const [draggingDeviceId, setDraggingDeviceId] = useState();

  const masterModule = useMemo(() => {
    if (!building) {
      return;
    }
    let act =
      _.cloneDeep(
        building.panelDevices.filter(({ deletedAt }) => !deletedAt),
      ) || [];
    const dev = act.find((f) => f._id === device_id) || { extensions: [] };

    dev.channels.forEach((channel) => {
      const od = outputDevices.find((f) => f._id === channel.outputDeviceId);
      if (!od || !od.functionFormatted) {
        return channel;
      }
      if (!od) {
        return channel;
      }
      let room = rooms.find(({ _id }) => od?.roomId === _id) || {};
      channel.description = room?.name + " - " + od?.name;
      channel.tag = od?.tag;
      channel.functionName = od?.functionName;
      channel.numberOfChannels = od?.numberOfChannels;
      channel.group = od?.group;
      channel.size = od?.size;
      channel.extensions = od?.extensions;
      return channel;
    });

    dev.extensions.forEach((ext) => {
      ext.channels.forEach((channel) => {
        const od = outputDevices.find((f) => f._id === channel.outputDeviceId);
        if (!od || !od.functionFormatted) {
          return channel;
        }
        if (!od) {
          return channel;
        }
        let room = rooms.find(({ _id }) => od?.roomId === _id) || {};
        channel.description = room?.name + " - " + od?.name;
        channel.tag = od?.tag;
        channel.functionName = od?.functionName;
        return channel;
      });
    });
    return dev;
  }, [
    device_id,
    panelDevices,
    building,
    outputDevices,
    rooms,
    panelDeviceTemplates,
  ]);

  const freeUnits = useMemo(() => {
    if (!building?.panelDevices) {
      return {
        error: "Data error",
      };
    }

    //Calculating units of panel modules
    const panelModules = building.panelDevices.filter(
      (f) => f.panelId === masterModule?.panelId,
    );
    const panelUnits =
      (masterModule?.panel?.rows || 0) * (masterModule?.panel?.units || 0);
    const r = {
      freeUnitsOnPanel: panelUnits,
      freeUnitsInRow: 0,
      extensionsCount: 0,
      switch10AChannels: 8,
      error: "",
    };
    const {
      extSize = 0,
      extCount = 0,
      switch10groupChannelsCount = 0,
    } = masterModule;
    r.switch10AChannels += switch10groupChannelsCount;
    r.extensionsCount = extCount;

    r.freeUnitsOnPanel = panelModules.reduce((a, c) => {
      a -= (c?.formatted?.size || 0) + c?.extSize || 0;
      return a;
    }, panelUnits);

    if (editExtension) {
      r.extensionsCount += editExtension?.extensions || 1;
      r.freeUnitsOnPanel -= editExtension?.size || 0;
      if (editExtension?.group === "switch10A") {
        r.switch10AChannels += editExtension?.numberOfChannels || 100;
      }
    }
    const unitsInRow = masterModule?.panel?.units || 0;
    r.freeUnitsInRow =
      unitsInRow -
      (masterModule?.extSize || 0) -
      (masterModule?.formatted?.size || 0) -
      (editExtension?.size || 0);
    if (r.freeUnitsOnPanel < 0) {
      r.error = `No free units on panel ${panelUnits - r.freeUnitsOnPanel}/${panelUnits}`;
    }
    if (r.freeUnitsInRow < 0) {
      r.error = `No free units in row ${unitsInRow - r.freeUnitsInRow}/${unitsInRow}`;
    }
    if (r.extensionsCount > 8) {
      r.error = `Extension count ${r.extensionsCount}/8`;
    }
    if (r.switch10AChannels > 40) {
      r.error = `Switch 10A channels count ${r.switch10AChannels}/40`;
    }
    return r;
  }, [masterModule, building, editExtension]);

  const coloredChannels = useMemo(() => {
    const outputDeviceId = dragData;
    if (!outputDeviceId || !masterModule) {
      return {};
    }
    const od = outputDevices.find((f) => f._id === outputDeviceId);

    if (!od || !od.functionFormatted) {
      return {};
    }

    const { nbrOfChannel = 1000, color } = od.functionFormatted;
    const data = { outputDeviceId };

    data.functionId = od?.functionFormatted?.id;
    const master = getCompatibleChannels({ data, nbrOfChannel, color });
    const res = { master };
    for (const { _id: extId } of masterModule.extensions) {
      res[extId] = getCompatibleChannels({ extId, data, nbrOfChannel, color });
    }

    return res;
  }, [dragData, masterModule]);
  const masterExtensionsOptions = useMemo(() => {
    return masterExtensions
      .filter((m) => m.active === true)
      .map((m) => ({
        ...m,
        label: `${m.reference} ${m.description}`,
        value: m.reference,
      }));
  }, [masterExtensions]);

  function getFreeChannels({ channels, nbrOfChannel, channelId, functionId }) {
    let startPositions = channels.map((d, ind) => ind + 1);
    switch (functionId) {
      case 5:
      case 6:
      case 21:
        startPositions = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23];
        break;
      case 16:
      case 17:
      case 19:
      case 20:
        startPositions = [1, 5];
        break;
      default:
        break;
    }
    for (let startPosition of startPositions) {
      let free = 0;
      let includesPointedChannel = false;
      for (let j = 0; j < nbrOfChannel; j++) {
        if (!channels[startPosition - 1 + j]) {
          break;
        }
        if (!channels[startPosition - 1 + j].outputDeviceId) {
          free++;
        }
        if (channels[startPosition - 1 + j]._id === channelId) {
          includesPointedChannel = true;
        }
      }
      if (free === nbrOfChannel && includesPointedChannel) {
        return startPosition - 1;
      }
    }
    return -1;
  }

  async function saveExtChannels({
    channelId,
    data,
    nbrOfChannel,
    extId,
    functionId,
  }) {
    if (!masterModule.extensions) {
      masterModule.extensions = [];
    }
    const index = masterModule.extensions.map(({ _id }) => _id).indexOf(extId);
    if (index === -1) {
      return false;
    }

    const { channels = [] } = masterModule.extensions[index];

    const startChannel = getFreeChannels({
      channels,
      nbrOfChannel,
      channelId,
      functionId,
    });
    if (startChannel < 0) {
      toast(await t("All channels are busy!"));
      return false;
    }

    let _channels = [...channels];
    for (let i = startChannel; i < nbrOfChannel + startChannel; i++) {
      masterModule.extensions[index].channels[i] = { ..._channels[i], ...data };
    }
    try {
      const { data, error } = await updatePanelDeviceExtAPI(
        project_id,
        building_id,
        device_id,
        extId,
        masterModule.extensions[index],
      );

      if (error) {
        toast.error(error);
        return false;
      } else {
        dispatch(updateBuilding(data));
      }
    } catch (e) {
      toast.error(e.message);
      return false;
    }
    return true;
  }

  const saveChannels = async ({
    channelId,
    data,
    nbrOfChannel,
    functionId,
  }) => {
    const startChannel = getFreeChannels({
      channels,
      nbrOfChannel,
      channelId,
      functionId,
    });
    if (startChannel < 0) {
      toast("All channels are busy!");
      return false;
    }

    let _channels = [...channels];

    for (let i = startChannel; i < nbrOfChannel + startChannel; i++) {
      _channels[i] = { ..._channels[i], ...data };
    }

    try {
      const { data, error } = await updatePanelDeviceAPI(
        project_id,
        building_id,
        device_id,
        { channels: _channels },
      );

      if (error) {
        toast.error(error);
        return false;
      } else {
        dispatch(updateBuilding(data));
      }
    } catch (e) {
      toast.error(e.message);
      return false;
    }
    return true;
  };

  const onDrop = async ({ dataTransfer }, channelId, extId) => {
    const outputDeviceId = dataTransfer
      ? JSON.parse(dataTransfer.getData("application/json")).id
      : undefined;
    const od = outputDevices.find((f) => f._id === outputDeviceId);
    setCompatibleChannels([]);
    if (!od || !od.functionFormatted) {
      return;
    }
    setDraggingDeviceId();

    const { nbrOfChannel = 1000 } = od.functionFormatted;
    const data = { outputDeviceId };

    let room = rooms.find(({ _id }) => od?.roomId === _id) || {};
    data.description = room?.name + " - " + od?.name;
    data.tag = od?.tag;
    data.functionName = od?.functionName;
    data.functionId = od?.functionFormatted?.id;

    // quick fix for on drop on master actuator
    if (channelId === extId?._id) {
      extId = undefined;
    }

    //Check for capatibility
    if (extId) {
      if (!masterModule.extensions) {
        return;
      }
      const ext = masterModule.extensions.find(({ _id }) => {
        return _id === extId;
      });
      if (!ext) {
        return false;
      }
      let ind = masterExtensions.map((m) => m.reference).indexOf(ext.reference);
      if (ind > -1) {
        ext.formatted = { ...masterExtensions[ind] };
      }
      let f = ext?.formatted?.compatibleFunctions;
      if (!f) {
        return;
      }
      if (f.indexOf(data.functionId) === -1) {
        toast.error(await t("Extension not compatible with this device!"));
        return;
      }
    } else {
      let f = masterModule?.formatted?.compatibleFunctions;
      if (!f) {
        return;
      }
      if (f.indexOf(data.functionId) === -1) {
        toast.error(await t("Actuator not compatible with this device!"));
        return;
      }
    }

    let result = extId
      ? await saveExtChannels({
        outputDeviceId,
        channelId,
        data,
        nbrOfChannel,
        extId,
        functionId: data.functionId,
      })
      : await saveChannels({
        outputDeviceId,
        channelId,
        data,
        nbrOfChannel,
        functionId: data.functionId,
      });

    if (!result) {
      return;
    }

    try {
      // skip automatic tag creation if set in project settings
      if (currentProject?.settings?.disableAutomaticTagCreation) {
        return;
      }

      // automatic tag creation
      const { error, data } = await updateDeviceTagAPI(
        project_id,
        building_id,
        outputDeviceId,
        {
          tagPrefix: od?.functionFormatted?.tagsPrefix,
          buildingId: building_id,
        },
      );

      if (error) {
        return console.error(error);
      } else {
        dispatch(updateBuilding(data));
      }
    } catch (e) {
      console.error(e.message);
    }
  };

  const onUnlinkDevice = async (outputDeviceId) => {
    try {
      const { error, data } = await releaseModuleChannelsAPI(
        project_id,
        building_id,
        device_id,
        "*",
        outputDeviceId,
      );
      if (error) {
        return console.error(error);
      } else {
        dispatch(updateBuilding(data));
      }
    } catch (e) {
      console.error(e.message);
    }
  };
  const onUnlinkDeviceExt = async (extId, outputDeviceId) => {
    const ext = masterModule.extensions.find(({ _id }) => _id === extId);
    if (!ext) {
      return;
    }
    try {
      const { error, data } = await releaseModuleChannelsAPI(
        project_id,
        building_id,
        device_id,
        extId,
        outputDeviceId,
      );
      if (error) {
        return console.error(error);
      } else {
        dispatch(updateBuilding(data));
      }
    } catch (e) {
      console.error(e.message);
    }
  };

  useEffect(() => {
    if (building && building.panels) {
      let pan = _.cloneDeep(building.panels) || [];
      dispatch(loadPanels(pan));
    }
  }, [building]);

  const [columns, setColumns] = useState([]);
  useEffect(() => {
    panelOutputsColumns({ onUnlinkDevice }).then(setColumns);
  }, []);

  const onSaveExtension = async () => {
    if (freeUnits.error) {
      toast.error(freeUnits.error);
      return;
    }
    editExtension.channels = editExtension.channelsName
      .split(",")
      .map((name) => ({ name }));
    try {
      const { data, error } = !editExtension._id
        ? await addPanelDeviceExtAPI(
          project_id,
          building_id,
          device_id,
          editExtension,
        )
        : await updatePanelDeviceExtAPI(
          project_id,
          building_id,
          device_id,
          data._id,
          editExtension,
        );

      if (error) {
        toast.error(error);
      } else {
        dispatch(updateBuilding(data));
      }
      setEditExtension();
    } catch (e) {
      toast.error(e.message);
    }
  };
  const onDeleteExt = async (_id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete this extension?"),
      ))
    ) {
      return;
    }
    try {
      const { data, error } = await deletePanelDeviceExtAPI(
        project_id,
        building_id,
        device_id,
        _id,
      );

      if (error) {
        toast.error(error);
      } else {
        dispatch(updateBuilding(data));
      }
      setEditExtension();
    } catch (e) {
      toast.error(e.message);
    }
  };
  const allChannels = useMemo(() => {
    if (!masterModule?.extensions) {
      return channels;
    } else {
      let ch = masterModule.extensions.reduce(
        (a, { channels = [] }) => [...a, ...channels],
        [],
      );
      return [...channels, ...ch];
    }
  }, [channels, masterModule?.extensions?.channels]);
  const onUpdateDescriptionAndCircuit = async (
    channelId,
    columnName,
    value,
    extId,
  ) => {
    const { channels = [] } = extId
      ? masterModule.extensions.find(({ _id }) => _id === extId) || {}
      : masterModule;
    const ind = channels.map(({ _id }) => _id).indexOf(channelId);
    if (ind === -1) {
      return false;
    }
    channels[ind][columnName] = value;
    try {
      const { data, error } = extId
        ? await updatePanelDeviceExtAPI(
          project_id,
          building_id,
          device_id,
          extId,
          { channels },
        )
        : await updatePanelDeviceAPI(project_id, building_id, device_id, {
          channels,
        });
      if (error) {
        toast.error(error);
        return false;
      }
      dispatch(updateBuilding(data));
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  const sectionRef = useRef();

  function getCompatibleChannels({ extId, data, nbrOfChannel, color }) {
    //Check for capatibility
    let ch = [];
    if (extId) {
      if (!masterModule.extensions) {
        return [];
      }
      const ext = masterModule.extensions.find(({ _id }) => _id === extId);
      if (!ext) {
        return [];
      }
      let ind = masterExtensions.map((m) => m.reference).indexOf(ext.reference);
      if (ind > -1) {
        ext.formatted = { ...masterExtensions[ind] };
      }
      let f = ext?.formatted?.compatibleFunctions;
      if (!f) {
        return [];
      }
      if (f.indexOf(data.functionId) === -1) {
        return [];
      }
      ch = ext.channels || [];
    } else {
      let f = masterModule?.formatted?.compatibleFunctions;
      if (!f) {
        return [];
      }
      if (f.indexOf(data.functionId) === -1) {
        return [];
      }
      ch = masterModule.channels || [];
    }
    const res = {};
    for (const channel of ch) {
      res[channel._id] =
        getFreeChannels({
          channels: ch,
          channelId: channel._id,
          extId,
          nbrOfChannel,
          functionId: data.functionId,
        }) > -1
          ? color
          : "";
    }
    return res;
  }

  const onDragOver = (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (event.clientY <= 80) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  function onDragStart(ev) {
    dispatch(addDragData(""));
    ev.dataTransfer.effectAllowed = "move";
    const parent = ev.target.parentNode.parentNode;
    const children = Array.from(parent.children);
    const index = children.indexOf(ev.target.parentNode);
    ev.dataTransfer.setData(
      "application/json",
      JSON.stringify({ id: ev.target.id, index }),
    );
  }
  function onDragExit(e) {
    e.dataTransfer.effectAllowed = "move";
    e.currentTarget.style.border = "none";
    e.currentTarget.style.color = "transparent";
  }
  const onDragOverExp = (e) => {
    e.preventDefault();
    if (dragData) {
      return;
    }
    e.currentTarget.style.border = "dashed";
    e.currentTarget.style.color = "red";
    e.currentTarget.style.height = "100px";
  };
  const onDragLive = (e) => {
    e.preventDefault();
    e.currentTarget.style.color = "transparent";
    e.currentTarget.style.height = "10px";
    e.currentTarget.style.border = "none";
  };
  const onDropExp = (e, ind) => {
    e.preventDefault();
    e.currentTarget.style.color = "transparent";
    e.currentTarget.style.height = "10px";
    e.currentTarget.style.border = "none";

    // extract daqta stored in drag action
    const { id, index } = JSON.parse(
      e.dataTransfer.getData("application/json"),
    );

    // move from -> to index
    let indexFrom = index - 1;
    let indexTo = ind;

    // do nothing if just moving to neighbor cell
    if (indexFrom === indexTo || indexFrom + 1 === indexTo) {
      return;
    }

    // this fixes the bug we had with bringing down cells upwards
    if (indexFrom < indexTo) {
      indexTo -= 1;
    }

    // reorder cells to what drag and drop does
    reorderPanelDeviceExtAPI(
      project_id,
      building_id,
      masterModule._id,
      id,
      indexTo,
    )
      .then(({ data, error }) => {
        if (error) {
          return toast.error(error);
        }
        dispatch(updateBuilding(data));
      })
      .catch((err) => {
        toast.error(err.message);
      });
  };

  const applyFilter = ({ target: { name, value } }) => {
    setFilter({ ...filter, [name]: value });
  };

  // retreive query string parameters
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterQS, setFilterQS] = useState("");
  // set filter variable when query string changes
  useEffect(() => {
    setFilterQS(searchParams.get("filter"));
  }, [searchParams]);
  // set filters according to query string
  useEffect(() => {
    const newSearch = filterQS || filter.search;
    setFilter({ search: newSearch });
  }, [filterQS, filter]);

  function filterChannels(ch) {
    if (!ch) {
      return [];
    }
    if (filter.search && filter.search.length > 0) {
      const searchTerm = removeAccents(filter.search.toLowerCase());
      return ch.filter((f) => {
        return (
          removeAccents(f.name.toLowerCase()).indexOf(searchTerm) > -1 ||
          (f.description &&
            removeAccents(f.description.toLowerCase()).indexOf(searchTerm) > -1) ||
          (f.tag &&
            removeAccents(f.tag.toLowerCase()).indexOf(searchTerm) > -1) ||
          (f.functionName &&
            removeAccents(f.functionName.toLowerCase()).indexOf(searchTerm) > -1) ||
          (f.circuit &&
            removeAccents(f.circuit.toLowerCase()).indexOf(searchTerm) > -1)
        );
      });
    }
    return ch;
  }
  const filteredChannels = useMemo(() => {
    return filterChannels(channels);
  }, [channels, filter]);

  const [searchPH, setSearchPH] = useState("");
  useEffect(() => {
    t("Search Filter").then(setSearchPH);
  }, []);

  const [outputFilter, setOutputFilter] = useState(() => () => true);
  function onOutputFilterChange(data) {
    if (!data) {
      return setOutputFilter(() => () => true);
    }
    setOutputFilter(() => (room) => data.value === room.name);
  }

  const [placeholders, setPlaceholders] = useState({});
  useEffect(() => {
    (async () => {
      const ob = {};
      ob["Room filter"] = await t("Room filter");
      setPlaceholders(ob);
    })();
  }, []);

  return (
    <>
      <section
        className="sec-main sec-default"
        onDragOver={onDragOver}
        ref={sectionRef}
      >
        <div className="row align-items-center mb-4">
          <div className="col-4 d-flex align-items-center">
            <h3 className="fw-black">
              <T s="Outputs Configuration" />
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
                />
              </div>
            </div>
          </div>
          <div className="col-2 offset-xl-1">
            <button
              className="cl-btn c-transp c-dark-3 s-sm has-plus w-100"
              onClick={() => setEditExtension({})}
            >
              <T s="Add Extension" />
            </button>
          </div>
          <div className="col-xl-2 col-3">
            <div className="search-block search-filter">
              <div className="inp-bl has-icn-s">
                <input
                  type="text"
                  name="search"
                  placeholder={searchPH}
                  className="form-control search-inp"
                  value={filterQS || filter.search}
                  onChange={(data) => {
                    setFilterQS("");
                    applyFilter(data);
                  }}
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
          </div>

          <div className="col-3">
            <ReactSelect
              defaultValue={null}
              options={[...rooms]
                .sort((a, b) => (a.name > b.name) * 2 - 1)
                .map((room) => {
                  return { value: room.name, label: room.name };
                })}
              placeholder={placeholders["Room filter"] ?? ""}
              isClearable={true}
              onChange={onOutputFilterChange}
            />
          </div>
        </div>
        <div className="row">
          <div
            style={{
              height: "81vh",
              overflow: "scroll",
            }}
            className="col-xl-9 col-12"
          >
            <div className="cl-collapse mb-4">
              <div
                className="cl-collp-head row g-0"
                data-bs-toggle="collapse"
                data-bs-target="#cl-collp-1"
                aria-expanded="true"
              >
                <div className="col">
                  <div className="row align-items-center">
                    <div className="col">
                      <h4 className="fw-bold txt-color-dark-1">
                        <T s="Master Actuator" /> {searchParams.get("no")}
                      </h4>
                    </div>
                    <div className="col-auto">
                      <h5 className="fw-medium txt-color-dark-4">
                        <T s="Ref" />: MSA-810
                      </h5>
                    </div>
                    <div className="col-auto">
                      <h5 className="fw-medium txt-color-dark-4">
                        <T s="Size" />: {masterModule?.formatted?.size}U
                      </h5>
                    </div>
                  </div>
                </div>
                <div className="col-auto ps-4">
                  <img
                    src="/assets/images/icons/collp-arrow-up.svg"
                    className="cl-collp-arrow"
                  />
                </div>
              </div>
              <div className="collapse show" id="cl-collp-1">
                <div className="cl-collp-body hr-top">
                  <ReactTable
                    data={filteredChannels}
                    columns={columns}
                    style={{ width: "100%", padding: 0 }}
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                    colors={coloredChannels?.master}
                    updateEditableCell={onUpdateDescriptionAndCircuit}
                  />
                </div>
              </div>
            </div>
            <MasterModuleMap
              masterModule={masterModule}
              masterExtensions={masterExtensions}
              onDragStart={onDragStart}
              onDragExit={onDragExit}
              onDragLive={onDragLive}
              onDropExp={onDropExp}
              onDeleteExt={onDeleteExt}
              coloredChannels={coloredChannels}
              onDrop={onDrop}
              filterChannels={filterChannels}
              onUnlinkDeviceExt={onUnlinkDeviceExt}
              onUpdateDescriptionAndCircuit={onUpdateDescriptionAndCircuit}
              onDragOver={onDragOver}
              onDragOverExp={onDragOverExp}
            />
          </div>
          <OutputList
            rooms={rooms}
            inputs={allChannels}
            devices={outputDevices.filter(isFreeOutputDevice)}
            filter={true}
            useConnectionIndicator={true}
            roomFilter={outputFilter}
          />
        </div>
        <div className="row">
          <div className="col-auto"></div>
        </div>
      </section>
      <Modal
        show={!!editExtension}
        dialogClassName={"modal-dialog-centered"}
        className={"modal-form"}
      >
        <button
          type="button"
          className="cl-btn-close btn-icn"
          onClick={() => setEditExtension(undefined)}
          aria-label="Close"
        >
          <img src="/assets/images/icons/modal-close.svg" />
        </button>
        <div className="modal-body">
          <h3 className="fw-bold txt-color-dark-1 mb-4">
            <T s="Add an extension" />
          </h3>
          <ReactSelect
            options={masterExtensionsOptions}
            className="mb-2"
            value={editExtension}
            onChange={(d) => setEditExtension(d)}
          />
          <div
            className={`${!freeUnits.error ? "text-success" : "text-danger"} mb-2`}
          >
            {freeUnits.error}
          </div>
          <div>
            <button
              className="cl-btn w-100"
              disabled={freeUnits.error}
              onClick={onSaveExtension}
            >
              <T s="Save" />
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default PanelOutputs;

import React, { useMemo, useEffect } from "react";
import ReactTable, { selectColumn } from "../ReactTable";
import { Link } from "react-router-dom";
import { Accordion } from "react-bootstrap";
import { checkPermission } from "../../permissions/check-permission";
import EditButton from "../common/Buttons/EditButton";
import T from "../../libs/translate/Component";
import { useSelector } from "react-redux";

const defaultColumns = (props) => [
  selectColumn,
  {
    accessorFn: (row) => row,
    id: "name",
    cell: (info) => {
      const row = info.getValue();
      const outputChannelType = props.channelTypes.find(
        (channelType) => channelType.name === "Output",
      ).id;

      // get device type info
      const deviceTypeId = row.deviceType;
      const deviceType = props.deviceTypes.find(
        (dt) => dt._id === deviceTypeId,
      );

      // to know which link to use
      const isOutputDevice = Boolean(
        deviceType?.channels?.find(
          (channel) => channel.channelType === outputChannelType,
        ),
      );

      // get panelDevice of curent device
      const panelDevice = props.building.panelDevices.find((panelDevice) => {
        const allChannels = panelDevice.channels.concat(
          ...panelDevice.extensions.map((extension) => extension.channels),
        );
        const channel = allChannels.find(
          (channel) => channel.outputDeviceId === row._id,
        );
        return Boolean(channel);
      });

      // get its index for url param "no"
      const panelDeviceIndex = props.building.panelDevices
        .filter((lpanelDevice) => lpanelDevice.reference === "MSA-810")
        .findIndex((lpanelDevice) => lpanelDevice._id === panelDevice?._id);

      // room anme for outputLink filter
      const roomName =
        []
          .concat(...props.building.areas.map((area) => area.rooms))
          .find((room) => room._id === row.roomId)?.name ?? "";

      // build other params
      const deviceRoomId = row.roomId ?? "";
      const deviceName = row.name ?? "";

      // possible links
      const inputLink = `/projects/${props.project_id}/buildings/${props.building_id}/inputs?deviceRoomFilter=${deviceRoomId}&deviceNameFilter=${deviceName}`;
      const outputLink = `/projects/${props.project_id}/buildings/${props.building_id}/panels/${panelDevice?._id}?no=${panelDeviceIndex + 1}&filter=${roomName} - ${deviceName}`;
      const link = isOutputDevice ? outputLink : inputLink;

      // not linked yet - not a link
      if (isOutputDevice && !panelDevice) {
        return (
          <div className="row g-0 align-items-center">
            <div className="col ps-2">
              <div className="fw-bold txt-color-dark-2">{row.name}</div>
            </div>
          </div>
        );
      }

      // is a link
      return (
        <div className="row g-0 align-items-center">
          <div className="col ps-2">
            <Link to={link} className="fw-bold txt-color-dark-2">
              {row.name}
            </Link>
          </div>
        </div>
      );
    },
    header: () => (
      <span>
        <T s="Device name" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "description",
    cell: (info) => info.getValue(),
    header: () => (
      <span>
        <T s="Description" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "tag",
    cell: (info) => info.getValue(),
    header: () => (
      <span>
        <T s="Tag" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => row,
    id: "device-type",
    header: () => (
      <span>
        <T s="TYPE" />
      </span>
    ),
    footer: (props) => props.column.id,
    cell: (info) => {
      const row = info.getValue();

      // get device type info
      const deviceTypeId = row.deviceType;
      const deviceType = props.deviceTypes.find(
        (dt) => dt._id === deviceTypeId,
      );

      // return link to device type of device
      return (
        <div className="row g-0 align-items-center">
          <div className="col ps-2">
            <Link
              to={`/projects/${props.project_id}/device-types/${deviceType?._id}`}
              style={{ textDecoration: "none" }}
              data-permission={"deviceTypes"}
              onClick={checkPermission}
            >
              {deviceType?.name}
            </Link>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "deviceCategoryFormatted",
    cell: (info) => info.getValue(),
    header: () => (
      <span>
        <T s="CATEGORY" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => ({
      scene1: row.scene1,
      _id: row._id,
      direction: row.direction,
    }),
    id: "scene1",
    cell: (info) => {
      const { scene1, _id, direction } = info.getValue();
      if (direction !== 3) {
        return "";
      }
      return (
        <div className="form-switch">
          <input
            className="form-check-input s-sm"
            name="scene1"
            checked={!!scene1}
            onChange={(e) => {
              props.updateSwitchers(e, _id);
            }}
            type="checkbox"
            role="switch"
          />
        </div>
      );
    },
    header: () => <span>{props?.scenes?.scene1 || "SCENE 1"}</span>,
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => ({
      scene2: row.scene2,
      _id: row._id,
      direction: row.direction,
    }),
    id: "scene2",
    cell: (info) => {
      const { scene2, _id, direction } = info.getValue();
      if (direction !== 3) {
        return "";
      }
      return (
        <div className="form-switch">
          <input
            className="form-check-input s-sm"
            name="scene2"
            checked={!!scene2}
            onChange={(e) => {
              props.updateSwitchers(e, _id);
            }}
            type="checkbox"
            role="switch"
          />
        </div>
      );
    },
    header: () => <span>{props?.scenes?.scene2 || "SCENE 2"}</span>,
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => ({
      scene3: row.scene3,
      _id: row._id,
      direction: row.direction,
    }),
    id: "scene3",
    cell: (info) => {
      const { scene3, _id, direction } = info.getValue();
      if (direction !== 3) {
        return "";
      }
      return (
        <div className="form-switch">
          <input
            className="form-check-input s-sm"
            name="scene3"
            checked={!!scene3}
            onChange={(e) => {
              props.updateSwitchers(e, _id);
            }}
            type="checkbox"
            role="switch"
          />
        </div>
      );
    },
    header: () => <span>{props?.scenes?.scene3 || "SCENE 3"}</span>,
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => ({
      scene4: row.scene4,
      _id: row._id,
      direction: row.direction,
    }),
    id: "scene4",
    cell: (info) => {
      const { scene4, _id, direction } = info.getValue();
      if (direction !== 3) {
        return "";
      }
      return (
        <div className="form-switch">
          <input
            className="form-check-input s-sm"
            name="scene4"
            checked={!!scene4}
            onChange={(e) => {
              props.updateSwitchers(e, _id);
            }}
            type="checkbox"
            role="switch"
          />
        </div>
      );
    },
    header: () => <span>{props?.scenes?.scene4 || "SCENE 4"}</span>,
    footer: (props) => props.column.id,
  },

  {
    id: "action",
    accessorFn: (row) => row,
    cell: (info) => {
      const row = info.getValue();
      return (
        <div className="d-flex align-items-center">
          <EditButton 
            onClick={() => props.onEdit({ ...row, roomId: props?.room?._id })}
            className="ms-0"
          />
          <button
            className="btn btn-icn size-30 bord-circle ms-2"
            onClick={() => props.onDelete(row._id)}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10.5 2.99023C8.835 2.82523 7.16 2.74023 5.49 2.74023C4.5 2.74023 3.51 2.79023 2.52 2.89023L1.5 2.99023"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4.25 2.485L4.36 1.83C4.44 1.355 4.5 1 5.345 1H6.655C7.5 1 7.565 1.375 7.64 1.835L7.75 2.485"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.4252 4.57031L9.1002 9.60531C9.0452 10.3903 9.0002 11.0003 7.6052 11.0003H4.3952C3.0002 11.0003 2.9552 10.3903 2.9002 9.60531L2.5752 4.57031"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.16504 8.25H6.83004"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4.75 6.25H7.25"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      );
    },
    header: () => (
      <span>
        <T s="ACTION" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
];
function DeviceRoom(props) {
  const { name, _id } = props.room || {};
  const { channelTypes = [], deviceTypes = [] } = useSelector((s) => s);

  const devices = useMemo(() => {
    const r = props.devices.filter((f) => f.roomId === _id);
    return r;
  }, [props.devices, _id]);

  const columns = useMemo(() => {
    const allColumns = defaultColumns({ ...props, channelTypes, deviceTypes });

    if (props.imported) {
      return allColumns.filter(col => 
        col.id !== 'scene1' && 
        col.id !== 'scene2' && 
        col.id !== 'scene3' && 
        col.id !== 'scene4'
      );
    }

    return allColumns;
  }, [props.scenes, props.project_id, deviceTypes, props.imported, channelTypes]);

  if (
    props.filter?.search &&
    props.filter?.search.length > 0 &&
    devices.length === 0
  ) {
    return <></>;
  }
  return (
    <div className="cl-collapse mb-4">
      <Accordion.Item eventKey={_id} className="border-0">
        <Accordion.Header className="cl-collp-head fw-bold" as={"h4"}>
          {name}
        </Accordion.Header>
        <Accordion.Body className="cl-collp-body hr-top show">
          <div className="text-end mb-3 d-flex gap-2 justify-content-end">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                props.onEdit({ roomId: _id });
              }}
              className="cl-btn has-plus s-sm"
            >
              <T s="Add Device" />
            </button>
            {props.onEditMultiple && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  props.onEditMultiple({ roomId: _id });
                }}
                className="cl-btn c-transp has-plus s-sm"
              >
                <T s="Add Multiple" />
              </button>
            )}
          </div>
          <ReactTable
            columns={columns}
            data={devices || []}
            style={{ width: "100%", padding: 0 }}
          />
        </Accordion.Body>
      </Accordion.Item>
    </div>
  );
}

export default DeviceRoom;

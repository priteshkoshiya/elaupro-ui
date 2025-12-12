import ChannelDropbox from "../Devices/channel-dropbox";
import React from "react";
import { EditableCell } from "../ReactTable";
import DropDown from "./DropDown";
import { Link } from "react-router-dom";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

export const panelColumns = async (props) => {
  const panelOutputsLink = `/projects/${props.project_id}/buildings/${props.building_id}/panels`;
  return [
    {
      accessorFn: (row) => row,
      id: "img",
      enableSorting: false,
      header: "",
      footer: (props) => props.column.id,
      cell: (info) => {
        const row = info.getValue();
        const ref = row.referenceFormatted?.label;
        const imgUrl = `/assets/images/ref-images/${ref}.jpg`;
        return (
          <a href={imgUrl} target="_blank">
            <img
              style={{
                minWidth: "50px",
                width: "50px",
              }}
              src={imgUrl}
              alt=""
            />
          </a>
        );
      },
    },
    {
      accessorFn: (row) => row,
      id: "no",
      enableSorting: false,
      footer: (props) => props.column.id,
      cell: (info) => {
        const row = info.getValue();
        return row.no;
      },
    },
    {
      accessorFn: (row) => ({
        _id: row._id,
        panelId: row.panelId,
        reference: row.referenceFormatted,
        no: row.no,
      }),
      id: "reference",
      header: await t("reference"),
      footer: (props) => props.column.id,
      cell: (info) => {
        const { _id, panelId, reference = {}, no } = info.getValue();

        // link to edit master actuator
        const editLink = `${panelOutputsLink}/${_id}?no=${no}`;

        // text containing ref ttext
        const refSpan = (
          <>
            <span className="fw-bold txt-color-dark-2">
              {" "}
              {reference.label}{" "}
            </span>
          </>
        );
        if (reference?.label) {
          // make ref clickable to ouput config if it is master actuator
          if (reference.label === "MSA-810") {
            return (
              <>
                <Link to={editLink}>{refSpan}</Link>
              </>
            );
          }
          return refSpan;
        }
        return (
          <ChannelDropbox
            {...props.dropbox}
            options={props.deviceOptions}
            value={reference}
            onChange={(value) =>
              props.onSelectPanelDevice(panelId, _id, "reference", value)
            }
          />
        );
      },
    },
    {
      accessorFn: (row) => row,
      id: "description",
      header: await t("Description"),
      footer: (props) => props.column.id,
      cell: (info) => {
        const row = info.getValue();
        return (
          <div style={{ minWidth: 100 }}>
            {row.referenceFormatted?.description || ""}
          </div>
        );
      },
    },
    {
      accessorFn: (row) => row,
      id: "tag",
      header: await t("Tag"),
      cell: (info) => {
        const { extensionIndex = undefined } = info.getValue();
        if (!isNaN(extensionIndex)) {
          return "";
        }
        return <div style={{ width: 50 }}>{EditableCell(info)} </div>;
      },
      footer: (props) => props.column.id,
    },
    {
      accessorFn: (row) => ({
        _id: row._id,
        reference: row.referenceFormatted,
        extSize: row.extSize,
      }),
      id: "size",
      header: await t("Size"),
      footer: (props) => props.column.id,
      cell: (info) => {
        const { reference = {}, extSize = 0 } = info.getValue();
        return <div>{(reference?.size || 0) + extSize} U</div>;
      },
    },

    {
      id: "action",
      enableSorting: false,
      accessorFn: (row) => row,
      cell: (info) => {
        const row = info.getValue();

        // link to edit master actuator
        const editLink = `${panelOutputsLink}/${row._id}?no=${row.no}`;

        const deleteCallback = () => {
          if (row.extensionIndex === undefined) {
            props.onDeleteDevice(row._id);
          } else {
            props.onDeleteExt(row._id, row.deviceId);
          }
        };

        return (
          <div className="d-flex justify-content-center">
            <DropDown
              row={row}
              editLink={editLink}
              deleteCallback={deleteCallback}
            />
          </div>
        );
      },
      header: () => (
        <div className="d-flex justify-content-center">
          <T s="ACTION" />
        </div>
      ),
      footer: (props) => props.column.id,
    },
  ];
};

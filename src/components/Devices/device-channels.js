import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactTable from "../ReactTable";
import ChannelDropbox from "./channel-dropbox";
import { useSelector } from "react-redux";
import ReactSelect from "react-select";
import * as _ from "lodash";
import { toast } from "react-toastify";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

const defaultColumns = async (props) => [
  {
    accessorKey: "index",
    id: "no",
    header: await t("No"),
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => ({
      id: row._id,
      channelType: row.channelType,
      index: row.index,
    }),
    id: "type",
    cell: (info) => {
      const { channelType, index } = info.getValue();
      return (
        <ChannelDropbox
          {...props.dropbox}
          value={channelType || {}}
          name={"channelType"}
          onChange={(value) =>
            props.dropbox.onSelectChange(index - 1, "channelType", value)
          }
          />
      );
    },
    header: () => (
      <span>
        <T s="Type" />
      </span>
    ),
    footer: (props) => props.column.id,
  },

  {
    accessorFn: (row) => ({
      id: row._id,
      channelFunction: row.channelFunction,
      index: row.index,
      functions: row.functions,
    }),
    id: "function",
    cell: (info) => {
      const { index, channelFunction = {}, functions = [] } = info.getValue();
      return (
        <ChannelDropbox
          {...props.dropbox}
          options={functions}
          value={channelFunction || {}}
          name={"channelFunction"}
          onChange={(value) =>
            props.dropbox.onSelectChange(index - 1, "channelFunction", value)
          }
        />
      );
    },
    header: () => (
      <span>
        <T s="function" />
      </span>
    ),
    footer: (props) => props.column.id,
  },

  {
    id: "action",
    enableSorting: false,
    accessorFn: (row) => row,
    cell: (info) => {
      const row = info.getValue();
      return (
        <>
          <a
            href="#"
            className="btn-icn size-30 bord-circle ms-2"
            onClick={() => props.removeChannel(row.index)}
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
          </a>
        </>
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

function DeviceChannels(props) {
  const [channels, setChannels] = useState([]);
  const { channelTypes = [] } = useSelector((s) => s);
  const channelsRef = useRef();
  channelsRef.current = channels;
  const addChannel = async () => {
    const ch = [...channels];
    // Provide default values so channelType is never undefined
    ch.push({ 
      index: channels.length + 1, 
      channelType: {}, 
      channelFunction: {} 
    });
    channelsRef.current = ch;
    props.updateChannels(ch);
    setChannels(ch);
  };
  const removeChannel = async (index) => {
    if (!(await confirmModal("Do you really want to remove channel?"))) {
      return;
    }
    if (channelsRef.current.length > 0 && channelsRef.current[index - 1]) {
      const ch = [...channelsRef.current];
      ch.splice(index - 1, 1);
      setChannels(ch);
      props.updateChannels(ch);
      channelsRef.current = ch;
    }
  };
  const options = useMemo(() => {
    return channelTypes.map(({ id, name, functions }) => {
      let func = [];
      if (functions) {
        func = functions.map(({ id, name }) => ({ value: id, label: name }));
      }
      return { value: id, label: name, functions: func };
    });
  }, [channelTypes]);
  const onSelectChange = (index, name, value) => {
    if (!channelsRef.current[index]) {
      return;
    }
    const ch = [...channelsRef.current];
  
    if (name === "channelType") {
      // For output channels, only allow one instance of that selection
      if (value?.value === 3) {
        for (let i = 0; i < ch.length; i++) {
          if (i !== index && ch[i][name]?.value === value?.value) {
            t("Allows only one output channel").then(toast.error);
            return;
          }
        }
      }
  
      // Only update if the value has changed
      if (JSON.stringify(ch[index][name]) !== JSON.stringify(value)) {
        ch[index][name] = value;
        // Reset channelFunction when channelType changes
        ch[index].channelFunction = {};
        ch[index].functions = value?.functions || [];
      }
    } else {
      ch[index][name] = value;
    }
  
    props.updateChannels(ch);
    setChannels(ch);
  };
  useEffect(() => {
    if (!options || channels.length > 0) {
      return;
    }
    const chs = _.cloneDeep(props.channels);
    const remapped = chs.map((ch, index) => {
      const channelType = options.find((f) => f.value === ch.channelType);
      let channelFunction;
      if (channelType) {
        ch.channelType = { ...channelType };
        if (channelType.functions) {
          channelFunction = channelType.functions.find(
            (f) => f.value === ch.channelFunction,
          );
          ch.functions = channelType.functions;
        }
      }

      if (channelFunction) {
        ch.channelFunction = { ...channelFunction };
      }
      ch.index = index + 1;
      return ch;
    });
    setChannels(remapped);
  }, [props.channels, options]);

  const [columns, setColumns] = useState([]);

  useEffect(() => {
    defaultColumns({
      removeChannel,
      dropbox: { options, onSelectChange },
    }).then(setColumns);
  }, [options]);

  return (
    <div className="mb-4 col-6">
      <div className="row align-items-center mb-2">
        <div className="col">
          <div className="h5 fw-medium txt-color-dark-1">Channels</div>
        </div>
        <div className="col-auto">
          <button className="btn cl-link s-md has-plus" onClick={addChannel}>
            <T s="Add" />
          </button>
        </div>
      </div>
      <div className="table-block bordered table-r8">
        {options && options.length > 0 && (
          <ReactTable
            data={channels}
            columns={columns}
            style={{ width: "auto", padding: 10 }}
          />
        )}
      </div>
    </div>
  );
}

export default DeviceChannels;

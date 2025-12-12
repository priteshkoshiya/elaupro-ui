import React, { useEffect, useMemo, useRef, useState } from "react";
import RenderInModal from "../Helpers/render-in-modal";
import { useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import * as _ from "lodash";
import InputList from "./input-list";
import OutputList from "./output-list";
import { loadInputs } from "../../reducers/inputs";
import { addInputAPI, deleteInputAPI, updateInputAPI } from "../../api";
import { updateBuilding } from "../../reducers/buildings";
import ReactSelect from "react-select";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router-dom";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

// Helper function to remove accents for search tolerance
function removeAccents(str) {
  if (!str) return "";
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function Inputs() {
    const { project_id = "*", building_id = "*" } = useParams();
    const {
        buildings = [],
        inputFunctions = [],
        deviceTypes = [],
        categories = [],
        channelTypes = [],
        inputs = [],
    } = useSelector((s) => s);

    const [filter, setFilter] = useState({});
    const dispatch = useDispatch();

    const applyFilter = ({ target: { name, value } }) => {
        setFilter({ ...filter, [name]: value });
    };

    // retreive query string parameters
    const [searchParams, setSearchParams] = useSearchParams();
    const [deviceNameQS, setDeviceNameQS] = useState("");
    const [deviceRoomIdQS, setDeviceRoomIdQS] = useState("");
    // set variables when query string changes
    useEffect(() => {
        setDeviceNameQS(searchParams.get("deviceNameFilter"));
        setDeviceRoomIdQS(searchParams.get("deviceRoomFilter"));
    }, [searchParams]);
    // set filters according to query string
    useEffect(() => {
        const newSearch = deviceNameQS || filter.search;
        const newRoom = deviceRoomIdQS || filter.room;
        setFilter({ search: newSearch, room: newRoom });
    }, [deviceNameQS, deviceRoomIdQS, filter]);

    const [inputExtensions, setInputExtensions] = useState([]);
    useEffect(() => {
        fetch(`/api/v1/input-extensions/${building_id}`)
            .then((r) => r.json())
            .then(setInputExtensions);
    }, []);

    function extensionsChannelsToInputs(extensions, inputs) {
        const mapped2D = extensions.map((extension) => {
            return extension.channels.map((channel, index) => {
                return {
                    _id: "tmp" + channel._id,
                    actionId: undefined,
                    channelId: undefined,
                    channelIndex: index,
                    index: index + 1,
                    inputDeviceId: extension._id,
                    inputRoomId: undefined,
                };
            });
        });

        function alreadyHasInput(input) {
            return !Boolean(
                inputs.find(
                    (inp) =>
                        inp.inputDeviceId === input.inputDeviceId &&
                        inp.channelIndex === input.channelIndex,
                ),
            );
        }

        const mapped1D = [].concat(...mapped2D).filter(alreadyHasInput);
        return mapped1D;
    }

    function extensionsToDevices(extensions) {
        return extensions.map((extension) => ({
            _id: extension._id,
            name: extension.reference,
            description: "",
            tag: "",
            roomId: "Extensions",

            // unused here
            connectedToOutput: undefined,
            createdAt: undefined,
            deviceType: undefined,
            deviceTypeLinked: undefined,
            direction: undefined,
            index: undefined,
            knxObjects: undefined,
        }));
    }

    const saveInput = async (_id, data) => {
        try {
            const { data: d, error } = _id.includes("tmp")
                ? await addInputAPI(project_id, building_id, data)
                : await updateInputAPI(project_id, building_id, _id, data);
            if (error) {
                toast.error(error);
            } else {
                dispatch(updateBuilding(d));
            }
        } catch (err) {
            toast.error(err.message);
        }
    };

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
                if (
                    building?.deviceTypeLinked &&
                    building.deviceTypeLinked[index]
                ) {
                    m.deviceTypeLinked = building.deviceTypeLinked.find(
                        (f) => f._id === m.deviceType,
                    );
                    m.direction = m.deviceTypeLinked?.channels.reduce(
                        (a, c) => (c.channelType !== 2 ? c.channelType : a),
                        -1,
                    );
                }
                return m;
            })
            .filter(({ deletedAt }) => !deletedAt);
    }, [building]);

    const inputsRef = useRef();
    inputsRef.current = inputs;

    const onDrop = async ({ dataTransfer }, _id) => {
        const inputs = inputsRef.current;
        const outputDeviceId = dataTransfer
            ? JSON.parse(dataTransfer.getData("application/json")).id
            : undefined;

        const selectedInput = inputs.find((input) => input._id === _id);
        if (!selectedInput) {
            return toast.error(
                await t("You cannot add an input to this channel"),
            );
        }

        const data = {
            ...selectedInput,
            outputDeviceId,
        };

        // setting default actionId
        const outputDevice = outputDevices.find(
            (f) => f._id === outputDeviceId,
        );
        if (outputDevice) {
            data.tag = outputDevice?.tag;
            if (outputDevice?.functionFormatted?.defaultAction) {
                data.actionId = outputDevice.functionFormatted.defaultAction;
            }
            if (outputDevice?.functionFormatted?.defaultInputFunction) {
                data.functionId =
                    outputDevice.functionFormatted.defaultInputFunction;
            }
        } else {
            data.actionId = "Short";
        }

        // use more descriptive name
        const dropsOn = selectedInput;

        // no input under drop - can replace it
        if (!dropsOn) {
            return saveInput(_id, data);
        }

        // do nothing if there is a neighbor for input under drop
        let neighbor = inputs.find((input) => input.neighborOf === dropsOn._id);
        // neighbor not found, maybe dropson is neighbor of someone instead
        if (!neighbor && dropsOn.neighborOf) {
            neighbor = inputs.find((input) => input._id === dropsOn.neighborOf);
        }

        // use previous forced acctionId if has a neighbor
        if (neighbor) {
            data.actionId = dropsOn.actionId;
            data.functionId = dropsOn.functionId;
        }

        // save changes and refresh page
        return saveInput(_id, data);
    };

    const onDisconnect = (_id) => {
        deleteInputAPI(project_id, building_id, _id)
            .then(({ data, error }) =>
                error ? toast.error(error) : dispatch(updateBuilding(data)),
            )
            .catch((err) => toast.error(err.message));
    };

    const allInputRooms = useMemo(() => {
        if (!building || !building.areas) {
            return [];
        }
        return building.areas
            .reduce((a, { rooms = [] }) => {
                return [...a, ...rooms];
            }, [])
            .filter(
                (room) =>
                    devices.filter((f) => f.roomId === room._id).length > 0,
            );
    }, [building, filter, devices]);

    const inputRooms = useMemo(() => {
        if (!building || !building.areas) {
            return [];
        }
        return building.areas
            .reduce((a, { rooms = [] }) => {
                if (filter.room) {
                    const r = rooms.filter((f) => f._id === filter.room);
                    return [...a, ...r];
                }
                return [...a, ...rooms];
            }, [])
            .filter(
                (room) =>
                    devices.filter((f) => f.roomId === room._id).length > 0,
            );
    }, [building, filter, devices]);

    const outputRooms = useMemo(() => {
        if (!building || !building.areas) {
            return [];
        }
        return building.areas.reduce((a, { rooms = [] }) => {
            return [...a, ...rooms];
        }, []);
    }, [building]);

    const roomsOptions = useMemo(
        () =>
            allInputRooms
                .map((m) => ({ ...m, label: m.name, value: m._id }))
                .concat({
                    label: "Panel Devices",
                    value: "Extensions",
                    _id: "Extensions",
                }),
        [allInputRooms],
    );

    useEffect(() => {
        if (!building) {
            return;
        }

        let inp = _.cloneDeep(building.inputs) || [];
        let devs = _.cloneDeep(devices) || [];

        for (let { deviceTypeLinked = {}, roomId, _id } of devs) {
            if (deviceTypeLinked.channels) {
                let channelIndex = 0;
                for (let ch of deviceTypeLinked.channels) {
                    const input = inp.find(
                        (f) =>
                            f.channelId === ch._id && f.inputDeviceId === _id,
                    );

                    if (!input) {
                        inp.push({
                            channelId: ch._id,
                            inputRoomId: roomId,
                            inputDeviceId: _id,
                            channelFunction: ch.channelFunction,
                            channelType: ch.channelType,
                            channelIndex,
                        });
                    } else {
                        inp.channelIndex = channelIndex;
                        inp.isNew = true;
                    }
                    channelIndex++;
                }
            }
        }

        const ts = Date.now();

        inp = inp
            .map((input, index) => {
                if (!input._id) {
                    input._id = "tmpId_" + ts + index;
                }
                input.index = index + 1;
                return input;
            })
            .sort((a, b) => a.channelIndex - b.channelIndex);

        dispatch(
            loadInputs(
                inp.concat(extensionsChannelsToInputs(inputExtensions, inp)),
            ),
        );
    }, [building, inputExtensions]);

    const inputDevices = useMemo(() => {
        let dts = _.cloneDeep(devices) || [];

        // search filter on regular devices
        const deviceFilter = (device) => {
            const searchTerm = removeAccents(filter.search.toLowerCase());
            return (
                removeAccents(device.name.toLowerCase()).indexOf(searchTerm) > -1 ||
                (device.description &&
                    removeAccents(device.description.toLowerCase()).indexOf(searchTerm) > -1)
            );
        };

        // search filter on extensions
        const extensionFilter = (extension) => {
            if (!filter.search) {
                return true;
            }
            const searchTerm = removeAccents(filter.search.toLowerCase());
            return (
                removeAccents(extension.name.toLowerCase()).indexOf(searchTerm) > -1
            );
        };

        if (filter.search) {
            dts = dts.filter(deviceFilter);
        }

        dts = dts
            .map((dt, index) => {
                dt.index = index + 1;
                return dt;
            })
            .filter((f) => f.direction === 1);

        // add extensions as devices
        if (!filter.room || filter.room === "Extensions") {
            dts = dts.concat(
                extensionsToDevices(inputExtensions).filter(extensionFilter),
            );
        }

        // return filtered and mapped devices + extensions
        return dts;
    }, [devices, categories, deviceTypes, filter, inputExtensions]);

    const outputDevices = useMemo(() => {
        let dts = _.cloneDeep(devices) || [];
        return dts
            .map((dt) => {
                dt.direction = dt.deviceTypeLinked?.channels.reduce(
                    (a, c) => (c.channelType !== 2 ? c.channelType : a),
                    -1,
                );
                const outputChannel = dt.deviceTypeLinked?.channels.find(
                    (f) => f.channelType === 3,
                );
                const channelType = channelTypes.find((f) => f.id === 3);
                if (
                    channelType &&
                    outputChannel &&
                    outputChannel.channelFunction
                ) {
                    dt.functionFormatted = channelType.functions.find(
                        (f) => f.id === outputChannel.channelFunction,
                    );
                }
                dt.color = dt.deviceTypeLinked?.channels.reduce(
                    (a, c) => (c.channelType !== 2 ? c.channelType : a),
                    -1,
                );
                return dt;
            })
            .filter((f) => f.direction === 3);
    }, [devices, deviceTypes, channelTypes]);

    const sectionRef = useRef();
    const onDragOver = (event) => {
        event.stopPropagation();
        event.preventDefault();
        if (event.clientY <= 80) {
            sectionRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };

    const [placeholders, setPlaceholders] = useState({});
    useEffect(() => {
        (async () => {
            const ob = {};
            ob["Room filter"] = await t("Room filter");
            ob["Search filter"] = await t("Search filter");
            ob["rows"] = await t("rows");
            ob["units"] = await t("units");
            setPlaceholders(ob);
        })();
    }, []);

    const [outputFilter, setOutputFilter] = useState(() => () => true);
    function onOutputFilterChange(data) {
        if (!data) {
            return setOutputFilter(() => () => true);
        }
        setOutputFilter(() => (room) => data.value === room.name);
    }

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
                            <T s="Inputs configuration" />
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

                    <div className="col-2 offset-2">
                        <ReactSelect
                            value={
                                roomsOptions.find(
                                    (roomOption) =>
                                        roomOption._id == deviceRoomIdQS,
                                ) || undefined
                            }
                            options={roomsOptions}
                            placeholder={placeholders["Room filter"] ?? ""}
                            isClearable={true}
                            onChange={(data) => {
                                setDeviceRoomIdQS("");
                                applyFilter({
                                    target: {
                                        name: "room",
                                        value: data?.value,
                                    },
                                });
                            }}
                        />
                    </div>

                    <div className="col-2">
                        <div className="search-block search-filter w-100">
                            <div className="inp-bl has-icn-s">
                                <input
                                    type="text"
                                    name="search"
                                    placeholder={
                                        placeholders["Search filter"] ?? ""
                                    }
                                    onChange={(data) => {
                                        setDeviceNameQS("");
                                        applyFilter(data);
                                    }}
                                    className="form-control search-inp"
                                    value={deviceNameQS || undefined}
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

                    <div className="col-2">
                        <ReactSelect
                            defaultValue={null}
                            options={[...outputRooms]
                                .sort((a, b) => (a.name > b.name) * 2 - 1)
                                .map((room) => {
                                    return {
                                        value: room.name,
                                        label: room.name,
                                    };
                                })}
                            placeholder={placeholders["Room filter"] ?? ""}
                            isClearable={true}
                            onChange={onOutputFilterChange}
                        />
                    </div>
                </div>

                <div className="row">
                    <InputList
                        rooms={inputRooms}
                        devices={inputDevices}
                        onDrop={onDrop}
                        inputs={inputs}
                        saveInput={saveInput}
                        onDisconnect={onDisconnect}
                        inputFunctions={inputFunctions}
                        outputDevices={outputDevices}
                        building={building}
                    />

                    <OutputList
                        rooms={outputRooms}
                        inputs={inputs}
                        devices={outputDevices}
                        roomFilter={outputFilter}
                    />
                </div>
            </section>
            <RenderInModal>
                <div
                    className="modal fade modal-form"
                    id="modal-add-panel"
                    tabIndex="-1"
                >
                    <div className="modal-dialog modal-dialog-centered">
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
                                    <T s="Add a Panel" />
                                </h3>
                                <form>
                                    <div className="row mb-4">
                                        <div className="col-8">
                                            <div>
                                                <label
                                                    htmlFor="inp-pnname"
                                                    className="h5 fw-medium mb-2"
                                                >
                                                    <T s="Name" />
                                                </label>
                                                <input
                                                    type="text"
                                                    name="pnname"
                                                    className="form-control"
                                                    id="inp-pnname"
                                                />
                                            </div>
                                        </div>
                                        <div className="col-4">
                                            <div>
                                                <label
                                                    htmlFor="inp-pntag"
                                                    className="h5 fw-medium mb-2"
                                                >
                                                    <T s="Tag" />
                                                </label>
                                                <input
                                                    type="text"
                                                    name="pntag"
                                                    className="form-control"
                                                    id="inp-pntag"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <label
                                            htmlFor="inp-pndesc"
                                            className="h5 fw-medium mb-2"
                                        >
                                            <T s="Description" />
                                        </label>
                                        <textarea
                                            name="pndesc"
                                            id="inp-pndesc"
                                            className="form-control"
                                        ></textarea>
                                    </div>
                                    <div className="row mb-4 align-items-center">
                                        <div className="col-12">
                                            <label
                                                htmlFor="inp-pnsize1"
                                                className="h5 fw-medium mb-2"
                                            >
                                                <T s="Size" />
                                            </label>
                                        </div>
                                        <div className="col-6">
                                            <input
                                                type="text"
                                                name="pnsize1"
                                                className="form-control"
                                                id="inp-pnsize1"
                                                placeholder={
                                                    placeholders["rows"] ?? ""
                                                }
                                            />
                                        </div>
                                        <div className="col-6">
                                            <input
                                                type="text"
                                                name="pnsize2"
                                                className="form-control"
                                                id="inp-pnsize2"
                                                placeholder={
                                                    placeholders["units"] ?? ""
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <label
                                            htmlFor="inp-pnloc"
                                            className="h5 fw-medium mb-2"
                                        >
                                            <T s="Location" />
                                        </label>
                                        <select
                                            className="form-select"
                                            name="pnloc"
                                            id="inp-pnloc"
                                        >
                                            <option value="" selected>
                                                <T s="Select room" />
                                            </option>
                                            <option value="1">Room 1</option>
                                            <option value="2">Room 2</option>
                                        </select>
                                    </div>
                                    <div>
                                        <button className="cl-btn w-100">
                                            <T s="Save" />
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </RenderInModal>
        </>
    );
}

export default Inputs;

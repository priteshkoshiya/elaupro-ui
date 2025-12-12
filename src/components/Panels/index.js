import React, { useEffect, useMemo, useRef, useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { loadPanels } from "../../reducers/panels";
import { useParams } from "react-router";
import ReactSelect from "react-select";
import ReactTable from "../ReactTable";
import { panelColumns } from "./panel-columns";
import * as _ from "lodash";
import {
    addPanelAPI,
    addPanelDeviceAPI,
    deletePanelAPI,
    deletePanelDeviceAPI,
    updatePanelAPI,
    updatePanelDeviceAPI,
    deletePanelDeviceExtAPI,
    reorderPanelDeviceExtAPI,
    addPanelDeviceExtAPI,
} from "../../api";
import { updateBuilding } from "../../reducers/buildings";
import { toast } from "react-toastify";
import ChannelSummary from "./ChannelSummary";
import confirmModal from "../Modals/Confirm";
import AddPanelDevice from "./AddPanelDevice";
import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import EditButton from "../common/Buttons/EditButton";
import DeleteButton from "../common/Buttons/DeleteButton";

function Panels() {
    const { project_id = "*", building_id = "*" } = useParams();
    const [editPanel, setEditPanel] = useState();

    const dispatch = useDispatch();

    const selector = useSelector((s) => s);
    const { buildings = [], panels = [], panelDeviceTemplates = [] } = selector;

    // move extension to new index then update table
    async function reorderExtension(
        deviceFromId,
        extensionId,
        newIndex,
        deviceToId,
    ) {
        // move on same device, just reorder it
        if (deviceFromId === deviceToId) {
            return await reorderPanelDeviceExtAPI(
                project_id,
                building_id,
                deviceToId,
                extensionId,
                newIndex,
            ).then(({ data, error }) => {
                if (error) {
                    return toast.error(error);
                }
                dispatch(updateBuilding(data));
            });
        }

        /* ~ move on a different device ~ */

        // extracting data from parameters
        const deviceFrom = building.panelDevices.find(
            (panelDevice) => panelDevice._id === deviceFromId,
        );
        const deviceTo = building.panelDevices.find(
            (panelDevice) => panelDevice._id === deviceToId,
        );
        const extension = deviceFrom.extensions.find(
            (extension) => extension._id === extensionId,
        );

        // index of extension that will be added (end of extension list)
        const addedExtIndex = deviceTo.extensions.length;

        // data of new extension
        const toAddExtension = { ...extension, _id: undefined };

        // contains error if one occurs
        let errorFlag = undefined;
        // current building as updates will happen
        let currentState = undefined;

        // add extension to destination panel
        currentState = await addPanelDeviceExtAPI(
            project_id,
            building_id,
            deviceToId,
            toAddExtension,
        ).then(({ data, error }) => {
            if (error) {
                errorFlag = error;
            }
            return data;
        });

        if (!errorFlag) {
            const newExtension = currentState.panelDevices.find(
                (panelDevice) => panelDevice._id === deviceToId,
            ).extensions[addedExtIndex];

            // move new extensions to correct index
            currentState = await reorderPanelDeviceExtAPI(
                project_id,
                building_id,
                deviceToId,
                newExtension._id,
                newIndex,
            ).then(({ data, error }) => {
                if (error) {
                    errorFlag = error;
                }
                return data;
            });
        }

        if (!errorFlag) {
            // delete old extension to make it "move"
            currentState = await deletePanelDeviceExtAPI(
                project_id,
                building_id,
                deviceFromId,
                extensionId,
            ).then(({ data, error }) => {
                if (error) {
                    errorFlag = error;
                }
                return data;
            });
        }

        if (errorFlag) {
            return toast.error(errorFlag);
        } else if (currentState) {
            return dispatch(updateBuilding(currentState));
        }
    }

    const roomsOptions = useMemo(() => {
        let building = buildings.find((f) => f._id === building_id);
        if (!building || !building.areas) {
            return [];
        }
        return building.areas
            .reduce((a, { rooms = [] }) => [...a, ...rooms], [])
            .map((m) => ({ label: m.name, value: m._id }));
    }, [buildings, building_id]);
    const onChangeInput = ({ target: { name, value } }) => {
        setEditPanel({
            ...editPanel,
            [name]: value,
        });
    };
    const building = useMemo(
        () => buildings.find(({ _id }) => _id === building_id),
        [buildings, building_id],
    );
    const buildingRef = useRef();
    buildingRef.current = building;
    const formatedPanelDevices = useMemo(() => {
        return building?.panelDevices || [];
    }, [building]);
    const onSavePanel = () => {
        const data = { ...editPanel };
        if (data.location) {
            data.location = data.location?.value || data.location;
        }
        if (!data?._id) {
            addPanelAPI(project_id, building_id, data).then(({ error, data }) => {
                if (error) {
                    toast.error(error);
                } else {
                    dispatch(updateBuilding(data));
                }
            });
        } else {
            const panel_id = data._id;
            delete data["_id"];
            updatePanelAPI(project_id, building_id, panel_id, data).then(
                ({ error, data }) => {
                    if (error) {
                        toast.error(error);
                    } else {
                        dispatch(updateBuilding(data));
                    }
                },
            );
        }
        setEditPanel();
    };

    const onEdit = (_id) => {
        const panel = panels.find((f) => f._id === _id);
        if (panel) {
            setEditPanel({ ...panel });
        }
    };
    const onDelete = async (_id) => {
        if (
            !(await confirmModal(await t("Do you really want to delete this panel?")))
        ) {
            return;
        }
        const panel = panels.find((f) => f._id === _id);
        if (panel) {
            deletePanelAPI(project_id, building_id, panel._id).then(
                ({ error, data }) => {
                    if (error) {
                        toast.error(error);
                    } else {
                        dispatch(updateBuilding(data));
                    }
                },
            );
        }
    };

    const onAddPanelDevice = async (panelId) => {
        const freeSpace = checkFreeSpace(panelId);
        if (freeSpace <= 0) {
            toast.error(await t(`No free space!`));
            return;
        }
        const data = {
            panelId,
        };
        return await addPanelDeviceAPI(project_id, building_id, data).then(
            ({ error, data }) => {
                if (error) {
                    toast.error(error);
                } else {
                    dispatch(updateBuilding(data));
                }
                return data;
            },
        );
    };
    const deviceOptions = useMemo(() => {
        return panelDeviceTemplates.map((m) => ({
            ...m,
            label: m.reference,
            value: m.reference,
        }));
    }, [panelDeviceTemplates]);

    const checkFreeSpace = (panelId, device) => {
        const panel = panels.find((f) => f._id === panelId);
        if (!panel) {
            return -1;
        }
        const act = buildingRef.current.panelDevices.filter(
            (f) => f.panelId === panelId,
        );
        const usedSize = act.reduce(
            (a, c) => a + (c?.referenceFormatted?.size || 0) + (c?.extSize || 0),
            0,
        );
        return (
            (panel.rows || 0) * (panel.units || 0) - usedSize - (device?.size || 0)
        );
    };
    const onSelectPanelDevice = (panelId, _id, field, value) => {
        const data = {
            [field]: value?.value || 0,
        };

        const freeSpace = checkFreeSpace(panelId, value);
        if (freeSpace < 0) {
            (async () => {
                const text1 = await t("No free spaces! Need additional");
                const text2 = await t("units");
                toast.error(`${text1} ${Math.abs(freeSpace)} ${text2}`);
            })();
            return;
        }
        if (data?.reference === "MSA-810") {
            let ch = panelDeviceTemplates.find((f) => f.reference === data.reference);
            if (ch) {
                data.channels = ch.channelsName.split(",").map((name) => ({ name }));
            }
        }
        return updatePanelDeviceAPI(project_id, building_id, _id, data).then(
            ({ error, data }) => {
                if (error) {
                    toast.error(error);
                } else {
                    dispatch(updateBuilding(data));
                }
                return data;
            },
        );
    };

    const onDeleteDevice = async (_id) => {
        if (
            !(await confirmModal(
                await t("Do you really want to delete this device?"),
            ))
        ) {
            return;
        }
        deletePanelDeviceAPI(project_id, building_id, _id).then(
            ({ error, data }) => {
                if (error) {
                    toast.error(error);
                } else {
                    dispatch(updateBuilding(data));
                }
            },
        );
    };

    const onDeleteExt = async (_id, device_id) => {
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
        } catch (e) {
            toast.error(e.message);
        }
    };

    useEffect(() => {
        if (building && building.panels) {
            let pan = _.cloneDeep(building.panels) || [];
            dispatch(loadPanels(pan));
        }
    }, [building]);

    const onUpdateTag = async (deviceId, columnName, value) => {
        try {
            const { data, error } = await updatePanelDeviceAPI(
                project_id,
                building_id,
                deviceId,
                { [columnName]: value },
            );
            if (error) {
                toast.error(error);
                return false;
            }
            dispatch(updateBuilding(data));
            return true;
        } catch (e) {
            toast.error(e.message);
            return false;
        }
    };

    const [rowsPH, setRowsPH] = useState("");
    const [unitsPH, setUnitsPH] = useState("");
    useEffect(() => {
        t("rows").then(setRowsPH);
        t("units").then(setUnitsPH);
    }, []);

    const [draggedRow, setDraggedRow] = useState({});

    function getIndexes(rowTo, rowFrom) {
        const regex = /\d+\.\d+/;
        if (!rowTo.no || !rowFrom.no) return null;
        if (!rowTo.no.match(regex) || !rowFrom.no.match(regex)) return null;
        const splitFrom = rowFrom.no.split(".");
        const splitTo = rowTo.no.split(".");
        const [deviceFrom, extensionFrom] = [
            Number(splitFrom[0]),
            Number(splitFrom[1]),
        ];
        const [deviceTo, extensionTo] = [Number(splitTo[0]), Number(splitTo[1])];
        return {
            deviceFrom,
            extensionFrom,
            deviceTo,
            extensionTo,
        };
    }

    function rowOnDragStart(e, id, row) {
        setDraggedRow(row);
    }

    function rowOnDrop(e, id, row) {
        const indexes = getIndexes(row, draggedRow);
        if (!indexes) return;

        const deviceFrom = draggedRow.deviceId;
        const deviceTo = row.deviceId;

        // prevent drag and drop to be between two devices
        // if (indexes.deviceFrom !== indexes.deviceTo) return;
        // if (indexes.extensionFrom === indexes.extensionTo) return;

        // if it is the same - then stop
        if (
            indexes.deviceFrom === indexes.deviceTo &&
            indexes.extensionFrom === indexes.extensionTo
        )
            return;

        draggedRow.reorder(
            indexes.extensionTo - 1,
            indexes.deviceTo - 1,
            deviceFrom,
            deviceTo,
        );
    }

    function rowOnDragEnd() {
        setDraggedRow({});
    }

    const [columns, setColumns] = useState([]);

    useEffect(() => {
        panelColumns({
            project_id,
            building_id,
            deviceOptions,
            onSelectPanelDevice,
            onDeleteDevice,
            onDeleteExt,
        }).then(setColumns);
    }, [panels, building_id]);

    // no at the left of row of device (device id)
    let no = 1;

    const isPanelFormValid = !!(
        editPanel?.name &&
        editPanel?.rows &&
        editPanel?.units
    );

    return (
        <>
            <section className="sec-main sec-default">
                <div className="row align-items-center mb-4">
                    <div className="col-5 d-flex align-items-center">
                        <h3 className="fw-black">
                            <T s="Panels" />
                        </h3>
                        <div className="cl-collapse bg-transparent border-0">
                            <div
                                className="cl-collp-head row g-0"
                                data-bs-toggle="collapse"
                                data-bs-target={`[id^='panel_']`}
                                aria-expanded={true}
                            >
                                <img
                                    src="/assets/images/icons/collp-arrow-up.svg"
                                    className="cl-collp-arrow"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="col-7 text-end d-flex align-items-center justify-content-end">
                        <button
                            className="cl-btn c-transp c-dark-3 s-sm has-plus ms-3"
                            onClick={() => {
                                setEditPanel({});
                            }}
                        >
                            <T s="Add a Panel" />
                        </button>
                    </div>
                </div>
                <div className="row w-full">
                    <div className="col-xl-9 col-12">
                        {panels.map((panel) => {
                            const act = formatedPanelDevices.filter(
                                (f) => f.panelId === panel._id,
                            );
                            const usedSize = act.reduce(
                                (a, c) =>
                                    a + (c?.referenceFormatted?.size || 0) + c?.extSize || 0,
                                0,
                            );
                            const free = (panel.rows || 0) * (panel.units || 0) - usedSize;

                            // rows of panel table
                            const rows = [];

                            // fills rows with device and extenstions
                            for (const device of act) {
                                // no of actuator
                                device.no = "";

                                // only MSA modules are numbered
                                if (device?.referenceFormatted?.label?.startsWith("MSA")) {
                                    device.no = String(no);
                                    no++;
                                }
                                rows.push(device);

                                // add extensions as child rows
                                rows.push(
                                    ...device.extensions.map((e, subIndex) => {
                                        const isMovable = device.no !== "";
                                        const isFirst = subIndex === 0;
                                        const isLast = subIndex === device.extensions.length - 1;
                                        // number it if parent is numbered
                                        const no =
                                            device.no === "" ? "" : `${device.no}.${subIndex + 1}`;
                                        return {
                                            no,
                                            isMovable,
                                            isFirst,
                                            deviceId: device._id,
                                            _id: e._id,
                                            isLast,
                                            extensionIndex: subIndex,
                                            reorder: async (
                                                newIndex,
                                                newDeviceIndex,
                                                deviceFrom,
                                                deviceTo,
                                            ) => {
                                                await reorderExtension(
                                                    device._id,
                                                    e._id,
                                                    newIndex,
                                                    deviceTo,
                                                );
                                            },
                                            referenceFormatted: {
                                                size: e?.extref?.size,
                                                description: e?.extref?.description,
                                                label: e?.extref?.reference,
                                            },
                                        };
                                    }),
                                );
                            }

                            return (
                                <div
                                    className="cl-collapse mb-4"
                                    key={`${panel?._id}_${building_id}`}
                                >
                                    <div
                                        className="cl-collp-head row g-0"
                                        data-bs-toggle="collapse"
                                        data-bs-target={`#panel_${panel._id}`}
                                        aria-expanded="true"
                                    >
                                        <div className="col">
                                            <div className="row align-items-center">
                                                <div className="col">
                                                    <h4 className="fw-bold txt-color-dark-1 d-flex align-items-baseline">
                                                        {panel?.name}
                                                    </h4>
                                                </div>

                                                <div className="col text-end d-flex justify-content-end">
                                                    <h5 className="fw-medium txt-color-dark-4 d-flex align-items-baseline">
                                                        <T s="Size" />: {panel.rows} x {panel.units} U (
                                                        {free} U <T s="available" />)
                                                        <div className="d-flex align-items-center ms-3">
                                                            <EditButton
                                                                onClick={() => {
                                                                    onEdit(panel._id);
                                                                }}
                                                            />
                                                            <DeleteButton
                                                                onClick={() => onDelete(panel._id)}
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
                                    <div className="collapse show" id={`panel_${panel._id}`}>
                                        <div className="cl-collp-body hr-top">
                                            <ReactTable
                                                onDragStart={rowOnDragStart}
                                                onDrop={rowOnDrop}
                                                onDragEnd={rowOnDragEnd}
                                                data={rows}
                                                columns={columns}
                                                style={{ width: "100%", padding: 0 }}
                                                updateEditableCell={onUpdateTag}
                                            />
                                            <div className="text-end mt-3">
                                                <AddPanelDevice
                                                    deviceOptions={deviceOptions}
                                                    disbaled={free <= 0}
                                                    changeDeviceRef={(newDeviceId, refValue) =>
                                                        onSelectPanelDevice(
                                                            panel._id,
                                                            newDeviceId,
                                                            "reference",
                                                            { value: refValue },
                                                        )
                                                    }
                                                    onAddPanelDevice={onAddPanelDevice}
                                                    panelId={panel._id}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="col-xl-3 col-12">
                        <ChannelSummary refresh={selector} />
                    </div>
                </div>
            </section>
            <Modal
                show={!!editPanel}
                dialogClassName={"modal-dialog-centered"}
                className={"modal-form"}
            >
                <button
                    type="button"
                    className="cl-btn-close btn-icn"
                    onClick={(e) => setEditPanel(undefined)}
                    aria-label="Close"
                >
                    <img src="/assets/images/icons/modal-close.svg" />
                </button>
                <div className="modal-body">
                    <h3 className="fw-bold txt-color-dark-1 mb-4">
                        <T s="Add a Panel" />
                    </h3>
                    <div className="row mb-4 align-items-center">
                        <div className="col-8">
                            <div>
                                <label htmlFor="inp-pnname" className="h5 fw-medium mb-2">
                                    <T s="Name" />
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    onChange={onChangeInput}
                                    value={editPanel?.name}
                                    className="form-control"
                                    id="inp-pnname"
                                />
                            </div>
                        </div>
                        <div className="col-4">
                            <div>
                                <label htmlFor="inp-pntag" className="h5 fw-medium mb-2">
                                    <T s="Tag" />
                                </label>
                                <input
                                    type="text"
                                    name="tag"
                                    className="form-control"
                                    onChange={onChangeInput}
                                    value={editPanel?.tag}
                                    id="inp-pntag"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="inp-pndesc" className="h5 fw-medium mb-2">
                            <T s="Description" />
                        </label>
                        <textarea
                            name="description"
                            id="inp-pndesc"
                            className="form-control"
                            onChange={onChangeInput}
                            value={editPanel?.description}
                        ></textarea>
                    </div>
                    <div className="row mb-4 align-items-center">
                        <div className="col-12">
                            <label htmlFor="inp-pnsize1" className="h5 fw-medium mb-2">
                                <T s="Size" />
                            </label>
                        </div>
                        <div className="col-6">
                            <input
                                type="text"
                                name="rows"
                                className="form-control"
                                id="inp-pnsize1"
                                onChange={onChangeInput}
                                value={editPanel?.rows}
                                placeholder={rowsPH}
                            />
                        </div>
                        <div className="col-6">
                            <input
                                type="text"
                                name="units"
                                className="form-control"
                                id="inp-pnsize2"
                                onChange={onChangeInput}
                                value={editPanel?.units}
                                placeholder={unitsPH}
                            />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="inp-pnloc" className="h5 fw-medium mb-2">
                            <T s="Location" />
                        </label>
                        <ReactSelect
                            name={"location"}
                            options={roomsOptions}
                            value={editPanel?.location}
                            onChange={(value, { name }) =>
                                onChangeInput({ target: { name, value } })
                            }
                        />
                    </div>
                    <div>
                        <button
                            className="cl-btn w-100"
                            onClick={onSavePanel}
                            disabled={!isPanelFormValid}
                        >
                            <T s="Save" />
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

export default Panels;

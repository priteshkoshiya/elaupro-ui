import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { usePreloader } from "../Preloader";
import { Modal } from "react-bootstrap";
import {
  addRoomAPI,
  deleteRoomAPI,
  updateBuildingAPI,
  updateRoomAPI,
} from "../../api";
import { toast } from "react-toastify";
import { updateBuilding } from "../../reducers/buildings";
import BuildingArea from "./building-area";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import { Icon } from '@iconify/react';
import CustomIconPicker from '../common/IconPicker/CustomIconPicker';

// Helper function to remove accents for search tolerance
function removeAccents(str) {
  if (!str) return "";
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function Building({ building_id, project_id }) {
  const { buildings = [] } = useSelector((s) => s);
  const dispatch = useDispatch();
  const { showPreloader } = usePreloader();
  const [areas, setAreas] = useState([]);
  const [editArea, setEditArea] = useState();
  const [editRoom, setEditRoom] = useState();
  const [editRooms, setEditRooms] = useState();
  const [building, setBuilding] = useState({});
  const [filter, setFilter] = useState({});

  useEffect(() => {
    const b = buildings.find((f) => f._id === building_id) || {};
    const { areas = [], devices = [] } = b;

    const remapArea = (area) => {
      if (area.rooms) {
        for (let room of area.rooms) {
          room.deviceCount = devices.filter(
            ({ roomId, deletedAt }) => roomId === room._id && !deletedAt,
          ).length;
        }
      }
      return { ...area };
    };
    if (areas) {
      let filtered = [...areas].map(remapArea);
      if (filter.area && filter.area !== "*") {
        filtered = filtered.filter((f) => f.name === filter.area);
      }
      if (filter.search && filter.search.length > 0) {
        const searchTerm = removeAccents(filter.search.toLowerCase());
        filtered = filtered
          .map((m) => {
            if (!m.rooms) {
              return m;
            }
            let rooms = m.rooms.filter(
              (f) =>
                removeAccents(f.name.toLowerCase()).indexOf(searchTerm) > -1 ||
                (f.description &&
                  removeAccents(f.description.toLowerCase()).indexOf(searchTerm) > -1),
            );
            return { ...m, rooms };
          })
          .filter((f) => f.rooms && f.rooms.length > 0);
      }
      if (filter.room) {
        filtered = filtered
          .map((m) => {
            if (!m.rooms) {
              return m;
            }
            let rooms = m.rooms.filter((f) => f.name === filter.room);
            return { ...m, rooms };
          })
          .filter((f) => !f.rooms || f.rooms.length === 0);
      }
      filtered = filtered.map((m, index) => {
        if (!m.rooms) {
          m.rooms = [];
        }
        return {
          ...m,
          index: index + 1,
          rooms: m.rooms.map((r, index) => ({ ...r, index: index + 1 })),
        };
      });
      setAreas(filtered);
    } else {
      setAreas([]);
    }
    if (b) {
      setBuilding(b);
    }
  }, [buildings, building_id, filter]);
  const onChangeAreaInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      setEditArea({
        ...editArea,
        [name]: _value,
      });
    }
  };
  const onChangeRoomInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      setEditRoom({
        ...editRoom,
        [name]: _value,
      });
    }
  };

  const onChangeRoomsInput = (event, index) => {
    const { name, value } = event.target;

    // For room name and description, always keep as string
    // Only convert to integer for specific numeric fields if needed
    if (name !== undefined && name.length > 1 && value !== undefined) {
      const updatedRooms = [...editRooms.rooms];
      updatedRooms[index] = {
        ...updatedRooms[index],
        [name]: value, // Always keep as string for name and description
      };
      setEditRooms({
        ...editRooms,
        rooms: updatedRooms,
      });
    }
  };

  const addRoomToList = () => {
    const newRoom = {
      name: '',
      icon: 'fa-solid fa-house 100',
      areaId: editRooms.areaId
    };
    setEditRooms({
      ...editRooms,
      rooms: [...editRooms.rooms, newRoom],
    });
  };

  const removeRoomFromList = (index) => {
    const updatedRooms = editRooms.rooms.filter((_, i) => i !== index);
    setEditRooms({
      ...editRooms,
      rooms: updatedRooms,
    });
  };

  const updateRoomIcon = (index, icon) => {
    const updatedRooms = [...editRooms.rooms];
    updatedRooms[index] = {
      ...updatedRooms[index],
      icon: icon,
    };
    setEditRooms({
      ...editRooms,
      rooms: updatedRooms,
    });
  };
  const saveArea = async () => {
    const { _id } = editArea;
    const b = building.areas || [];
    try {
      let a;
      if (_id === undefined) {
        a = [...b, editArea];
      } else {
        const areaIndex = b.map((m) => m._id).indexOf(_id);
        if (areaIndex === -1) {
          return;
        }
        b[areaIndex] = editArea;
        a = [...b];
      }
      setEditArea();
      saveBuilding(a).catch(console.error);
    } catch (e) {}
  };
  const saveRoom = async () => {
    const { areaId, _id } = editRoom;
    if (areaId && !building.areas) {
      return;
    }

    delete editRoom._id;
    try {
      const { error, data } = !_id
        ? await addRoomAPI(project_id, building_id, areaId, editRoom)
        : await updateRoomAPI(project_id, building_id, areaId, _id, editRoom);
      if (error) {
        return toast.error(error);
      }
      setEditRoom();
      dispatch(updateBuilding(data));
    } catch (e) {
      toast.error(e.message);
    }
  };

  const saveRooms = async () => {
    const { areaId, rooms } = editRooms;
    if (!areaId || !building.areas || !rooms || rooms.length === 0) {
      return;
    }

    try {
      showPreloader(true);
      let latestData = null;

      // Save each room sequentially
      for (const room of rooms) {
        if (room.name && typeof room.name === 'string' && room.name.trim() !== '') {
          const roomToSave = { ...room };
          delete roomToSave.areaId;

          const { error, data } = await addRoomAPI(project_id, building_id, areaId, roomToSave);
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
      setEditRooms();
    } catch (e) {
      showPreloader(false);
      toast.error(e.message);
    }
  };
  const removeArea = async (areaId) => {
    if (
      !(await confirmModal(await t("Do you really want to delete this area?")))
    ) {
      return;
    }
    const b = building.areas || [];
    const areaIndex = b.map((m) => m._id).indexOf(areaId);
    if (areaIndex === -1) {
      return;
    }
    b.splice(areaIndex, 1);
    saveBuilding(b).catch(console.error);
  };

  const removeRoom = async (areaId, roomId) => {
    if (
      !(await confirmModal(await t("Do you really want to delete this room?")))
    ) {
      return;
    }
    try {
      const { error, data } = await deleteRoomAPI(
        project_id,
        building_id,
        areaId,
        roomId,
      );
      if (error) {
        return toast.error(error);
      }
      setEditRoom();
      setEditRooms();
      dispatch(updateBuilding(data));
    } catch (e) {
      toast.error(e.message);
    }
  };
  const saveBuilding = async (a) => {
    try {
      const { data, error } = await updateBuildingAPI(project_id, building_id, {
        areas: a,
      });
      showPreloader(false);

      if (error) {
        return toast.error(error);
      }
      dispatch(updateBuilding(data));
    } catch (err) {
      showPreloader(false);
      return toast.error(err.message);
    }
  };
  const updateSwitchers = (
    { target: { name, checked, value } },
    areaId,
    roomId,
  ) => {
    const b = building.areas || [];
    const areaIndex = b.map((m) => m._id).indexOf(areaId);
    if (areaIndex === -1 || !b[areaIndex].rooms) {
      return;
    }
    const roomIndex = b[areaIndex].rooms.map((m) => m._id).indexOf(roomId);
    if (roomIndex === -1) {
      return;
    }
    b[areaIndex].rooms[roomIndex][name] =
      checked !== undefined ? checked : value;
    saveBuilding(b).catch(console.error);
  };
  const updatePermissions = (changes, areaId, roomId) => {
    const b = building.areas || [];
    const areaIndex = b.map((m) => m._id).indexOf(areaId);
    if (areaIndex === -1 || !b[areaIndex].rooms) {
      return;
    }
    const roomIndex = b[areaIndex].rooms.map((m) => m._id).indexOf(roomId);
    if (roomIndex === -1) {
      return;
    }
    if (!b[areaIndex].rooms[roomIndex].permissions) {
      b[areaIndex].rooms[roomIndex].permissions = 1;
    }
    b[areaIndex].rooms[roomIndex].permissions += changes;
    if (b[areaIndex].rooms[roomIndex].permissions < 1) {
      b[areaIndex].rooms[roomIndex].permissions = 1;
    }
    saveBuilding(b).catch(console.error);
  };
  const applyFilter = (type, { target: { name, value } }) => {
    setFilter({ ...filter, [type]: value });
  };
  const FontPickerProps = {
    icons: [
      "fa-solid fa-house 100",
      "fa-solid fa-city 101",
      "fa-solid fa-mug-saucer 102",
      "fa-solid fa-bed 103",
      "fa-solid fa-bed-front 104",
      "fa-solid fa-bed-bunk 105",
      "fa-solid fa-toilet 106",
      "fa-solid fa-garage 107",
      "fa-solid fa-square-parking 108",
      "fa-solid fa-trash 109",
      "fa-solid fa-couch 110",
      "fa-solid fa-house-tree 111",
      "fa-solid fa-table-picnic 112",
      "fa-solid fa-sink 113",
      "fa-solid fa-shower 114",
      "fa-solid fa-toilet-paper-blank-under 115",
      "fa-solid fa-film 116",
      "fa-solid fa-oven 117",
      "fa-solid fa-washing-machine 118",
      "fa-solid fa-utensils 119",
      "fa-solid fa-stairs 120",
      "fa-solid fa-grill 121",
      "fa-solid fa-martini-glass 122",
      "fa-solid fa-water-ladder 123",
      "fa-solid fa-party-horn 124",
      "fa-solid fa-bath 125",
      "fa-solid fa-fire 126",
      "fa-solid fa-tv 127",
      "fa-solid fa-hot-tub-person 128",
      "fa-solid fa-car-garage 129",
      "fa-solid fa-books 130",
      "fa-solid fa-chair 131",
      "fa-solid fa-loveseat 132",
      "fa-solid fa-computer 133",
      "fa-solid fa-plate-utensils 134",
      "fa-solid fa-projector 135",
    ],
    theme: "bluegrey",
    renderUsing: "class",
    value: editRoom?.icon,
    onChange: (icon) => {
      if (editRoom) {
        setEditRoom({ ...editRoom, icon });
      }
    },
    isMulti: false,
    showCategory: false,
    showSearch: false,
    closeOnSelect: true,
    appendTo: "body",
    iconsPerPage: 25,
  };

  const [searchPH, setSearchPH] = useState("");
  const [roomNamePH, setRoomNamePH] = useState("");
  const [roomDescPH, setRoomDescPH] = useState("");
  const [removeRoomTip, setRemoveRoomTip] = useState("");
  const [addRoomTip, setAddRoomTip] = useState("");

  useEffect(() => {
    t("Search Filter").then(setSearchPH);
    t("Room name").then(setRoomNamePH);
    t("Room description").then(setRoomDescPH);
    t("Remove room").then(setRemoveRoomTip);
    t("Add another room").then(setAddRoomTip);
  }, []);

  return (
    <>
      <section className="sec-main sec-default">
        <div className="row align-items-center mb-4">
          <div className="col-6 d-flex align-items-center">
            <h3 className="fw-black">{building.name}</h3>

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

          <div className="col-6 text-end d-flex align-items-center justify-content-end">
            <button
              className="cl-btn c-transp c-dark-3 s-sm has-plus"
              onClick={() => setEditArea({})}
            >
              <T s="Add Area" />
            </button>

            <select
              className="form-select select-filter ms-3"
              name="floor"
              onChange={(e) => applyFilter("area", e)}
            >
              <option value="*" selected>
                <T s="Select Area" />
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

            <div className="search-block search-filter ms-3">
              <div className="inp-bl has-icn-s">
                <input
                  type="text"
                  name="search"
                  placeholder={searchPH}
                  className="form-control search-inp"
                  onChange={(e) => applyFilter("search", e)}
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
        </div>

        {areas.map((area, areaIndex) => {
          return (
            <div className="cl-collapse mb-4" key={`${area._id}`}>
              <div
                className="cl-collp-head row g-0"
                data-bs-toggle="collapse"
                data-bs-target={`#cl-collp-${area._id}`}
                aria-expanded="true"
              >
                <div className="col">
                  <h4 className="fw-bold txt-color-dark-1">{area.name}</h4>
                </div>
                <div style={{ width: 80 }}>
                  <button
                    className="btn btn-icn size-30 bord-circle"
                    onClick={() => setEditArea({ ...areas[areaIndex] })}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M6.63017 1.79962L2.52517 6.14462C2.37017 6.30962 2.22017 6.63462 2.19017 6.85962L2.00517 8.47962C1.94017 9.06462 2.36017 9.46462 2.94017 9.36462L4.55017 9.08962C4.77517 9.04962 5.09017 8.88462 5.24517 8.71462L9.35017 4.36962C10.0602 3.61962 10.3802 2.76462 9.27517 1.71962C8.17517 0.68462 7.34017 1.04962 6.63017 1.79962Z"
                        stroke="currentColor"
                        strokeMiterlimit="10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M5.94482 2.52539C6.15982 3.90539 7.27982 4.96039 8.66982 5.10039"
                        stroke="currentColor"
                        strokeMiterlimit="10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M1.5 11H10.5"
                        stroke="currentColor"
                        strokeMiterlimit="10"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <a
                    href="#"
                    className="btn-icn size-30 bord-circle ms-2"
                    onClick={() => removeArea(area._id)}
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
                </div>
                <div className="col-auto ps-4">
                  <img
                    src="/assets/images/icons/collp-arrow-up.svg"
                    className="cl-collp-arrow"
                  />
                </div>
              </div>
              <div className="collapse show" id={`cl-collp-${area._id}`}>
                <div className="cl-collp-body hr-top">
                  <div className="row align-items-center mt-2 mb-4">
                    <div className="col-6">
                      <h4 className="fw-black">Rooms</h4>
                    </div>
                    <div className="col-6 text-end d-flex align-items-center justify-content-end">
                      <button
                        className="cl-btn s-sm has-plus"
                        onClick={() => setEditRooms({
                          areaId: area._id,
                          rooms: [{
                            name: '',
                            icon: 'fa-solid fa-house 100',
                            areaId: area._id
                          }]
                        })}
                      >
                        <T s="Add Room" />
                      </button>
                    </div>
                  </div>
                  <BuildingArea
                    data={area.rooms || []}
                    updatePermissions={updatePermissions}
                    updateSwitchers={updateSwitchers}
                    onEdit={setEditRoom}
                    removeRoom={removeRoom}
                    project_id={project_id}
                    building_id={building_id}
                    areaId={area._id}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </section>
      {editRoom && (
        <Modal
          show={!!editRoom}
          dialogClassName={"modal-dialog-centered"}
          className={"modal-form"}
        >
          <button
            type="button"
            className="cl-btn-close btn-icn"
            onClick={() => setEditRoom()}
            aria-label="Close"
          >
            <img src="/assets/images/icons/modal-close.svg" />
          </button>
          <div className="modal-body">
            <h3 className="fw-bold txt-color-dark-1 mb-4">
              {editRoom?.name ? <T s="Edit" /> : <T s="Add" />} <T s="Room" />
            </h3>
            <>
              <div className="avatar-bl mb-3">
                <div className="row g-0 align-items-center">
                  <div className="col-auto">
                    <div className="image-avatar1">
                      <CustomIconPicker 
                        value={editRoom?.icon}
                        onChange={(icon) => {
                          if (editRoom) {
                            setEditRoom({ ...editRoom, icon });
                          }
                        }}
                        icons={FontPickerProps.icons}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mb-3">
                <label htmlFor="inp-rmname" className="h5 fw-medium mb-2">
                  <T s="Room Name" />
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  id="inp-rmname"
                  value={editRoom?.name}
                  onChange={onChangeRoomInput}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="inp-rmdesc" className="h5 fw-medium mb-2">
                  <T s="Room Description" />
                </label>
                <textarea
                  name="description"
                  id="inp-rmdesc"
                  className="form-control"
                  value={editRoom?.description}
                  onChange={onChangeRoomInput}
                ></textarea>
              </div>

              <div>
                <button className="cl-btn w-100" onClick={(e) => saveRoom()}>
                  <T s="Save" />
                </button>
              </div>
            </>
          </div>
        </Modal>
      )}
      {editRooms && (
        <Modal
          show={!!editRooms}
          dialogClassName={"modal-dialog-centered modal-lg"}
          className={"modal-form"}
        >
          <button
            type="button"
            className="cl-btn-close btn-icn"
            onClick={() => setEditRooms()}
            aria-label="Close"
          >
            <img src="/assets/images/icons/modal-close.svg" />
          </button>
          <div className="modal-body">
            <h3 className="fw-bold txt-color-dark-1 mb-4">
              <T s="Add Rooms" />
            </h3>

            <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              {editRooms.rooms.map((room, index) => (
                <div key={index} className="border rounded p-3 mb-3 position-relative">
                  {editRooms.rooms.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger position-absolute"
                      style={{ top: '10px', right: '10px' }}
                      onClick={() => removeRoomFromList(index)}
                      title={removeRoomTip}
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M9 3L3 9M3 3L9 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </button>
                  )}

                  <div className="row align-items-start">
                    <div className="col-auto">
                      <div className="image-avatar1">
                        <CustomIconPicker
                          value={room.icon}
                          onChange={(icon) => updateRoomIcon(index, icon)}
                          icons={FontPickerProps.icons}
                        />
                      </div>
                    </div>
                    <div className="col" style={{ paddingLeft: '15px', paddingRight: '50px' }}>
                      <div>
                        <input
                          type="text"
                          name="name"
                          className="form-control"
                          value={room.name || ''}
                          onChange={(e) => onChangeRoomsInput(e, index)}
                          placeholder={roomNamePH}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="text-center mb-3">
                <button
                  type="button"
                  className="cl-btn c-transp s-sm has-plus"
                  onClick={addRoomToList}
                  title={addRoomTip}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="me-2">
                    <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  <T s="Add Another Room" />
                </button>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                className="cl-btn flex-fill"
                onClick={saveRooms}
                disabled={!editRooms.rooms.some(r => r.name && typeof r.name === 'string' && r.name.trim() !== '')}
              >
                <T s="Save All Rooms" />
              </button>
              <button
                className="cl-btn c-transp flex-fill"
                onClick={() => setEditRooms()}
              >
                <T s="Cancel" />
              </button>
            </div>
          </div>
        </Modal>
      )}
      {editArea && (
        <Modal
          show={!!editArea}
          dialogClassName={"modal-dialog-centered"}
          className={"modal-form"}
        >
          <button
            type="button"
            className="cl-btn-close btn-icn"
            onClick={() => setEditArea()}
            aria-label="Close"
          >
            <img src="/assets/images/icons/modal-close.svg" />
          </button>
          <div className="modal-body">
            <h3 className="fw-bold txt-color-dark-1 mb-4">
              {editArea?.name ? <T s="Edit" /> : <T s="Add" />} <T s="Area" />
            </h3>
            <>
              <div className="mb-3">
                <label htmlFor="inp-flname" className="h5 fw-medium mb-2">
                  <T s="Area Name" />
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  id="inp-flname"
                  value={editArea?.name}
                  onChange={onChangeAreaInput}
                />
              </div>
              <div className="mb-4">
                <label htmlFor="inp-fldesc" className="h5 fw-medium mb-2">
                  <T s="Area Description" />
                </label>
                <textarea
                  name="description"
                  id="inp-fldesc"
                  className="form-control"
                  value={editArea?.description}
                  onChange={onChangeAreaInput}
                ></textarea>
              </div>
              <div>
                <button className="cl-btn w-100" onClick={saveArea}>
                  <T s="Save" />
                </button>
              </div>
            </>
          </div>
        </Modal>
      )}
    </>
  );
}

export default Building;

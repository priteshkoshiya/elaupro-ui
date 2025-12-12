import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactTable from "../ReactTable";
import { useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { usePreloader } from "../Preloader";
import { toast } from "react-toastify";
import {
  addBuildingAPI,
  deleteBuildingAPI,
  updateBuildingAPI,
} from "../../api";
import { addBuilding, deleteBuilding } from "../../reducers/buildings";
import { Modal } from "react-bootstrap";
import * as _ from "lodash";
import buildingColumns from "./building-columns";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

function Buildings() {
  const { project_id = "*" } = useParams();
  const [data, setData] = useState();
  const { buildings = [] } = useSelector((s) => s);
  const dispatch = useDispatch();
  const { showPreloader } = usePreloader();
  const [filter, setFilter] = useState({});
  const applyFilter = ({ target: { name, value } }) => {
    setFilter({ ...filter, [name]: value });
  };
  const buildingFiltered = useMemo(() => {
    let bf = buildings;
    if (filter.search && filter.search.length > 0) {
      bf = buildings.filter(
        (f) =>
          f.name.toLowerCase().indexOf(filter.search.toLowerCase()) > -1 ||
          (f.description &&
            f.description.toLowerCase().indexOf(filter.search.toLowerCase()) >
              -1),
      );
    }
    bf.forEach((building) => {
      const devices = building.devices.map((m, index) => {
        if (building.deviceTypeLinked[index]) {
          m.deviceTypeLinked = building.deviceTypeLinked[index];
        }
        return m;
      });
      building.roomCount = 0;
      if (building.areas) {
        building.roomCount = building.areas.reduce((a, c) => {
          if (c?.rooms) {
            return a + c.rooms.length;
          }
          return a;
        }, 0);
        building.deviceCount = building.areas.reduce((a, c) => {
          let count = 0;
          if (c?.rooms) {
            for (let room of c.rooms) {
              count += devices.filter(
                ({ roomId }) => roomId === room._id,
              ).length;
            }
          }
          return a + count;
        }, 0);
      }
    });
    return bf;
  }, [buildings, filter]);
  const createBuilding = async () => {
    try {
      showPreloader(true);
      const { data: d, error } = !data._id
        ? await addBuildingAPI(project_id, data)
        : await updateBuildingAPI(project_id, data._id, data);
      showPreloader(false);

      if (error) {
        return toast.error(error);
      }
      dispatch(addBuilding(d));
      setData();
    } catch (err) {
      showPreloader(false);
      return toast.error(err.message);
    }
  };
  const buildingsRef = useRef([]);
  useEffect(() => {
    buildingsRef.current = buildings;
  }, [buildings]);

  const but = useRef();
  const butClose = useRef();
  const onEdit = (id) => {
    const b = buildingsRef.current.find((f) => f._id === id);

    if (b) {
      setData({ ...b });
    }
  };
  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      if (name.includes(".")) {
        const [obj, val] = name.split(".");
        const o = data[obj] || {};

        o[val] = value;
        setData({
          ...data,
          [obj]: o,
        });
      } else {
        setData({
          ...data,
          [name]: _value,
        });
      }
    }
  };
  const onDelete = async (building_id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete this building?"),
      ))
    ) {
      return;
    }
    try {
      showPreloader(true);
      const { error } = await deleteBuildingAPI(project_id, building_id);
      showPreloader(false);
      if (error) {
        return toast.error(error);
      }
      dispatch(deleteBuilding(building_id));
    } catch (err) {
      showPreloader(false);
      console.error(err.message);
      return toast.error(err.message);
    }
  };
  const columns = useMemo(() => {
    return buildingColumns({ onEdit, project_id, onDelete });
  }, [project_id]);

  const [searchPH, setSearchPH] = useState("");
  useEffect(() => {
    t("Search Filter").then(setSearchPH);
  }, []);

  return (
    <>
      <section className="sec-main sec-default">
        <div className="row align-items-center mb-4">
          <div className="col-6">
            <h3 className="fw-black">
              <T s="Buildings" />
            </h3>
          </div>
          <div className="col-6 text-end d-flex align-items-center justify-content-end">
            <button
              ref={but}
              className="cl-btn c-transp c-dark-3 s-sm has-plus"
              onClick={() => setData({})}
            >
              <T s="Add Buildings" />
            </button>
            <div className="search-block search-filter ms-3">
              <div className="inp-bl has-icn-s">
                <input
                  type="text"
                  name="search"
                  placeholder={searchPH}
                  className="form-control search-inp"
                  onChange={applyFilter}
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
        <div className="row w-full">
          <div className="col-8">
            <ReactTable columns={columns} data={buildingFiltered} />
          </div>
        </div>
      </section>
      {data && (
        <Modal
          show={!!data}
          dialogClassName={"modal-dialog-centered"}
          className={"modal-form"}
        >
          <button
            type="button"
            className="cl-btn-close btn-icn"
            data-bs-dismiss="modal"
            aria-label="Close"
            ref={butClose}
            onClick={() => setData(undefined)}
          >
            <img src="/assets/images/icons/modal-close.svg" />
          </button>
          <div className="modal-body">
            <h3 className="fw-bold txt-color-dark-1 mb-4">
              {data?._id ? <T s="Edit" /> : <T s="Add" />} <T s="Building" />
            </h3>
            <div className="mb-3">
              <label htmlFor="inp-blname" className="h5 fw-medium mb-2">
                <T s="Building Name" />
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                id="inp-blname"
                onChange={onChangeInput}
                value={data?.name}
              />
            </div>
            <div className="mb-4">
              <label htmlFor="inp-bldesc" className="h5 fw-medium mb-2">
                <T s="Building Description" />
              </label>
              <textarea
                name="description"
                id="inp-bldesc"
                className="form-control"
                onChange={onChangeInput}
                value={data?.description}
              ></textarea>
            </div>
            <div>
              <button className="cl-btn w-100" onClick={createBuilding}>
                <T s="Save" />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default Buildings;

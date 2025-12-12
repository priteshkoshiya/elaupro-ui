import React, { useMemo, useState, useEffect } from "react";
import RenderInModal from "../Helpers/render-in-modal";
import { useParams } from "react-router";
import { Link } from "react-router-dom";
import ReactTable, { selectColumn } from "../ReactTable";
import { useDispatch, useSelector } from "react-redux";
import * as _ from "lodash";
import { toast } from "react-toastify";
import { deleteDeviceTypeAPI } from "../../api/device-types-api";
import { deleteDeviceType } from "../../reducers/device-types";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

const defaultColumnsFunction = async (props) => [
  selectColumn,
  {
    accessorKey: "index",
    id: "no",
    header: await t("No"),
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => ({ name: row.name, id: row._id }),
    id: "name",
    cell: (info) => {
      const { name } = info.getValue();
      return (
        <div className="row g-0 align-items-center">
          <span className="fw-bold txt-color-dark-2">{name}</span>
        </div>
      );
    },
    header: () => (
      <span>
        <T s="DEVICE NAME" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "description",
    cell: (info) => {
      const value = info.getValue();
      if (!value) return "";
      const maxLength = 50;
      const truncated = value.length > maxLength 
        ? `${value.substring(0, maxLength)}...` 
        : value;
      return <div title={value}>{truncated}</div>;
    },
    header: () => (
      <span>
        <T s="Description" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "deviceCategory",
    cell: (info) => {
      const value = info.getValue();
      return value?.name ? value.name : value;
    },
    header: () => (
      <span>
        <T s="CATEGORY" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorKey: "widgetType",
    cell: (info) => {
      const value = info.getValue();
      return value?.name ? value.name : value;
    },
    header: () => (
      <span>
        <T s="WIDGET" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    accessorFn: (row) => row?.channels?.length,
    id: "channels",
    cell: (info) => {
      const value = info.getValue();
      return <div className="row g-0 align-items-center">{value}</div>;
    },
    header: () => (
      <span>
        <T s="CHANNELS" />
      </span>
    ),
    footer: (props) => props.column.id,
  },
  {
    id: "action",
    accessorFn: (row) => row,
    cell: (info) => {
      const { _id } = info.getValue();
      return (
        <div className="d-flex">
          <Link
            to={`/projects/${props.project_id}/device-types/${_id}`}
            className="btn-icn size-30 bord-circle"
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
          </Link>
          <a
            href="#"
            className="btn-icn size-30 bord-circle ms-2"
            onClick={(e) => {
              e.preventDefault();
              props.onDelete(_id);
            }}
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

function DeviceTypes() {
  const { project_id = "*" } = useParams();
  const {
    categories = [],
    widgetTypes = [],
    deviceTypes = [],
  } = useSelector((s) => s);
  const dispatch = useDispatch();
  const [filter, setFilter] = useState({});
  const applyFilter = ({ target: { name, value } }) => {
    setFilter({ ...filter, [name]: value });
  };
  const deviceTypesMemo = useMemo(() => {
    let dts = _.cloneDeep(deviceTypes);
    dts = dts.map((dt, index) => {
      dt.deviceCategory =
        categories.find((f) => f._id === dt.deviceCategory) ||
        dt.deviceCategory;
      dt.widgetType =
        widgetTypes.find((f) => f.id === dt.widgetType) || dt.widgetType;

      dt.index = index + 1;
      return dt;
    });
    if (filter.search && filter.search.length > 0) {
      return dts.filter(
        (f) =>
          f.name.toLowerCase().indexOf(filter.search.toLowerCase()) > -1 ||
          (f.description &&
            f.description.toLowerCase().indexOf(filter.search.toLowerCase()) >
              -1),
      );
    }
    return dts;
  }, [deviceTypes, categories, widgetTypes, filter]);
  const onDelete = async (_id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete device type?"),
      ))
    ) {
      return;
    }
    deleteDeviceTypeAPI(project_id, _id).then(({ error }) => {
      if (error) {
        toast.error(error);
      } else {
        dispatch(deleteDeviceType(_id));
      }
    });
  };

  const [defaultColumns, setDefaultColumns] = useState([]);
  useEffect(() => {
    defaultColumnsFunction({ project_id, onDelete }).then(setDefaultColumns);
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
              <T s="Devices Types" />
            </h3>
          </div>
          <div className="col-6 text-end d-flex align-items-center justify-content-end">
            <Link
              to={`/projects/${project_id}/device-types/*`}
              className="cl-btn c-transp c-dark-3 s-sm has-plus"
            >
              <T s="Add Type" />
            </Link>
            <div className="search-block search-filter ms-3">
              <div className="inp-bl has-icn-s">
                <input
                  type="text"
                  name="search"
                  placeholder={searchPH}
                  onChange={applyFilter}
                  className="form-control search-inp"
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
        <ReactTable data={deviceTypesMemo} columns={defaultColumns} />
      </section>
      <RenderInModal>
        <div
          className="modal fade modal-form"
          id="modal-add-type"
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
                  <T s="Add Device Type" />
                </h3>
                <form>
                  <div className="mb-4">
                    <label htmlFor="inp-dvname" className="h5 fw-medium mb-2">
                      <T s="Device Name" />
                    </label>
                    <input
                      type="text"
                      name="dvname"
                      className="form-control"
                      id="inp-dvname"
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-dvdesc" className="h5 fw-medium mb-2">
                      <T s="Device Description" />
                    </label>
                    <textarea
                      name="dvdesc"
                      id="inp-dvdesc"
                      className="form-control"
                    ></textarea>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-dvcat" className="h5 fw-medium mb-2">
                      <T s="Category" />
                    </label>
                    <select className="form-select" name="dvcat" id="inp-dvcat">
                      <option val="1" selected>
                        <T s="Category" /> 1
                      </option>
                      <option value="2">Category 2</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="inp-dvwidget" className="h5 fw-medium mb-2">
                      <T s="Widget Type" />
                    </label>
                    <select
                      className="form-select"
                      name="dvwidget"
                      id="inp-dvwidget"
                    >
                      <option val="1" selected>
                        <T s="Widget Type" /> 1
                      </option>
                      <option value="2">Widget Type 2</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <label
                      htmlFor="inp-dvwidgets"
                      className="h5 fw-medium mb-2"
                    >
                      <T s="Widget Subtype" />
                    </label>
                    <select
                      className="form-select"
                      name="dvwidgets"
                      id="inp-dvwidgets"
                    >
                      <option val="1" selected>
                        <T s="Widget Subtype" /> 1
                      </option>
                      <option value="2">Widget Subtype 2</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <div className="row align-items-center mb-2">
                      <div className="col">
                        <div className="h5 fw-medium txt-color-dark-1">
                          <T s="Channels" />
                        </div>
                      </div>
                      <div className="col-auto">
                        <a href="#" className="cl-link s-md has-plus">
                          <T s="Add" />
                        </a>
                      </div>
                    </div>
                    <div className="table-block bordered table-r8">
                      <table className="table">
                        <thead>
                          <tr>
                            <th scope="col" className="check-col">
                              <T s="NO" />
                            </th>
                            <th scope="col">
                              <T s="Type" />
                              <a href="#" className="sort-btn">
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 14 14"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M10 6H4L7 2L10 6Z"
                                    fill="currentColor"
                                  />
                                  <path
                                    d="M4 8H10L7 12L4 8Z"
                                    fill="currentColor"
                                  />
                                </svg>
                              </a>
                            </th>
                            <th scope="col">
                              <T s="Function" />
                              <a href="#" className="sort-btn">
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 14 14"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M10 6H4L7 2L10 6Z"
                                    fill="currentColor"
                                  />
                                  <path
                                    d="M4 8H10L7 12L4 8Z"
                                    fill="currentColor"
                                  />
                                </svg>
                              </a>
                            </th>
                            <th scope="col" className="action-col">
                              <T s="Action" />
                              <a href="#" className="sort-btn">
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 14 14"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M10 6H4L7 2L10 6Z"
                                    fill="currentColor"
                                  />
                                  <path
                                    d="M4 8H10L7 12L4 8Z"
                                    fill="currentColor"
                                  />
                                </svg>
                              </a>
                            </th>
                          </tr>
                        </thead>
                        <tbody className="vh-middle">
                          <tr>
                            <td className="ph-4 fw-medium txt-color-dark-3">
                              1
                            </td>
                            <td className="fw-bold txt-color-dark-2">Output</td>
                            <td className="ph-4 fw-medium txt-color-dark-3">
                              Switch ON/OFF 10A
                            </td>
                            <td>
                              <a
                                href="#"
                                className="btn-icn size-30 bord-circle"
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
                              </a>
                              <a
                                href="#"
                                className="btn-icn size-30 bord-circle ms-2"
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
                            </td>
                          </tr>
                          <tr>
                            <td className="ph-4 fw-medium txt-color-dark-3">
                              1
                            </td>
                            <td className="fw-bold txt-color-dark-2">Output</td>
                            <td className="ph-4 fw-medium txt-color-dark-3">
                              Switch ON/OFF 10A
                            </td>
                            <td>
                              <a
                                href="#"
                                className="btn-icn size-30 bord-circle"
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
                              </a>
                              <a
                                href="#"
                                className="btn-icn size-30 bord-circle ms-2"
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
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="mb-4 d-flex align-items-center">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        name="mounted"
                        value="1"
                        id="ch-1"
                      />
                      <label className="form-check-label ms-2" htmlFor="ch-1">
                        <T s="Panel mounted" />
                      </label>
                    </div>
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

export default DeviceTypes;

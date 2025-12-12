import React from "react";
import RenderInModal from "../Helpers/render-in-modal";
import { useState, useEffect } from "react";
import ReportRows from "./ReportRows";
import CreateReport from "./CreateReport";

import T from "../../libs/translate/Component";

function Reports() {
  // to filter out report rows
  const [typeFilter, setTypeFilter] = useState("");

  return (
    <>
      <section className="sec-main sec-default">
        <div className="row align-items-center mb-4">
          <div className="col-5">
            <h3 className="fw-black">
              <T s="Reports" />
            </h3>
          </div>
          <div className="col-7 text-end d-flex align-items-center justify-content-end">
            <select
              onChange={(e) => setTypeFilter(e.target.value)}
              className="form-select select-filter w-lg ms-3"
              name="reptype"
            >
              <option value="" selected>
                <T s="All Types" />
              </option>
              <option value="Overview">Overview</option>
              <option value="Input List">Input List</option>
              <option value="Output List">Output List</option>
              <option value="Output List">Schematic List</option>
            </select>
            <button
              className="cl-btn s-sm has-plus ms-3"
              data-bs-toggle="modal"
              data-bs-target="#modal-add-report"
            >
              <T s="Create Report" />
            </button>
          </div>
        </div>

        <div className="cl-card card-table">
          <table className="table">
            <thead>
              <tr>
                <th scope="col" className="check-col">
                  <input type="checkbox" className="form-check-input s-md" />
                </th>
                <th scope="col">
                  <T s="TYPE" />
                </th>
                <th scope="col">
                  <T s="VERSION" />
                </th>
                <th scope="col">
                  <T s="FORMAT" />
                </th>
                <th scope="col">
                  <T s="Note" />
                </th>
                <th scope="col">
                  <T s="CREATED" />
                </th>
                <th scope="col">
                  <T s="Action" />
                </th>
              </tr>
            </thead>
            <tbody className="vh-middle">
              <ReportRows typeFilter={typeFilter} />
            </tbody>
          </table>
        </div>
      </section>
      <RenderInModal>
        <div
          className="modal fade modal-form"
          id="modal-add-report"
          data-bs-backdrop="static"
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered s-sm">
            <div className="modal-content">
              <button
                type="bsutton"
                className="cl-btn-close btn-icn"
                data-bs-dismiss="modal"
                aria-label="Close"
                id="btn-modal-close"
              >
                <img src="/assets/images/icons/modal-close.svg" />
              </button>
              <div className="modal-body">
                <CreateReport setTypeFilter={setTypeFilter} />
              </div>
            </div>
          </div>
        </div>
      </RenderInModal>
    </>
  );
}

export default Reports;

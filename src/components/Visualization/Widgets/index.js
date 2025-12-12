import React, { useMemo, useState, useEffect } from "react";
import ReactTable from "../../ReactTable";
import widgetColumns from "./widget-columns";
import { useParams } from "react-router";
import { deleteWidgetAPI } from "../../../api";
import { toast } from "react-toastify";
import { addBuilding } from "../../../reducers/buildings";
import { useDispatch} from "react-redux";
import ReactSelect from "react-select";
import confirmModal from "../../Modals/Confirm";
import { useNavigate } from "react-router-dom";
import { DeviceCategoryButton } from "../../common/Buttons/DeviceCategoryButton";
import { checkPermission } from "../../../permissions/check-permission";

import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";

// Helper function to remove accents for search tolerance
function removeAccents(str) {
  if (!str) return "";
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// mark "Error" to widget if widget's object's addresses are in a bad format
function setErrorWidget(widgetArray) {
  for (const widget of widgetArray) {
    // reset error state
    widget.error = "";

    // do not check for non-KNX widgets
    if (widget.protocolName !== "KNX") continue;
    for (const object of widget.objects) {
      // x/y/z address format
      const addr = object.knx_address;

      // invalid if not feedback && empty
      if (!addr) {
        if (object.name !== "Feedback") {
          widget.error = "Missing address";
        }
        continue;
      }

      // get all numbers in address
      const split = addr.split("/").map((n) => Number(n));
      // invalid format (not x/y/z)
      if (split.length !== 3) {
        widget.error = "Invalid format";
        continue;
      }

      // check if numbers are valid
      if (!(0 <= split[0] && split[0] <= 16)) {
        widget.error = "Invalid range";
        continue;
      }
      if (!(0 <= split[1] && split[1] <= 7)) {
        widget.error = "Invalid range";
        continue;
      }
      if (!(0 <= split[2] && split[2] <= 255)) {
        widget.error = "Invalid range";
        continue;
      }
    }
  }
}

export default function Widgets({ widgets = [], widgetTypes = [], devices = [] }) {
  const { building_id = "*", project_id = "*" } = useParams();
  const [filter, setFilter] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [filterPH, setFilterPH] = useState("");

  useEffect(() => {
    t("Filter rooms, category, type").then(setFilterPH);
  }, []);

  const [filterPH2, setFilterPH2] = useState("");
  useEffect(() => {
    t("Widget Type").then(setFilterPH2);
  }, []);

  const applyFilter = ({ target: { name, value } }) => {
    setFilter({ ...filter, [name]: value });
  };

  // toggle button on widget row
  const toggleVisibility = async (row, buildingId, projectId) => {
    // to toggle th evisibility
    const url = `/api/v1/projects/${buildingId}/widget/${row._id}/setVisibility/${row.visible ? "false" : "true"}`;
    let r = await fetch(url, { method: "PATCH" });
    if (!r.ok) {
      const err = await t("Failed to toggle widget visibility");
      return toast.error(err);
    }

    // to refresh the page data
    r = await fetch(`/api/v1/projects/${projectId}/buildings/${buildingId}/`);
    if (!r.ok) {
      const err = await t("Failed to refresh widget");
      return toast.error(err);
    }
    const json = await r.json();
    dispatch(addBuilding(json.data));
  };

  const onDeleteWidget = async (widget_id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete this widget?"),
      ))
    ) {
      return;
    }
    try {
      const { data, error } = await deleteWidgetAPI(
        project_id,
        building_id,
        widget_id,
      );
      if (error) {
        return toast.error(error);
      }
      dispatch(addBuilding(data));
    } catch (e) {
      return toast.error(e.message);
    }
  };

  const filteredWidget = useMemo(() => {
    let taggedWidgets = widgets.map(widget => {
      const tag = devices && devices.find(device => device._id === widget.deviceId)?.tag || "";
      return {
        ...widget,
        tag: tag,
      };
    });

    let filtered = taggedWidgets || [];

    if (filter.search && filter.search.length > 0) {
      const searchTerm = removeAccents(filter.search.toLowerCase());
      filtered = filtered.filter(({ name, room, category, description, tag }) => {
        return (
          (name && removeAccents(name.toLowerCase()).includes(searchTerm)) ||
          (description && removeAccents(description.toLowerCase()).includes(searchTerm)) ||
          (room?.name && removeAccents(room.name.toLowerCase()).includes(searchTerm)) ||
          (category?.name && removeAccents(category.name.toLowerCase()).includes(searchTerm)) ||
          (tag && removeAccents(tag.toLowerCase()).includes(searchTerm))
        );
      });
    }
    if (filter.created_mode && filter.created_mode !== "0") {
      filtered = filtered.filter(({ deviceId }) => {
        return (
          (filter.created_mode === "1" && !deviceId) ||
          (filter.created_mode === "2" && deviceId)
        );
      });
    }

    return filtered;
  }, [filter, widgets, devices]);

  const [selectedWt, setSelectedWt] = useState("");

  // filters widget by widget type
  const [widgetFilter, setWidgetFilter] = useState(() => {
    const storedFilter = localStorage.getItem('widgetFilter');
    if (storedFilter) {
      const parsedFilter = JSON.parse(storedFilter);
      setSelectedWt(parsedFilter);
      return (wt) => String(wt.name) === parsedFilter;
    }
    return () => true;
  });

  // function to use on widget filter dropdown
  const onWidgetFilter = (event) => {
    let value = event?.value ?? null;
    if (!value) {
      localStorage.removeItem('widgetFilter');
      setWidgetFilter(() => () => true);
      return;
    }
    value = String(value);
    localStorage.setItem('widgetFilter', JSON.stringify(value));
    setWidgetFilter(() => (wt) => String(wt.name) === value);
  };

  const [columns, setColumns] = useState([]);
  useEffect(() => {
    // Check if any widgets have errors to determine if error column should be shown
    const hasErrors = filteredWidget.some(widget => {
      // Temporarily create a copy to check for errors without modifying original
      const tempWidget = { ...widget, error: "" };
      if (tempWidget.protocolName === "KNX" && tempWidget.objects) {
        for (const object of tempWidget.objects) {
          const addr = object.knx_address;
          if (!addr && object.name !== "Feedback") {
            return true;
          }
          if (addr) {
            const split = addr.split("/").map((n) => Number(n));
            if (split.length !== 3 ||
                !(0 <= split[0] && split[0] <= 16) ||
                !(0 <= split[1] && split[1] <= 7) ||
                !(0 <= split[2] && split[2] <= 255)) {
              return true;
            }
          }
        }
      }
      return false;
    });

    widgetColumns({
      project_id,
      building_id,
      onDeleteWidget,
      toggleVisibility,
      hasErrors,
    }).then(setColumns);
  }, [building_id, filteredWidget]);

  const handleAddNewClick = () => {
    const newWidgetLink = `/projects/${project_id}/buildings/${building_id}/visualization/widgets/*`;
    navigate(newWidgetLink);
  };

  return (
    <div className="cl-tab-content">
      <div className="row align-items-center mb-4">
        <div className="col-3 d-flex align-items-center">
          <h4 className="fw-black txt-color-dark-1">
            <T s="Widgets" />
          </h4>
          <div className="cl-collapse bg-transparent border-0">
            <div
              className="cl-collp-head row g-0 border-0"
              data-bs-toggle="collapse"
              data-bs-target={`[id^='widget-']`}
              aria-expanded={true}
            >
              <img
                src="/assets/images/icons/collp-arrow-up.svg"
                className="cl-collp-arrow"
              />
            </div>
          </div>
        </div>
        <div className="col-9 text-end d-flex align-items-center justify-content-end">
          <ReactSelect
            defaultValue={selectedWt ? { value: selectedWt, label: selectedWt.toUpperCase() } : null}
            options={widgetTypes
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((wt) => ({
                value: wt.name,
                label: wt.name.toUpperCase(),
              }))}
            placeholder={filterPH2}
            isClearable={true}
            onChange={(event) => {
              onWidgetFilter(event);
              setSelectedWt(event?.value || "");
            }}
            styles={{
              control: (provided) => ({
                ...provided,
                width: '225px',
                textAlign: 'left',
              }),
            }}
          />
          <div className="search-block search-filter ms-3">
            <div className="inp-bl has-icn-s">
              <input
                type="text"
                name="search"
                placeholder={filterPH}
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
          <select
            className="form-select select-filter w-lg ms-3"
            name="created_mode"
            onChange={applyFilter}
          >
            <option value={0} selected>
              <T s="Show all" />
            </option>
            <option value={1}>
              <T s="Manually created" />
            </option>
            <option value={2}>
              <T s="Automatically created" />
            </option>
          </select>
          <DeviceCategoryButton project_id={project_id} checkPermission={checkPermission} />
          <div className="text-end ms-3">
            <button className="cl-btn has-plus s-sm" onClick={handleAddNewClick}>
              <T s="Add New" />
            </button>
          </div>
        </div>
      </div>
      {widgetTypes.filter(widgetFilter).map((wt) => {
        const widg = filteredWidget.filter(
          ({ widgetType }) => widgetType === wt.id,
        );
        if (widg.length === 0) {
          return null;
        }
        setErrorWidget(widg);
        return (
          <div key={wt.id} className="cl-collapse mb-4">
            <div
              className="cl-collp-head row g-0"
              data-bs-toggle="collapse"
              data-bs-target={`#widget-${wt.id}`}
              aria-expanded="true"
            >
              <div className="col">
                <h4 className="fw-bold">{wt.name}</h4>
              </div>
              <div className="col-auto ps-4">
                <img
                  src="/assets/images/icons/collp-arrow-up.svg"
                  className="cl-collp-arrow"
                />
              </div>
            </div>
            <div className="collapse show" id={`widget-${wt.id}`}>
              <div className="cl-collp-body hr-top">
                <ReactTable
                  data={widg}
                  columns={columns}
                  style={{ width: "100%", padding: 0 }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

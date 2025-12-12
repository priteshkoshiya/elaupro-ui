import React, { useState } from "react";
import { Modal } from "react-bootstrap";
import { useParams } from "react-router";
import { useDispatch } from "react-redux";
import { updateCategory } from "../../../reducers/categories";
import CustomIconPicker from "../IconPicker/CustomIconPicker";
import T from "../../../libs/translate/Component";
import { addDeviceCategoryAPI, updateDeviceCategoryAPI } from "../../../api";

const categoryIcons = [
  "fa-solid fa-light-emergency-on 1",
  "fa-solid fa-alarm-clock 2",
  "fa-solid fa-lightbulb-on 3",
  "fa-solid fa-plug 4",
  "fa-solid fa-solar-panel 5",
  "fa-solid fa-power-off 6",
  "fa-solid fa-pipe-valve 7",
  "fa-solid fa-wind-turbine 8",
  "fa-solid fa-fire-flame-curved 9",
  "fa-solid fa-heat 10",
  "fa-solid fa-house-night 11",
  "fa-solid fa-house-day 12",
  "fa-solid fa-battery-three-quarters 13",
  "fa-solid fa-bolt-lightning 14",
  "fa-solid fa-feather-pointed 15",
  "fa-solid fa-sun 16",
  "fa-solid fa-lamp 17",
  "fa-solid fa-keyboard 18",
  "fa-solid fa-phone 19",
  "fa-solid fa-calendar-week 20",
  "fa-solid fa-fire-extinguisher 21",
  "fa-solid fa-fireplace 22",
  "fa-solid fa-shutters 23",
  "fa-solid fa-blinds 24",
  "fa-solid fa-camera 25",
  "fa-solid fa-music 26",
  "fa-solid fa-location-pin 27",
  "fa-solid fa-shield-check 28",
  "fa-solid fa-camera-cctv 29",
  "fa-solid fa-key 30",
  "fa-solid fa-door-open 31",
  "fa-solid fa-user-lock 32",
  "fa-solid fa-lock 33",
  "fa-solid fa-person-to-door 34",
  "fa-solid fa-panel-fire 35",
  "fa-solid fa-ban 36",
  "fa-solid fa-house-lock 37",
  "fa-solid fa-shield 38",
  "fa-solid fa-display-chart-up 39",
  "fa-solid fa-chart-column 40",
  "fa-solid fa-sensor 41",
  "fa-solid fa-database 42",
  "fa-solid fa-light-ceiling 43",
  "fa-solid fa-lamp-floor 44",
  "fa-solid fa-lightbulb-cfl 45",
  "fa-solid fa-light-switch 46",
  "fa-solid fa-water 48",
  "fa-solid fa-bolt-lightning 49",
  "fa-solid fa-bolt 50",
  "fa-solid fa-leaf 51",
  "fa-solid fa-wind 52",
  "fa-solid fa-lightbulb 53",
  "fa-solid fa-plug-circle-bolt 54",
  "fa-solid fa-plug-circle-check 55",
  "fa-solid fa-outlet 56",
  "fa-solid fa-meter-fire 57",
  "fa-solid fa-meter-droplet 58",
  "fa-solid fa-meter-bolt 59",
  "fa-solid fa-meter 60",
  "fa-solid fa-lamp-street 61",
  "fa-solid fa-fan 62",
  "fa-solid fa-charging-station 63",
  "fa-solid fa-car-battery 64",
  "fa-solid fa-battery-half 65",
  "fa-solid fa-battery-bolt 66",
  "fa-solid fa-fan-table 67",
  "fa-solid fa-air-conditioner 68",
  "fa-solid fa-speakers 69",
  "fa-solid fa-temperature-arrow-up 70",
  "fa-solid fa-temperature-arrow-down 71",
  "fa-solid fa-sprinkler 72",
  "fa-solid fa-chart-line 73",
  "fa-solid fa-video 74",
  "fa-solid fa-temperature-three-quarters 75",
  "fa-solid fa-cloud-sun 76",
  "fa-solid fa-hose 77",
];

/**
 * Reusable modal component for creating or editing device categories
 * 
 * @param {Object} props Component properties
 * @param {Object} props.category The category to edit (use empty object for new category)
 * @param {Function} props.onClose Function to call when the modal is closed
 * @param {Function} props.onSave Function to call when a category is saved (optional)
 */
function DeviceCategoryModal({ category, onClose, onSave }) {
  const { project_id = "*" } = useParams();
  const dispatch = useDispatch();
  const [editCategory, setEditCategory] = useState(category || {});

  const onChangeInput = (event) => {
    const isInteger = (str) => /^(-)?\d+$/.test(str);

    const { name, value } = event.target;
    const _value = isInteger(value) ? parseInt(value) : value;
    if (name !== undefined && name.length > 1 && value !== undefined) {
      setEditCategory({
        ...editCategory,
        [name]: _value,
      });
    }
  };

  const saveCategory = async () => {
    try {
      const { data, error } = editCategory._id
        ? await updateDeviceCategoryAPI(project_id, editCategory._id, editCategory)
        : await addDeviceCategoryAPI(project_id, editCategory);
      
      if (!error) {
        dispatch(updateCategory(data));
        
        // Call the onSave callback if provided
        if (onSave) {
          onSave(data);
        }
        
        // Close the modal
        onClose();
      } else {
        throw new Error(error);
      }
    } catch (e) {
      console.error(e);
      // Here you could also add error handling, like showing a toast notification
    }
  };

  return (
    <Modal
      show={true}
      onHide={onClose}
      dialogClassName={"modal-dialog-centered"}
      className={"modal-form"}
    >
      <button
        type="button"
        className="cl-btn-close btn-icn"
        onClick={onClose}
      >
        <img src="/assets/images/icons/modal-close.svg" alt="Close" />
      </button>
      <div className="modal-body">
        <h3 className="fw-bold txt-color-dark-1 mb-4">
          <T s={editCategory._id ? "Edit Category" : "Add Category"} />
        </h3>
        <div className="avatar-bl mb-3">
          <div className="row g-0 align-items-center">
            <div className="col-auto">
              <div className="image-avatar1">
                <CustomIconPicker 
                  value={editCategory?.icon}
                  onChange={(icon) => {
                    setEditCategory({ ...editCategory, icon });
                  }}
                  icons={categoryIcons}
                  className="category-icon-picker"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="inp-catname" className="h5 fw-medium mb-2">
            <T s="Category Name" />
          </label>
          <input
            type="text"
            name="name"
            className="form-control"
            id="inp-catname"
            onChange={onChangeInput}
            value={editCategory?.name || ""}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="inp-catdesc" className="h5 fw-medium mb-2">
            <T s="Category Description" />
          </label>
          <textarea
            name="description"
            id="description"
            className="form-control"
            onChange={onChangeInput}
            value={editCategory?.description || ""}
          ></textarea>
        </div>
        <div>
          <button 
            className="cl-btn w-100" 
            onClick={saveCategory}
            disabled={!editCategory?.name}
          >
            <T s="Save" />
          </button>
        </div>
      </div>
    </Modal>
  );
}

// Export the component and the icons array for reuse
export { DeviceCategoryModal, categoryIcons };
export default DeviceCategoryModal;
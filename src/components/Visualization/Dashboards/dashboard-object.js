import React, { useState, useEffect, useMemo } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { toast } from "react-toastify";
import ReactSelect from "react-select";
import T from "../../../libs/translate/Component";
import { ReactComponent as QuestionIcon } from "../../../components/common/Buttons/images/icon-question.svg";
import { 
  getDashboardTimeRangeAPI
} from "../../../api/dashboards-api";

/**
 * Dashboard form component for creating or editing dashboards
 * 
 * @param {Object} props Component properties
 * @param {boolean} props.show Whether to show the modal
 * @param {Function} props.onHide Function to call when hiding the modal
 * @param {Object} props.dashboard Dashboard object to edit (undefined for new dashboard)
 * @param {Function} props.onSave Function to call when saving the dashboard
 * @param {Array} props.rooms List of available rooms
 * @param {Array} props.categories List of available categories
 */
const DashboardObject = ({ 
  show, 
  onHide, 
  dashboard = {}, 
  onSave,
  rooms = [],
  categories = [] 
}) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    roomId: "",
    category: "",
    from: "now-6h",
    to: "now",
    refresh: "30"
  });

  // State for time range options as one selector
  const [timeRangeOptions, setTimeRangeOptions] = useState([
    { label: "Last 6 hours", from: "now-6h", to: "now", value: "now-6h_to_now" }
  ]);
  
  // Available refresh rate options
  const refreshOptions = [
    { value: "15", label: "15 seconds" },
    { value: "30", label: "30 seconds" },
    { value: "60", label: "1 minute" },
    { value: "300", label: "5 minutes" },
    { value: "600", label: "10 minutes" },
    { value: "1800", label: "30 minutes" },
    { value: "3600", label: "1 hour" },
  ];

  // Fetch and set time range options in the new structure
  useEffect(() => {
    const fetchTimeRangeOptions = async () => {
      try {
        const timeRangeData = await getDashboardTimeRangeAPI();
        let options = [];
        if (timeRangeData && Array.isArray(timeRangeData)) {
          options = timeRangeData.map(option => ({
            ...option,
            value: `${option.from}_to_${option.to}`
          }));
        } else if (timeRangeData && timeRangeData.data && Array.isArray(timeRangeData.data)) {
          options = timeRangeData.data.map(option => ({
            ...option,
            value: `${option.from}_to_${option.to}`
          }));
        }
        setTimeRangeOptions(options);
      } catch (error) {
        console.error("Error fetching time range options:", error);
        toast.error("Failed to load time range options");
      }
    };

    fetchTimeRangeOptions();
  }, []);

  // Format room options for the select dropdown
  const roomOptions = useMemo(() => {
    return [
      ...rooms.map(room => ({
        value: room._id,
        label: room.name
      }))
    ];
  }, [rooms]);

  // Format category options for the select dropdown
  const categoryOptions = useMemo(() => {
    return [
      ...categories.map(category => ({
        value: category._id,
        label: category.name
      }))
    ];
  }, [categories]);

  // Find the selected time range based on formData
  const selectedTimeRangeOption = useMemo(() => {
    return (
      timeRangeOptions.find(
        option => option.from === formData.from && option.to === formData.to
      ) || timeRangeOptions[0]
    );
  }, [formData.from, formData.to, timeRangeOptions]);

  // Get the selected room option
  const selectedRoomOption = useMemo(() => {
    if (roomOptions.length === 0) return null;
    return roomOptions.find(option => option.value === formData.roomId) || null;
  }, [formData.roomId, roomOptions]);

  // Get the selected category option
  const selectedCategoryOption = useMemo(() => {
    if (categoryOptions.length === 0) return null;
    return categoryOptions.find(option => option.value === formData.category) || null;
  }, [formData.category, categoryOptions]);

  // Get the selected refresh option
  const selectedRefreshOption = useMemo(() => {
    return refreshOptions.find(option => option.value === formData.refresh) || refreshOptions[1];
  }, [formData.refresh]);

  useEffect(() => {
    if (dashboard && Object.keys(dashboard).length > 0) {
      setFormData({
        title: dashboard.title || "",
        description: dashboard.description || "",
        roomId: dashboard.roomId || "",
        category: dashboard.category || "",
        from: dashboard.from || "",
        to: dashboard.to || "",
        refresh: typeof dashboard.refresh === 'number' ? String(dashboard.refresh) : "30"
      });
    } else {
      setFormData({
        title: "",
        description: "",
        roomId: "",
        category: "",
        from: "now-6h",
        to: "now",
        refresh: "30"
      });
    }
  }, [dashboard, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleSelectChange = (selectedOption, { name }) => {
    setFormData(prevData => ({
      ...prevData,
      [name]: selectedOption.value
    }));
  };

  // Handle select change for time range (sets both from and to)
  const handleTimeRangeChange = (selectedOption) => {
    setFormData(prevData => ({
      ...prevData,
      from: selectedOption.from,
      to: selectedOption.to
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error("Dashboard title is required");
      return;
    }
    
    if (!formData.roomId) {
      toast.error("Room selection is required");
      return;
    }
    
    if (!formData.category) {
      toast.error("Category selection is required");
      return;
    }
    
    if (!formData.from) {
      toast.error("From time range is required");
      return;
    }
    
    if (!formData.to) {
      toast.error("To time range is required");
      return;
    }
    
    if (!formData.refresh) {
      toast.error("Refresh interval is required");
      return;
    }

    const refreshValue = parseInt(formData.refresh, 10);

    const dashboardToSave = {
      ...dashboard,
      ...formData,
      refresh: refreshValue
    };

    onSave(dashboardToSave);
    onHide();
  };

  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      backdrop="static" 
      size="lg" 
      centered
    >
      <Modal.Header closeButton className="border-0 pt-4 ps-5 pb-0 d-flex justify-content-between align-items-start">
        <Modal.Title className="fw-bold fs-4 pt-2">
          {dashboard && dashboard._id ? (
            <T s="Edit Dashboard" />
          ) : (
            <T s="Add New Dashboard" />
          )}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {/* Title*/}
        <div className="row">
          <div className="col-md-8">
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold"><T s="Title" /></Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </div>
        </div>

        <Form.Group className="mb-3">
          <Form.Label className="fw-bold"><T s="Description" /></Form.Label>
          <Form.Control
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
          />
        </Form.Group>
        {/* Room DropDown */}
        <div className="row">
          <div className="col-md-8">
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold"><T s="Room" /></Form.Label>
              <ReactSelect
                name="roomId"
                value={selectedRoomOption}
                options={roomOptions}
                onChange={(option) => handleSelectChange(option, { name: "roomId" })}
                placeholder="Room"
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base) => ({
                    ...base,
                    minHeight: '38px',
                  }),
                }}
              />
            </Form.Group>
          </div>
        </div>

        {/* Category DropDown*/}
        <div className="row">
          <div className="col-md-8">
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold"><T s="Category" /></Form.Label>
              <ReactSelect
                name="category"
                value={selectedCategoryOption}
                options={categoryOptions}
                onChange={(option) => handleSelectChange(option, { name: "category" })}
                placeholder="Category"
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base) => ({
                    ...base,
                    minHeight: '38px',
                  }),
                }}
              />
            </Form.Group>
          </div>
        </div>

        {/* Time Range Select */}
        <div className="row">
          <div className="col-md-12">
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold d-flex align-items-center">
                <T s="Time Range" />
                <a 
                  href="https://grafana.com/docs/grafana/latest/introduction/" 
                  target="_blank" 
                  rel="noreferrer noopener" 
                  className="ms-2" 
                  title="Learn more about time ranges"
                >
                  <QuestionIcon width="22" height="22" />
                </a>
              </Form.Label>
              <ReactSelect
                name="timeRange"
                value={selectedTimeRangeOption}
                options={timeRangeOptions}
                onChange={handleTimeRangeChange}
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base) => ({
                    ...base,
                    minHeight: '38px',
                  }),
                }}
                getOptionLabel={option => option.label}
                getOptionValue={option => option.value}
              />
            </Form.Group>
          </div>
        </div>

        <div className="row">
          <div className="col-md-6">
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold"><T s="Refresh Rate" /></Form.Label>
              <ReactSelect
                name="refresh"
                value={selectedRefreshOption}
                options={refreshOptions}
                onChange={(option) => handleSelectChange(option, { name: "refresh" })}
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base) => ({
                    ...base,
                    minHeight: '38px',
                  }),
                }}
              />
            </Form.Group>
          </div>
          <div className="col-md-6">
            {/* Empty column to maintain layout */}
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer className="border-0 px-3 pt-0 pb-4">
        <div className="w-100 d-flex justify-content-center">
          <Button 
            variant="primary" 
            onClick={handleSubmit} 
            className="cl-btn c-primary"
            style={{ width: "calc(100% - 24px)" }}
          >
            <T s="Save"/>
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default DashboardObject;
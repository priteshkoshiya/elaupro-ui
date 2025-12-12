import React, { useState, useEffect, useCallback, useMemo } from "react";
import ReactTable from "../../ReactTable";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router";
import { Form } from "react-bootstrap";
import confirmModal from "../../Modals/Confirm";
import DashboardObject from "./dashboard-object";
import { ReactComponent as QuestionIcon } from "../../../components/common/Buttons/images/icon-question.svg";
import {
  getDashboardColumns,
  processDashboards,
  createCellUpdateHandler
} from "./dashboard-columns";

import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";
import {
  getAllDashboardsAPI,
  createDashboardAPI,
  updateDashboardAPI,
  deleteDashboardAPI,
  updateGrafanaTokenAPI
} from "../../../api/dashboards-api";

export default function Dashboards({ dashboards = [], rooms = [], categories = [] }) {
  const { project_id, building_id } = useParams();
  const navigate = useNavigate();

  const [localDashboards, setLocalDashboards] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showDashboardModal, setShowDashboardModal] = useState(false);
  const [editingDashboard, setEditingDashboard] = useState(null);
  const [token, setToken] = useState("");

  // Fetch dashboards from the API
  const fetchDashboards = useCallback(async () => {
    try {
      if (project_id && building_id) {
        const response = await getAllDashboardsAPI(project_id, building_id);

        if (response && response.success && response.data) {
          setLocalDashboards(processDashboards(response.data));
        } else if (response && response.data) {
          setLocalDashboards(processDashboards(response.data));
        } else {
          setLocalDashboards([]);
        }
      } else {
        setLocalDashboards(processDashboards(dashboards));
      }
    } catch (error) {
      console.error("Error fetching dashboards:", error);
      toast.error("Failed to load dashboards");
      setLocalDashboards(processDashboards(dashboards));
    }
  }, [project_id, building_id, dashboards]);

  // Delete a dashboard
  const onDeleteDashboard = useCallback(async (id) => {
    if (
      !(await confirmModal(
        await t("Do you really want to delete this dashboard?")
      ))
    ) {
      return;
    }

    try {
      if (project_id && building_id) {
        await deleteDashboardAPI(project_id, building_id, id);
      }

      setLocalDashboards(prevDashboards =>
        prevDashboards.filter(dashboard => dashboard._id.toString() !== id.toString())
      );
      toast.success("Dashboard deleted successfully");
    } catch (err) {
      console.error("Error deleting dashboard:", err);
      toast.error("Failed to delete dashboard");
    }
  }, [project_id, building_id]);

  // Edit a dashboard
  const editDashboard = useCallback((dashboardId) => {
    const dashboard = localDashboards.find(d => d._id.toString() === dashboardId.toString());
    if (dashboard) {
      setEditingDashboard(dashboard);
      setShowDashboardModal(true);
    } else {
      toast.error("Dashboard not found");
    }
  }, [localDashboards]);

  const onUpdateCell = useCallback(
    createCellUpdateHandler(localDashboards, setLocalDashboards),
    [localDashboards]
  );

  const handleSaveDashboard = useCallback(async (dashboardData) => {
    try {
      let updatedDashboard;

      if (dashboardData._id) {
        const { _id, ...dataToUpdate } = dashboardData;

        if (project_id && building_id) {
          const response = await updateDashboardAPI(project_id, building_id, _id, dataToUpdate);
          if (response && response.data) {
            updatedDashboard = response.data;
          } else {
            updatedDashboard = { ...dashboardData, refresh: parseInt(dashboardData.refresh) };
          }
        } else {
          updatedDashboard = { ...dashboardData, refresh: parseInt(dashboardData.refresh) };
        }

        setLocalDashboards(prevDashboards =>
          prevDashboards.map(dashboard =>
            dashboard._id.toString() === _id.toString() ? updatedDashboard : dashboard
          )
        );
        toast.success("Dashboard updated successfully");
      } else {
        if (project_id && building_id) {
          const response = await createDashboardAPI(project_id, building_id, dashboardData);
          if (response && response.data) {
            updatedDashboard = response.data;
          } else {
            updatedDashboard = {
              ...dashboardData,
              _id: new Date().getTime().toString(),
              refresh: parseInt(dashboardData.refresh)
            };
          }
        } else {
          updatedDashboard = {
            ...dashboardData,
            _id: new Date().getTime().toString(),
            refresh: parseInt(dashboardData.refresh)
          };
        }

        setLocalDashboards(prev => [...prev, updatedDashboard]);
        toast.success("New dashboard added");
      }

      // Close the modal
      setShowDashboardModal(false);

      // Set editingDashboard to null
      setEditingDashboard(null);

      // Force refresh of table by incrementing refresh key
      setRefreshKey(prev => prev + 1);

      await fetchDashboards();

    } catch (error) {
      console.error("Error saving dashboard:", error);
      toast.error(error.message || "Failed to save dashboard");
    }
  }, [project_id, building_id, fetchDashboards]);

  const handleRowClick = useCallback((dashboardId) => {
    navigate(`/projects/${project_id}/buildings/${building_id}/dashboards/${dashboardId}/panels`);
  }, [navigate, project_id, building_id]);

  const columns = useMemo(() => {
    return getDashboardColumns({
      onDeleteDashboard,
      editDashboard,
      handleRowClick
    });
  }, [onDeleteDashboard, editDashboard, handleRowClick]);

  useEffect(() => {
    fetchDashboards();
  }, [fetchDashboards]);

  // Add this effect to detect when returning from the panel page
  useEffect(() => {
    const checkNeedsRefresh = () => {
      const needsRefresh = localStorage.getItem('dashboardListNeedsRefresh');
      if (needsRefresh === 'true') {
        localStorage.removeItem('dashboardListNeedsRefresh');
        fetchDashboards();
        setRefreshKey(prev => prev + 1);
      }
    };

    // Check on mount
    checkNeedsRefresh();

    // Also check when window gains focus
    window.addEventListener('focus', checkNeedsRefresh);

    return () => {
      window.removeEventListener('focus', checkNeedsRefresh);
    };
  }, [fetchDashboards]);

  return (
    <div className="cl-tab-content">
      <div className="cl-collapse mb-4">
        <div className="row g-0">
          <div className="col-auto d-flex align-items-center">
            <h3 className="fw-bold mb-0 me-5">
              <T s="Dashboards" />
            </h3>
          </div>
          <div className="col d-flex justify-content-end align-items-center pe-3">
            <button
              className="cl-btn c-primary s-sm"
              onClick={() => {
                setEditingDashboard(null);
                setShowDashboardModal(true);
              }}
            >
              <T s="+ Add New" />
            </button>
          </div>
          <div
            data-bs-toggle="collapse"
            className="cl-collp-head row g-0"
            style={{ width: "50px" }}
            aria-expanded="true"
            data-bs-target="#cl-collp-in-1"
          >
            <div className="col-auto ps-4">
              <img
                src="/assets/images/icons/collp-arrow-up.svg"
                className="cl-collp-arrow"
                alt="Collapse arrow"
              />
            </div>
          </div>
        </div>

        <div className="collapse show" id="cl-collp-in-1">
          <div className="cl-collp-body hr-top">
            <ReactTable
              columns={columns}
              data={localDashboards}
              style={{ width: "100%", padding: 0 }}
              updateEditableCell={onUpdateCell}
              initialState={{
                pageSize: 10,
                hiddenColumns: []
              }}
              key={refreshKey}
            />

            {/* Grafana Token Field */}
            <div className="mt-4">
              <div className="row">
                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold d-flex align-items-center">
                      <T s="Grafana Dashboards Token" />
                      <a
                        href="https://grafana.com/docs/grafana/latest/administration/api-keys/"
                        target="_blank"
                        rel="noreferrer noopener"
                        className="ms-2"
                        title="Learn more about Grafana tokens"
                      >
                        <QuestionIcon width="22" height="22" />
                      </a>
                    </Form.Label>
                    <div className="d-flex align-items-center">
                      <Form.Control
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        className="me-2"
                        placeholder="Enter Grafana API token"
                      />
                      <button
                        className="cl-btn c-primary px-5 py-2 fs-6"
                        style={{ minWidth: "80px" }}
                        onClick={async () => {
                          toast.info("Updating Grafana Token");
                          try {
                            const response = await updateGrafanaTokenAPI(project_id, building_id, token);
                            if (response && response.success) {
                              toast.success("Token updated successfully");
                            }
                            else {
                              toast.error("Token is invalid");
                            }
                          } catch (error) {
                            toast.error("Grafana Token is invalid");
                            console.error(error);
                          }
                        }}
                      >
                        Update
                      </button>
                    </div>
                  </Form.Group>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Modal Form */}
      <DashboardObject
        show={showDashboardModal}
        onHide={() => setShowDashboardModal(false)}
        dashboard={editingDashboard}
        onSave={handleSaveDashboard}
        rooms={rooms}
        categories={categories}
      />
    </div>
  );
}

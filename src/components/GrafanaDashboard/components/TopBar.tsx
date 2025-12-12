import React, { useState, useRef, useEffect } from 'react';
import { useDashboardStore } from '../store/dashboardStore.ts';
import { DashboardData } from '../types/api';
import { updateDashboardAPI, deleteAllGrafanaPanelAPI, getGrafanaJsondAPI, publishGrafanaDashboardAPI } from '../../../api/dashboards-api.js';
import { toast } from "react-toastify";
import confirm from '../../../components/Modals/Confirm/index.js';
import T from "../../../libs/translate/Component";

interface TopBarProps {
  selectedDashboard: DashboardData;
  building: any;
  onExportJson?: () => void;
  onPublish?: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ selectedDashboard, building, onExportJson, onPublish }) => {
  const { dashboard, setDashboardTitle, clearDashboard } = useDashboardStore();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(dashboard.title);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isServerReachable, setIsServerReachable] = useState(true);

  useEffect(() => {
    setTitle(dashboard.title);
  }, [dashboard.title]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  useEffect(() => {
    async function checkServerStatus() {
      if (!building?.serverSerialNumber || !building?.projectId) return;

      try {
        const uri = `/api/v1/${building.projectId}/hypervisu/status/${building.serverSerialNumber}`;
        const response = await fetch(uri);
        if (response.ok) {
          const data = await response.json();
          setIsServerReachable(data.status !== "Offline");
        } else {
          setIsServerReachable(false);
          toast.error("Server is not reachable");
        }
      } catch (error) {
        console.warn("Server status check failed");
        toast.error("Server is not reachable");
        setIsServerReachable(false);
      }
    }

    checkServerStatus();
  }, [building?.grafanaToken, building?.projectId]);

  const isButtonDisabled = !building?.grafanaToken || building.grafanaToken === "" || !isServerReachable;

  const handleTitleClick = () => {
    setIsEditing(true);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleTitleBlur = () => {
    if (title.trim()) {
      setDashboardTitle(title.trim());
    } else {
      setTitle(dashboard.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleBlur();
    } else if (e.key === 'Escape') {
      setTitle(dashboard.title);
      setIsEditing(false);
    }
  };

  const handleSave = async () => {
    if (!selectedDashboard?._id) {
      toast.error('No dashboard selected to save changes to.');
      return;
    }

    try {
      setIsSaving(true);

      const projectId = building?.projectId;
      const buildingId = building?._id;

      if (!projectId) {
        throw new Error('Missing project ID in building data');
      }

      if (!buildingId) {
        throw new Error('Missing building ID in building data');
      }

      const dashboardToSave = {
        ...dashboard,
        panels: dashboard.panels
      };

      const response = await updateDashboardAPI(
        projectId,
        buildingId,
        selectedDashboard._id,
        dashboardToSave
      );

      if (response && (response.success || response.data)) {
        toast.success('Dashboard saved successfully!');
      } else {
        const errorMessage = response?.message || 'Failed to save dashboard';
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error saving dashboard:', error);
      toast.error(`Failed to save dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async () => {
    try {
      const confirmed = await confirm(
        'Are you sure you want to clear the dashboard? This action cannot be undone.',
        {
          title: 'Clear Dashboard',
          confirmText: 'Clear',
          cancelText: 'Cancel',
          confirmButtonClass: 'tw-bg-red-600 hover:tw-bg-red-700 tw-text-white tw-text-lg tw-py-3 tw-px-8',
          cancelButtonClass: 'tw-bg-gray-200 hover:tw-bg-gray-300 tw-text-gray-800 tw-text-lg tw-py-3 tw-px-8',
        }
      );

      if (confirmed) {
        const projectId = building?.projectId;
        const buildingId = building?._id;

        const response = await deleteAllGrafanaPanelAPI(
          projectId,
          buildingId,
          selectedDashboard._id,
        );

        if (response && (response.success || response.data)) {
          clearDashboard();
          toast.success('Dashboard cleared successfully!');
        } else {
          const errorMessage = response?.message || 'Failed to clear dashboard';
          toast.error(`Error clearing dashboard: ${errorMessage}`);
        }
      }
    } catch (error) {
      console.error('Error during dashboard clear:', error);
      toast.error(`Error clearing dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const onPublishLinkClicked = async (e) => {
    e.preventDefault();
    handleSave();
    const response = await publishGrafanaDashboardAPI(building?.projectId, building?._id, selectedDashboard._id);
    if (response && (response.success)) {
      toast.success('Dashboard published successfully!');
    } else {
      const errorMessage = response?.message || 'Failed to publish dashboard';
      toast.error(`Error publishing dashboard: ${errorMessage}`);
    }
  };

  const onExportJsonLinkClicked = async (e) => {
    e.preventDefault();

    try {
      const response = await getGrafanaJsondAPI(building?.projectId, building?._id, selectedDashboard._id);
      // Check if the response is OK and is JSON
      if (!response.ok) {
        const errorText = await response.error;
        toast.error(`Failed to export JSON: ${errorText}`);
        return;
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const errorText = await response.text();
        toast.error(`Unexpected response: ${errorText}`);
        return;
      }

      const blob = await response.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);

      // download file
      const fileName = `Grafana - ${selectedDashboard.title}.json`;
      a.setAttribute("download", fileName);
      a.click();
    } catch (error) {
      toast.error(`Error exporting JSON: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="tw-flex tw-justify-between tw-items-center tw-px-4 tw-py-3 tw-bg-white tw-border-b tw-border-gray-200 tw-shadow-sm">
      <div>
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={handleTitleChange}
            onBlur={handleTitleBlur}
            onKeyDown={handleKeyDown}
            className="tw-text-xl tw-font-semibold tw-px-2 tw-py-1 tw-border tw-border-blue-300 tw-rounded focus:tw-outline-none focus:tw-ring-2 focus:tw-ring-[#00AEEF] focus:tw-border-transparent"
            maxLength={50}
            aria-label="Dashboard title"
          />
        ) : (
          <h1
            className="tw-text-xl tw-font-semibold tw-cursor-pointer hover:tw-text-[#00AEEF] tw-transition-colors"
            onClick={handleTitleClick}
          >
            {dashboard.title}
          </h1>
        )}
      </div>

      <div className="tw-flex tw-space-x-3">
        <button
          onClick={onPublishLinkClicked}
          className={`cl-btn c-transp c-dark-3 s-sm has-expr ${
            isButtonDisabled ? 'tw-opacity-50 tw-cursor-not-allowed' : ''
          }`}
          disabled={isButtonDisabled}
        >
          <T s="Publish" />
        </button>
        <button
          onClick={onExportJsonLinkClicked}
          className={`cl-btn c-transp c-dark-3 s-sm has-expr ${
            isButtonDisabled ? 'tw-opacity-50 tw-cursor-not-allowed' : ''
          }`}
          disabled={isButtonDisabled}
        >
          <T s="Export JSON" />
        </button>
        <button
          onClick={handleClear}
          className="tw-px-4 tw-py-2 tw-bg-white hover:tw-bg-red-50 tw-text-red-600 tw-font-medium tw-border tw-border-red-300 tw-rounded-md tw-transition-colors focus:tw-outline-none focus:tw-ring-2 focus:tw-ring-offset-2 focus:tw-ring-red-500"
        >
          Clear
        </button>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`tw-px-4 tw-py-2 tw-bg-[#00AEEF] tw-text-white tw-font-medium tw-rounded-md tw-transition-colors focus:tw-outline-none focus:tw-ring-2 focus:tw-ring-offset-2 focus:tw-ring-[#00AEEF] ${isSaving ? 'tw-opacity-75 tw-cursor-not-allowed' : 'hover:tw-bg-[#0092c9]'
            }`}
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
};

export default TopBar;
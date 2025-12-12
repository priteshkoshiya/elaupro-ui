import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Canvas from '../components/GrafanaDashboard/components/Canvas.tsx';
import Sidebar from '../components/GrafanaDashboard/components/Sidebar.tsx';
import TopBar from '../components/GrafanaDashboard/components/TopBar.tsx';
import PropertiesPanel from '../components/GrafanaDashboard/components/PropertiesPanel.tsx';
import { PanelType } from '../components/GrafanaDashboard/types/index.ts';
import { DashboardData, PanelData } from '../components/GrafanaDashboard/types/api.ts';
import { getDashboardAPI } from '../api/dashboards-api';
import '../tailwind.css';
import { getBuildingAPI } from '../api/building-api.js';
import { useDashboardStore } from '../components/GrafanaDashboard/store/dashboardStore.ts';
import { useAllConfigs } from '../components/GrafanaDashboard/constants/panelTypes.ts';

const DashboardPanelsPage: React.FC = () => {
  const { project_id, building_id, dashboard_id } = useParams();
  const [draggingPanelType, setDraggingPanelType] = useState<PanelType | null>(null);
  const [selectedDashboard, setSelectedDashboard] = useState<DashboardData>();
  const [selectedPanel, setSelectedPanel] = useState<PanelData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [building, setBuilding] = useState<any>(null);
  const setPanelTypes = useDashboardStore(state => state.setPanelTypes);

  const { 
    aggregationFunctions, 
    panelTypes, 
    fromTimeOptions, 
    toTimeOptions, 
    aggregationTime,
    error: configsError 
  } = useAllConfigs();

  useEffect(() => {
    if (panelTypes && panelTypes.length > 0) {
      setPanelTypes(panelTypes);
    }
  }, [panelTypes, setPanelTypes]);

  const propertiesPanelData = {
    fromTimeOptions,
    toTimeOptions,
    aggregationFunctions,
    aggregationTime
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!project_id || !building_id || !dashboard_id) {
        return;
      }

      try {
        setError(null);
        
        const response = await getDashboardAPI(project_id, building_id, dashboard_id);
        if (response.data) {
          setSelectedDashboard(response.data);

        const resBuilding= await getBuildingAPI(project_id, building_id);
          if (resBuilding.data) {
            const building = resBuilding.data;
            setBuilding(building);
            setSelectedDashboard(building.dashboards.find(d => d._id === dashboard_id));
          }
        } else {
          setError(response.message || 'Failed to load dashboard');
        }
      } catch (err) {
        console.error('Error fetching dashboard:', err);
        setError(`Failed to load dashboard: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    };
    
    fetchDashboard();
  }, [project_id, building_id, dashboard_id]);

  useEffect(() => {
    localStorage.removeItem('dashboard');
    const { clearDashboard, setDashboard } = useDashboardStore.getState();
    clearDashboard();
    
    if (building && dashboard_id && selectedDashboard) {
      if (selectedDashboard) {
        setDashboard(selectedDashboard);
      }
    }
  }, [building, dashboard_id]);

  const handlePanelUpdate = (updatedPanel: PanelData) => {
    setSelectedPanel({ ...updatedPanel });

    if (selectedDashboard) {
      const updatedPanels = selectedDashboard.panels.map(p =>
        p._id === updatedPanel._id ? updatedPanel : p
      );

      setSelectedDashboard({
        ...selectedDashboard,
        panels: updatedPanels
      });
    }
  };

  return (
    <div className="tw-flex tw-flex-col tw-h-screen tw-bg-gray-100 tw-relative">
      <ToastContainer
        position="bottom-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        style={{ zIndex: 9999 }}
      />

      {selectedDashboard ? (
        <TopBar 
          selectedDashboard={selectedDashboard}
          building={building}
        />
      ) : (
        <div className="tw-p-4 tw-bg-blue-100 tw-text-blue-800">Loading dashboard...</div>
      )}
      <div className="tw-flex tw-flex-1 tw-overflow-hidden">
        
        <Sidebar
          onPanelDragStart={panelType => setDraggingPanelType(panelType)}
          panelsTypesList={panelTypes}
        />
        <div className="tw-flex-1 tw-overflow-auto">
          <Canvas 
            selectedPanel={selectedPanel} 
            setSelectedPanel={setSelectedPanel}
            building={building}
            dashboardId={dashboard_id}
            panelTypesList={panelTypes}
            draggingPanelType={draggingPanelType}
            setDraggingPanelType={setDraggingPanelType}
          />
        </div>
        {building && (
          <PropertiesPanel 
            building={building}
            panel={selectedPanel} 
            setPanel={handlePanelUpdate} 
            panelsTypesList={panelTypes}
            propertiesPanelData={propertiesPanelData}
          />
        )}
      </div>
      {error && <div className="tw-absolute tw-bottom-4 tw-right-4 tw-bg-red-500 tw-text-white tw-p-4 tw-rounded tw-shadow">{error}</div>}
    </div>
  );
};

export default DashboardPanelsPage;
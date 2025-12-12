import { addGrafanaPanelAPI } from "../../../api/dashboards-api";
import { PanelData } from "../types/api";
import { saveDashboardToStorage } from "./dashboardStore.ts";

// Helper function to handle server panel creation/duplication
export const createPanelOnServer = (
  tempId: string,
  panelData: Partial<PanelData>,
  projectId: string,
  buildingId: string,
  dashboardId: string,
  set: Function
): Promise<string> => {
  let panelUpdated = false;

  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
      if (!panelUpdated) {
        console.warn(`API call for panel ${tempId} is taking too long, you may have offline panels.`);
        resolve("");
      }
    }, 10000);

    addGrafanaPanelAPI(projectId, buildingId, dashboardId, panelData)
      .then(response => {
        clearTimeout(timeoutId);

        if (response.data) {
          panelUpdated = true;
          const panelId = response.data;

          set(state => {
            const updatedPanels = state.dashboard.panels.map(p =>
              p._id === tempId ? { ...p, _id: panelId } : p
            );

            const updatedDashboard = {
              ...state.dashboard,
              panels: updatedPanels
            };

            saveDashboardToStorage(updatedDashboard);
            return {
              dashboard: updatedDashboard,
              selectedPanelId: panelId
            };
          });

          resolve(panelId);
        } else {
          console.error('Failed to create panel on server:', response.message);
          resolve("");
        }
      })
      .catch(error => {
        clearTimeout(timeoutId);
        console.error('Error creating panel:', error);
        resolve("");
      });
  });
};

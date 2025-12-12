import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { toast } from "react-toastify";
import { PanelType } from '../types/index';
import { PanelData, DashboardData } from '../types/api.ts';
import { 
  deleteGrafanaPanelAPI, 
} from '../../../api/dashboards-api';
import { createPanelOnServer } from './utils.ts';
import { calculatePanelsPoss } from '../components/utils/panels-utils.ts';

interface DashboardState {
  dashboard: DashboardData;
  selectedPanelId: string | null;
  panelTypes: any[];
  setPanelTypes: (types: any[]) => void;
  setDashboardTitle: (title: string) => void;
  addGrafanaPanel: (type: PanelType, x: number, y: number, projectId: string, buildingId: string, dashboardId: string) => Promise<string>;
  updatePanel: (panelId: string, updates: Partial<PanelData>) => void;
  removePanel: (panelId: string, projectId: string, buildingId: string, dashboardId: string) => void;
  duplicatePanel: (panelId: string, projectId: string, buildingId: string, dashboardId: string, newPosition: { x: number, y: number }) => void;
  selectPanel: (panelId: string | null) => void;
  updatePanelPosition: (panelId: string, x: number, y: number, w: number, h: number) => void;
  exportToDashboard: () => DashboardData;
  addEmptyRow: () => void;
  clearDashboard: () => void;
  setDashboard: (dashboardData: any) => void;
  updateAllPanelsPoss: (updates: { panelId: string, x: number, y: number, w: number, h: number }[]) => void;
}

const loadDashboardFromStorage = (): DashboardData => {
  try {
    const savedDashboard = localStorage.getItem('dashboard');
    if (savedDashboard) {
      const parsedDashboard = JSON.parse(savedDashboard);
      
      // Validate that we have at least the essential properties
      if (!parsedDashboard || typeof parsedDashboard !== 'object') {
        throw new Error('Invalid dashboard data format');
      }
      
      return parsedDashboard;
    }
  } catch (error) {
    console.error('Failed to load dashboard from localStorage:', error);
    toast.error(`Failed to load dashboard: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
  
  // Return minimal valid dashboard object
  return {
    _id: '',
    title: '',
    description: '',
    category: '',
    roomId: '',
    from: '',
    to: '',
    refresh: 0,
    panels: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    nextY: 0
  };
};

export const saveDashboardToStorage = (dashboard: DashboardData) => {
  try {
    localStorage.setItem('dashboard', JSON.stringify(dashboard));
  } catch (error) {
    console.error('Failed to save dashboard to localStorage:', error);
  }
};

function getRepoUpdates(panels, nextY) {
  if (panels.length === 0) return [];
  const firstPanel = panels[0];
  return calculatePanelsPoss(
    panels,
    firstPanel._id,
    firstPanel.grid.x,
    firstPanel.grid.y,
    firstPanel.grid.w,
    firstPanel.grid.h,
    nextY || 15
  );
}

function applyPanelUpdates(panels, updates) {
  if (!updates || updates.length === 0) return panels;
  return panels.map(panel => {
    const update = updates.find(u => u.panelId === panel._id);
    if (update) {
      return {
        ...panel,
        grid: {
          ...panel.grid,
          x: update.x,
          y: update.y,
          w: update.w,
          h: update.h
        }
      };
    }
    return panel;
  });
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  dashboard: loadDashboardFromStorage(),
  selectedPanelId: null,
  panelTypes: [],
  
  setPanelTypes: (types: any[]) => {
    set({ panelTypes: types });
  },
  
  setDashboardTitle: (title: string) => {
    set(state => {
      const newDashboard = { ...state.dashboard, title };
      saveDashboardToStorage(newDashboard);
      return { dashboard: newDashboard };
    });
  },

  setDashboard: (dashboardData: DashboardData) => {
    set(state => {
      const newDashboard = {
        _id: dashboardData._id,
        title: dashboardData.title,
        description: dashboardData.description,
        category: dashboardData.category,
        roomId: dashboardData.roomId,
        from: dashboardData.from,
        to: dashboardData.to,
        refresh: dashboardData.refresh,
        panels: dashboardData.panels,
        createdAt: dashboardData.createdAt,
        updatedAt: dashboardData.updatedAt,
        nextY: dashboardData.nextY || 0
      };
      saveDashboardToStorage(newDashboard);
      return { dashboard: newDashboard };
    });
  },

  addGrafanaPanel: async (
    type: PanelType,
    x: number,
    y: number,
    projectId: string,
    buildingId: string,
    dashboardId: string
  ): Promise<string> => {
    const panelTypeInfo = get().panelTypes.find(pt => pt.type === type);
    if (!panelTypeInfo) return "";

    const { defaultSize } = panelTypeInfo;
    const tempId = `temp_${nanoid()}`;

    // Create the panel data
    const newPanel: PanelData = {
      _id: tempId,
      type,
      title: `New ${panelTypeInfo.label}`,
      grid: {
        x,
        y,
        w: defaultSize.w,
        h: defaultSize.h
      },
      dataType: "value_float",
      from: "-24h",
      to: "now()",
      aggregationPeriod: "5m",
      aggregationFunction: "mean",
      widget: "",
      objectId: undefined,
      roomName: "",
      categoryName: "",
      unit: "",
      min: undefined,
      max: undefined,
      decimals: undefined,
      thresholds: []
    };

    set(state => {
      const existingPanelIndex = state.dashboard.panels.findIndex(p => p._id === tempId);

      let panels;
      if (existingPanelIndex >= 0) {
        panels = [...state.dashboard.panels];
        panels[existingPanelIndex] = newPanel;
      } else {
        panels = [...state.dashboard.panels, newPanel];
      }

      const newDashboard = {
        ...state.dashboard,
        panels,
        nextY: Math.max(state.dashboard.nextY, y + defaultSize.h)
      };

      saveDashboardToStorage(newDashboard);
      return {
        dashboard: newDashboard,
        selectedPanelId: tempId
      };
    });

    const panelId = await createPanelOnServer(
      tempId,
      {
        type: newPanel.type,
        title: newPanel.title,
        grid: newPanel.grid,
        from: newPanel.from,
        to: newPanel.to,
        aggregationPeriod: newPanel.aggregationPeriod,
        aggregationFunction: newPanel.aggregationFunction
      },
      projectId,
      buildingId,
      dashboardId,
      set
    );

    return panelId;
  },
  
  updatePanel: (panelId: string, updates: Partial<PanelData>) => {
    set(state => {
      const panels = state.dashboard.panels.map(panel => 
        panel._id === panelId ? { ...panel, ...updates } : panel
      );
      
      const newDashboard = { ...state.dashboard, panels };
      saveDashboardToStorage(newDashboard);
      return { dashboard: newDashboard };
    });
  },
  
  removePanel: (panelId: string, projectId: string, buildingId: string, dashboardId: string) => {
    set(state => {
      // Remove the panel
      const panels = state.dashboard.panels.filter(panel => panel._id !== panelId);

      const updates = getRepoUpdates(panels, state.dashboard.nextY);
      const newPanels = applyPanelUpdates(panels, updates);
      const newDashboard = { ...state.dashboard, panels: newPanels };
      deleteGrafanaPanelAPI(projectId, buildingId, dashboardId, panelId);
      saveDashboardToStorage(newDashboard);
      return { 
        dashboard: newDashboard,
        selectedPanelId: state.selectedPanelId === panelId ? null : state.selectedPanelId
      };
    });
  },
  
  duplicatePanel: (panelId: string, projectId: string, buildingId: string, dashboardId: string, newPosition: { x: number, y: number }) => {
    set(state => {
      const panelToDuplicate = state.dashboard.panels.find(p => p._id === panelId);
      if (!panelToDuplicate) return state;
      
      const tempId = `temp_${nanoid()}`;
      
      const newPanel: PanelData = {
        ...panelToDuplicate,
        _id: tempId,
        title: `${panelToDuplicate.title} (Copy)`,
        grid: {
          ...panelToDuplicate.grid,
          x: newPosition.x,
          y: newPosition.y
        },
        roomName: panelToDuplicate.roomName || "",
        objectId: panelToDuplicate.objectId,
        categoryName: panelToDuplicate.categoryName || "",
        widget: panelToDuplicate.widget || "",
        unit: panelToDuplicate.unit || "",
        min: panelToDuplicate.min,
        max: panelToDuplicate.max,
        decimals: panelToDuplicate.decimals,
        thresholds: panelToDuplicate.thresholds ? [...panelToDuplicate.thresholds] : [],
      };
      
      const newDashboard = {
        ...state.dashboard,
        panels: [...state.dashboard.panels, newPanel],
        nextY: Math.max(
          state.dashboard.nextY, 
          (newPanel.grid?.y || 0) + (newPanel.grid?.h || 2)
        )
      };
      
      saveDashboardToStorage(newDashboard);
      
      createPanelOnServer(
        tempId,
        {
          type: newPanel.type,
          title: newPanel.title,
          grid: newPanel.grid,
          from: newPanel.from,
          to: newPanel.to,
          aggregationPeriod: newPanel.aggregationPeriod,
          aggregationFunction: newPanel.aggregationFunction,
          widget: newPanel.widget,
          objectId: newPanel.objectId
        },
        projectId,
        buildingId,
        dashboardId,
        set
      );
      
      return { 
        dashboard: newDashboard,
        selectedPanelId: tempId
      };
    });
  },
  
  selectPanel: (panelId: string | null) => {
    set({ selectedPanelId: panelId });
  },
  
  updatePanelPosition: (panelId: string, x: number, y: number, w: number, h: number) => {
    set(state => {
      const panels = state.dashboard.panels.map(panel => 
        panel._id === panelId ? { 
          ...panel, 
          grid: { 
            ...panel.grid,
            x, 
            y, 
            w, 
            h 
          } 
        } : panel
      );
      
      let maxY = 0;
      panels.forEach(panel => {
        const panelY = panel.grid?.y || 0;
        const panelH = panel.grid?.h || 0;
        const panelBottomY = panelY + panelH;
        
        if (panelBottomY > maxY) {
          maxY = panelBottomY;
        }
      });
      
      const newDashboard = { 
        ...state.dashboard, 
        panels,
        nextY: maxY
      };
      
      saveDashboardToStorage(newDashboard);
      return { dashboard: newDashboard };
    });
  },
  
  addEmptyRow: () => {
    set(state => {
      const newDashboard = {
        ...state.dashboard,
        nextY: state.dashboard.nextY + 1
      };
      saveDashboardToStorage(newDashboard);
      return { dashboard: newDashboard };
    });
  },
  
  clearDashboard: () => {
    set(state => {
      const newDashboard = {
        ...state.dashboard,
        panels: [],
        nextY: 0
      };
      saveDashboardToStorage(newDashboard);
      return { 
        dashboard: newDashboard,
        selectedPanelId: null
      };
    });
  },
  
  exportToDashboard: () => {
    return get().dashboard;
  },
  
  updateAllPanelsPoss: (updates: { panelId: string, x: number, y: number, w: number, h: number }[]) => {
    set(state => {
      const panels = state.dashboard.panels.map(panel => {
        const update = updates.find(u => u.panelId === panel._id);
        if (update) {
          return {
            ...panel,
            grid: {
              ...panel.grid,
              x: update.x,
              y: update.y,
              w: update.w,
              h: update.h
            }
          };
        }
        return panel;
      });
      let maxY = 0;
      panels.forEach(panel => {
        const panelY = panel.grid?.y || 0;
        const panelH = panel.grid?.h || 0;
        const panelBottomY = panelY + panelH;
        if (panelBottomY > maxY) {
          maxY = panelBottomY;
        }
      });
      const newDashboard = {
        ...state.dashboard,
        panels,
        nextY: maxY
      };
      saveDashboardToStorage(newDashboard);
      return { dashboard: newDashboard };
    });
  }
}));
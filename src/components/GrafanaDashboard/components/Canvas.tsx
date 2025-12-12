import React, { useState, useEffect } from 'react';
import { useDashboardStore } from '../store/dashboardStore.ts';
import { findHighestPanelsPosition, calculatePanelsPoss, checkPanelsCollision, trimRows, adjustPanelsOnResize } from './utils/panels-utils.ts';
import { PanelType, PanelTypeInfo } from '../types/index.ts';
import PanelComponent from './PanelComponent.tsx';
import { PanelData } from '../types/api.ts';

const GRID_COLS = 24;
const ROW_HEIGHT = 30;
const GAP = 16;

interface CanvasProps {
  selectedPanel?: PanelData | null;
  setSelectedPanel?: (panel: PanelData | null) => void;
  building: any;
  dashboardId?: string;
  panelTypesList: PanelTypeInfo[];
  draggingPanelType: PanelType | null;
  setDraggingPanelType: (type: PanelType | null) => void;
}

const Canvas: React.FC<CanvasProps> = ({ 
  setSelectedPanel,
  building,
  dashboardId,
  panelTypesList,
  draggingPanelType,
  setDraggingPanelType
}) => {
  const { dashboard, selectedPanelId, selectPanel, updatePanelPosition, addGrafanaPanel, updateAllPanelsPoss } = useDashboardStore();
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [dropTarget, setDropTarget] = useState<{ x: number; y: number } | null>(null);
  const [draggingPanel, setDraggingPanel] = useState<PanelData | null>(null);
  const [resizingPanel, setResizingPanel] = useState<string | null>(null);
  const [previewPanel, setPreviewPanel] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [totalRows, setTotalRows] = useState(15);

  useEffect(() => {
    const panelRows = dashboard?.panels ? Math.ceil(dashboard.panels.reduce((max, p) => {
      const panelBottom = (p.grid?.y || 0) + (p.grid?.h || 1);
      return Math.max(max, panelBottom);
    }, 0)) : 0;

    const dropTargetRows = dropTarget ? dropTarget.y + 1 : 0;
    const nextYRows = dashboard?.nextY || 0;

    setTotalRows(prev => Math.max(panelRows, dropTargetRows, nextYRows, prev));
  }, [dashboard?.panels, dropTarget, dashboard?.nextY]);

  // Effect: ensure enough rows after panels change (for new panel drops)
  useEffect(() => {
    if (!dashboard?.panels) return;
    let maxBottom = 0;
    dashboard.panels.forEach(panel => {
      const y = panel.grid?.y || 0;
      const h = panel.grid?.h || 1;
      if (y + h > maxBottom) maxBottom = y + h;
    });
    if (maxBottom > totalRows) {
      const { addEmptyRow } = useDashboardStore.getState();
      const rowsToAdd = maxBottom - totalRows;
      for (let i = 0; i < rowsToAdd; i++) {
        addEmptyRow();
      }
      setTotalRows(prev => prev + rowsToAdd);
    }
  }, [dashboard?.panels]);

  if (!building || dashboard === undefined) {
    return (
      <div className="tw-flex tw-items-center tw-justify-center tw-h-full tw-p-8">
        <div className="tw-text-gray-500 tw-text-center">
          <div className="tw-animate-spin tw-rounded-full tw-h-12 tw-w-12 tw-border-b-2 tw-border-blue-500 tw-mx-auto tw-mb-4"></div>
          <p>Loading building data...</p>
        </div>
      </div>
    );
  }

  const getGridPosition = (e: React.DragEvent<HTMLDivElement>, gridRect: DOMRect) => {
    const x = e.clientX - gridRect.left;
    const y = e.clientY - gridRect.top;
    
    const cellWidth = (gridRect.width - (GAP * (GRID_COLS - 1))) / GRID_COLS;
    const cellHeight = ROW_HEIGHT + GAP;

    return {
      x: Math.min(Math.max(Math.floor(x / (cellWidth + GAP)), 0), GRID_COLS - 1),
      y: Math.max(Math.floor(y / cellHeight), 0)
    };
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (resizingPanel) return;
    e.dataTransfer.dropEffect = 'move';

    const gridRect = e.currentTarget.querySelector('.grid')?.getBoundingClientRect();
    if (!gridRect) return;

    const { x } = getGridPosition(e, gridRect);

    let w = 4;
    let h = 4;
    if (draggingPanel) {
      w = draggingPanel.grid?.w;
      h = draggingPanel.grid?.h;
    } else if (draggingPanelType && panelTypesList) {
      const typeInfo = panelTypesList.find(pt => pt.type === draggingPanelType);
      if (typeInfo) {
        w = typeInfo.defaultSize.w;
        h = typeInfo.defaultSize.h;
      }
    }

    // Find highest available position for preview
    let highestY = findHighestPanelsPosition(
      dashboard?.panels || [],
      x,
      w,
      h,
      totalRows,
      undefined
    );

    // If it doesn't fit, try to add rows and recalculate
    if (highestY === -1) {
      checkRows(totalRows, h);
      highestY = findHighestPanelsPosition(
        dashboard?.panels || [],
        x,
        w,
        h,
        totalRows + h,
        undefined
      );
    }
    
    if (highestY >= 0) {
      setPreviewPanel({ x, y: highestY, w, h });
      setIsDraggingOver(true);
      setDropTarget({ x, y: highestY });
    } else {
      setPreviewPanel(null);
      setIsDraggingOver(false);
      setDropTarget(null);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDraggingOver(false);
      setDropTarget(null);
      setPreviewPanel(null);
    }
  };

  // Ensure enough rows exist for a panel at y with height h
  const checkRows = (panelY: number, panelH: number) => {
    const requiredRows = panelY + panelH;
    if (requiredRows > totalRows) {
      const { addEmptyRow } = useDashboardStore.getState();
      const rowsToAdd = requiredRows - totalRows;
      for (let i = 0; i < rowsToAdd; i++) {
        addEmptyRow();
      }
      setTotalRows(prev => prev + rowsToAdd);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (resizingPanel || !dropTarget) return;

    // Check if this is a new panel from sidebar
    const panelType = e.dataTransfer.getData('panelType');
    if (panelType) {
      const x = dropTarget.x;
      const y = dropTarget.y;

      // Await the panel ID and set as selected
      const panelId : string = await addGrafanaPanel(
        panelType as PanelType,
        x,
        y,
        building.projectId,
        building._id,
        dashboardId || ""
      );

      if (panelId && panelId !== "") {
        // Wait for the dashboard to update with the new panel
        const waitForPanel = (retries = 10) => {
          const { dashboard } = useDashboardStore.getState();
          const panel = dashboard?.panels?.find(p => p._id === panelId);
          if (panel && setSelectedPanel) {
            setSelectedPanel(panel);
          } else if (retries > 0) {
            setTimeout(() => waitForPanel(retries - 1), 100);
          }
        };
        waitForPanel();
      }
    } else if (draggingPanel) {
      const w = draggingPanel.grid.w;
      const h = draggingPanel.grid.h;
      checkRows(dropTarget.y, h);
      const updates = calculatePanelsPoss(
        dashboard?.panels || [],
        draggingPanel._id,
        dropTarget.x,
        findHighestPanelsPosition(
          dashboard?.panels || [],
          dropTarget.x,
          w,
          h,
          totalRows,
          draggingPanel._id
        ),
        w,
        h,
        totalRows
      );
      if (updates.length > 0 && updates[0].y >= 0) {
        updateAllPanelsPoss(updates);
      }
    }

    setIsDraggingOver(false);
    setDropTarget(null);
    setDraggingPanel(null);
    setPreviewPanel(null);
    trimRows(dashboard?.panels, setTotalRows, totalRows);
    setDraggingPanelType(null);
  };

  const handlePanelDragStart = (e: React.DragEvent<HTMLDivElement>, panel: PanelData) => {
    if (resizingPanel) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('panelId', panel._id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingPanel(panel);
  };

  const handleResizeStart = (panelId: string) => {
    setResizingPanel(panelId);
    handleSelectPanel(panelId);
  };

  const handleResizeEnd = () => {
    setResizingPanel(null);
    trimRows(dashboard?.panels, setTotalRows, totalRows);
  };

  const handleResize = (panelId: string, width: number, height: number) => {
    const panel = dashboard?.panels?.find(p => p._id === panelId);
    if (!panel) return;

    const panelX = panel.grid.x;
    const panelY = panel.grid.y;
    
    const scaleFactor = 1.2;

    const scaledW = Math.round(width * scaleFactor);
    const scaledH = Math.round(height * scaleFactor);

    let newW = Math.max(1, Math.min(GRID_COLS - panelX, scaledW));
    let newH = Math.max(1, scaledH);

    const currentW = panel.grid.w;
    const currentH = panel.grid.h;

    checkRows(panelY, newH);

    if (newW !== currentW || newH !== currentH) {
    const resizedPanel = { ...panel, grid: { ...panel.grid, w: newW, h: newH } };
    const updated = adjustPanelsOnResize(dashboard?.panels || [], resizedPanel);
    updateAllPanelsPoss(
      updated.map(p => ({
        panelId: p._id,
        x: p.grid.x,
        y: p.grid.y,
        w: p.grid.w,
        h: p.grid.h
      }))
    );
  }

    if ((newW !== currentW || newH !== currentH) && !checkPanelsCollision(dashboard?.panels || [], panelX, panelY, newW, newH, panel._id)) {
      updatePanelPosition(panelId, panelX, panelY, newW, newH);
    }
  };

  const handleAddRow = () => {
    const { addEmptyRow } = useDashboardStore.getState();
    for (let i = 0; i < 4; i++) {
      addEmptyRow();
    }
    setTotalRows(prev => prev + 4);
  };

  const handleSelectPanel = (panelId: string) => {
    selectPanel(panelId);
    
    if (setSelectedPanel && dashboard?.panels) {
      const panel = dashboard.panels.find(p => p._id === panelId);
      if (panel) {
        setSelectedPanel(panel);
      }
    }
  };

  return (
    <div className="tw-flex tw-flex-col tw-h-full tw-bg-gray-100 tw-overflow-auto">
      <div 
        className="tw-flex-grow tw-p-4 tw-relative"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div 
          className="tw-grid tw-gap-4 tw-relative grid"
          style={{ 
            gridAutoRows: `${ROW_HEIGHT}px`,
            gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
            minHeight: `${totalRows * (ROW_HEIGHT + GAP) - GAP}px`
          }}
        >
          {/* Preview panel */}
          {previewPanel && (
            <div
              className="tw-pointer-events-none tw-absolute tw-border-2 tw-border-[#00AEEF] tw-border-dashed tw-bg-blue-50/30 tw-rounded-lg tw-transition-all"
              style={{
                left: `${(previewPanel.x * (100 / GRID_COLS))}%`,
                top: `${previewPanel.y * (ROW_HEIGHT + GAP)}px`,
                width: `${(previewPanel.w * (100 / GRID_COLS))}%`,
                height: `${previewPanel.h * (ROW_HEIGHT + GAP) - GAP}px`,
                zIndex: 10
              }}
            />
          )}

          {/* Empty state message */}
          {(!dashboard?.panels || dashboard.panels.length === 0) && !isDraggingOver && (
            <div className="tw-col-span-3 tw-flex tw-flex-col tw-items-center tw-justify-center tw-h-[150px] tw-text-gray-500">
              <p className="tw-mb-4">Drag and drop panels from the sidebar to add them to your dashboard</p>
            </div>
          )}

          {dashboard?.panels && dashboard.panels.map(panel => {
            const panelX = panel.grid?.x || 0;
            const panelY = panel.grid?.y || 0;
            const panelW = panel.grid?.w || 1;
            const panelH = panel.grid?.h || 1;
            
            return (
              <div
                key={panel._id}
                className={`tw-relative ${
                  selectedPanelId === panel._id ? 'tw-ring-2 tw-ring-[#00AEEF]' : ''
                } tw-bg-white tw-rounded-lg tw-shadow-sm tw-transition-all ${
                  draggingPanel && draggingPanel._id === panel._id ? 'tw-opacity-50' : ''
                }`}
                style={{
                  gridColumn: `${panelX + 1} / span ${panelW}`,
                  gridRow: `${panelY + 1} / span ${panelH}`,
                  height: '100%'
                }}
                onClick={() => handleSelectPanel(panel._id)}
                draggable
                onDragStart={(e) => handlePanelDragStart(e, panel)}
              >
                <PanelComponent 
                  panel={panel} 
                  isSelected={selectedPanelId === panel._id}
                  onResizeStart={() => handleResizeStart(panel._id)}
                  onResize={(w, h) => handleResize(panel._id, w, h)}
                  onResizeEnd={handleResizeEnd}
                  isResizing={resizingPanel === panel._id}
                  projectId={building.projectId}
                  buildingId={building._id}
                  dashboardId={dashboardId || ""}
                />
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="tw-p-4 tw-border-t tw-border-gray-200 tw-bg-white">
        <button 
          onClick={handleAddRow}
          className="tw-w-full tw-py-2 tw-px-4 tw-border tw-border-gray-300 tw-rounded-md tw-bg-white tw-text-gray-700 hover:tw-bg-gray-50 tw-font-medium tw-flex tw-items-center tw-justify-center tw-transition-colors focus:tw-outline-none focus:tw-ring-2 focus:tw-ring-offset-2 focus:tw-ring-gray-500"
        >
          <span className="tw-mr-2">+</span> Add Row
        </button>
      </div>
    </div>
  );
};

export default Canvas;
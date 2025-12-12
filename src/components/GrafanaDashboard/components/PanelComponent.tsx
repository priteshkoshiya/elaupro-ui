import React, { useEffect, useRef } from 'react';
import { Trash2, Copy } from 'lucide-react';
import { useDashboardStore } from '../store/dashboardStore.ts';
import { toast } from "react-toastify";
import GaugePanel from './panels/GaugePanel.tsx';
import StatPanel from './panels/StatPanel.tsx';
import TimeSeriesPanel from './panels/TimeSeriesPanel.tsx';
import BarChartPanel from './panels/BarChartPanel.tsx';
import PieChartPanel from './panels/PieChartPanel.tsx';
import TablePanel from './panels/TablePanel.tsx';
import { PanelData } from '../types/api.ts';
import confirm from '../../../components/Modals/Confirm/index.js';

// Grid constants
const GRID_COLS = 24;
const ROW_HEIGHT = 30;
const GAP = 16;

interface PanelComponentProps {
  panel: PanelData;
  isSelected: boolean;
  onResizeStart: () => void;
  onResize: (width: number, height: number) => void;
  onResizeEnd: () => void;
  isResizing: boolean;
  projectId: string;
  buildingId: string;
  dashboardId: string;
}

const PanelComponent: React.FC<PanelComponentProps> = ({ 
  panel, 
  isSelected,
  onResizeStart,
  onResize,
  onResizeEnd,
  isResizing,
  projectId,
  buildingId,
  dashboardId
}) => {
  const { removePanel, duplicatePanel } = useDashboardStore();
  const startPosRef = useRef({ x: 0, y: 0 });
  const startSizeRef = useRef({ w: 0, h: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;

      const gridRect = containerRef.current.closest('.grid')?.getBoundingClientRect();
      if (!gridRect) return;

      const deltaX = e.clientX - startPosRef.current.x;
      const deltaY = e.clientY - startPosRef.current.y;

      const cellWidth = (gridRect.width - (GAP * (GRID_COLS - 1))) / GRID_COLS;
      const cellHeight = ROW_HEIGHT + GAP;
      
      const widthChange = Math.abs(deltaX) > cellWidth ? (deltaX > 0 ? 1 : -1) : 0;
      const heightChange = Math.abs(deltaY) > cellHeight ? (deltaY > 0 ? 1 : -1) : 0;

      let newWidth = startSizeRef.current.w + widthChange;
      let newHeight = startSizeRef.current.h + heightChange;

      if (widthChange !== 0 || heightChange !== 0) {
        startPosRef.current = { x: e.clientX, y: e.clientY };
        startSizeRef.current = { w: newWidth, h: newHeight };
      }

      onResize(newWidth, newHeight);
    };

    const handleMouseUp = () => {
      onResizeEnd();
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, onResize, onResizeEnd, panel.grid]);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      const confirmed = await confirm(
        'Are you sure you want to delete this panel?',
        { 
          title: 'Delete Panel',
          confirmText: 'Delete',
          cancelText: 'Cancel',
          confirmButtonClass: 'tw-bg-red-600 hover:tw-bg-red-700 tw-text-white tw-text-lg tw-py-3 tw-px-8',
          cancelButtonClass: 'tw-bg-gray-200 hover:tw-bg-gray-300 tw-text-gray-800 tw-text-lg tw-py-3 tw-px-8',
        }
      );
      
      if (confirmed) {
        removePanel(panel._id, projectId, buildingId, dashboardId);
        
        toast.success(`Panel "${panel.title}" deleted`);
      }
    } catch (error) {
      console.error('Error during panel deletion:', error);
      toast.error('Failed to delete panel');
    }
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const allPanels = useDashboardStore.getState().dashboard.panels;
    
    const newPosition = findAvailablePosition(panel, allPanels);
    
    duplicatePanel(panel._id, projectId, buildingId, dashboardId, newPosition);
    toast.success(`Panel "${panel.title}" duplicated`);
  };

  const findAvailablePosition = (sourcePanel: PanelData, allPanels: PanelData[]) => {
    const sourceX = sourcePanel.grid?.x || 0;
    const sourceY = sourcePanel.grid?.y || 0;
    const sourceW = sourcePanel.grid?.w || 1;
    const sourceH = sourcePanel.grid?.h || 1;
    
    // Start with an offset from the original panel
    let newX = sourceX + 1;
    let newY = sourceY;
    
    // If we would go off the right edge of a typical 3-column grid
    if (newX + sourceW > 3) {
      newX = 0; // Reset to left edge
      newY += sourceH; // Move to next row
    }
    
    // Check if position is occupied
    const positionOccupied = () => {
      return allPanels.some(p => {
        // Skip comparing with the source panel itself
        if (p._id === sourcePanel._id) return false;
        
        // Use grid properties for all panels
        const pX = p.grid?.x || 0;
        const pY = p.grid?.y || 0;
        const pW = p.grid?.w || 1;
        const pH = p.grid?.h || 1;
        
        // Check for overlap - two panels overlap if they intersect on both axes
        const overlapX = newX < pX + pW && newX + sourceW > pX;
        const overlapY = newY < pY + pH && newY + sourceH > pY;
        
        return overlapX && overlapY;
      });
    };
    
    // Keep searching for a position until we find an unoccupied one
    while (positionOccupied()) {
      newX += 1;
      
      // If we reach the edge, move to next row
      if (newX + sourceW > 3) {
        newX = 0;
        newY += 1;
      }
    }
    
    return { x: newX, y: newY };
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startPosRef.current = { x: e.clientX, y: e.clientY };
    
    startSizeRef.current = { 
      w: panel.grid?.w || 1, 
      h: panel.grid?.h || 1 
    };
    
    onResizeStart();
  };

  const renderPanelContent = () => {
    switch (panel.type) {
      case 'gauge':
        return <GaugePanel panel={panel} />;
      case 'stat':
        return <StatPanel panel={panel} />;
      case 'timeseries':
        return <TimeSeriesPanel panel={panel} />;
      case 'barchart':
        return <BarChartPanel panel={panel} />;
      case 'piechart':
        return <PieChartPanel panel={panel} />;
      case 'table':
        return <TablePanel panel={panel} />;
      default:
        return <div className="tw-text-gray-400">Unknown panel type</div>;
    }
  };

  return (
    <div ref={containerRef} className="tw-h-full tw-flex tw-flex-col tw-overflow-hidden tw-relative tw-group">
      <div 
        className={`tw-flex tw-justify-between tw-items-center tw-px-3 tw-py-2 tw-border-b tw-border-gray-200 tw-rounded-t-lg tw-select-none ${
          isSelected ? 'tw-bg-blue-50' : 'tw-bg-gray-50'
        }`}
      >
        <h3 className="tw-text-sm tw-font-medium tw-text-gray-700 tw-truncate">{panel.title}</h3>
        
        <div 
          className={`tw-flex tw-space-x-1 tw-opacity-100 tw-transition-opacity tw-duration-200`}
        >
          <button
            onClick={handleDuplicate}
            className="tw-p-1 tw-text-gray-500 hover:tw-text-gray-700 tw-rounded-md hover:tw-bg-gray-100 tw-transition-colors"
            title="Duplicate panel"
          >
            <Copy size={16} />
          </button>
          <button
            onClick={handleDelete}
            className="tw-p-1 tw-text-gray-500 hover:tw-text-red-500 tw-rounded-md hover:tw-bg-gray-100 tw-transition-colors"
            title="Delete panel"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      
      <div className="tw-flex-grow tw-p-3 tw-overflow-hidden">
        {renderPanelContent()}
      </div>

      {/* Resize handle */}
      <div
        className={`tw-absolute tw-bottom-0 tw-right-0 tw-w-6 tw-h-6 tw-cursor-se-resize ${
          isResizing ? 'tw-opacity-100' : 'tw-opacity-0 group-hover:tw-opacity-100'
        } tw-transition-opacity tw-duration-200`}
        onMouseDown={handleResizeStart}
        style={{
          background: `url("data:image/svg+xml,%3Csvg width='10' height='10' viewBox='0 0 10 10' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='5' cy='5' r='1' fill='%2300AEEF'/%3E%3C/svg%3E") center/10px no-repeat`,
          transform: 'translate(50%, 50%)'
        }}
      />
    </div>
  );
};

export default PanelComponent;
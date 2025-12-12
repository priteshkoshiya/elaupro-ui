import React from 'react';
import { PanelType, PanelTypeInfo } from '../types/index.ts';

interface SidebarProps {
  onPanelDragStart: (panelType: PanelType) => void;
  panelsTypesList: PanelTypeInfo[];
}

const Sidebar: React.FC<SidebarProps> = ({ onPanelDragStart, panelsTypesList }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, panelType: PanelType) => {
    e.dataTransfer.setData('panelType', panelType);
    e.dataTransfer.effectAllowed = 'move';
    onPanelDragStart(panelType);
  };

  return (
    <div className="tw-w-64 tw-bg-white tw-border-r tw-border-gray-200 tw-h-full tw-overflow-auto">
      <div className="tw-p-4 tw-border-b tw-border-gray-200">
        <h2 className="tw-text-lg tw-font-medium tw-text-gray-800">Panel Types</h2>
        <p className="tw-text-sm tw-text-gray-500 tw-mt-1">Drag and drop to add to canvas</p>
      </div>
      
      <div className="tw-p-4 tw-grid tw-gap-3">
        {panelsTypesList && panelsTypesList.map((panelType) => {
          const Icon = panelType.icon;
          return (
            <div
              key={panelType.type}
              draggable
              onDragStart={(e) => handleDragStart(e, panelType.type)}
              className="tw-flex tw-flex-col tw-items-center tw-p-3 tw-bg-gray-50 tw-rounded-lg tw-border tw-border-gray-200 tw-cursor-grab hover:tw-bg-gray-100 hover:tw-border-gray-300 tw-transition-all tw-transform hover:tw-scale-[1.02] active:tw-scale-[0.98]"
            >
              <Icon className="tw-w-10 tw-h-10 tw-text-[#00AEEF] tw-mb-2" />
              <span className="tw-text-sm tw-font-medium tw-text-gray-700">{panelType.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
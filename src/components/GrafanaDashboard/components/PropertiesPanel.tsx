import React, { useState, useMemo, useEffect } from 'react';
import { useDashboardStore } from '../store/dashboardStore.ts';
import { X } from 'lucide-react';
import { PanelData } from '../types/api.ts';
import { PanelTypeInfo } from '../types/index.ts';

const PropertiesPanel: React.FC<{ 
  building: any,
  panel: PanelData | null,
  panelsTypesList: PanelTypeInfo[],
  propertiesPanelData: {
    fromTimeOptions: any[];
    toTimeOptions: any[];
    aggregationFunctions: any[];
    aggregationTime: any[];
  };
  setPanel?: (panel: PanelData) => void 
}> = ({ panel, building, propertiesPanelData, setPanel }) => {
  const { updatePanel, selectPanel } = useDashboardStore();
  const widgets = building.widgets;

  // Flatten all rooms from building.areas
  const allRooms = useMemo(() =>
    (building.areas || []).flatMap(area =>
      (area.rooms || []).map(room => ({ _id: room._id, name: room.name }))
    ), [building.areas]);

  // Use panel.roomId as initial value if present
  const [selectedRoomId, setSelectedRoomId] = useState((panel && (panel as any).roomId) || (allRooms[0]?._id ?? ''));

  // Sync selectedRoomId with panel.roomId when panel changes
  useEffect(() => {
    if (panel && panel.roomName) {
      const room = allRooms.find(r => r.name === panel.roomName);;
      setSelectedRoomId(room?._id ?? '');
    }
  }, [panel?.roomName]);

  // Filter widgets by selected room
  const filteredWidgets = useMemo(() =>
    widgets.filter(widget => widget.roomId === selectedRoomId),
    [widgets, selectedRoomId]
  );

  if (!panel) {
    return (
      <div className="tw-w-72 tw-bg-white tw-border-l tw-border-gray-200 tw-p-4 tw-overflow-y-auto">
        <p className="tw-text-gray-500 tw-text-center">Select a panel to configure</p>
      </div>
    );
  }

  const { fromTimeOptions, toTimeOptions, aggregationFunctions, aggregationTime } = propertiesPanelData;

  const handleUpdatePanel = (panelId: string, updates: Partial<PanelData>) => {
    // If widget is selected but no object is selected, don't update
    if (updates.widget && !updates.objectId && !panel.objectId) {
      return;
    }
    updatePanel(panelId, updates);
    if (setPanel) {
      const updatedPanel = { ...panel, ...updates };
      setPanel(updatedPanel);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleUpdatePanel(panel._id, { title: e.target.value });
  };

  const handleRoomChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const roomId = e.target.value;
    setSelectedRoomId(roomId);
    const room = allRooms.find(r => r._id === roomId);
    handleUpdatePanel(panel._id, { 
      roomId, 
      roomName: room ? room.name : "",
      widget: undefined, 
      objectId: undefined 
    } as any);
  };

  const handleWidgetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const widgetId = e.target.value;
 
    handleUpdatePanel(panel._id, { 
      widget: widgetId,
      objectId: 1
    });
  };

  const handleWidgetObjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    handleUpdatePanel(panel._id, { objectId: parseInt(e.target.value)});
  };

  const handleTimeRangeChange = (key: 'from' | 'to', value: string) => {
    if (key === 'from') {
        handleUpdatePanel(panel._id, { from: value });
    } else {
        handleUpdatePanel(panel._id, { to: value });
    }
  };

  const handleAggregationChange = (key: 'period' | 'function', value: string) => {
    if (key === 'period') {
      handleUpdatePanel(panel._id, { aggregationPeriod: value });
    } else {
      handleUpdatePanel(panel._id, { aggregationFunction: value });
    }
  };

  const closePanel = () => {
    selectPanel(null);
  };


  return (
    <div className="tw-w-72 tw-bg-white tw-border-l tw-border-gray-200 tw-overflow-y-auto tw-flex tw-flex-col tw-h-full">
      <div className="tw-flex tw-justify-between tw-items-center tw-p-4 tw-border-b tw-border-gray-200">
        <h2 className="tw-text-lg tw-font-medium">Panel Properties</h2>
        <button 
          onClick={closePanel}
          className="tw-p-1 tw-text-gray-500 hover:tw-text-gray-700 tw-rounded-full hover:tw-bg-gray-100"
          aria-label="Close properties panel"
        >
          <X size={18} />
        </button>
      </div>
      
      <div className="tw-flex-grow tw-p-4 tw-space-y-5">
        <div>
          <label htmlFor="panel-title" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">Title</label>
          <input
            id="panel-title"
            type="text"
            value={panel.title}
            onChange={handleTitleChange}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
          />
        </div>
        {/* Widget Room Select */}
        <div>
          <label htmlFor="widget-room" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">Widget Room</label>
          <select
            id="widget-room"
            value={selectedRoomId}
            onChange={handleRoomChange}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
          >
            {allRooms.map(room => (
              <option key={room._id} value={room._id}>{room.name}</option>
            ))}
          </select>
        </div>

        {/* Widget Name Select (filtered by room) */}
        <div>
          <label htmlFor="widget-name" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">Widget Name</label>
          <select
            id="widget-name"
            value={panel.widget || ''}
            onChange={handleWidgetChange}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
            disabled={!selectedRoomId}
          >
            {!panel.widget && <option value="">Select widget</option>}
            {filteredWidgets.map(widget => (
              <option key={widget._id} value={widget._id}>
                {widget.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className={panel.widget ? "" : "tw-opacity-50 tw-pointer-events-none"}>
          <label htmlFor="widget-object" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">Widget Object</label>
          <select
            id="widget-object"
            value={panel.objectId || 0}
            onChange={handleWidgetObjectChange}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
            disabled={!panel.widget}
          >
            {panel.widget && widgets.find(w => w._id === panel.widget)?.objects?.map((obj, index) => {
              const objValue = obj.id || obj;
              const objDisplay = obj.name || obj.id || obj;
              return (
                <option key={`${objValue}`} value={objValue}>
                  {objDisplay}
                </option>
              );
            })}
          </select>
        </div>
        
        <div>
          <label htmlFor="time-from" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">From</label>
          <select
            id="time-from"
            value={(panel.from || '')}
            onChange={(e) => handleTimeRangeChange('from', e.target.value)}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
          >
            {fromTimeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label htmlFor="time-to" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">To</label>
          <select
            id="time-to"
            value={(panel.to || '')}
            onChange={(e) => handleTimeRangeChange('to', e.target.value)}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
          >
            {toTimeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label htmlFor="aggregation-every" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">
            Aggregation Period
          </label>
          <select
            id="aggregation-every"
            value={(panel.aggregationPeriod || '')}
            onChange={(e) => handleAggregationChange('period', e.target.value)}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
          >
            {aggregationTime.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label htmlFor="aggregation-function" className="tw-block tw-text-sm tw-font-medium tw-text-gray-700 tw-mb-1">Aggregation Function</label>
          <select
            id="aggregation-function"
            value={panel.aggregationFunction || ''}
            onChange={(e) => handleAggregationChange('function', e.target.value)}
            className="tw-w-full tw-px-3 tw-py-2 tw-border tw-border-gray-300 tw-rounded-md tw-shadow-sm focus:tw-outline-none focus:tw-ring-[#00AEEF] focus:tw-border-[#00AEEF]"
          >
            {aggregationFunctions.map(fn => (
              <option key={fn.value} value={fn.value}>
                {fn.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default PropertiesPanel;
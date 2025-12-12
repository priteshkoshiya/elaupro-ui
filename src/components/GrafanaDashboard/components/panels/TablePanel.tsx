import React from 'react';
import { PanelData } from '../../types/api';
interface TablePanelProps {
  panel: PanelData;
}

const TablePanel: React.FC<TablePanelProps> = ({ panel }) => {
  // Mock data - in a real app, this would come from actual data sources
  const headers = ['Timestamp', 'Value'];
  const rows = [
    { timestamp: '2024-03-15 10:00:00', value: '42.5' },
    { timestamp: '2024-03-15 10:01:00', value: '43.2' },
    { timestamp: '2024-03-15 10:02:00', value: '41.8' },
    { timestamp: '2024-03-15 10:03:00', value: '44.1' }
  ];

  return (
    <div className="tw-h-full tw-flex tw-flex-col">
      <div className="tw-flex-grow tw-overflow-auto">
        <table className="tw-min-w-full tw-divide-y tw-divide-gray-200">
          <thead>
            <tr>
              {headers.map((header, index) => (
                <th 
                  key={index}
                  className="tw-py-1 tw-px-2 tw-text-left tw-text-xs tw-font-medium tw-text-gray-500 tw-uppercase tw-tracking-wider"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tw-bg-white tw-divide-y tw-divide-gray-200">
            {rows.map((row, index) => (
              <tr key={index}>
                <td className="tw-py-1 tw-px-2 tw-whitespace-nowrap tw-text-xs tw-text-gray-900">
                  {row.timestamp}
                </td>
                <td className="tw-py-1 tw-px-2 tw-whitespace-nowrap tw-text-xs tw-text-gray-900">
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TablePanel;
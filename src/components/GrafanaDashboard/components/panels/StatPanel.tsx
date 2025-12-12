import React from 'react';
import { PanelData } from '../../types/api';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatPanelProps {
  panel: PanelData;
}

const StatPanel: React.FC<StatPanelProps> = ({ panel }) => {
  // Mock data - in a real app, this would come from actual data sources
  const value = 42.8;
  const previousValue = 38.2;
  const change = ((value - previousValue) / previousValue) * 100;
  const isPositive = change >= 0;

  return (
    <div className="tw-h-full tw-flex tw-flex-col tw-justify-center tw-p-1">
      <div className="tw-text-3xl tw-font-bold tw-text-gray-800">{value.toFixed(1)}</div>
      
      <div className="tw-flex tw-items-center tw-mt-1">
        <div className={`tw-flex tw-items-center tw-text-sm ${isPositive ? 'tw-text-green-500' : 'tw-text-red-500'}`}>
          {isPositive ? (
            <ArrowUpRight size={16} className="tw-mr-1" />
          ) : (
            <ArrowDownRight size={16} className="tw-mr-1" />
          )}
          <span>{Math.abs(change).toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
};

export default StatPanel;
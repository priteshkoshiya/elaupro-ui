import React from 'react';
import { PanelData } from '../../types/api';

interface GaugePanelProps {
  panel: PanelData;
}

const GaugePanel: React.FC<GaugePanelProps> = ({ panel }) => {
  // Mock data - in a real app, this would come from actual data sources
  const value = 75; // Example value between 0-100
  
  // Calculate gauge parameters
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const fillPercent = value / 100;
  const strokeDasharray = `${circumference * fillPercent} ${circumference * (1 - fillPercent)}`;
  

  return (
    <div className="tw-h-full tw-flex tw-flex-col tw-items-center tw-justify-center">
      <div className="tw-relative tw-w-full tw-h-full tw-flex tw-items-center tw-justify-center">
        <svg width="90" height="90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#e6e6e6"
            strokeWidth="10"
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
          
          {/* Foreground circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={value > 80 ? '#ef4444' : value > 60 ? '#f59e0b' : '#10b981'}
            strokeWidth="10"
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
          
          {/* Value text */}
          <text
            x="50"
            y="55"
            textAnchor="middle"
            fontSize="20"
            fontWeight="bold"
            fill="#333"
          >
            {value}%
          </text>
        </svg>
      </div>
    </div>
  );
};

export default GaugePanel;
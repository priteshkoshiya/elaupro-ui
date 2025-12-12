import React from 'react';
import { PanelData } from '../../types/api';


interface TimeSeriesPanelProps {
  panel: PanelData;
}

const TimeSeriesPanel: React.FC<TimeSeriesPanelProps> = ({ panel }) => {
  // Mock data - in a real app, this would come from actual data sources
  const points = [25, 40, 30, 50, 45, 60, 70, 65, 75, 80, 65, 90];
  const maxValue = Math.max(...points);
  
  // SVG dimensions
  const width = 100;
  const height = 50;
  const padding = 5;
  const chartWidth = width - (padding * 2);
  const chartHeight = height - (padding * 2);
  
  // Calculate points
  const pointsString = points.map((point, index) => {
    const x = padding + (index * (chartWidth / (points.length - 1)));
    const y = padding + chartHeight - (point / maxValue * chartHeight);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="tw-h-full tw-flex tw-flex-col">
      <div className="tw-flex-grow tw-flex tw-items-center tw-justify-center">
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          {/* Line */}
          <polyline
            points={pointsString}
            fill="none"
            stroke="#00AEEF"
            strokeWidth="2"
          />
          
          {/* Area under the line */}
          <polyline
            points={`${padding},${padding + chartHeight} ${pointsString} ${padding + chartWidth},${padding + chartHeight}`}
            fill="rgba(0, 174, 239, 0.1)"
            stroke="none"
          />
        </svg>
      </div>
    </div>
  );
};

export default TimeSeriesPanel;
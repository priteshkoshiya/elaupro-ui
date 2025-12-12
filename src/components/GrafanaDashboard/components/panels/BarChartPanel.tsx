import React from 'react';
import { PanelData } from '../../types/api';

interface BarChartPanelProps {
  panel: PanelData;
}

const BarChartPanel: React.FC<BarChartPanelProps> = ({ panel }) => {
  // Mock data - in a real app, this would come from actual data sources
  const data = [40, 60, 45, 70, 55, 75, 65, 80];
  const maxValue = Math.max(...data);
  
  // SVG dimensions
  const width = 100;
  const height = 50;
  const padding = 5;
  const chartWidth = width - (padding * 2);
  const chartHeight = height - (padding * 2);
  
  // Bar width calculation
  const barCount = data.length;
  const barWidth = chartWidth / barCount * 0.8;
  const barSpacing = chartWidth / barCount * 0.2;

  return (
    <div className="tw-h-full tw-flex tw-flex-col">
      <div className="tw-flex-grow tw-flex tw-items-end tw-justify-center">
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          {data.map((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = padding + (index * (barWidth + barSpacing));
            const y = padding + chartHeight - barHeight;
            
            return (
              <rect
                key={index}
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill="#00AEEF"
                rx={1}
                ry={1}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default BarChartPanel;
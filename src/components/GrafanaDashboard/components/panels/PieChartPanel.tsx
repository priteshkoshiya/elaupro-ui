import React from 'react';
import { PanelData } from '../../types/api';

interface PieChartPanelProps {
  panel: PanelData;
}

const PieChartPanel: React.FC<PieChartPanelProps> = ({ panel }) => {
  // Mock data
  const data = [
    { value: 30, color: '#00AEEF' },
    { value: 20, color: '#10b981' },
    { value: 15, color: '#f59e0b' },
    { value: 35, color: '#8b5cf6' }
  ];
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  // SVG dimensions
  const size = 80;
  const center = size / 2;
  const radius = center - 5;
  
  // Calculate slices
  let currentAngle = -Math.PI / 2; // Start at the top
  const slices = data.map((item, index) => {
    const angle = (item.value / total) * 2 * Math.PI;
    const largeArcFlag = angle > Math.PI ? 1 : 0;
    
    // Calculate start and end points
    const startX = center + radius * Math.cos(currentAngle);
    const startY = center + radius * Math.sin(currentAngle);
    
    currentAngle += angle;
    
    const endX = center + radius * Math.cos(currentAngle);
    const endY = center + radius * Math.sin(currentAngle);
    
    // Create SVG arc path
    const path = [
      `M ${center},${center}`,
      `L ${startX},${startY}`,
      `A ${radius},${radius} 0 ${largeArcFlag},1 ${endX},${endY}`,
      'Z'
    ].join(' ');
    
    return { path, color: item.color };
  });

  return (
    <div className="tw-h-full tw-flex tw-flex-col tw-items-center tw-justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((slice, index) => (
          <path
            key={index}
            d={slice.path}
            fill={slice.color}
            stroke="white"
            strokeWidth="1"
          />
        ))}
      </svg>
    </div>
  );
};

export default PieChartPanel;
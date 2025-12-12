import React from 'react';
import { PanelData } from '../../types/api';
interface TextPanelProps {
  panel: PanelData;
}

const TextPanel: React.FC<TextPanelProps> = ({ panel }) => {
  const content = panel.widget && panel.objectId 
    ? `Information about ${panel.widget} - ${panel.objectId}`
    : '';

  return (
    <div className="tw-h-full tw-overflow-auto tw-text-sm tw-text-gray-700">
      {content}
    </div>
  );
};

export default TextPanel;
import React, { useState, useRef, useEffect } from 'react';
import { Icon } from '@iconify/react';
import './IconPicker.css';

const CustomIconPicker = ({ value, onChange, icons, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const parseIcon = (iconStr) => {
    if (!iconStr) return null;

    if (iconStr.startsWith('<svg') || iconStr.includes('.svg')) {
      return {
        id: `svg-${Math.random().toString(36).substr(2, 9)}`,
        isSvg: true,
        svgContent: iconStr,
        original: iconStr
      };
    }

    const parts = iconStr.split(' ');
    
    if (parts.length !== 3) return null;
    
    const iconStyle = parts[0];

    const iconName = parts[1];

    const id = parts[2];

    const faClasses = `${iconStyle} ${iconName}`;
    
    return {
      id,
      name: iconName.replace('fa-', ''),
      faClasses,
      original: iconStr,
      isSvg: false
    };
  };

  const iconList = icons.map(parseIcon).filter(Boolean);
  const selectedIcon = value ? parseIcon(value) : null;

  const formatIconName = (name) => {
    if (!name) return '';
    return name
      .replace(/-/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const renderFontAwesomeIcon = (icon) => {
    if (!icon) return null;
    return <i className={icon.faClasses}></i>;
  };
  
  return (
    <div className={`custom-icon-picker ${className || ''}`} ref={dropdownRef}>
      <div 
        className={`selected-icon-button ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title={selectedIcon ? formatIconName(selectedIcon.name) : "Select icon"}
      >
        <div className="icon-button-content">
          {selectedIcon ? (
            renderFontAwesomeIcon(selectedIcon)
          ) : (
            <div className="placeholder-icon">+</div>
          )}
          <div className="dropdown-arrow">
            <svg width="8" height="5" viewBox="0 0 8 5" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L4 4L7 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </div>
      
      {isOpen && (
        <div className="icon-dropdown-menu">
          <div className="icon-grid">
            {iconList.map((icon) => (
              <div 
                key={icon.id}
                className={`icon-option ${value === icon.original ? 'selected' : ''}`}
                onClick={() => {
                  onChange(icon.original);
                  setIsOpen(false);
                }}
                title={formatIconName(icon.name)}
              >
                {renderFontAwesomeIcon(icon)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomIconPicker;
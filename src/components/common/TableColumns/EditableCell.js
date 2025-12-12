import React, { useState } from "react";

/**
 * Reusable editable cell component for tables
 */
const EditableCell = ({ value, row, column, className = "" }) => {
  const { updateEditableCell } = row.getTable().options.meta || {};
  const [editing, setEditing] = useState(false);
  const [cellValue, setCellValue] = useState(value);
  
  const handleSave = async () => {
    if (updateEditableCell) {
      const updated = await updateEditableCell(row.original._id, column.id, cellValue);
      if (updated) {
        setEditing(false);
      }
    } else {
      setEditing(false);
    }
  };

  // Handle pressing Enter to save
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    }
  };

  if (editing) {
    return (
      <div>
        <input
          value={cellValue}
          onChange={(e) => setCellValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          autoFocus
          className={`form-control form-control-sm ${className}`}
        />
      </div>
    );
  }
  
  return (
    <div
      className={`editable-cell ${className}`}
      onClick={() => setEditing(true)}
    >
      {value}
    </div>
  );
};

export default EditableCell;
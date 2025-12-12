import React from "react";
import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";

/**
 * Creates a standard text column with consistent styling and truncation
 */
export const createTextColumn = async ({
  accessorKey,
  header,
  size = "15%",
  maxLength = 25,
  width,
  footer = true,
  enableSorting = true,
  cellClassName = "",
}) => {
  return {
    accessorKey,
    header: typeof header === "string" ? await t(header) : header,
    size,
    enableSorting,
    cell: (info) => {
      const value = info.getValue();
      return (
        <div 
          className={`truncated-text-cell ${cellClassName}`}
          title={value} 
          style={{ 
            whiteSpace: "nowrap", 
            overflow: "hidden", 
            textOverflow: "ellipsis", 
            width: width || "100%",
            maxWidth: "100%",
            display: "inline-block"
          }}
        >
          {!value ? "" : value.length > maxLength ? value.substring(0, maxLength) + "..." : value}
        </div>
      );
    },
    footer: footer ? (props) => props.column.id : undefined,
  };
};

/**
 * Creates a standard editable cell column
 */
export const createEditableColumn = async ({
  accessorKey,
  header,
  size = "15%",
  footer = true,
  enableSorting = true,
  EditableCellComponent
}) => {
  return {
    accessorKey,
    header: typeof header === "string" ? await t(header) : header,
    size,
    enableSorting,
    cell: (info) => {
      const value = info.getValue();
      const row = info.row;
      const column = info.column;
      
      return (
        <EditableCellComponent
          value={value || ""}
          row={row}
          column={column}
        />
      );
    },
    footer: footer ? (props) => props.column.id : undefined,
  };
};

/**
 * Creates a standard action column with buttons
 */
export const createActionColumn = async ({
  actions = [],
  header = "ACTION",
  size = "15%",
  footer = true,
}) => {
  return {
    id: "action",
    enableSorting: false,
    size,
    accessorFn: (row) => row,
    cell: (info) => {
      const row = info.getValue();
      return (
        <div className="d-flex justify-content-center">
          {actions.map((action, index) => {
            if (action.shouldRender && !action.shouldRender(row)) {
              return null;
            }
            
            return (
              <React.Fragment key={index}>
                {action.component(row)}
              </React.Fragment>
            );
          })}
        </div>
      );
    },
    header: typeof header === "string" ? 
      <div className="d-flex justify-content-center"><T s={header} /></div> : 
      header,
    footer: footer ? (props) => props.column.id : undefined,
  };
};

/**
 * Creates a toggle/switch column
 */
export const createToggleColumn = async ({
  accessorKey = "visible",
  header = "Visible",
  size = "8%",
  onChange,
  footer = true,
}) => {
  return {
    enableSorting: false,
    header: typeof header === "string" ? await t(header) : header,
    accessorKey,
    size,
    accessorFn: (row) => row,
    cell: (info) => {
      const row = info.getValue();
      return (
        <div className="form-switch">
          <input
            className="form-check-input s-sm"
            checked={row[accessorKey]}
            onChange={() => onChange(row)}
            type="checkbox"
            role="switch"
          />
        </div>
      );
    },
    footer: footer ? (props) => props.column.id : undefined,
  };
};
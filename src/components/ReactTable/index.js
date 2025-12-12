import React, { useEffect, useMemo, useState } from "react";
import "./react-table.scss";

import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getSortedRowModel,
} from "@tanstack/react-table";

import t from "../../libs/translate/function";

function IndeterminateCheckbox({ indeterminate, className = "", ...rest }) {
  const ref = React.useRef(null);

  React.useEffect(() => {
    if (typeof indeterminate === "boolean") {
      ref.current.indeterminate = !rest.checked && indeterminate;
    }
  }, [ref, indeterminate]);

  return (
    <input
      type="checkbox"
      ref={ref}
      className={className + " cursor-pointer"}
      {...rest}
    />
  );
}
export const selectColumn = {
  id: "select",
  enableSorting: false,
  width: 10,
  maxWidth: 10,

  header: ({ table }) => (
    <IndeterminateCheckbox
      {...{
        checked: table.getIsAllRowsSelected(),
        indeterminate: table.getIsSomeRowsSelected(),
        onChange: table.getToggleAllRowsSelectedHandler(),
      }}
    />
  ),
  cell: ({ row }) => (
    <div className="">
      <IndeterminateCheckbox
        {...{
          checked: row.getIsSelected(),
          disabled: !row.getCanSelect(),
          indeterminate: row.getIsSomeSelected(),
          onChange: row.getToggleSelectedHandler(),
        }}
      />
    </div>
  ),
};

export const EditableCell = ({
  getValue,
  row: { index },
  column: { id, getSize },
  table,
}) => {
  const initialValue = getValue();
  // We need to keep and update the state of the cell normally
  const [value, setValue] = React.useState(initialValue[id]);
  const [oldValue, setOldValue] = useState({});
  const [focused, setFocused] = useState(false);
  let s = getSize();
  const isInteger = (str) => /^(-)?\d+$/.test(str);
  // If the initialValue is changed external, sync it up with our state
  useEffect(() => {
    setValue(initialValue[id]);
    if (!oldValue?._id) {
      setOldValue(initialValue);
    }
  }, [initialValue]);
  const onSave = () => {
    setFocused(false);
    if (value !== oldValue[id]) {
      table.options.meta
        ?.updateData(initialValue?._id || index, id, value)
        .then((r) => {
          if (!r) {
            return setValue(oldValue[id]);
          }
          setOldValue({ ...oldValue, [id]: value });
        })
        .catch(console.error);
    }
  };
  const onCancel = () => {
    setFocused(false);
    return setValue(oldValue[id]);
  };
  const onChange = (e) => {
    const _value = isInteger(e.target.value)
      ? parseInt(e.target.value)
      : e.target.value;
    setValue(_value);
  };
  const onKeyPress = (e) => {
    if (e.key === "Enter") {
      onSave();
    }
  };
  return (
    <div className="d-flex justify-content-between flex-nowrap w-100">
      <input
        type="text"
        className={`d-inline-block border-0 ${focused && "border-bottom"} w-100`}
        value={value || ""}
        onChange={onChange}
        onKeyDown={onKeyPress}
        onFocus={(e) => setFocused(true)}
        onBlur={(e) => onSave(false)}
        style={{ maxHeight: 35 }}
      />
      {/* {oldValue[id] !== value && ( */}
      {/*   <> */}
      {/*     <button className="btn btn-sm" type="button" onClick={onSave}> */}
      {/*       <i className="far fa-check"></i> */}
      {/*     </button> */}
      {/*     <button className="btn btn-sm" type="button" onClick={onCancel}> */}
      {/*       <i className="far fa-times"></i> */}
      {/*     </button> */}
      {/*   </> */}
      {/* )} */}
    </div>
  );
};
export const EditableCell1 = ({
  value: initialValue,
  row: { index, _id },
  column: { id },
  updateEditableCell, // This is a custom function that we supplied to our table instance
}) => {
  // We need to keep and update the state of the cell normally
  return;
  const [value, setValue] = useState(initialValue[id] || initialValue);
  const [oldValue, setOldValue] = useState(initialValue[id] || initialValue);
  const isInteger = (str) => /^(-)?\d+$/.test(str);
  const onChange = (e) => {
    const _value = isInteger(e.target.value)
      ? parseInt(e.target.value)
      : e.target.value;
    setValue(_value);
  };
  // We'll only update the external data when the input is blurred
  const onSave = () => {
    if (value !== oldValue) {
      updateEditableCell(initialValue?._id || index, id, value)
        .then((r) => {
          if (!r) {
            return setValue(oldValue);
          }
          setOldValue(value);
        })
        .catch(console.error);
    }
  };
  const onCancel = () => {
    return setValue(oldValue);
  };

  // If the initialValue is changed external, sync it up with our state
  useEffect(() => {
    setValue(initialValue[id] || initialValue);
  }, [initialValue]);

  const [descriptionPH, setDescriptionPH] = useState("");
  useEffect(() => {
    t("Description").then(setDescriptionPH);
  }, []);

  return (
    <div className="input-group input-group-sm">
      <input
        type="text"
        className="form-control input-sm"
        placeholder={descriptionPH}
        value={value}
        onChange={onChange}
        style={{ maxHeight: 35 }}
      />
      {oldValue !== value && (
        <>
          <button className="btn btn-sm" type="button" onClick={onSave}>
            <i className="far fa-check"></i>
          </button>
          <button className="btn btn-sm" type="button" onClick={onCancel}>
            <i className="far fa-times"></i>
          </button>
        </>
      )}
    </div>
  );
};
function useSkipper() {
  const shouldSkipRef = React.useRef(true);
  const shouldSkip = shouldSkipRef.current;

  // Wrap a function with this to skip a pagination reset temporarily
  const skip = React.useCallback(() => {
    shouldSkipRef.current = false;
  }, []);

  React.useEffect(() => {
    shouldSkipRef.current = true;
  });

  return [shouldSkip, skip];
}

function ReactTable({
  data: _data,
  columns,
  style = {},
  onDrop,
  updateEditableCell,
  pageSize = 50,
  onDragStart,
  onDragEnd,
  colors = {},
  onRowClick,
  enableRowHover = false,
}) {
  const [sorting, setSorting] = React.useState([]);
  const [hoveredRowId, setHoveredRowId] = React.useState(null);
  const [_columns, set_Columns] = React.useState(() => []);
  useEffect(() => {
    set_Columns(() => [...columns]);
  }, [columns]);

  const data = useMemo(() => {
    const res = [];
    if (!_data) {
      return [];
    }
    if (!colors || Object.values(colors).length === 0) {
      return _data;
    }
    for (let d of _data) {
      res.push({
        ...d,
        backgroundColor: colors[d._id],
      });
    }
    return res;
  }, [_data, colors]);
  const [autoResetPageIndex, skipAutoResetPageIndex] = useSkipper();
  const table = useReactTable({
    data,
    columns: _columns,
    state: {
      sorting,
      pagination: {
        pageSize,
      },
    },
    initialState: {
      pagination: {
        pageSize,
      },
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableRowSelection: true,
    debugTable: false,
    debugHeaders: false,
    debugColumns: false,
    updateEditableCell,
    meta: {
      updateData: async (rowIndex, columnId, value) => {
        // Skip page index reset until after next rerender
        skipAutoResetPageIndex();
        return updateEditableCell(rowIndex, columnId, value);
      },
    },
  });

  return (
    <div className="cl-card card-table" style={style}>
      <table className="table">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const headerClassName = header.column.columnDef.meta?.className || "";
                return (
                  <th key={header.id} colSpan={header.colSpan} className={headerClassName}>
                    {header.isPlaceholder ? null : (
                      <div
                        {...{
                          className: header.column.getCanSort()
                            ? "cursor-pointer select-none d-flex align-items-center"
                            : "",
                          onClick: header.column.getToggleSortingHandler(),
                        }}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}

                        {header.column.getIsSorted() ? (
                          {
                            asc: <div className="sort-icn c-up"></div>,
                            desc: <div className="sort-icn c-down"></div>,
                          }[header.column.getIsSorted()]
                        ) : header.column.getCanSort() ? (
                          <div className="sort-icn"></div>
                        ) : null}
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table
            .getRowModel()
            .rows
            .map((row) => {
              const id = row.original?._id || row.original?.id || row.id;
              const isHovered = enableRowHover && hoveredRowId === id;
              const style = {
                ...( row.original.backgroundColor
                  ? { backgroundColor: `#${row.original.backgroundColor}` }
                  : {}),
                ...(isHovered ? { backgroundColor: '#1883B122' } : {}),
                ...(onRowClick ? { cursor: 'pointer' } : {}),
                transition: 'background-color 0.1s',
              };
              return (
                <tr
                  draggable={Boolean(onDragStart)}
                  key={row.id}
                  style={style}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(e) => (onDrop ?? (() => {}))(e, id, row.original)}
                  onDragStart={(e) =>
                    (onDragStart ?? (() => {}))(e, id, row.original)
                  }
                  onDragEnd={(e) =>
                    (onDragEnd ?? (() => {}))(e, id, row.original)
                  }
                  onClick={() => onRowClick && onRowClick(row.original)}
                  onMouseEnter={() => enableRowHover && setHoveredRowId(id)}
                  onMouseLeave={() => enableRowHover && setHoveredRowId(null)}
                >
                  {row.getVisibleCells().map((cell) => {
                    const cellClassName = cell.column.columnDef.meta?.className || "";
                    return (
                      <td key={cell.id} className={cellClassName}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
        </tbody>
      </table>
      <br />
    </div>
  );
}

export default ReactTable;

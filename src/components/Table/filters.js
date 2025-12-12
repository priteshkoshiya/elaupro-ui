import React, { useEffect } from "react";
import { matchSorter } from "match-sorter";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

// Define a default UI for filtering
export function DefaultColumnFilter({
  column: { filterValue, preFilteredRows, setFilter },
}) {
  const count = preFilteredRows.length;

  // input placeholder
  const [placeholder, setPlaceholder] = useState("");
  useEffect(() => {
    t(`Search ${count} records...`).then(setPlaceholder);
  }, [count]);

  return (
    <input
      value={filterValue || ""}
      onChange={(e) => {
        setFilter(e.target.value || undefined); // Set undefined to remove the filter entirely
      }}
      placeholder={placeholder}
    />
  );
}

export function SelectColumnFilter({
  column: { filterValue, setFilter, preFilteredRows, id },
}) {
  // Calculate the options for filtering
  // using the preFilteredRows
  const options = React.useMemo(() => {
    const options = new Set();
    preFilteredRows.forEach((row) => {
      options.add(row.values[id]);
    });
    return [...options.values()];
  }, [id, preFilteredRows]);

  // Render a multi-select box
  return (
    <select
      value={filterValue}
      onChange={(e) => {
        setFilter(e.target.value || undefined);
      }}
    >
      <option value="">All</option>
      {options.map((option, i) => (
        <option key={i} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export function SelectColumnFilterYesNo({
  column: { filterValue, setFilter },
}) {
  // Render a multi-select box
  return (
    <select
      value={filterValue}
      onChange={(e) => {
        setFilter(e.target.value || undefined);
      }}
    >
      <option value="">
        <T s="All" />
      </option>
      <option value={true}>
        <T s="Yes" />
      </option>
      <option value={false}>
        <T s="No" />
      </option>
    </select>
  );
}
export function fuzzyTextFilterFn(rows, id, filterValue) {
  return matchSorter(rows, filterValue, { keys: [(row) => row.values[id]] });
}
// Let the table remove the filter if the string is empty
fuzzyTextFilterFn.autoRemove = (val) => !val;

export function filterGreaterThan(rows, id, filterValue) {
  return rows.filter((row) => {
    const rowValue = row.values[id];
    return rowValue >= filterValue;
  });
}

export function filterInGroup(rows, id, filterValue) {
  return rows.filter((row) => {
    let rowValue = row.values[id];
    if (isNaN(filterValue)) {
      return true;
    }
    if (Array.isArray(rowValue) === false) {
      rowValue = [rowValue];
    }
    return rowValue.some((s) => s.toString() === filterValue.toString());
  });
}

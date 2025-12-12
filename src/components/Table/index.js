import Paginator from "./paginator";
import BTable from "react-bootstrap/Table";
import { DefaultColumnFilter, fuzzyTextFilterFn } from "./filters";
import {
  useFilters,
  useFlexLayout,
  useGlobalFilter,
  usePagination,
  useResizeColumns,
  useSortBy,
  useTable,
} from "react-table";
import "./table.scss";

const filterTypes = () => ({
  // Add a new fuzzyTextFilterFn filter type.
  fuzzyText: fuzzyTextFilterFn,
  // Or, override the default text filter to use
  // "startWith"
  text: (rows, id, filterValue) => {
    return rows.filter((row) => {
      const rowValue = row.values[id];
      return rowValue !== undefined
        ? String(rowValue)
            .toLowerCase()
            .startsWith(String(filterValue).toLowerCase())
        : true;
    });
  },
});

const defaultColumn = () => ({
  minWidth: 40,
  width: 80,
  maxWidth: 1600,
  flex: 1,
  // Let's set up our default Filter UI
  Filter: DefaultColumnFilter,
});

const Table = ({ data = [], columns, className = {}, updateEditableCell }) => {
  const disableFilters = false;

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    rows,
    prepareRow,
    page, // Instead of using 'rows', we'll use page,
    // which has only the rows for the active page

    // The rest of these things are super handy, too ;)
    canPreviousPage,
    canNextPage,
    pageOptions,
    pageCount,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    state: { pageIndex, pageSize },
  } = useTable(
    {
      columns: columns,
      data,
      initialState: { pageIndex: 0, pageSize: 10 },
      defaultColumn, // Be sure to pass the defaultColumn option
      filterTypes,
      disableFilters,
      updateEditableCell,
    },
    useFlexLayout,
    useResizeColumns,
    useFilters,
    useGlobalFilter,
    useSortBy,
    usePagination,
  );

  return (
    <div className={className}>
      <BTable striped bordered hover size="sm" {...getTableProps()}>
        <thead
          className="thead"
          style={disableFilters ? { minHeight: "auto" } : { fontSize: 14 }}
        >
          {headerGroups.map((headerGroup) => (
            <tr {...headerGroup.getHeaderGroupProps()} className="tr">
              {headerGroup.headers.map((column) => (
                <th
                  {...column.getHeaderProps(column.getSortByToggleProps())}
                  className="th"
                >
                  <div className="table-header d-flex flex-nowrap justify-content-between">
                    <span className="col">{column.render("Header")}</span>
                    <span
                      className={`col-1 icon ${column.canSort === false ? "d-none" : ""}`}
                    >
                      {column.isSorted ? (
                        column.isSortedDesc ? (
                          <i className="fad fa-sort-down text-danger"></i>
                        ) : (
                          <i className="fad fa-sort-up  text-danger"></i>
                        )
                      ) : (
                        <i className="fad fa-sort"></i>
                      )}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody {...getTableBodyProps()} style={{ fontSize: "14px" }}>
          {page.map((row, i) => {
            prepareRow(row);
            return (
              <tr {...row.getRowProps()} className="tr row1">
                {row.cells.map((cell) => {
                  return (
                    <td {...cell.getCellProps()} className="td">
                      {cell.render("Cell")}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </BTable>
      <br />
      {data.length > 5 && (
        <Paginator
          gotoPage={gotoPage}
          canPreviousPage={canPreviousPage}
          canNextPage={canNextPage}
          pageCount={pageCount}
          pageIndex={pageIndex}
          pageOptions={pageOptions}
          setPageSize={setPageSize}
          previousPage={previousPage}
          nextPage={nextPage}
          pageSize={pageSize}
        />
      )}
    </div>
  );
};
export default Table;

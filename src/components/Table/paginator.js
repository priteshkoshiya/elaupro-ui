import React, { useState, useEffect } from "react";
import "./paginator.scss";

import T from "../../libs/translate/Component";

const filterPages = (visiblePages, totalPages) => {
  return visiblePages.filter((page) => page <= totalPages);
};

const getVisiblePages = (page, total) => {
  if (total < 7) {
    return filterPages([1, 2, 3, 4, 5, 6], total);
  } else {
    if (page % 5 >= 0 && page > 4 && page + 2 < total) {
      return [1, page - 1, page, page + 1, total];
    } else if (page % 5 >= 0 && page > 4 && page + 2 >= total) {
      return [1, total - 3, total - 2, total - 1, total];
    } else {
      return [1, 2, 3, 4, 5, total];
    }
  }
};

const Paginator = ({
  gotoPage,
  canPreviousPage,
  canNextPage,
  pageCount,
  pageIndex,
  setPageSize,
  previousPage,
  nextPage,
  pageSize,
}) => {
  const vp = getVisiblePages(null, pageCount);
  const [visiblePages, setVisiblePages] = useState(vp);

  useEffect(() => {
    const vp = getVisiblePages(null, pageCount);
    setVisiblePages(vp);
    changePage(pageIndex + 1);
    return () => {};
  }, [pageCount]);

  const changePage = (page) => {
    const activePage = pageIndex + 1;

    if (page === activePage) {
      return;
    }

    const visiblePages = getVisiblePages(page, pageCount);

    const vp = filterPages(visiblePages, pageCount);
    setVisiblePages(vp);

    gotoPage(page - 1);
  };
  const activePage = pageIndex + 1;
  return (
    <div className="paginator">
      <div className="form-group selector">
        <label className="col">Page size </label>
        <select
          className="form-control"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
          }}
        >
          {[5, 10, 20, 30, 40, 50].map((pageSize) => (
            <option key={pageSize} value={pageSize}>
              {pageSize}
            </option>
          ))}
        </select>
      </div>
      <div className="next-previous">
        <button
          className="btn btn-link"
          onClick={() => previousPage()}
          disabled={!canPreviousPage}
        >
          <T s="Previous" />
        </button>{" "}
        <div className={"Table__visiblePagesWrapper"}>
          {visiblePages.map((page, index, array) => {
            return (
              <button
                key={page}
                className={
                  activePage === page ? "btn btn-link disabled" : "btn btn-link"
                }
                onClick={() => changePage(page)}
              >
                {array[index - 1] + 2 < page ? `...${page}` : page}
              </button>
            );
          })}
        </div>
        <button
          className="btn btn-link"
          onClick={() => nextPage()}
          disabled={!canNextPage}
        >
          <T s="Next" />
        </button>
      </div>
    </div>
  );
};
export default Paginator;

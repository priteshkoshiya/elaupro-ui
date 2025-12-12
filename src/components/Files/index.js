import React from "react";
import TableCard from "./TableCard";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Title from "./Title";
import { toast } from "react-toastify";

function Files() {
  // data passed to table (filterred by filter + pagination)
  const [data, setData] = useState([]);
  // fall unfiltered data
  const [fullData, setFullData] = useState([]);
  // N of files per page
  const [fileNumber, setFileNumber] = useState(5);
  // data filtered by filter only
  const [filteredData, setFilteredData] = useState([]);
  // current page we are on
  const [page, setPage] = useState(0);

  const { project_id } = useParams();

  // fetch data form backend and fill variable
  const refreshData = async () => {
    const json = await fetch(`/api/v1/${project_id}/files/`).then((r) => {
      if (!r.ok) {
        toast.error("Could not fetch project files");
        return [];
      }
      return r.json();
    });
    setFullData(json);
    setFilteredData(json);
    setData(json);
  };

  // fetch once the data
  useEffect(() => {
    refreshData();
  }, []);

  return (
    <>
      <section className="sec-main sec-default">
        <Title
          setFilteredData={setFilteredData}
          fileNumber={fileNumber}
          fullData={fullData}
          setData={setData}
          page={page}
        />
        <TableCard
          setFileNumber={setFileNumber}
          filteredData={filteredData}
          data={data}
          refreshData={refreshData}
          fileNumber={fileNumber}
          page={page}
          setPage={setPage}
        />
      </section>
    </>
  );
}

export default Files;

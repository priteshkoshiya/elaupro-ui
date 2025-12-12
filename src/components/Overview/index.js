import React, { useEffect, useState } from "react";
import { useParams } from "react-router";
import Title from "./Title";
import OverviewTable from "./OverviewTable";
import BillOfMaterial from "./BillOfMaterial/BillOfMaterial";

// fetch overview devices in a list
async function fetchData(project_id) {
  const res = await fetch(`/api/v1/${project_id}/overview/`);
  const json = await res.json();
  return json;
}

function Overview() {
  const { project_id } = useParams();

  // data passed to table
  const [data, setData] = useState([]);
  // fall unfiltered data
  const [fullData, setFullData] = useState([]);

  // fetch only once
  useEffect(() => {
    fetchData(project_id).then((json) => {
      // set data variables
      setFullData(json);
      setData(json);
    });
  }, [project_id]);

  // data is ok - return data table
  return (
    <>
      <section className="sec-main sec-default">
        <Title fullData={fullData} setData={setData} />
        <div className="w-100">
          <OverviewTable data={data} />
        </div>
      </section>
      <section className="sec-main sec-default">
        <BillOfMaterial />
      </section>
    </>
  );
}

export default Overview;

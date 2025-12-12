import React from "react";
import ReactTable from "../ReactTable";
import buildingAreaColumns from "./building-area-columns";

function BuildingArea(props) {
  return (
    <ReactTable
      columns={buildingAreaColumns(props)}
      data={props.data || []}
      style={{ width: "100%", padding: 0 }}
    />
  );
}

export default BuildingArea;

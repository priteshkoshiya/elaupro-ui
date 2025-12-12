import React from "react";
import ReactSelect from "react-select";

function ChannelDropbox(props) {
  const style = {
    control: (base) => ({
      ...base,
      border: 0,
      boxShadow: "none",
    }),
    indicatorSeparator: () => ({ display: "none" }),
  };
  return (
    <>
      <ReactSelect {...props} styles={style} />
    </>
  );
}

export default ChannelDropbox;

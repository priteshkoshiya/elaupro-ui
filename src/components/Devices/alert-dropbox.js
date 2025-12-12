import React from "react";

import T from "../../libs/translate/Component";

function AlertDropbox() {
  const handleDropdown = (e) => {
    e.stopPropagation();
  };

  return (
    <div style={{ display: "flex" }}>
      <select
        onClick={(e) => {
          handleDropdown(e);
        }}
        className="tw-flex tw-h-10 tw-w-full tw-items-center tw-justify-between tw-rounded-md tw-border tw-border-gray-300 tw-bg-white tw-px-3 tw-py-2 tw-text-sm tw-ring-offset-white placeholder:tw-text-gray-500 focus:tw-outline-none focus:tw-ring-2 focus:tw-ring-gray-950 focus:tw-ring-offset-2 disabled:tw-cursor-not-allowed disabled:tw-opacity-50"
      >
        <option value="open">
          <T s="Open" />
        </option>
        <option value="acknowledged">
          <T s="Acknowldged" />
        </option>
        <option value="resolved">
          <T s="Resolved" />
        </option>
        <option value="suppressed">
          <T s="Suppressed" />
        </option>
        <option value="closed">
          <T s="Closed" />
        </option>
      </select>
    </div>
  );
}

export default AlertDropbox;
